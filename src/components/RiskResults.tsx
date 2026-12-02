import React from 'react';
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  RotateCcw,
} from 'lucide-react';
import type { PredictionResult, RiskTierKey } from '../ml/types.ts';
import { downloadCvdReportPdf } from '../utils/pdfReport.ts';

interface RiskResultsProps {
  result: PredictionResult;
  onTestAgain: () => void;
}

const TIER_STYLES: Record<
  RiskTierKey,
  {
    textClass: string;
    surfaceClass: string;
    borderClass: string;
    markerColor: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  low: {
    textClass: 'text-emerald-800',
    surfaceClass: 'bg-emerald-50/70',
    borderClass: 'border-emerald-200',
    markerColor: '#059669',
    Icon: CheckCircle2,
  },
  borderline: {
    textClass: 'text-amber-800',
    surfaceClass: 'bg-amber-50/70',
    borderClass: 'border-amber-200',
    markerColor: '#D97706',
    Icon: AlertTriangle,
  },
  intermediate: {
    textClass: 'text-orange-800',
    surfaceClass: 'bg-orange-50/70',
    borderClass: 'border-orange-200',
    markerColor: '#EA580C',
    Icon: AlertCircle,
  },
  high: {
    textClass: 'text-rose-800',
    surfaceClass: 'bg-rose-50/70',
    borderClass: 'border-rose-200',
    markerColor: '#E11D48',
    Icon: AlertOctagon,
  },
};

export const RiskResults: React.FC<RiskResultsProps> = ({
  result,
  onTestAgain,
}) => {
  const style = TIER_STYLES[result.risk.tier];
  const TierIcon = style.Icon;

  // Map probability onto a 0–40% calibrated SVG spectrum bar
  const maxAxis = 0.4;
  const clampedPct = Math.min(result.probability / maxAxis, 1) * 100;
  const topContributions = result.contributions.slice(0, 6);
  const maxAbsImpact = Math.max(
    ...topContributions.map((c) => Math.abs(c.logOddsImpact)),
    0.1
  );

  return (
    <section
      id="prediction-result"
      aria-labelledby="result-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      {/* Top Result Header & Action Buttons */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-wider uppercase text-slate-500">
            10-Year Coronary Heart Disease Estimate
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <h2
              id="result-heading"
              className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 tabular-nums"
            >
              {result.percentageFormatted}
            </h2>
            <div
              className={`inline-flex items-center gap-2 text-base font-semibold ${style.textClass}`}
            >
              <TierIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{result.risk.label}</span>
            </div>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            {result.risk.clinicalSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => downloadCvdReportPdf(result)}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1f2b5b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#172147] focus-visible:outline-2 focus-visible:outline-[#1f2b5b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download PDF Report</span>
          </button>

          <button
            type="button"
            onClick={onTestAgain}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-[#1f2b5b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Test Again</span>
          </button>
        </div>
      </div>

      {/* Calibrated ACC/AHA Threshold Spectrum Bar */}
      <div className="border-b border-slate-200 py-6">
        <div className="mb-2.5 flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-slate-700">
            Risk Stratification Scale (ACC/AHA Clinical Thresholds)
          </span>
          <span className="font-mono tabular-nums">
            Patient: {result.percentageFormatted}
          </span>
        </div>

        <div className="relative pt-2 pb-6">
          <svg
            viewBox="0 0 800 28"
            className="h-7 w-full overflow-visible"
            role="img"
            aria-label={`Risk gauge indicating ${result.percentageFormatted}, categorized as ${result.risk.label}`}
          >
            {/* Segment widths across 0-40%: Low 0-5% (12.5%), Borderline 5-7.5% (6.25%), Intermediate 7.5-20% (31.25%), High 20-40% (50%) */}
            <rect x="0" y="8" width="98" height="12" rx="2" fill="#10B981" fillOpacity="0.85" />
            <rect x="100" y="8" width="48" height="12" rx="2" fill="#F59E0B" fillOpacity="0.85" />
            <rect x="150" y="8" width="248" height="12" rx="2" fill="#F97316" fillOpacity="0.85" />
            <rect x="400" y="8" width="400" height="12" rx="2" fill="#E11D48" fillOpacity="0.85" />

            {/* Threshold tick labels */}
            <text x="0" y="27" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
              0%
            </text>
            <text x="96" y="27" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
              5%
            </text>
            <text x="144" y="27" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
              7.5%
            </text>
            <text x="394" y="27" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
              20%
            </text>
            <text x="772" y="27" fontSize="10" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
              40%+
            </text>

            {/* Patient Marker */}
            <line
              x1={clampedPct * 8}
              y1="2"
              x2={clampedPct * 8}
              y2="24"
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            <circle
              cx={clampedPct * 8}
              cy="14"
              r="5.5"
              fill="#FFFFFF"
              stroke={style.markerColor}
              strokeWidth="3"
            />
          </svg>
        </div>
      </div>

      {/* Recommendations + Patient-Specific Risk Drivers (Split Columns, Hairline Dividers Only) */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
        {/* Tailored Health Recommendations */}
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Health Recommendations
            </h3>
            <p className="text-xs text-slate-500">
              Preventive clinical guidance tailored to {result.risk.shortLabel.toLowerCase()}
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className={`mb-3 flex items-center gap-2 text-sm font-semibold ${style.textClass}`}>
              <TierIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{result.recommendations.heading}</span>
            </div>
            <ul className="space-y-3 text-sm leading-relaxed text-slate-700">
              {result.recommendations.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Model Attribution Breakdown */}
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Primary Risk Drivers for This Patient
            </h3>
            <p className="text-xs text-slate-500">
              Exact tree-path log-odds impact relative to Framingham cohort baseline
            </p>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {topContributions.map((factor) => {
              const barPct = Math.min(
                (Math.abs(factor.logOddsImpact) / maxAbsImpact) * 100,
                100
              );
              const isIncrease = factor.logOddsImpact > 0.005;
              const isDecrease = factor.logOddsImpact < -0.005;

              return (
                <div
                  key={factor.feature}
                  className="flex flex-col gap-1.5 py-3"
                >
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-baseline gap-2">
                      <span className="font-medium text-slate-900">
                        {factor.label}
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {factor.patientValueDisplay}
                      </span>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums ${
                        isIncrease
                          ? 'text-rose-700'
                          : isDecrease
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {isIncrease ? (
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : isDecrease ? (
                        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                      <span>
                        {factor.logOddsImpact >= 0 ? '+' : ''}
                        {factor.logOddsImpact.toFixed(3)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          isIncrease
                            ? 'bg-rose-500'
                            : isDecrease
                            ? 'bg-emerald-600'
                            : 'bg-slate-400'
                        }`}
                        style={{ width: `${Math.max(barPct, 4)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                      Cohort avg: {factor.cohortAverageDisplay}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
