/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Activity, CloudRain, Database } from 'lucide-react';
import { Sidebar, NAV_ITEMS } from './components/Sidebar';
import { Header } from './components/Header';
import { ApiConfigModal } from './components/ApiConfigModal';
import { StagePlaceholder } from './components/StagePlaceholder';
import { OverviewPage } from './pages/OverviewPage';
import { FloodPredictionPage } from './pages/FloodPredictionPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AboutProjectPage } from './pages/AboutProjectPage';
import {
  FormValues,
  FormValidationErrors,
  PredictionResponse,
  ApiErrorDetails,
  NavSectionId,
  BackendHealthState,
} from './types/prediction';
import {
  predictFloodRisk,
  checkBackendHealth,
  DEFAULT_API_URL,
} from './services/floodPredictionApi';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Preserved Flood Prediction state
  const [formValues, setFormValues] = useState<FormValues>({
    rainfall_mm: '',
    humidity_pct: '',
    river_level_m: '',
  });
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [apiError, setApiError] = useState<ApiErrorDetails | null>(null);
  const [lastQueriedAt, setLastQueriedAt] = useState<string | null>(null);
  const [apiEndpoint, setApiEndpoint] = useState<string>(DEFAULT_API_URL);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);

  // Optional live FastAPI /health status
  const [healthState, setHealthState] = useState<BackendHealthState>({
    status: 'idle',
    checkedAt: null,
  });

  const handleFieldChange = (field: keyof FormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleApplyPreset = (presetValues: FormValues) => {
    setFormValues(presetValues);
    setErrors({});
    setApiError(null);
  };

  const validateForm = (): boolean => {
    const newErrors: FormValidationErrors = {};

    if (!formValues.rainfall_mm.trim()) {
      newErrors.rainfall_mm = 'Rainfall is required (enter 0 or greater).';
    } else {
      const val = Number(formValues.rainfall_mm);
      if (isNaN(val)) {
        newErrors.rainfall_mm = 'Please enter a valid numeric value for rainfall.';
      } else if (val < 0) {
        newErrors.rainfall_mm = 'Rainfall cannot be negative. Minimum value is 0 mm.';
      }
    }

    if (!formValues.humidity_pct.trim()) {
      newErrors.humidity_pct = 'Humidity is required (range 0 to 100%).';
    } else {
      const val = Number(formValues.humidity_pct);
      if (isNaN(val)) {
        newErrors.humidity_pct = 'Please enter a valid numeric value for humidity.';
      } else if (val < 0 || val > 100) {
        newErrors.humidity_pct = 'Humidity must be between 0% and 100%.';
      }
    }

    if (!formValues.river_level_m.trim()) {
      newErrors.river_level_m = 'River level is required (enter 0 or greater).';
    } else {
      const val = Number(formValues.river_level_m);
      if (isNaN(val)) {
        newErrors.river_level_m = 'Please enter a valid numeric value for river level.';
      } else if (val < 0) {
        newErrors.river_level_m = 'River level cannot be negative. Minimum value is 0 m.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setApiError(null);

    try {
      const predictionData = await predictFloodRisk(
        {
          rainfall_mm: Number(formValues.rainfall_mm),
          humidity_pct: Number(formValues.humidity_pct),
          river_level_m: Number(formValues.river_level_m),
        },
        apiEndpoint
      );
      setResult(predictionData);
      setLastQueriedAt(new Date().toLocaleTimeString());
      setApiError(null);
      setHealthState({
        status: 'connected',
        checkedAt: new Date().toLocaleTimeString(),
        detail: 'Prediction response received from FastAPI',
      });
    } catch (err: unknown) {
      setApiError(err as ApiErrorDetails);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormValues({
      rainfall_mm: '',
      humidity_pct: '',
      river_level_m: '',
    });
    setErrors({});
    setResult(null);
    setApiError(null);
    setLastQueriedAt(null);
  };

  const handleCheckHealth = async () => {
    setHealthState({
      status: 'checking',
      checkedAt: null,
      detail: 'Querying FastAPI /health...',
    });

    const health = await checkBackendHealth(apiEndpoint);
    const now = new Date().toLocaleTimeString();

    if (health.ok) {
      setHealthState({
        status: 'connected',
        checkedAt: now,
        detail: `Model loaded · Checked at ${now}`,
      });
    } else {
      setHealthState({
        status: 'unreachable',
        checkedAt: now,
        detail: health.detail || 'FastAPI server unreachable',
      });
    }
  };

  const activeNavItem =
    NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#060D1A] text-slate-100 flex font-sans selection:bg-cyan-500/30 selection:text-cyan-100">
      {/* Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        apiEndpoint={apiEndpoint}
        onOpenApiSettings={() => setIsConfigModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          sectionTitle={activeNavItem.label}
          activeSection={activeSection}
          onNavigate={setActiveSection}
          onOpenApiSettings={() => setIsConfigModalOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          apiEndpoint={apiEndpoint}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'overview' && (
            <OverviewPage
              apiEndpoint={apiEndpoint}
              healthState={healthState}
              lastResult={result}
              lastQueriedAt={lastQueriedAt}
              onCheckHealth={handleCheckHealth}
              onNavigate={setActiveSection}
              onOpenApiSettings={() => setIsConfigModalOpen(true)}
            />
          )}

          {activeSection === 'prediction' && (
            <FloodPredictionPage
              formValues={formValues}
              errors={errors}
              isLoading={isLoading}
              result={result}
              apiError={apiError}
              lastQueriedAt={lastQueriedAt}
              apiEndpoint={apiEndpoint}
              onFieldChange={handleFieldChange}
              onSubmit={handleSubmit}
              onReset={handleReset}
              onApplyPreset={handleApplyPreset}
              onDismissError={() => setApiError(null)}
              onOpenApiSettings={() => setIsConfigModalOpen(true)}
            />
          )}

          {activeSection === 'weather' && (
            <StagePlaceholder
              title="Weather Monitoring"
              stageLabel="Scheduled Upgrade Module · Stage 2"
              description="This section is reserved for live atmospheric telemetry and meteorological station feeds. Weather APIs and maps will be integrated in an upcoming stage without altering the core prediction model."
              icon={CloudRain}
              onNavigate={setActiveSection}
              plannedItems={[
                {
                  heading: 'Precipitation Feeds',
                  detail: 'Connect external meteorological rainfall feeds mapped directly to rainfall_mm.',
                },
                {
                  heading: 'Atmospheric Humidity',
                  detail: 'Track relative humidity percentage (humidity_pct) across monitored stations.',
                },
                {
                  heading: 'One-Click Inference',
                  detail: 'Pass live station weather readings directly into the Flood Prediction form.',
                },
              ]}
            />
          )}

          {activeSection === 'analytics' && (
            <AnalyticsPage apiEndpoint={apiEndpoint} />
          )}

          {activeSection === 'historical' && (
            <StagePlaceholder
              title="Historical Data"
              stageLabel="Scheduled Upgrade Module · Stage 4"
              description="This section will provide searchable, station-filterable access to flood_rainfall_dataset.csv (4,000 records spanning 2015-01-01 to 2024-12-30 across Station_01 through Station_10)."
              icon={Database}
              onNavigate={setActiveSection}
              plannedItems={[
                {
                  heading: 'Dataset Schema',
                  detail: 'Columns: date, station_id, rainfall_mm, humidity_pct, river_level_m, flood_risk_label.',
                },
                {
                  heading: 'Station Filtering',
                  detail: 'Filter historical observations across all 10 hydrological gauging stations.',
                },
                {
                  heading: 'Replay to Predictor',
                  detail: 'Load any historical observation row into the Flood Prediction workspace.',
                },
              ]}
            />
          )}

          {activeSection === 'about' && <AboutProjectPage />}
        </main>

        {/* Footer */}
        <footer className="w-full border-t border-[#172847] bg-[#081224] py-5 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold text-slate-200">
                FloodSense Academic Research System
              </span>
              <span aria-hidden="true">·</span>
              <span>Data Science Capstone</span>
            </div>
            <div>Synthetic Dataset Prototype · FastAPI Inference Engine</div>
          </div>
        </footer>
      </div>

      {/* API Endpoint Configuration Modal */}
      <ApiConfigModal
        isOpen={isConfigModalOpen}
        currentEndpoint={apiEndpoint}
        onSave={(newUrl) => {
          setApiEndpoint(newUrl);
          setHealthState({ status: 'idle', checkedAt: null });
        }}
        onClose={() => setIsConfigModalOpen(false)}
      />
    </div>
  );
}
