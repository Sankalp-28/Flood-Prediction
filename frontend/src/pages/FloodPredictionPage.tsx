import React from 'react';
import { PredictionForm } from '../components/PredictionForm';
import { ResultPanel } from '../components/ResultPanel';
import { ErrorAlert } from '../components/ErrorAlert';
import { Disclaimer } from '../components/Disclaimer';
import {
  ApiErrorDetails,
  FormValidationErrors,
  FormValues,
  PredictionResponse,
} from '../types/prediction';

interface FloodPredictionPageProps {
  formValues: FormValues;
  errors: FormValidationErrors;
  isLoading: boolean;
  result: PredictionResponse | null;
  apiError: ApiErrorDetails | null;
  lastQueriedAt: string | null;
  apiEndpoint: string;
  onFieldChange: (field: keyof FormValues, value: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
  onReset: () => void;
  onApplyPreset: (presetValues: FormValues) => void;
  onDismissError: () => void;
  onOpenApiSettings: () => void;
}

export const FloodPredictionPage: React.FC<FloodPredictionPageProps> = ({
  formValues,
  errors,
  isLoading,
  result,
  apiError,
  lastQueriedAt,
  apiEndpoint,
  onFieldChange,
  onSubmit,
  onReset,
  onApplyPreset,
  onDismissError,
  onOpenApiSettings,
}) => {
  return (
    <div className="space-y-6">
      {/* Page Title */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-cyan-400 mb-1">
            Real-Time FastAPI Classification
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Flood Risk Prediction
          </h1>
          <p className="mt-1.5 text-sm text-slate-300 max-w-2xl leading-relaxed">
            Enter observation telemetry for rainfall, atmospheric humidity, and river level to evaluate real-time flood risk probability via the FastAPI service.
          </p>
        </div>
      </section>

      {/* Global Error Notice if API fails */}
      {apiError && (
        <ErrorAlert
          error={apiError}
          apiEndpoint={apiEndpoint}
          onRetry={() => onSubmit()}
          onDismiss={onDismissError}
        />
      )}

      {/* Two-Column Workspace Preserving Original Prediction Layout */}
      <div id="predictor-section" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-5 bg-[#0D192E] rounded-xl border border-[#1B2F52] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#172847]">
            <div>
              <h2 className="text-base font-bold text-white">Environmental Observations</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Enter hydrological measurement parameters
              </p>
            </div>
            <span className="text-xs font-mono text-slate-300 bg-[#081224] px-2.5 py-1 rounded-md border border-[#1E355E] shrink-0">
              3 Features
            </span>
          </div>

          <PredictionForm
            formValues={formValues}
            errors={errors}
            isLoading={isLoading}
            onChange={onFieldChange}
            onSubmit={onSubmit}
            onReset={onReset}
            onApplyPreset={onApplyPreset}
          />

          <div className="mt-6 pt-5 border-t border-[#172847]">
            <Disclaimer />
          </div>
        </div>

        {/* Right Column: Classification Outcome */}
        <div className="lg:col-span-7 bg-[#0D192E] rounded-xl border border-[#1B2F52] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#172847]">
            <div>
              <h2 className="text-base font-bold text-white">Classification Outcome</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time prediction returned by FastAPI
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Endpoint:</span>
              <button
                type="button"
                onClick={onOpenApiSettings}
                className="text-xs font-mono text-cyan-300 bg-[#081224] hover:bg-[#11203B] px-2.5 py-1 rounded-md border border-[#1E355E] transition-colors cursor-pointer"
              >
                {apiEndpoint.replace(/^https?:\/\//, '')}
              </button>
            </div>
          </div>

          <ResultPanel
            result={result}
            isLoading={isLoading}
            lastQueriedAt={lastQueriedAt}
            apiEndpoint={apiEndpoint}
          />
        </div>
      </div>
    </div>
  );
};
