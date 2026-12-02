import React from 'react';
import { BrandMark } from './BrandMark.tsx';

interface HeaderProps {
  hasResult: boolean;
  onPrimaryAction: () => void;
}

export const Header: React.FC<HeaderProps> = ({ hasResult, onPrimaryAction }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#1f2b5b] whitespace-nowrap shrink-0"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span>HeartCast</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#assessment"
            className="hover:text-[#1f2b5b] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Assessment
          </a>
          <a
            href="#risk-tiers"
            className="hover:text-[#1f2b5b] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Risk Tiers
          </a>
          <a
            href="#methodology"
            className="hover:text-[#1f2b5b] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Methodology
          </a>
          <a
            href="#disclaimer"
            className="hover:text-[#1f2b5b] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Disclaimer
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="rounded-lg bg-[#1f2b5b] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#172147] focus-visible:outline-2 focus-visible:outline-[#1f2b5b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasResult ? 'New Assessment' : 'Start Assessment'}
          </button>
        </div>
      </div>
    </header>
  );
};
