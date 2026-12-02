import React from 'react';
import type { getModelSummary } from '../ml/predictor.ts';

interface MethodologySectionProps {
  summary: ReturnType<typeof getModelSummary>;
}

const RISK_TIER_REFERENCE = [
  {
    tier: 'Low Risk',
    threshold: '< 5.0%',
    guidance: 'Maintain heart-healthy diet, regular aerobic exercise, and annual screening.',
    accent: 'text-emerald-800',
  },
  {
    tier: 'Borderline Risk',
    threshold: '5.0% – 7.4%',
    guidance: 'Focus on dietary sodium/saturated fat reduction and more frequent vitals monitoring.',
    accent: 'text-amber-800',
  },
  {
    tier: 'Intermediate Risk',
    threshold: '7.5% – 19.9%',
    guidance: 'Partner with a clinician on a personalized risk reduction plan and lifestyle/medication review.',
    accent: 'text-orange-800',
  },
  {
    tier: 'High Risk',
    threshold: '≥ 20.0%',
    guidance: 'Prompt medical consultation recommended for targeted pharmacotherapy and close follow-up.',
    accent: 'text-rose-800',
  },
] as const;

export const MethodologySection: React.FC<MethodologySectionProps> = ({
  summary,
}) => {
  const topFeatures = summary.featureImportances.slice(0, 7);
  const topImportance = topFeatures[0]?.importance || 1;

  return (
    <div className="flex flex-col gap-12">
      {/* Risk Tiers Reference */}
      <section id="risk-tiers" aria-labelledby="tiers-heading" className="scroll-mt-20">
        <div className="mb-5">
          <h2 id="tiers-heading" className="text-xl font-semibold tracking-tight text-slate-900">
            Clinical Risk Categorization Thresholds
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            10-year coronary heart disease probability brackets aligned with preventive cardiology risk bands.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RISK_TIER_REFERENCE.map((item) => (
            <div
              key={item.tier}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className={`text-sm font-semibold ${item.accent}`}>
                  {item.tier}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {item.threshold}
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {item.guidance}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Framingham Cohort & Model Methodology */}
      <section
        id="methodology"
        aria-labelledby="methodology-heading"
        className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div>
              <h2
                id="methodology-heading"
                className="text-xl font-semibold tracking-tight text-slate-900"
              >
                Framingham Cohort & Model Validation
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                HeartCast uses a binary logistic Gradient Boosted Decision Tree (XGBoost) ensemble trained directly on the Framingham Heart Study dataset with mean imputation and continuous feature standardization.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-5">
              <div>
                <dt className="text-xs text-slate-500">Cohort Records</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {summary.datasetRows.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Holdout Test Split (30%)</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {summary.testRows.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Holdout ROC-AUC</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-[#1f2b5b] tabular-nums">
                  {summary.testRocAuc.toFixed(3)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Holdout Accuracy</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {(summary.testAccuracy * 100).toFixed(1)}%
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Global Feature Importance (Normalized Split Gain)
              </h3>
              <p className="text-xs text-slate-500">
                Relative predictive weight across {summary.treeCount} boosted trees trained on {summary.trainRows.toLocaleString()} records
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {topFeatures.map((item) => {
                const widthPct = (item.importance / topImportance) * 100;
                return (
                  <div
                    key={item.feature}
                    className="grid grid-cols-12 items-center gap-3 py-2.5 text-sm"
                  >
                    <span className="col-span-5 sm:col-span-4 font-medium text-slate-800 truncate">
                      {item.label}
                    </span>
                    <div className="col-span-5 sm:col-span-6 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#1f2b5b]"
                        style={{ width: `${Math.max(widthPct, 4)}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-mono text-xs font-medium text-slate-700 tabular-nums">
                      {(item.importance * 100).toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Disclaimer */}
      <section
        id="disclaimer"
        aria-labelledby="disclaimer-heading"
        className="scroll-mt-20 rounded-xl border border-slate-200 bg-slate-100/70 p-6"
      >
        <h2 id="disclaimer-heading" className="text-sm font-semibold text-slate-900">
          Educational Use & Medical Disclaimer
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          HeartCast is an educational cardiovascular risk modeling tool built on historical Framingham Heart Study data. It does not constitute medical advice, clinical diagnosis, or a treatment prescription. Always review individual risk estimates and preventive strategies with a licensed physician or cardiologist.
        </p>
      </section>
    </div>
  );
};
