import React from 'react';
import {
  Activity,
  Server,
  Sliders,
  Database,
  ArrowRight,
  ShieldAlert,
  CloudRain,
  BarChart3,
  BookOpen,
  Settings2,
} from 'lucide-react';
import { SummaryCard } from '../components/SummaryCard';
import { Disclaimer } from '../components/Disclaimer';
import {
  BackendHealthState,
  NavSectionId,
  PredictionResponse,
} from '../types/prediction';

interface OverviewPageProps {
  apiEndpoint: string;
  healthState: BackendHealthState;
  lastResult: PredictionResponse | null;
  lastQueriedAt: string | null;
  onCheckHealth: () => void;
  onNavigate: (section: NavSectionId) => void;
  onOpenApiSettings: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  apiEndpoint,
  healthState,
  lastResult,
  lastQueriedAt,
  onCheckHealth,
  onNavigate,
  onOpenApiSettings,
}) => {
  const healthValue =
    healthState.status === 'connected'
      ? 'Connected'
      : healthState.status === 'checking'
      ? 'Checking...'
      : healthState.status === 'unreachable'
      ? 'Unreachable'
      : 'Not Checked';

  const healthTone =
    healthState.status === 'connected'
      ? 'emerald'
      : healthState.status === 'unreachable'
      ? 'rose'
      : 'cyan';

  const healthSubtitle =
    healthState.detail ||
    `Endpoint: ${apiEndpoint.replace(/^https?:\/\//, '')}`;

  const lastResultValue = lastResult
    ? lastResult.risk_label || `Class ${String(lastResult.prediction)}`
    : 'Awaiting Query';

  const lastResultTone = !lastResult
    ? 'slate'
    : String(lastResult.risk_label).toLowerCase().includes('high') ||
      String(lastResult.prediction) === '1'
    ? 'rose'
    : 'emerald';

  const lastResultSubtitle = lastResult
    ? typeof lastResult.probability_label_1 === 'number'
      ? `P(1) = ${(lastResult.probability_label_1 * 100).toFixed(1)}% · ${lastQueriedAt || 'Recent'}`
      : `Class ${String(lastResult.prediction)} · ${lastQueriedAt || 'Recent'}`
    : 'Run a prediction against FastAPI';

  const modules: {
    id: NavSectionId;
    title: string;
    summary: string;
    status: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'prediction',
      title: 'Flood Prediction',
      summary: 'Submit rainfall, humidity, and river level telemetry to FastAPI POST /predict.',
      status: 'Active',
      icon: ShieldAlert,
    },
    {
      id: 'weather',
      title: 'Weather Monitoring',
      summary: 'Live meteorological feed integration scheduled for Stage 2.',
      status: 'Stage 2',
      icon: CloudRain,
    },
    {
      id: 'analytics',
      title: 'Analytics',
      summary: 'Dataset-powered rainfall trends, station comparisons, feature importance, and model metrics.',
      status: 'Active',
      icon: BarChart3,
    },
    {
      id: 'historical',
      title: 'Historical Data',
      summary: 'Searchable archive for the 4,000-record station dataset scheduled for Stage 4.',
      status: 'Stage 4',
      icon: Database,
    },
    {
      id: 'about',
      title: 'About Project',
      summary: 'Model input specifications, FastAPI contract, and academic documentation.',
      status: 'Reference',
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Overview Hero Banner */}
      <section className="bg-[#0D192E] border border-[#1B2F52] rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-cyan-400 mb-2">
            FloodSense Hydrological Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Flood Monitoring &amp; Risk Prediction Overview
          </h1>
          <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
            Central workspace for real-time machine learning flood-risk classification powered by your FastAPI backend (<code className="font-mono text-cyan-300">backend/main.py</code>) and pre-trained estimator (<code className="font-mono text-cyan-300">flood_model.joblib</code>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('prediction')}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span>Open Flood Prediction</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenApiSettings}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#1E355E] bg-[#081224] hover:bg-[#11203B] text-slate-200 text-sm font-medium transition-colors duration-150 cursor-pointer"
          >
            <Settings2 className="w-4 h-4 text-cyan-400" />
            <span>Configure API</span>
          </button>
        </div>
      </section>

      {/* Summary Cards Grid (Zero Fake Metrics) */}
      <section aria-label="System summary">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <SummaryCard
            title="FastAPI Service"
            value={healthValue}
            subtitle={healthSubtitle}
            icon={Server}
            accentTone={healthTone}
            action={{
              label: healthState.status === 'checking' ? 'Checking...' : 'Check Health',
              onClick: onCheckHealth,
              disabled: healthState.status === 'checking',
            }}
          />

          <SummaryCard
            title="Latest Session Prediction"
            value={lastResultValue}
            subtitle={lastResultSubtitle}
            icon={Activity}
            accentTone={lastResultTone}
            action={{
              label: 'Predict',
              onClick: () => onNavigate('prediction'),
            }}
          />

          <SummaryCard
            title="Model Input Features"
            value="3 Features"
            subtitle="rainfall_mm · humidity_pct · river_level_m"
            icon={Sliders}
            accentTone="blue"
            action={{
              label: 'View Spec',
              onClick: () => onNavigate('about'),
            }}
          />

          <SummaryCard
            title="Reference Dataset"
            value="4,000 Rows"
            subtitle="10 stations · 2015–2024 · 373 flood labels"
            icon={Database}
            accentTone="cyan"
            action={{
              label: 'Dataset Info',
              onClick: () => onNavigate('historical'),
            }}
          />
        </div>
      </section>

      {/* Lower Two-Column Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Functional Module Directory */}
        <div className="lg:col-span-7 bg-[#0D192E] border border-[#1B2F52] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#172847] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white">Dashboard Modules</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Navigate between active inference and upcoming upgrade stages
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#172847]">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate(mod.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#11203B]/70 transition-colors duration-150 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400/60"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#081224] border border-[#1E355E] flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                          {mod.title}
                        </span>
                        <span className="text-xs text-slate-500" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            mod.status === 'Active' ? 'text-cyan-400' : 'text-slate-400'
                          }`}
                        >
                          {mod.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        {mod.summary}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 shrink-0 transition-colors" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Backend Connection & Academic Note */}
        <div className="lg:col-span-5 bg-[#0D192E] border border-[#1B2F52] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-4 border-b border-[#172847]">
            <h2 className="text-base font-bold text-white">FastAPI Backend Connection</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Predictions are served live without client-side mocks
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-[#081224] border border-[#172847] space-y-1">
              <span className="text-slate-400 block">Configured Inference Endpoint</span>
              <code className="font-mono text-cyan-300 break-all block">{apiEndpoint}</code>
            </div>

            <div className="p-3.5 rounded-lg bg-[#081224] border border-[#172847] space-y-1.5">
              <span className="text-slate-400 block">Run Local Backend</span>
              <code className="font-mono text-[11px] text-slate-200 block overflow-x-auto">
                uvicorn main:app --reload --host 127.0.0.1 --port 8000
              </code>
            </div>
          </div>

          <Disclaimer />
        </div>
      </section>
    </div>
  );
};
