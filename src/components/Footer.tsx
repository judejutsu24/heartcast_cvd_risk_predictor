import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 bg-[#1f2b5b] text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left">
        <p className="text-xs sm:text-sm text-slate-100">
          Copyright © 2025 Jude Tabuzo. All rights reserved.
        </p>
        <p className="text-xs text-slate-300">
          HeartCast · Framingham Heart Study Educational Risk Model
        </p>
      </div>
    </footer>
  );
};
