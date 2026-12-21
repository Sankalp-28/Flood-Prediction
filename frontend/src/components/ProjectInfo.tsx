import React from 'react';
import { CloudRain, Droplets, Waves, Server, BookOpen, Layers } from 'lucide-react';

export const ProjectInfo: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Parameters Reference */}
      <section id="parameters-guide" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white">Input Feature Definitions</h2>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
          The trained flood classification model in{' '}
          <code className="font-mono text-cyan-300">backend/flood_model.joblib</code> evaluates
          three continuous hydrological variables to classify flood risk:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl border border-[#1B2F52] bg-[#0D192E] hover:border-cyan-500/40 transition-colors">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm mb-1.5">
              <CloudRain className="w-4 h-4" />
              <span>Rainfall (mm)</span>
            </div>
            <div className="text-xs font-mono text-slate-400 mb-2.5">
              Key: rainfall_mm · Min: 0
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Precipitation volume measured over the meteorological monitoring window. High precipitation directly drives catchment runoff.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-[#1B2F52] bg-[#0D192E] hover:border-cyan-500/40 transition-colors">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm mb-1.5">
              <Droplets className="w-4 h-4" />
              <span>Humidity (%)</span>
            </div>
            <div className="text-xs font-mono text-slate-400 mb-2.5">
              Key: humidity_pct · Range: 0–100
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Relative humidity of the surrounding air mass. Elevated humidity suppresses evaporation and accelerates soil moisture saturation.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-[#1B2F52] bg-[#0D192E] hover:border-cyan-500/40 transition-colors">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm mb-1.5">
              <Waves className="w-4 h-4" />
              <span>River Level (m)</span>
            </div>
            <div className="text-xs font-mono text-slate-400 mb-2.5">
              Key: river_level_m · Min: 0
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Water surface height at the baseline hydrometric gauging station. Approaching cresting capacity triggers downstream flood alerts.
            </p>
          </div>
        </div>
      </section>

      {/* Backend API Specification */}
      <section id="api-specification" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Server className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white">FastAPI Connection &amp; Request Architecture</h2>
        </div>

        <div className="rounded-xl border border-[#1B2F52] bg-[#0D192E] overflow-hidden">
          <div className="p-5 border-b border-[#172847] bg-[#091326]">
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-white">API Request Code Location:</strong> All client-side fetch requests, payload serialization, and error handling are encapsulated inside{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#071020] text-cyan-300 font-mono border border-[#1E355E]">
                src/services/floodPredictionApi.ts
              </code>{' '}
              and communicate directly with FastAPI in{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#071020] text-cyan-300 font-mono border border-[#1E355E]">
                backend/main.py
              </code>
              .
            </p>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Outbound Request Specification
              </div>
              <div className="bg-[#050B16] border border-[#172847] text-slate-200 font-mono text-xs p-4 rounded-lg overflow-x-auto leading-relaxed">
                <span className="text-cyan-400 font-semibold">POST</span> http://127.0.0.1:8000/predict
                <br />
                <span className="text-slate-400">Content-Type: application/json</span>
                <br />
                <br />
                &#123;
                <br />
                &nbsp;&nbsp;<span className="text-cyan-300">&quot;rainfall_mm&quot;</span>: 125.4,
                <br />
                &nbsp;&nbsp;<span className="text-cyan-300">&quot;humidity_pct&quot;</span>: 88.0,
                <br />
                &nbsp;&nbsp;<span className="text-cyan-300">&quot;river_level_m&quot;</span>: 3.82
                <br />
                &#125;
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Inbound Response Contract
              </div>
              <div className="bg-[#050B16] border border-[#172847] text-slate-200 font-mono text-xs p-4 rounded-lg overflow-x-auto leading-relaxed">
                <span className="text-emerald-400 font-semibold">HTTP/1.1 200 OK</span>
                <br />
                <span className="text-slate-400">Content-Type: application/json</span>
                <br />
                <br />
                &#123;
                <br />
                &nbsp;&nbsp;<span className="text-cyan-300">&quot;prediction&quot;</span>: 1,
                <br />
                &nbsp;&nbsp;<span className="text-cyan-300">&quot;risk_label&quot;</span>:{' '}
                <span className="text-amber-300">&quot;High Risk&quot;</span>,
                <br />
                &nbsp;&nbsp;<span className="text-cyan-300">&quot;probability_label_1&quot;</span>: 0.8942
                <br />
                &#125;
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dataset & Project Context */}
      <section id="project-notes" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-white">Dataset &amp; Project Context</h2>
        </div>
        <div className="rounded-xl border border-[#1B2F52] bg-[#0D192E] p-5 space-y-3">
          <p className="text-sm text-slate-300 leading-relaxed">
            FloodSense is an academic data science system designed for interactive flood-risk classification via a Python FastAPI inference service backed by a pre-trained scikit-learn estimator (<code className="font-mono text-cyan-300">flood_model.joblib</code>).
          </p>
          <div className="pt-3 border-t border-[#172847] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block">Dataset File</span>
              <span className="font-mono text-slate-100 mt-0.5 block">flood_rainfall_dataset.csv</span>
            </div>
            <div>
              <span className="text-slate-400 block">Coverage &amp; Stations</span>
              <span className="font-mono text-slate-100 mt-0.5 block tabular-nums">
                4,000 rows · 10 stations (2015–2024)
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Class Distribution</span>
              <span className="font-mono text-slate-100 mt-0.5 block tabular-nums">
                3,627 Baseline (0) · 373 High Risk (1)
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
