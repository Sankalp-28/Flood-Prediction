import React from 'react';
import { Info } from 'lucide-react';

export const Disclaimer: React.FC = () => {
  return (
    <div className="rounded-lg border border-[#1B2F52] bg-[#0A1529] px-4 py-3 text-xs text-slate-300 flex items-start gap-2.5">
      <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-white">Academic Disclaimer:</strong>{' '}
        Educational prototype using a synthetic dataset. Not an official flood-warning service.
      </p>
    </div>
  );
};
