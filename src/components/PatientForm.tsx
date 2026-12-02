import React from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { CLINICAL_PRESETS } from '../ml/recommendations.ts';
import {
  EDUCATION_OPTIONS,
  INPUT_BOUNDS,
  type EducationLabel,
  type PatientInput,
  type SexOption,
  type ValidationErrors,
} from '../ml/types.ts';

interface PatientFormProps {
  values: PatientInput;
  activePresetId: string | null;
  errors: ValidationErrors;
  isSubmitting: boolean;
  serverError: string | null;
  onChange: <K extends keyof PatientInput>(field: K, value: PatientInput[K]) => void;
  onApplyPreset: (presetId: string, preset: PatientInput) => void;
  onResetForm: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

interface NumberFieldProps {
  id: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  error?: string;
  disabled?: boolean;
  helperText?: string;
  onChange: (val: number) => void;
}

const NumberField: React.FC<NumberFieldProps> = ({
  id,
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  error,
  disabled = false,
  helperText,
  onChange,
}) => {
  const displayValue = Number.isFinite(value) ? String(value) : '';

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
        </label>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {min}–{max} {unit}
        </span>
      </div>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          value={displayValue}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === '') {
              onChange(Number.NaN);
            } else {
              onChange(Number(raw));
            }
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-hint` : undefined}
          className={`w-full rounded-lg border px-3.5 py-2.5 pr-16 font-mono text-sm tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-[#1f2b5b] ${
            error
              ? 'border-rose-400 bg-rose-50/40 text-slate-900'
              : disabled
              ? 'border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed'
              : 'border-slate-300 bg-white text-slate-900 hover:border-slate-400'
          }`}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
          {unit}
        </span>
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-rose-700">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-hint`} className="text-xs text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

interface CheckboxFieldProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const CheckboxField: React.FC<CheckboxFieldProps> = ({
  id,
  label,
  checked,
  onChange,
}) => (
  <label
    htmlFor={id}
    className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
      checked
        ? 'border-[#1f2b5b]/40 bg-slate-50 text-slate-900 font-medium'
        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
    }`}
  >
    <span>{label}</span>
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 rounded border-slate-300 accent-[#1f2b5b] cursor-pointer"
    />
  </label>
);

export const PatientForm: React.FC<PatientFormProps> = ({
  values,
  activePresetId,
  errors,
  isSubmitting,
  serverError,
  onChange,
  onApplyPreset,
  onResetForm,
  onSubmit,
}) => {
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      {/* Workspace Toolbar: Quick Sample Profiles */}
      <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-md">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Patient Clinical Assessment
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Enter patient demographics and clinical measurements, or load a sample profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap shrink-0">
          <div
            role="group"
            aria-label="Sample clinical profiles"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {CLINICAL_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset.id, preset.input)}
                  title={preset.description}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#1f2b5b] shadow-xs font-semibold'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onResetForm}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Two-Column Clinical Form */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
        {/* Column 1: Demographics & Lifestyle */}
        <div className="flex flex-col gap-5">
          <div className="border-b border-slate-200 pb-2.5">
            <h3 className="text-base font-semibold text-slate-900">
              Demographics & Lifestyle
            </h3>
            <p className="text-xs text-slate-500">
              Baseline patient history and cardiovascular risk indicators
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberField
              id="input-age"
              label={INPUT_BOUNDS.age.label}
              unit={INPUT_BOUNDS.age.unit}
              value={values.age}
              min={INPUT_BOUNDS.age.min}
              max={INPUT_BOUNDS.age.max}
              error={errors.age}
              onChange={(val) => onChange('age', val)}
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="input-sex" className="text-sm font-medium text-slate-800">
                Sex
              </label>
              <select
                id="input-sex"
                value={values.sex}
                onChange={(e) => onChange('sex', e.target.value as SexOption)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-[#1f2b5b]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="input-education" className="text-sm font-medium text-slate-800">
                Education Level
              </label>
              <select
                id="input-education"
                value={values.education}
                onChange={(e) =>
                  onChange('education', e.target.value as EducationLabel)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-[#1f2b5b]"
              >
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <NumberField
              id="input-cigs"
              label={INPUT_BOUNDS.cigsPerDay.label}
              unit="cigs"
              value={values.cigsPerDay}
              min={INPUT_BOUNDS.cigsPerDay.min}
              max={INPUT_BOUNDS.cigsPerDay.max}
              error={errors.cigsPerDay}
              helperText={
                values.currentSmoker
                  ? 'Daily cigarette consumption'
                  : 'Keep at 0 if non-smoker'
              }
              onChange={(val) => onChange('cigsPerDay', val)}
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <CheckboxField
              id="input-smoker"
              label="Current Smoker"
              checked={values.currentSmoker}
              onChange={(checked) => {
                onChange('currentSmoker', checked);
                if (!checked) {
                  onChange('cigsPerDay', 0);
                } else if (values.cigsPerDay === 0) {
                  onChange('cigsPerDay', 10);
                }
              }}
            />
            <CheckboxField
              id="input-bpmeds"
              label="On Blood Pressure Medication"
              checked={values.bpMeds}
              onChange={(checked) => onChange('bpMeds', checked)}
            />
            <CheckboxField
              id="input-stroke"
              label="Prevalent Stroke"
              checked={values.prevalentStroke}
              onChange={(checked) => onChange('prevalentStroke', checked)}
            />
            <CheckboxField
              id="input-hyp"
              label="Prevalent Hypertension"
              checked={values.prevalentHyp}
              onChange={(checked) => onChange('prevalentHyp', checked)}
            />
            <CheckboxField
              id="input-diabetes"
              label="Diabetes"
              checked={values.diabetes}
              onChange={(checked) => onChange('diabetes', checked)}
            />
          </div>
        </div>

        {/* Column 2: Clinical Measurements */}
        <div className="flex flex-col gap-5">
          <div className="border-b border-slate-200 pb-2.5">
            <h3 className="text-base font-semibold text-slate-900">
              Clinical Measurements
            </h3>
            <p className="text-xs text-slate-500">
              Physical exam vitals and fasting serum laboratory values
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberField
              id="input-sysbp"
              label={INPUT_BOUNDS.sysBP.label}
              unit={INPUT_BOUNDS.sysBP.unit}
              value={values.sysBP}
              min={INPUT_BOUNDS.sysBP.min}
              max={INPUT_BOUNDS.sysBP.max}
              error={errors.sysBP}
              onChange={(val) => onChange('sysBP', val)}
            />

            <NumberField
              id="input-diabp"
              label={INPUT_BOUNDS.diaBP.label}
              unit={INPUT_BOUNDS.diaBP.unit}
              value={values.diaBP}
              min={INPUT_BOUNDS.diaBP.min}
              max={INPUT_BOUNDS.diaBP.max}
              error={errors.diaBP}
              onChange={(val) => onChange('diaBP', val)}
            />

            <NumberField
              id="input-totchol"
              label={INPUT_BOUNDS.totChol.label}
              unit={INPUT_BOUNDS.totChol.unit}
              value={values.totChol}
              min={INPUT_BOUNDS.totChol.min}
              max={INPUT_BOUNDS.totChol.max}
              error={errors.totChol}
              onChange={(val) => onChange('totChol', val)}
            />

            <NumberField
              id="input-glucose"
              label={INPUT_BOUNDS.glucose.label}
              unit={INPUT_BOUNDS.glucose.unit}
              value={values.glucose}
              min={INPUT_BOUNDS.glucose.min}
              max={INPUT_BOUNDS.glucose.max}
              error={errors.glucose}
              onChange={(val) => onChange('glucose', val)}
            />

            <NumberField
              id="input-bmi"
              label={INPUT_BOUNDS.bmi.label}
              unit={INPUT_BOUNDS.bmi.unit}
              value={values.bmi}
              min={INPUT_BOUNDS.bmi.min}
              max={INPUT_BOUNDS.bmi.max}
              step={0.1}
              error={errors.bmi}
              onChange={(val) => onChange('bmi', val)}
            />

            <NumberField
              id="input-hr"
              label={INPUT_BOUNDS.heartRate.label}
              unit={INPUT_BOUNDS.heartRate.unit}
              value={values.heartRate}
              min={INPUT_BOUNDS.heartRate.min}
              max={INPUT_BOUNDS.heartRate.max}
              error={errors.heartRate}
              onChange={(val) => onChange('heartRate', val)}
            />
          </div>
        </div>
      </div>

      {/* Submission Footer */}
      {(hasErrors || serverError) && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {serverError ?? 'Please correct the highlighted clinical values before predicting risk.'}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Inputs are standardized against Framingham cohort statistics prior to gradient-boosted tree inference.
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#1f2b5b] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#172147] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#1f2b5b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
          <span>{isSubmitting ? 'Calculating Risk...' : 'Predict CVD Risk'}</span>
        </button>
      </div>
    </form>
  );
};
