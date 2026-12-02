import modelArtifactJson from './modelArtifact.json' with { type: 'json' };
import { getHealthRecommendations } from './recommendations.ts';
import {
  EDUCATION_MAPPING,
  FEATURE_DISPLAY_LABELS,
  INPUT_BOUNDS,
  type FeatureContribution,
  type PatientInput,
  type PredictionResult,
  type RiskCategorization,
  type ValidationErrors,
} from './types.ts';

interface TreeNode {
  leaf?: number;
  expectedValue: number;
  featureIndex?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
  gain?: number;
  samples: number;
}

export interface ModelArtifactData {
  featureNames: string[];
  continuousCols: string[];
  imputeMeans: Record<string, number>;
  scaler: {
    mean: Record<string, number>;
    std: Record<string, number>;
  };
  baseScore: number;
  learningRate: number;
  trees: TreeNode[];
  metrics: {
    datasetRows: number;
    trainRows: number;
    testRows: number;
    positiveRate: number;
    testRocAuc: number;
    testAccuracy: number;
    testBrierScore: number;
    featureImportances: Array<{ feature: string; importance: number }>;
    cohortMeans: Record<string, number>;
  };
}

const artifact = modelArtifactJson as ModelArtifactData;

function sigmoid(x: number): number {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

export function validatePatientInput(input: PatientInput): ValidationErrors {
  const errors: ValidationErrors = {};

  const checkRange = (
    key: keyof typeof INPUT_BOUNDS,
    value: number
  ) => {
    const { min, max, label, unit } = INPUT_BOUNDS[key];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      errors[key] = `${label} is required.`;
      return;
    }
    if (value < min || value > max) {
      errors[key] = `${label} must be between ${min} and ${max} ${unit}.`;
    }
  };

  checkRange('age', input.age);
  checkRange('cigsPerDay', input.cigsPerDay);
  checkRange('totChol', input.totChol);
  checkRange('sysBP', input.sysBP);
  checkRange('diaBP', input.diaBP);
  checkRange('bmi', input.bmi);
  checkRange('heartRate', input.heartRate);
  checkRange('glucose', input.glucose);

  if (
    Number.isFinite(input.sysBP) &&
    Number.isFinite(input.diaBP) &&
    input.diaBP >= input.sysBP
  ) {
    errors.diaBP = 'Diastolic Blood Pressure must be lower than Systolic Blood Pressure.';
  }

  if (!input.currentSmoker && input.cigsPerDay > 0) {
    errors.cigsPerDay = 'Set Cigarettes per Day to 0 if not a current smoker, or enable Current Smoker.';
  }

  return errors;
}

export function categorizeRiskLevel(probability: number): RiskCategorization {
  if (probability < 0.05) {
    return {
      tier: 'low',
      label: 'Low risk (<5%)',
      shortLabel: 'Low Risk',
      rangeDescription: '< 5.0%',
      clinicalSummary: '10-year cardiovascular risk sits below the 5% clinical prevention threshold.',
    };
  }
  if (probability < 0.075) {
    return {
      tier: 'borderline',
      label: 'Borderline risk (5% to 7.4%)',
      shortLabel: 'Borderline Risk',
      rangeDescription: '5.0% – 7.4%',
      clinicalSummary: 'Mildly elevated 10-year risk; early lifestyle modifications are advised.',
    };
  }
  if (probability < 0.2) {
    return {
      tier: 'intermediate',
      label: 'Intermediate risk (7.5% to 19.9%)',
      shortLabel: 'Intermediate Risk',
      rangeDescription: '7.5% – 19.9%',
      clinicalSummary: 'Moderate 10-year risk; clinician-guided prevention and risk-factor control recommended.',
    };
  }
  return {
    tier: 'high',
    label: 'High risk (≥20%)',
    shortLabel: 'High Risk',
    rangeDescription: '≥ 20.0%',
    clinicalSummary: 'Substantial 10-year risk; prompt medical evaluation and targeted therapy recommended.',
  };
}

function buildFeatureVector(input: PatientInput): {
  rawByFeature: Record<string, number>;
  scaledVector: number[];
} {
  const rawByFeature: Record<string, number> = {
    male: input.sex === 'Male' ? 1 : 0,
    age: input.age,
    education: EDUCATION_MAPPING[input.education],
    currentSmoker: input.currentSmoker ? 1 : 0,
    cigsPerDay: input.cigsPerDay,
    BPMeds: input.bpMeds ? 1 : 0,
    prevalentStroke: input.prevalentStroke ? 1 : 0,
    prevalentHyp: input.prevalentHyp ? 1 : 0,
    diabetes: input.diabetes ? 1 : 0,
    totChol: input.totChol,
    sysBP: input.sysBP,
    diaBP: input.diaBP,
    BMI: input.bmi,
    heartRate: input.heartRate,
    glucose: input.glucose,
  };

  const scaledVector = artifact.featureNames.map((feat) => {
    const rawVal = rawByFeature[feat];
    if (artifact.continuousCols.includes(feat)) {
      const mean = artifact.scaler.mean[feat];
      const std = artifact.scaler.std[feat] || 1;
      return (rawVal - mean) / std;
    }
    return rawVal;
  });

  return { rawByFeature, scaledVector };
}

function formatFeatureDisplayValue(feat: string, rawVal: number, input: PatientInput): string {
  switch (feat) {
    case 'male':
      return input.sex;
    case 'education':
      return input.education;
    case 'currentSmoker':
    case 'BPMeds':
    case 'prevalentStroke':
    case 'prevalentHyp':
    case 'diabetes':
      return rawVal === 1 ? 'Yes' : 'No';
    case 'age':
      return `${rawVal} yrs`;
    case 'cigsPerDay':
      return `${rawVal} / day`;
    case 'totChol':
    case 'glucose':
      return `${rawVal} mg/dL`;
    case 'sysBP':
    case 'diaBP':
      return `${rawVal} mmHg`;
    case 'BMI':
      return `${rawVal.toFixed(1)} kg/m²`;
    case 'heartRate':
      return `${rawVal} BPM`;
    default:
      return String(rawVal);
  }
}

function formatCohortAverage(feat: string): string {
  const avg = artifact.metrics.cohortMeans[feat] ?? 0;
  switch (feat) {
    case 'male':
      return `${(avg * 100).toFixed(0)}% Male`;
    case 'education':
      return `Level ${avg.toFixed(1)}`;
    case 'currentSmoker':
    case 'BPMeds':
    case 'prevalentStroke':
    case 'prevalentHyp':
    case 'diabetes':
      return `${(avg * 100).toFixed(1)}% Cohort`;
    case 'age':
      return `${avg.toFixed(1)} yrs`;
    case 'cigsPerDay':
      return `${avg.toFixed(1)} / day`;
    case 'totChol':
    case 'glucose':
      return `${avg.toFixed(0)} mg/dL`;
    case 'sysBP':
    case 'diaBP':
      return `${avg.toFixed(0)} mmHg`;
    case 'BMI':
      return `${avg.toFixed(1)} kg/m²`;
    case 'heartRate':
      return `${avg.toFixed(0)} BPM`;
    default:
      return avg.toFixed(1);
  }
}

export function predictCvdRisk(input: PatientInput): PredictionResult {
  const errors = validatePatientInput(input);
  const errorKeys = Object.keys(errors);
  if (errorKeys.length > 0) {
    throw new Error(errors[errorKeys[0]]);
  }

  const { rawByFeature, scaledVector } = buildFeatureVector(input);
  const featureImpacts = new Array<number>(artifact.featureNames.length).fill(0);

  let logOdds = artifact.baseScore;

  for (const tree of artifact.trees) {
    let curr = tree;
    while (curr.leaf === undefined) {
      const fIdx = curr.featureIndex!;
      const next =
        scaledVector[fIdx] <= curr.threshold! ? curr.left! : curr.right!;
      featureImpacts[fIdx] +=
        artifact.learningRate * (next.expectedValue - curr.expectedValue);
      curr = next;
    }
    logOdds += artifact.learningRate * curr.leaf;
  }

  const probability = sigmoid(logOdds);
  const risk = categorizeRiskLevel(probability);
  const recommendations = getHealthRecommendations(risk.tier);

  const contributions: FeatureContribution[] = artifact.featureNames
    .map((feat, idx) => {
      const impact = featureImpacts[idx];
      return {
        feature: feat,
        label: FEATURE_DISPLAY_LABELS[feat] ?? feat,
        patientValueDisplay: formatFeatureDisplayValue(feat, rawByFeature[feat], input),
        cohortAverageDisplay: formatCohortAverage(feat),
        logOddsImpact: Number(impact.toFixed(4)),
        direction: (impact > 0.015
          ? 'increases'
          : impact < -0.015
          ? 'decreases'
          : 'neutral') as FeatureContribution['direction'],
      };
    })
    .sort((a, b) => Math.abs(b.logOddsImpact) - Math.abs(a.logOddsImpact));

  const patientDisplayRecord: Record<string, string | number> = {
    Age: `${input.age} years`,
    Sex: input.sex,
    'Education Level': input.education,
    'Current Smoker': input.currentSmoker ? 'Yes' : 'No',
    'Cigarettes per Day': input.cigsPerDay,
    'On Blood Pressure Medication': input.bpMeds ? 'Yes' : 'No',
    'Prevalent Stroke': input.prevalentStroke ? 'Yes' : 'No',
    'Prevalent Hypertension': input.prevalentHyp ? 'Yes' : 'No',
    Diabetes: input.diabetes ? 'Yes' : 'No',
    'Total Cholesterol (mg/dL)': input.totChol,
    'Systolic Blood Pressure (mmHg)': input.sysBP,
    'Diastolic Blood Pressure (mmHg)': input.diaBP,
    'BMI (kg/m²)': input.bmi.toFixed(1),
    'Heart Rate (BPM)': input.heartRate,
    'Glucose (mg/dL)': input.glucose,
  };

  return {
    probability,
    percentageFormatted: `${(probability * 100).toFixed(2)}%`,
    risk,
    contributions,
    recommendations,
    patientDisplayRecord,
  };
}

export function getModelSummary() {
  return {
    datasetName: 'Framingham Heart Study Cohort',
    algorithm: 'Gradient Boosted Decision Trees (Binary Logistic XGBoost)',
    treeCount: artifact.trees.length,
    ...artifact.metrics,
    featureImportances: artifact.metrics.featureImportances.map((item) => ({
      ...item,
      label: FEATURE_DISPLAY_LABELS[item.feature] ?? item.feature,
    })),
  };
}
