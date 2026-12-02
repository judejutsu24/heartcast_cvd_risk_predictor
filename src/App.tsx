import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { MethodologySection } from './components/MethodologySection.tsx';
import { PatientForm } from './components/PatientForm.tsx';
import { RiskResults } from './components/RiskResults.tsx';
import { TermsGate } from './components/TermsGate.tsx';
import {
  getModelSummary,
  predictCvdRisk,
  validatePatientInput,
} from './ml/predictor.ts';
import { DEFAULT_PATIENT_INPUT } from './ml/recommendations.ts';
import type {
  PatientInput,
  PredictionResult,
  ValidationErrors,
} from './ml/types.ts';

function getInitialConsentState(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(
    getInitialConsentState
  );
  const [patientInput, setPatientInput] = useState<PatientInput>(
    DEFAULT_PATIENT_INPUT
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const staticSummary = useMemo(() => getModelSummary(), []);
  const [modelSummary, setModelSummary] = useState(staticSummary);

  const assessmentRef = useRef<HTMLDivElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/model-info')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.datasetRows === 'number') {
          setModelSummary(data);
        }
      })
      .catch(() => {
        // Retain static bundled summary cleanly if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFieldChange = <K extends keyof PatientInput>(
    field: K,
    value: PatientInput[K]
  ) => {
    setPatientInput((prev) => ({ ...prev, [field]: value }));
    setActivePresetId(null);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handleApplyPreset = (presetId: string, presetInput: PatientInput) => {
    setPatientInput(presetInput);
    setActivePresetId(presetId);
    setFieldErrors({});
    setServerError(null);
  };

  const handleResetForm = () => {
    setPatientInput(DEFAULT_PATIENT_INPUT);
    setActivePresetId(null);
    setFieldErrors({});
    setServerError(null);
    setResult(null);
  };

  const handleTestAgain = () => {
    setResult(null);
    setPatientInput(DEFAULT_PATIENT_INPUT);
    setActivePresetId(null);
    setFieldErrors({});
    setServerError(null);
    setAgreedToTerms(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrimaryHeaderAction = () => {
    if (result) {
      handleTestAgain();
      return;
    }
    assessmentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePatientInput(patientInput);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      setResult(null);
      return;
    }

    setIsSubmitting(true);
    setServerError(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patientInput),
      });

      if (response.ok) {
        const prediction: PredictionResult = await response.json();
        setResult(prediction);
        setTimeout(() => {
          resultRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }, 60);
      } else {
        const errPayload = await response.json().catch(() => null);
        if (errPayload?.fieldErrors) {
          setFieldErrors(errPayload.fieldErrors);
        }
        setServerError(
          errPayload?.error ?? 'Unable to validate patient measurements.'
        );
      }
    } catch {
      // Fallback to deterministic client-side inference if server unreachable
      try {
        const localPrediction = predictCvdRisk(patientInput);
        setResult(localPrediction);
      } catch (err) {
        setServerError(
          err instanceof Error ? err.message : 'Prediction calculation failed.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        hasResult={Boolean(result)}
        onPrimaryAction={handlePrimaryHeaderAction}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-10">
          {/* Editorial Clinical Hero Intro */}
          <section className="flex flex-col gap-4 border-b border-slate-200 pb-8">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-slate-500">
              <span>Framingham Heart Study Cohort</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                N = {modelSummary.datasetRows.toLocaleString()}
              </span>
              <span aria-hidden="true">·</span>
              <span>10-Year CHD Risk Model</span>
            </div>

            <h1 className="max-w-3xl text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              HeartCast: Cardiovascular Disease Risk Prediction
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              Estimate your 10-year risk of developing cardiovascular disease using a gradient-boosted machine learning model trained on the Framingham Heart Study. Review your personalized risk drivers, tailored clinical recommendations, and export a PDF summary report.
            </p>
          </section>

          {/* Consent Gate & Clinical Assessment Container */}
          <div id="assessment" ref={assessmentRef} className="scroll-mt-20 flex flex-col gap-8">
            <TermsGate
              agreed={agreedToTerms}
              onToggle={(checked) => {
                setAgreedToTerms(checked);
                if (!checked) {
                  setResult(null);
                  setFieldErrors({});
                  setServerError(null);
                }
              }}
            />

            {agreedToTerms && (
              <PatientForm
                values={patientInput}
                activePresetId={activePresetId}
                errors={fieldErrors}
                isSubmitting={isSubmitting}
                serverError={serverError}
                onChange={handleFieldChange}
                onApplyPreset={handleApplyPreset}
                onResetForm={handleResetForm}
                onSubmit={handleSubmit}
              />
            )}

            {agreedToTerms && result && (
              <div ref={resultRef} className="scroll-mt-20">
                <RiskResults
                  result={result}
                  onTestAgain={handleTestAgain}
                />
              </div>
            )}
          </div>

          <MethodologySection summary={modelSummary} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
