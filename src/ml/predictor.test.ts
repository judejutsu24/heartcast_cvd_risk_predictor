import assert from 'node:assert/strict';
import test from 'node:test';
import {
  categorizeRiskLevel,
  getModelSummary,
  predictCvdRisk,
  validatePatientInput,
} from './predictor.ts';
import { CLINICAL_PRESETS } from './recommendations.ts';
import { buildCvdReportPdf } from '../utils/pdfReport.ts';

test('model artifact loads Framingham dataset metrics accurately', () => {
  const summary = getModelSummary();
  assert.equal(summary.datasetRows, 4240);
  assert.equal(summary.trainRows + summary.testRows, 4240);
  assert.ok(summary.testRocAuc > 0.65, `Expected AUC > 0.65, got ${summary.testRocAuc}`);
  assert.ok(summary.treeCount >= 50);
  assert.equal(summary.featureImportances.length, 15);
});

test('categorizeRiskLevel handles exact ACC/AHA probability boundaries', () => {
  assert.equal(categorizeRiskLevel(0.0499).tier, 'low');
  assert.equal(categorizeRiskLevel(0.0499).label, 'Low risk (<5%)');

  assert.equal(categorizeRiskLevel(0.05).tier, 'borderline');
  assert.equal(categorizeRiskLevel(0.0749).tier, 'borderline');
  assert.equal(categorizeRiskLevel(0.05).label, 'Borderline risk (5% to 7.4%)');

  assert.equal(categorizeRiskLevel(0.075).tier, 'intermediate');
  assert.equal(categorizeRiskLevel(0.1999).tier, 'intermediate');
  assert.equal(categorizeRiskLevel(0.12).label, 'Intermediate risk (7.5% to 19.9%)');

  assert.equal(categorizeRiskLevel(0.2).tier, 'high');
  assert.equal(categorizeRiskLevel(0.65).label, 'High risk (≥20%)');
});

test('clinical presets produce expected monotonic risk stratification', () => {
  const lowPreset = CLINICAL_PRESETS.find((p) => p.id === 'low-risk')!;
  const medPreset = CLINICAL_PRESETS.find((p) => p.id === 'intermediate-risk')!;
  const highPreset = CLINICAL_PRESETS.find((p) => p.id === 'high-risk')!;

  const lowRes = predictCvdRisk(lowPreset.input);
  const medRes = predictCvdRisk(medPreset.input);
  const highRes = predictCvdRisk(highPreset.input);

  assert.ok(lowRes.probability < 0.05, `Expected low preset < 5%, got ${lowRes.probability}`);
  assert.equal(lowRes.risk.tier, 'low');

  assert.ok(
    medRes.probability > lowRes.probability && medRes.probability < highRes.probability,
    `Expected monotonic probabilities: ${lowRes.probability} < ${medRes.probability} < ${highRes.probability}`
  );
  assert.ok(
    highRes.probability >= 0.2,
    `Expected high preset >= 20%, got ${highRes.probability}`
  );
  assert.equal(highRes.risk.tier, 'high');
});

test('patientDisplayRecord keeps human-readable Education Level label', () => {
  const medPreset = CLINICAL_PRESETS.find((p) => p.id === 'intermediate-risk')!;
  const res = predictCvdRisk(medPreset.input);
  assert.equal(res.patientDisplayRecord['Education Level'], 'HS Degree');
  assert.equal(res.patientDisplayRecord['Systolic Blood Pressure (mmHg)'], 138);
});

test('validatePatientInput catches out-of-range and inconsistent clinical inputs', () => {
  const lowPreset = CLINICAL_PRESETS.find((p) => p.id === 'low-risk')!;

  const ageErr = validatePatientInput({ ...lowPreset.input, age: 12 });
  assert.ok(ageErr.age);

  const bpErr = validatePatientInput({ ...lowPreset.input, sysBP: 100, diaBP: 110 });
  assert.ok(bpErr.diaBP);

  const smokerErr = validatePatientInput({
    ...lowPreset.input,
    currentSmoker: false,
    cigsPerDay: 5,
  });
  assert.ok(smokerErr.cigsPerDay);

  assert.throws(() => predictCvdRisk({ ...lowPreset.input, glucose: 999 }));
});

test('buildCvdReportPdf generates a valid binary PDF document', () => {
  const highPreset = CLINICAL_PRESETS.find((p) => p.id === 'high-risk')!;
  const res = predictCvdRisk(highPreset.input);
  const doc = buildCvdReportPdf(res, new Date('2026-01-15T12:00:00Z'));
  const output = doc.output('arraybuffer');
  assert.ok(output.byteLength > 1000);
});
