export type SexOption = 'Male' | 'Female';

export type EducationLabel =
  | 'No High School'
  | 'HS Degree'
  | 'Some College'
  | 'College Degree';

export const EDUCATION_OPTIONS: readonly EducationLabel[] = [
  'No High School',
  'HS Degree',
  'Some College',
  'College Degree',
] as const;

export const EDUCATION_MAPPING: Record<EducationLabel, number> = {
  'No High School': 1,
  'HS Degree': 2,
  'Some College': 3,
  'College Degree': 4,
};

export interface PatientInput {
  age: number;
  sex: SexOption;
  education: EducationLabel;
  currentSmoker: boolean;
  cigsPerDay: number;
  bpMeds: boolean;
  prevalentStroke: boolean;
  prevalentHyp: boolean;
  diabetes: boolean;
  totChol: number;
  sysBP: number;
  diaBP: number;
  bmi: number;
  heartRate: number;
  glucose: number;
}

export type RiskTierKey = 'low' | 'borderline' | 'intermediate' | 'high';

export interface RiskCategorization {
  tier: RiskTierKey;
  label: string;
  shortLabel: string;
  rangeDescription: string;
  clinicalSummary: string;
}

export interface FeatureContribution {
  feature: string;
  label: string;
  patientValueDisplay: string;
  cohortAverageDisplay: string;
  logOddsImpact: number;
  direction: 'increases' | 'decreases' | 'neutral';
}

export interface PredictionResult {
  probability: number;
  percentageFormatted: string;
  risk: RiskCategorization;
  contributions: FeatureContribution[];
  recommendations: {
    heading: string;
    items: string[];
  };
  patientDisplayRecord: Record<string, string | number>;
}

export interface ValidationErrors {
  [field: string]: string;
}

export const INPUT_BOUNDS = {
  age: { min: 20, max: 79, label: 'Age', unit: 'years' },
  cigsPerDay: { min: 0, max: 100, label: 'Cigarettes per Day', unit: 'cigs/day' },
  totChol: { min: 100, max: 600, label: 'Total Cholesterol', unit: 'mg/dL' },
  sysBP: { min: 80, max: 300, label: 'Systolic Blood Pressure', unit: 'mmHg' },
  diaBP: { min: 40, max: 200, label: 'Diastolic Blood Pressure', unit: 'mmHg' },
  bmi: { min: 15.0, max: 50.0, label: 'BMI', unit: 'kg/m²' },
  heartRate: { min: 40, max: 200, label: 'Heart Rate', unit: 'BPM' },
  glucose: { min: 40, max: 400, label: 'Glucose', unit: 'mg/dL' },
} as const;

export const FEATURE_DISPLAY_LABELS: Record<string, string> = {
  age: 'Age',
  male: 'Sex',
  education: 'Education Level',
  currentSmoker: 'Smoking Status',
  cigsPerDay: 'Cigarettes per Day',
  BPMeds: 'Blood Pressure Medication',
  prevalentStroke: 'Prevalent Stroke',
  prevalentHyp: 'Prevalent Hypertension',
  diabetes: 'Diabetes',
  totChol: 'Total Cholesterol',
  sysBP: 'Systolic Blood Pressure',
  diaBP: 'Diastolic Blood Pressure',
  BMI: 'Body Mass Index (BMI)',
  heartRate: 'Resting Heart Rate',
  glucose: 'Fasting Glucose',
};
