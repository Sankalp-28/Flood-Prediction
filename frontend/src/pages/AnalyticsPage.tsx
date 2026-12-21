import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  ShieldAlert,
  CloudRain,
  Waves,
  RefreshCw,
} from 'lucide-react';
import { SummaryCard } from '../components/SummaryCard';
import { ErrorAlert } from '../components/ErrorAlert';
import { MonthlyRainfallChart } from '../components/analytics/MonthlyRainfallChart';
import { RiskDistributionChart } from '../components/analytics/RiskDistributionChart';
import { RainfallTrendsChart } from '../components/analytics/RainfallTrendsChart';
import { StationRainfallChart } from '../components/analytics/StationRainfallChart';
import { FeatureImportanceChart } from '../components/analytics/FeatureImportanceChart';
import { ModelPerformancePanel } from '../components/analytics/ModelPerformancePanel';
import { analyticsApi } from '../services/analyticsApi';
import { ApiErrorDetails } from '../types/prediction';
import {
  AnalyticsOverviewResponse,
  FeatureImportanceResponse,
  ModelPerformanceResponse,
  MonthlyRainfallResponse,
  RainfallTrendsResponse,
  RiskDistributionResponse,
  StationRainfallResponse,
} from '../types/analytics';

interface AnalyticsPageProps {
  apiEndpoint: string;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ apiEndpoint }) => {
  // Global overview + connection error
  const [overview, setOverview] = useState<AnalyticsOverviewResponse | null>(null);
  const [globalError, setGlobalError] = useState<ApiErrorDetails | null>(null);
  const [isRefreshingAll, setIsRefreshingAll] = useState<boolean>(false);

  // Chart 1: Monthly Rainfall + Year filter
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyRainfallResponse | null>(null);
  const [monthlyLoading, setMonthlyLoading] = useState<boolean>(true);
  const [monthlyError, setMonthlyError] = useState<string | null>(null);

  // Chart 2: Flood Risk Distribution
  const [riskData, setRiskData] = useState<RiskDistributionResponse | null>(null);
  const [riskLoading, setRiskLoading] = useState<boolean>(true);
  const [riskError, setRiskError] = useState<string | null>(null);

  // Chart 3: Historical Rainfall Trends + Date range filter
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [trendsData, setTrendsData] = useState<RainfallTrendsResponse | null>(null);
  const [trendsLoading, setTrendsLoading] = useState<boolean>(true);
  const [trendsError, setTrendsError] = useState<string | null>(null);

  // Chart 4: Station-wise Rainfall + Station selector
  const [selectedStation, setSelectedStation] = useState<string | null>(null);
  const [stationData, setStationData] = useState<StationRainfallResponse | null>(null);
  const [stationLoading, setStationLoading] = useState<boolean>(true);
  const [stationError, setStationError] = useState<string | null>(null);

  // Chart 5: Feature Importance
  const [featureData, setFeatureData] = useState<FeatureImportanceResponse | null>(null);
  const [featureLoading, setFeatureLoading] = useState<boolean>(true);
  const [featureError, setFeatureError] = useState<string | null>(null);

  // Chart 6: Model Performance
  const [performanceData, setPerformanceData] = useState<ModelPerformanceResponse | null>(null);
  const [performanceLoading, setPerformanceLoading] = useState<boolean>(true);
  const [performanceError, setPerformanceError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      const res = await analyticsApi.getOverview(apiEndpoint);
      setOverview(res);
      setGlobalError(null);
      setStartDate((prev) => prev || res.date_min);
      setEndDate((prev) => prev || res.date_max);
    } catch (err: unknown) {
      setGlobalError(err as ApiErrorDetails);
    }
  }, [apiEndpoint]);

  const loadMonthly = useCallback(
    async (year: number | null) => {
      setMonthlyLoading(true);
      setMonthlyError(null);
      try {
        const res = await analyticsApi.getMonthlyRainfall(apiEndpoint, { year });
        setMonthlyData(res);
      } catch (err: unknown) {
        setMonthlyError((err as ApiErrorDetails)?.message || 'Failed to load monthly rainfall.');
      } finally {
        setMonthlyLoading(false);
      }
    },
    [apiEndpoint]
  );

  const loadRisk = useCallback(async () => {
    setRiskLoading(true);
    setRiskError(null);
    try {
      const res = await analyticsApi.getRiskDistribution(apiEndpoint);
      setRiskData(res);
    } catch (err: unknown) {
      setRiskError((err as ApiErrorDetails)?.message || 'Failed to load risk distribution.');
    } finally {
      setRiskLoading(false);
    }
  }, [apiEndpoint]);

  const loadTrends = useCallback(
    async (fromDate?: string, toDate?: string) => {
      setTrendsLoading(true);
      setTrendsError(null);
      try {
        const res = await analyticsApi.getRainfallTrends(apiEndpoint, {
          start_date: fromDate || undefined,
          end_date: toDate || undefined,
        });
        setTrendsData(res);
        if (!fromDate) setStartDate(res.min_date);
        if (!toDate) setEndDate(res.max_date);
      } catch (err: unknown) {
        setTrendsError((err as ApiErrorDetails)?.message || 'Failed to load rainfall trends.');
      } finally {
        setTrendsLoading(false);
      }
    },
    [apiEndpoint]
  );

  const loadStations = useCallback(
    async (stationId: string | null) => {
      setStationLoading(true);
      setStationError(null);
      try {
        const res = await analyticsApi.getStationRainfall(apiEndpoint, {
          station_id: stationId,
        });
        setStationData(res);
      } catch (err: unknown) {
        setStationError((err as ApiErrorDetails)?.message || 'Failed to load station rainfall.');
      } finally {
        setStationLoading(false);
      }
    },
    [apiEndpoint]
  );

  const loadFeatureImportance = useCallback(async () => {
    setFeatureLoading(true);
    setFeatureError(null);
    try {
      const res = await analyticsApi.getFeatureImportance(apiEndpoint);
      setFeatureData(res);
    } catch (err: unknown) {
      setFeatureError(
        (err as ApiErrorDetails)?.message || 'Failed to load feature importance.'
      );
    } finally {
      setFeatureLoading(false);
    }
  }, [apiEndpoint]);

  const loadPerformance = useCallback(async () => {
    setPerformanceLoading(true);
    setPerformanceError(null);
    try {
      const res = await analyticsApi.getModelPerformance(apiEndpoint);
      setPerformanceData(res);
    } catch (err: unknown) {
      setPerformanceError(
        (err as ApiErrorDetails)?.message || 'Failed to load model evaluation.'
      );
    } finally {
      setPerformanceLoading(false);
    }
  }, [apiEndpoint]);

  const loadAllAnalytics = useCallback(async () => {
    setIsRefreshingAll(true);
    await Promise.all([
      loadOverview(),
      loadMonthly(selectedYear),
      loadRisk(),
      loadTrends(startDate, endDate),
      loadStations(selectedStation),
      loadFeatureImportance(),
      loadPerformance(),
    ]);
    setIsRefreshingAll(false);
  }, [
    loadOverview,
    loadMonthly,
    loadRisk,
    loadTrends,
    loadStations,
    loadFeatureImportance,
    loadPerformance,
    selectedYear,
    startDate,
    endDate,
    selectedStation,
  ]);

  // Initial load when page opens or API endpoint changes
  useEffect(() => {
    loadOverview();
    loadMonthly(null);
    loadRisk();
    loadTrends();
    loadStations(null);
    loadFeatureImportance();
    loadPerformance();
  }, [
    apiEndpoint,
    loadOverview,
    loadMonthly,
    loadRisk,
    loadTrends,
    loadStations,
    loadFeatureImportance,
    loadPerformance,
  ]);

  const handleYearChange = (year: number | null) => {
    setSelectedYear(year);
    loadMonthly(year);
  };

  const handleDateRangeChange = (newStart: string, newEnd: string) => {
    setStartDate(newStart);
    setEndDate(newEnd);
    loadTrends(newStart, newEnd);
  };

  const handleSelectStation = (stationId: string | null) => {
    setSelectedStation(stationId);
    loadStations(stationId);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-cyan-400 mb-1">
            Dataset &amp; Model Analytics
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Hydrological &amp; Random Forest Analytics
          </h1>
          <p className="mt-1.5 text-sm text-slate-300 max-w-3xl leading-relaxed">
            Computed directly by FastAPI using Pandas, NumPy, and scikit-learn from{' '}
            <code className="font-mono text-cyan-300">flood_rainfall_dataset.csv</code> and{' '}
            <code className="font-mono text-cyan-300">flood_model.joblib</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAllAnalytics}
          disabled={isRefreshingAll}
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1E355E] bg-[#0D192E] hover:bg-[#132444] text-xs font-semibold text-slate-100 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshingAll ? 'animate-spin' : ''}`} />
          <span>{isRefreshingAll ? 'Refreshing...' : 'Refresh Analytics'}</span>
        </button>
      </section>

      {/* Global FastAPI Connection Error Alert */}
      {globalError && (
        <ErrorAlert
          error={globalError}
          apiEndpoint={apiEndpoint}
          onRetry={loadAllAnalytics}
          onDismiss={() => setGlobalError(null)}
        />
      )}

      {/* Dataset Overview KPI Cards */}
      <section aria-label="Dataset summary metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <SummaryCard
            title="Total Observations"
            value={overview ? overview.total_observations.toLocaleString() : '—'}
            subtitle={
              overview
                ? `${overview.date_min} to ${overview.date_max} · ${overview.station_count} stations`
                : 'Loading dataset overview...'
            }
            icon={Database}
            accentTone="cyan"
          />
          <SummaryCard
            title="Flood-Risk Events"
            value={overview ? overview.flood_events.toLocaleString() : '—'}
            subtitle={
              overview
                ? `${overview.flood_rate_pct.toFixed(2)}% of total records (label = 1)`
                : 'Loading flood event counts...'
            }
            icon={ShieldAlert}
            accentTone="rose"
          />
          <SummaryCard
            title="Average Rainfall"
            value={overview ? `${overview.avg_rainfall_mm.toFixed(2)} mm` : '—'}
            subtitle={
              overview
                ? `Peak observed: ${overview.max_rainfall_mm.toFixed(1)} mm`
                : 'Computing Pandas mean...'
            }
            icon={CloudRain}
            accentTone="blue"
          />
          <SummaryCard
            title="Average River Level"
            value={overview ? `${overview.avg_river_level_m.toFixed(2)} m` : '—'}
            subtitle={
              overview
                ? `Peak level: ${overview.max_river_level_m.toFixed(2)} m · Avg humidity ${overview.avg_humidity_pct.toFixed(1)}%`
                : 'Computing river gauge summary...'
            }
            icon={Waves}
            accentTone="emerald"
          />
        </div>
      </section>

      {/* Row 1: Monthly Rainfall + Flood Risk Distribution */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <MonthlyRainfallChart
            data={monthlyData?.data ?? []}
            availableYears={monthlyData?.available_years ?? overview?.years ?? []}
            selectedYear={selectedYear}
            onYearChange={handleYearChange}
            isLoading={monthlyLoading}
            error={monthlyError}
            onRetry={() => loadMonthly(selectedYear)}
          />
        </div>

        <div className="xl:col-span-5">
          <RiskDistributionChart
            data={riskData}
            isLoading={riskLoading}
            error={riskError}
            onRetry={loadRisk}
          />
        </div>
      </section>

      {/* Row 2: Historical Rainfall Line Chart (Full Width) */}
      <section>
        <RainfallTrendsChart
          data={trendsData?.data ?? []}
          startDate={startDate}
          endDate={endDate}
          minDate={trendsData?.min_date ?? overview?.date_min ?? ''}
          maxDate={trendsData?.max_date ?? overview?.date_max ?? ''}
          onDateRangeChange={handleDateRangeChange}
          isLoading={trendsLoading}
          error={trendsError}
          onRetry={() => loadTrends(startDate, endDate)}
        />
      </section>

      {/* Row 3: Station-Wise Rainfall + Feature Importance */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <StationRainfallChart
            data={stationData?.data ?? []}
            availableStations={stationData?.available_stations ?? overview?.stations ?? []}
            selectedStation={selectedStation}
            selectedDetail={stationData?.selected_detail ?? null}
            onSelectStation={handleSelectStation}
            isLoading={stationLoading}
            error={stationError}
            onRetry={() => loadStations(selectedStation)}
          />
        </div>

        <div className="xl:col-span-5">
          <FeatureImportanceChart
            data={featureData}
            isLoading={featureLoading}
            error={featureError}
            onRetry={loadFeatureImportance}
          />
        </div>
      </section>

      {/* Row 4: Model Performance & Confusion Matrix */}
      <section>
        <ModelPerformancePanel
          data={performanceData}
          isLoading={performanceLoading}
          error={performanceError}
          onRetry={loadPerformance}
        />
      </section>
    </div>
  );
};
