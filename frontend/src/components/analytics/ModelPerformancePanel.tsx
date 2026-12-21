import React from 'react';
import { Info } from 'lucide-react';
import { ChartCard } from './ChartCard';
import { ModelPerformanceResponse } from '../../types/analytics';

interface ModelPerformancePanelProps {
  data: ModelPerformanceResponse | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export const ModelPerformancePanel: React.FC<ModelPerformancePanelProps> = ({
  data,
  isLoading,
  error,
  onRetry,
}) => {
  const formatPct = (val?: number | null) =>
    typeof val === 'number' ? `${(val * 100).toFixed(2)}%` : 'N/A';

  const cm = data?.confusion_matrix;

  return (
    <ChartCard
      title="Model Evaluation Metrics"
      subtitle={
        data?.evaluation_scope
          ? `${data.evaluation_scope} · ${data.model_type}`
          : 'Evaluated using sklearn.metrics on flood_rainfall_dataset.csv'
      }
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Source: GET /analytics/model-performance</span>
          {data?.available && (
            <span className="font-mono tabular-nums text-slate-300">
              n = {data.sample_count.toLocaleString()} rows
            </span>
          )}
        </div>
      }
    >
      {!data || !data.available ? (
        <div className="p-5 rounded-lg bg-[#081224] border border-[#172847] text-xs text-slate-300 space-y-2">
          <div className="font-semibold text-white">Evaluation Unavailable</div>
          <p className="leading-relaxed text-slate-400">
            {data?.reason ||
              'No valid model evaluation metrics were returned by the FastAPI backend. Ensure flood_model.joblib and flood_rainfall_dataset.csv are accessible.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Classification Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Accuracy', value: formatPct(data.accuracy) },
              { label: 'Precision', value: formatPct(data.precision) },
              { label: 'Recall', value: formatPct(data.recall) },
              { label: 'F1 Score', value: formatPct(data.f1_score) },
            ].map((metric) => (
              <div
                key={metric.label}
                className="p-3.5 rounded-lg bg-[#081224] border border-[#172847]"
              >
                <span className="text-xs text-slate-400 block">{metric.label}</span>
                <span className="mt-1.5 text-xl font-bold font-mono tabular-nums text-white block">
                  {metric.value}
                </span>
              </div>
            ))}
          </div>

          {/* 2x2 Confusion Matrix */}
          {cm && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-200">
                Confusion Matrix (Actual vs. Predicted)
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5" />
                <div className="p-2.5 text-center font-mono text-slate-400 bg-[#081224] rounded-lg border border-[#172847]">
                  Pred: 0 (No Flood)
                </div>
                <div className="p-2.5 text-center font-mono text-slate-400 bg-[#081224] rounded-lg border border-[#172847]">
                  Pred: 1 (Flood)
                </div>

                <div className="p-3 flex items-center font-mono text-slate-400 bg-[#081224] rounded-lg border border-[#172847]">
                  Actual: 0
                </div>
                <div className="p-3 rounded-lg bg-cyan-950/35 border border-cyan-500/35 text-center">
                  <span className="text-[11px] text-cyan-300 block">True Negative</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {cm.true_negative.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#081224] border border-[#172847] text-center">
                  <span className="text-[11px] text-slate-400 block">False Positive</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-slate-200 mt-0.5 block">
                    {cm.false_positive.toLocaleString()}
                  </span>
                </div>

                <div className="p-3 flex items-center font-mono text-slate-400 bg-[#081224] rounded-lg border border-[#172847]">
                  Actual: 1
                </div>
                <div className="p-3 rounded-lg bg-[#081224] border border-[#172847] text-center">
                  <span className="text-[11px] text-slate-400 block">False Negative</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-slate-200 mt-0.5 block">
                    {cm.false_negative.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-500/40 text-center">
                  <span className="text-[11px] text-blue-300 block">True Positive</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-white mt-0.5 block">
                    {cm.true_positive.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Evaluation Scope Transparency Note */}
          {data.note && (
            <div className="p-3.5 rounded-lg bg-[#081224] border border-[#172847] flex items-start gap-2.5 text-xs text-slate-300">
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{data.note}</p>
            </div>
          )}
        </div>
      )}
    </ChartCard>
  );
};
