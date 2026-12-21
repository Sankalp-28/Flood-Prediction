import React from 'react';

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentTone?: 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'slate';
  action?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accentTone = 'cyan',
  action,
}) => {
  const iconToneClasses: Record<NonNullable<SummaryCardProps['accentTone']>, string> = {
    blue: 'bg-blue-500/12 text-blue-400 border-blue-400/25',
    cyan: 'bg-cyan-500/12 text-cyan-400 border-cyan-400/25',
    emerald: 'bg-emerald-500/12 text-emerald-400 border-emerald-400/25',
    amber: 'bg-amber-500/12 text-amber-400 border-amber-400/25',
    rose: 'bg-rose-500/12 text-rose-400 border-rose-400/25',
    slate: 'bg-slate-500/12 text-slate-300 border-slate-500/25',
  };

  return (
    <div className="bg-[#0D192E] border border-[#1B2F52] hover:border-cyan-500/40 rounded-xl p-5 transition-colors duration-150 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-400">
            {title}
          </div>
          <div className="mt-2 text-2xl font-bold tracking-tight text-white font-mono tabular-nums truncate">
            {value}
          </div>
        </div>
        <div
          className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${iconToneClasses[accentTone]}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="pt-3 border-t border-[#172847] flex items-center justify-between gap-3">
        <p className="text-xs text-slate-400 leading-relaxed truncate" title={subtitle}>
          {subtitle}
        </p>
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            disabled={action.disabled}
            className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 rounded"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
};
