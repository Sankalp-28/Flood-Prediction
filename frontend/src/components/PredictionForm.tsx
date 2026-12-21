import React from 'react';
import {
  CloudRain,
  Droplets,
  Waves,
  Loader2,
  RotateCcw,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import { FormValues, FormValidationErrors } from '../types/prediction';

interface PredictionFormProps {
  formValues: FormValues;
  errors: FormValidationErrors;
  isLoading: boolean;
  onChange: (field: keyof FormValues, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
  onApplyPreset: (values: FormValues) => void;
}

export const PredictionForm: React.FC<PredictionFormProps> = ({
  formValues,
  errors,
  isLoading,
  onChange,
  onSubmit,
  onReset,
  onApplyPreset,
}) => {
  const presets = [
    {
      label: 'Dry Baseline',
      values: { rainfall_mm: '4.5', humidity_pct: '42', river_level_m: '0.85' },
    },
    {
      label: 'Moderate Surge',
      values: { rainfall_mm: '65.0', humidity_pct: '78', river_level_m: '2.40' },
    },
    {
      label: 'Severe Monsoon',
      values: { rainfall_mm: '190.0', humidity_pct: '94', river_level_m: '5.20' },
    },
  ];

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {/* Quick Presets */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            Quick Test Presets
          </span>
          <span className="text-xs text-slate-400">Populates inputs for testing</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isLoading}
              onClick={() => onApplyPreset(preset.values)}
              className="text-left px-3 py-2.5 rounded-lg border border-[#1E355E] bg-[#081224] hover:bg-[#10213F] hover:border-cyan-400/50 transition-all duration-150 group disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
            >
              <span className="font-medium text-xs text-slate-100 group-hover:text-cyan-300 block transition-colors">
                {preset.label}
              </span>
              <span className="text-[11px] text-slate-400 font-mono tabular-nums block mt-0.5">
                {preset.values.rainfall_mm}mm · {preset.values.humidity_pct}% · {preset.values.river_level_m}m
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {/* Field 1: Rainfall */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="rainfall_mm"
              className="text-sm font-semibold text-slate-100 flex items-center gap-2"
            >
              <CloudRain className="w-4 h-4 text-cyan-400" />
              1. Rainfall (mm)
            </label>
            <span className="text-xs font-mono text-slate-400">Min: 0 mm</span>
          </div>
          <div className="relative">
            <input
              id="rainfall_mm"
              name="rainfall_mm"
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 85.5"
              value={formValues.rainfall_mm}
              onChange={(e) => onChange('rainfall_mm', e.target.value)}
              disabled={isLoading}
              className={`w-full px-4 py-2.5 pr-12 rounded-lg border bg-[#071020] text-slate-100 placeholder:text-slate-500 text-sm font-mono tabular-nums transition-colors focus:outline-none focus:ring-2 disabled:bg-[#091326] disabled:text-slate-500 ${
                errors.rainfall_mm
                  ? 'border-rose-500/70 focus:ring-rose-500/30 focus:border-rose-400'
                  : 'border-[#1E355E] focus:ring-cyan-500/30 focus:border-cyan-400'
              }`}
            />
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-mono text-slate-400">
              mm
            </div>
          </div>
          {errors.rainfall_mm ? (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">{errors.rainfall_mm}</p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              Cumulative precipitation depth measured in millimeters over observation window.
            </p>
          )}
        </div>

        {/* Field 2: Humidity */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="humidity_pct"
              className="text-sm font-semibold text-slate-100 flex items-center gap-2"
            >
              <Droplets className="w-4 h-4 text-cyan-400" />
              2. Humidity (%)
            </label>
            <span className="text-xs font-mono text-slate-400">Range: 0% – 100%</span>
          </div>
          <div className="relative">
            <input
              id="humidity_pct"
              name="humidity_pct"
              type="number"
              min="0"
              max="100"
              step="any"
              placeholder="e.g. 82.0"
              value={formValues.humidity_pct}
              onChange={(e) => onChange('humidity_pct', e.target.value)}
              disabled={isLoading}
              className={`w-full px-4 py-2.5 pr-12 rounded-lg border bg-[#071020] text-slate-100 placeholder:text-slate-500 text-sm font-mono tabular-nums transition-colors focus:outline-none focus:ring-2 disabled:bg-[#091326] disabled:text-slate-500 ${
                errors.humidity_pct
                  ? 'border-rose-500/70 focus:ring-rose-500/30 focus:border-rose-400'
                  : 'border-[#1E355E] focus:ring-cyan-500/30 focus:border-cyan-400'
              }`}
            />
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-mono text-slate-400">
              %
            </div>
          </div>
          {errors.humidity_pct ? (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">{errors.humidity_pct}</p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              Relative atmospheric moisture saturation percentage at station altitude.
            </p>
          )}
        </div>

        {/* Field 3: River Level */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="river_level_m"
              className="text-sm font-semibold text-slate-100 flex items-center gap-2"
            >
              <Waves className="w-4 h-4 text-cyan-400" />
              3. River Level (m)
            </label>
            <span className="text-xs font-mono text-slate-400">Min: 0 m</span>
          </div>
          <div className="relative">
            <input
              id="river_level_m"
              name="river_level_m"
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 3.45"
              value={formValues.river_level_m}
              onChange={(e) => onChange('river_level_m', e.target.value)}
              disabled={isLoading}
              className={`w-full px-4 py-2.5 pr-12 rounded-lg border bg-[#071020] text-slate-100 placeholder:text-slate-500 text-sm font-mono tabular-nums transition-colors focus:outline-none focus:ring-2 disabled:bg-[#091326] disabled:text-slate-500 ${
                errors.river_level_m
                  ? 'border-rose-500/70 focus:ring-rose-500/30 focus:border-rose-400'
                  : 'border-[#1E355E] focus:ring-cyan-500/30 focus:border-cyan-400'
              }`}
            />
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-mono text-slate-400">
              m
            </div>
          </div>
          {errors.river_level_m ? (
            <p className="mt-1.5 text-xs text-rose-400 font-medium">{errors.river_level_m}</p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-400">
              Hydrological gauge height above channel datum recorded in meters.
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all duration-150 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
              <span>Predicting Flood Risk...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Predict Flood Risk</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={isLoading}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1E355E] bg-[#081224] hover:bg-[#11203B] text-slate-200 font-medium text-sm transition-colors duration-150 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          <span>Clear / Reset</span>
        </button>
      </div>
    </form>
  );
};
