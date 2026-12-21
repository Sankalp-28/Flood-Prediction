/**
 * @file analyticsApi.ts
 * @description API client for FloodSense dataset and model analytics endpoints.
 * Derives base URL from the configured FastAPI prediction endpoint so custom endpoints work seamlessly.
 */

import {
  AnalyticsOverviewResponse,
  FeatureImportanceResponse,
  ModelPerformanceResponse,
  MonthlyRainfallResponse,
  RainfallTrendsResponse,
  RiskDistributionResponse,
  StationRainfallResponse,
} from '../types/analytics';
import { ApiErrorDetails } from '../types/prediction';
import { DEFAULT_API_URL } from './floodPredictionApi';

export function deriveApiBaseUrl(predictEndpointUrl: string = DEFAULT_API_URL): string {
  try {
    const parsed = new URL(predictEndpointUrl);
    const cleanedPath = parsed.pathname.replace(/\/predict\/?$/, '');
    return `${parsed.origin}${cleanedPath}`;
  } catch {
    return 'http://127.0.0.1:8000';
  }
}

async function fetchAnalyticsJson<T>(
  baseUrl: string,
  path: string,
  params?: Record<string, string | number | null | undefined>
): Promise<T> {
  const url = new URL(`${baseUrl}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'ALL') {
        url.searchParams.set(key, String(val));
      }
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      let detail = '';
      try {
        const body = await response.json();
        detail = typeof body?.detail === 'string' ? body.detail : JSON.stringify(body);
      } catch {
        detail = await response.text();
      }

      const apiError: ApiErrorDetails = {
        message: `Analytics endpoint returned HTTP ${response.status}`,
        status: response.status,
        detail: detail || `Failed to load ${path}`,
        isNetworkError: false,
      };
      throw apiError;
    }

    return (await response.json()) as T;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    if (typeof err === 'object' && err !== null && 'message' in err && 'isNetworkError' in err) {
      throw err;
    }

    const isTimeout = (err as Error)?.name === 'AbortError';
    const networkError: ApiErrorDetails = {
      message: isTimeout
        ? `Timed out waiting for ${url.toString()}`
        : `Cannot reach FastAPI analytics endpoint at ${baseUrl}`,
      detail: isTimeout
        ? 'The FastAPI backend took too long to compute analytics.'
        : 'Ensure FastAPI is running (uvicorn main:app --reload --host 127.0.0.1 --port 8000) with CORS enabled.',
      isNetworkError: true,
    };
    throw networkError;
  }
}

export const analyticsApi = {
  getOverview: (predictEndpoint: string) =>
    fetchAnalyticsJson<AnalyticsOverviewResponse>(
      deriveApiBaseUrl(predictEndpoint),
      '/analytics/overview'
    ),

  getMonthlyRainfall: (
    predictEndpoint: string,
    filters?: { year?: number | null; station_id?: string | null }
  ) =>
    fetchAnalyticsJson<MonthlyRainfallResponse>(
      deriveApiBaseUrl(predictEndpoint),
      '/analytics/monthly-rainfall',
      filters
    ),

  getRiskDistribution: (
    predictEndpoint: string,
    filters?: { year?: number | null; station_id?: string | null }
  ) =>
    fetchAnalyticsJson<RiskDistributionResponse>(
      deriveApiBaseUrl(predictEndpoint),
      '/analytics/risk-distribution',
      filters
    ),

  getRainfallTrends: (
    predictEndpoint: string,
    filters?: { start_date?: string; end_date?: string; station_id?: string | null }
  ) =>
    fetchAnalyticsJson<RainfallTrendsResponse>(
      deriveApiBaseUrl(predictEndpoint),
      '/analytics/rainfall-trends',
      filters
    ),

  getStationRainfall: (
    predictEndpoint: string,
    filters?: { station_id?: string | null; year?: number | null }
  ) =>
    fetchAnalyticsJson<StationRainfallResponse>(
      deriveApiBaseUrl(predictEndpoint),
      '/analytics/station-rainfall',
      filters
    ),

  getFeatureImportance: (predictEndpoint: string) =>
    fetchAnalyticsJson<FeatureImportanceResponse>(
      deriveApiBaseUrl(predictEndpoint),
      '/analytics/feature-importance'
    ),

  getModelPerformance: (predictEndpoint: string) =>
    fetchAnalyticsJson<ModelPerformanceResponse>(
      deriveApiBaseUrl(predictEndpoint),
      '/analytics/model-performance'
    ),
};
