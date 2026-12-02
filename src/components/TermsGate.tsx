import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface TermsGateProps {
  agreed: boolean;
  onToggle: (checked: boolean) => void;
}

export const TermsGate: React.FC<TermsGateProps> = ({ agreed, onToggle }) => {
  return (
    <section
      aria-labelledby="terms-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h2
            id="terms-heading"
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            Terms and Conditions
          </h2>
          <p className="text-sm text-slate-600">
            By using this application, you acknowledge and agree to the following clinical use guidelines:
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f2b5b]" aria-hidden="true" />
            <span>The predictions provided by this app are for educational purposes only.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f2b5b]" aria-hidden="true" />
            <span>This app does not provide medical advice, diagnosis, or treatment.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f2b5b]" aria-hidden="true" />
            <span>Always consult with a qualified healthcare professional for medical concerns.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f2b5b]" aria-hidden="true" />
            <span>Your data is not stored or shared and is used solely for this session.</span>
          </li>
        </ul>

        <div className="border-t border-slate-200 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor="terms-consent"
            className="inline-flex min-h-11 cursor-pointer items-center gap-3 py-1.5 text-sm font-medium text-slate-900 hover:text-[#1f2b5b] transition-colors"
          >
            <input
              id="terms-consent"
              type="checkbox"
              checked={agreed}
              onChange={(e) => onToggle(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#1f2b5b] cursor-pointer"
            />
            <span>I agree to the terms and conditions.</span>
          </label>

          {agreed ? (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Consent confirmed · Clinical intake unlocked</span>
            </div>
          ) : (
            <div
              role="alert"
              className="inline-flex items-center gap-2 text-xs font-medium text-amber-800"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>You must agree to the terms and conditions to proceed.</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
