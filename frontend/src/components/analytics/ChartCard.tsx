import React from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface ChartCardProps {
  title: string;
  subtitle: string;
  controls?: React.ReactNode;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  controls,
  isLoading = false,
  error = null,
  onRetry,
  footer,
  children,
}) => {
  return (
    <section className="bg-[#0D192E] border border-[#1B2F52] hover:border-cyan-500/35 rounded-xl p-5 sm:p-6 transition-colors duration-150 flex flex-col justify-between gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#172847]">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-white">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{subtitle}</p>
        </div>
        {controls && <div className="flex flex-wrap items-center gap-2 shrink-0">{controls}</div>}
      </div>

      {/* Body */}
      <div className="relative min-h-[280px] w-full flex flex-col justify-center">
        {isLoading ? (
          <div className="h-[280px] flex flex-col items-center justify-center gap-2.5 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
            <span className="text-xs">Loading dataset metrics from FastAPI...</span>
          </div>
        ) : error ? (
          <div className="h-[280px] flex flex-col items-center justify-center text-center px-4 gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-400">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-rose-200">{error}</p>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#081224] hover:bg-[#11203B] border border-[#1E355E] text-xs font-medium text-cyan-300 transition-colors cursor-pointer"
              >
                Retry Query
              </button>
            )}
          </div>
        ) : (
          children
        )}
      </div>

      {/* Optional Footer */}
      {footer && (
        <div className="pt-3 border-t border-[#172847] text-xs text-slate-400">
          {footer}
        </div>
      )}
    </section>
  );
};
