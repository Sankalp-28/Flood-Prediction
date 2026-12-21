import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Code,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { PredictionResponse } from '../types/prediction';
import { DEFAULT_API_URL } from '../services/floodPredictionApi';

interface ResultPanelProps {
  result: PredictionResponse | null;
  isLoading: boolean;
  lastQueriedAt: string | null;
  apiEndpoint?: string;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  result,
  isLoading,
  lastQueriedAt,
  apiEndpoint = DEFAULT_API_URL,
}) => {
  const [showRawJson, setShowRawJson] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-[360px] flex flex-col items-center justify-center p-8 rounded-xl border border-cyan-500/30 bg-[#081224] text-center">
        <div className="w-12 h-12 rounded-xl bg-cyan-500/12 border border-cyan-400/30 text-cyan-400 flex items-center justify-center mb-4">
          <Activity className="w-6 h-6 animate-spin" />
        </div>
        <h3 className="text-base font-semibold text-white">Processing Observation Telemetry</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">
          Sending payload to{' '}
          <span className="font-mono text-cyan-300 break-all">{apiEndpoint}</span> and
          executing classification model...
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-[360px] flex flex-col items-center justify-center p-8 rounded-xl border border-dashed border-[#1E355E] bg-[#081224]/70 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#0D192E] border border-[#1B2F52] text-cyan-400/80 flex items-center justify-center mb-4">
          <Activity className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-100">No Prediction Generated Yet</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">
          Enter rainfall, humidity, and river level observations in the form and click{' '}
          <strong className="text-slate-200">Predict Flood Risk</strong> to query the FastAPI
          classification model.
        </p>
        <div className="mt-6 text-xs font-mono text-slate-400 bg-[#0D192E] px-3 py-1.5 rounded-lg border border-[#1B2F52]">
          Target: POST /predict
        </div>
      </div>
    );
  }

  const riskLabelLower = String(result.risk_label || '').toLowerCase();
  const isHighRisk =
    riskLabelLower.includes('high') ||
    riskLabelLower.includes('severe') ||
    riskLabelLower.includes('critical') ||
    result.prediction === 1 ||
    result.prediction === '1';

  const isModerateRisk =
    riskLabelLower.includes('moderate') ||
    riskLabelLower.includes('medium') ||
    riskLabelLower.includes('warning') ||
    riskLabelLower.includes('elevated');

  const hasProbability =
    typeof result.probability_label_1 === 'number' && !isNaN(result.probability_label_1);
  const rawProb = hasProbability ? result.probability_label_1! : 0;
  const normalizedProb = rawProb <= 1.0 ? rawProb * 100 : rawProb;
  const clampedProb = Math.min(100, Math.max(0, normalizedProb));

  return (
    <div className="space-y-5">
      {/* Risk Assessment Banner */}
      <div
        className={`p-5 rounded-xl border transition-colors ${
          isHighRisk
            ? 'bg-rose-950/35 border-rose-500/40 text-rose-100'
            : isModerateRisk
            ? 'bg-amber-950/30 border-amber-500/40 text-amber-100'
            : 'bg-cyan-950/30 border-cyan-500/40 text-cyan-50'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`p-2.5 rounded-lg border mt-0.5 shrink-0 ${
                isHighRisk
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-400'
                  : isModerateRisk
                  ? 'bg-amber-500/15 border-amber-400/30 text-amber-400'
                  : 'bg-cyan-500/15 border-cyan-400/30 text-cyan-400'
              }`}
            >
              {isHighRisk ? (
                <ShieldAlert className="w-6 h-6" />
              ) : isModerateRisk ? (
                <AlertTriangle className="w-6 h-6" />
              ) : (
                <ShieldCheck className="w-6 h-6" />
              )}
            </div>
            <div>
              <span className="text-xs font-medium text-slate-300 block">
                Risk Classification
              </span>
              <h3 className="text-2xl font-bold tracking-tight mt-0.5 text-white">
                {result.risk_label || (isHighRisk ? 'High Risk' : 'Low Risk')}
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {isHighRisk
                  ? 'Hydrological metrics indicate elevated risk of inundation.'
                  : isModerateRisk
                  ? 'Marginal conditions detected; continued monitoring advised.'
                  : 'Observed variables remain within baseline hydrological thresholds.'}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-300 font-mono shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>FastAPI 200 OK</span>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Metric 1: Predicted Class */}
        <div className="p-4 rounded-xl border border-[#1B2F52] bg-[#081224]">
          <span className="text-xs font-medium text-slate-400 block">
            Predicted Class
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-white tabular-nums">
              {String(result.prediction)}
            </span>
            <span className="text-xs font-mono text-slate-400">
              {String(result.prediction) === '1'
                ? '(Flood / Positive)'
                : String(result.prediction) === '0'
                ? '(No Flood / Baseline)'
                : '(Model output)'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Discrete binary label produced by the trained model.
          </p>
        </div>

        {/* Metric 2: Class-1 Probability */}
        <div className="p-4 rounded-xl border border-[#1B2F52] bg-[#081224]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 block">
              Class-1 Probability
            </span>
            <span className="text-xs font-mono text-slate-400">P(Class = 1)</span>
          </div>

          {hasProbability ? (
            <div className="mt-2">
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-3xl font-bold font-mono text-white tabular-nums">
                  {clampedProb.toFixed(1)}%
                </span>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {result.probability_label_1?.toFixed(4)}
                </span>
              </div>
              <div className="w-full bg-[#13223E] rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isHighRisk
                      ? 'bg-rose-500'
                      : isModerateRisk
                      ? 'bg-amber-500'
                      : 'bg-cyan-400'
                  }`}
                  style={{ width: `${clampedProb}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                Confidence probability estimate returned by classifier.
              </p>
            </div>
          ) : (
            <div className="mt-2">
              <span className="text-sm font-mono text-slate-400 italic block">
                Not returned by endpoint
              </span>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                FastAPI did not include the optional{' '}
                <code className="font-mono text-cyan-300">probability_label_1</code> in the response.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Query Timestamp & Raw JSON Inspector */}
      <div className="rounded-xl border border-[#1B2F52] bg-[#081224] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#172847] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Response recorded at {lastQueriedAt || 'just now'}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowRawJson(!showRawJson)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            <Code className="w-3.5 h-3.5" />
            <span>{showRawJson ? 'Hide Raw JSON' : 'Inspect Raw JSON'}</span>
            {showRawJson ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
        {showRawJson && (
          <div className="p-4 bg-[#050B16] text-cyan-300 font-mono text-xs overflow-x-auto">
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
};
