import type { PatientInput, RiskTierKey } from './types.ts';

export interface ClinicalPreset {
  id: string;
  label: string;
  description: string;
  input: PatientInput;
}

export const DEFAULT_PATIENT_INPUT: PatientInput = {
  age: 48,
  sex: 'Female',
  education: 'Some College',
  currentSmoker: false,
  cigsPerDay: 0,
  bpMeds: false,
  prevalentStroke: false,
  prevalentHyp: false,
  diabetes: false,
  totChol: 205,
  sysBP: 122,
  diaBP: 78,
  bmi: 24.8,
  heartRate: 72,
  glucose: 88,
};

export const CLINICAL_PRESETS: readonly ClinicalPreset[] = [
  {
    id: 'low-risk',
    label: 'Low-Risk Baseline',
    description: 'Normotensive non-smoker, optimal lipid and glycemic profile',
    input: {
      age: 34,
      sex: 'Female',
      education: 'College Degree',
      currentSmoker: false,
      cigsPerDay: 0,
      bpMeds: false,
      prevalentStroke: false,
      prevalentHyp: false,
      diabetes: false,
      totChol: 175,
      sysBP: 112,
      diaBP: 72,
      bmi: 22.4,
      heartRate: 66,
      glucose: 82,
    },
  },
  {
    id: 'intermediate-risk',
    label: 'Moderate Profile',
    description: 'Midlife adult with mild systolic elevation and light smoking history',
    input: {
      age: 54,
      sex: 'Male',
      education: 'HS Degree',
      currentSmoker: true,
      cigsPerDay: 10,
      bpMeds: false,
      prevalentStroke: false,
      prevalentHyp: true,
      diabetes: false,
      totChol: 235,
      sysBP: 138,
      diaBP: 86,
      bmi: 27.6,
      heartRate: 76,
      glucose: 96,
    },
  },
  {
    id: 'high-risk',
    label: 'High-Risk Profile',
    description: 'Older adult with hypertension, diabetes, and elevated cholesterol',
    input: {
      age: 66,
      sex: 'Male',
      education: 'HS Degree',
      currentSmoker: true,
      cigsPerDay: 25,
      bpMeds: true,
      prevalentStroke: false,
      prevalentHyp: true,
      diabetes: true,
      totChol: 285,
      sysBP: 168,
      diaBP: 98,
      bmi: 31.4,
      heartRate: 88,
      glucose: 165,
    },
  },
] as const;

export function getHealthRecommendations(tier: RiskTierKey): {
  heading: string;
  items: string[];
} {
  switch (tier) {
    case 'low':
      return {
        heading: 'Low Risk (<5%)',
        items: [
          'Maintain your healthy lifestyle.',
          'Continue regular physical activity (at least 150 minutes per week).',
          'Eat a balanced diet rich in fruits, vegetables, and whole grains.',
          'Avoid smoking and limit alcohol consumption.',
          'Keep a healthy weight and monitor your blood pressure and cholesterol annually.',
        ],
      };
    case 'borderline':
      return {
        heading: 'Borderline Risk (5% to 7.4%)',
        items: [
          'Consider lifestyle improvements such as increasing exercise and improving your diet.',
          'Reduce salt, sugar, and saturated fat intake.',
          'Monitor your blood pressure, cholesterol, and blood sugar more frequently.',
          'If you smoke, seek help to quit.',
          'Discuss your risk with your healthcare provider for possible early interventions.',
        ],
      };
    case 'intermediate':
      return {
        heading: 'Intermediate Risk (7.5% to 19.9%)',
        items: [
          'Consult your healthcare provider for a personalized risk reduction plan.',
          'You may need medications to control blood pressure, cholesterol, or blood sugar.',
          'Adopt a heart-healthy diet (DASH or Mediterranean diet recommended).',
          'Engage in regular physical activity and aim for a healthy weight.',
          'Avoid tobacco and limit alcohol.',
          'Manage stress and get regular check-ups.',
        ],
      };
    case 'high':
      return {
        heading: 'High Risk (≥20%)',
        items: [
          'Immediate consultation with a healthcare professional is strongly recommended.',
          'Medications may be necessary to control your risk factors (blood pressure, cholesterol, diabetes).',
          'Strictly follow a heart-healthy diet and exercise plan as advised by your doctor.',
          'Stop smoking and avoid secondhand smoke.',
          'Monitor your health closely and attend all medical appointments.',
          'Consider joining a cardiac rehabilitation program if recommended.',
        ],
      };
  }
}
