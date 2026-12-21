import React from 'react';
import { ArrowRight } from 'lucide-react';
import { NavSectionId } from '../types/prediction';

interface StagePlaceholderProps {
  title: string;
  stageLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  plannedItems: {
    heading: string;
    detail: string;
  }[];
  onNavigate: (section: NavSectionId) => void;
}

export const StagePlaceholder: React.FC<StagePlaceholderProps> = ({
  title,
  stageLabel,
  description,
  icon: Icon,
  plannedItems,
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-[#0D192E] border border-[#1B2F52] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#172847]">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/12 border border-cyan-400/25 flex items-center justify-center text-cyan-400 shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-medium text-cyan-400 mb-1">
                {stageLabel}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {title}
              </h1>
              <p className="mt-2 text-sm text-slate-300 max-w-2xl leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {plannedItems.map((item) => (
            <div
              key={item.heading}
              className="p-4 rounded-xl border border-[#172847] bg-[#081224]"
            >
              <h2 className="text-sm font-semibold text-white">{item.heading}</h2>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-[#172847] flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            No placeholder charts or simulated metrics are displayed here before live integration.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('prediction')}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors duration-150 cursor-pointer"
            >
              <span>Open Flood Prediction</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="min-h-[40px] inline-flex items-center px-4 py-2 rounded-lg border border-[#1E355E] bg-[#081224] hover:bg-[#11203B] text-slate-200 text-xs font-medium transition-colors duration-150 cursor-pointer"
            >
              Back to Overview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
