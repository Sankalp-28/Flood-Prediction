/**
 * @file floodPredictionApi.ts
 * @description Centralized API service for communicating with the FastAPI backend.
 *
 * Endpoint: POST http://127.0.0.1:8000/predict
 * Payload Schema:
 *   {
 *     "rainfall_mm": number,
 *     "humidity_pct": number,
 *     "river_level_m": number
 *   }
 * Response Schema:
 *   {
 *     "prediction": number | string,
 *     "risk_label": string,
 *     "probability_label_1"?: number
 *   }
 */

import { PredictionRequest, PredictionResponse, ApiErrorDetails } from '../types/prediction';

export const DEFAULT_API_URL = 'http://127.0.0.1:8000/predict';

/**
 * Derives the /health URL from a configured /predict endpoint URL.
 */
export function deriveHealthUrl(predictEndpointUrl: string): string {
  try {
    const parsed = new URL(predictEndpointUrl);
    const cleanedPath = parsed.pathname.replace(/\/predict\/?$/, '');
    return `${parsed.origin}${cleanedPath}/health`;
  } catch {
    return 'http://127.0.0.1:8000/health';
  }
}

/**
 * Queries FastAPI GET /health to verify live backend availability.
 */
export async function checkBackendHealth(
  predictEndpointUrl: string = DEFAULT_API_URL
): Promise<{ ok: boolean; modelLoaded?: boolean; detail?: string }> {
  const healthUrl = deriveHealthUrl(predictEndpointUrl);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(healthUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        ok: false,
        detail: `HTTP ${response.status} from ${healthUrl}`,
      };
    }

    const data = await response.json();
    return {
      ok: data?.status === 'ok',
      modelLoaded: Boolean(data?.model_loaded),
      detail: data?.status === 'ok' ? 'Model loaded and ready' : 'Unexpected health payload',
    };
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const isTimeout = (err as Error)?.name === 'AbortError';
    return {
      ok: false,
      detail: isTimeout
        ? 'Health check timed out after 5 seconds'
        : `Cannot reach ${healthUrl}`,
    };
  }
}

/**
 * Sends real flood observation parameters to the FastAPI classification service.
 * Does not mock or synthesize results; returns exact response from the server.
 *
 * @param payload Numeric inputs validated by the form
 * @param endpointUrl Optional override for the API URL (defaults to http://127.0.0.1:8000/predict)
 * @returns Promise<PredictionResponse> The parsed JSON response
 */
export async function predictFloodRisk(
  payload: PredictionRequest,
  endpointUrl: string = DEFAULT_API_URL
): Promise<PredictionResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        rainfall_mm: Number(payload.rainfall_mm),
        humidity_pct: Number(payload.humidity_pct),
        river_level_m: Number(payload.river_level_m),
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorBody: unknown;
      let errorDetail = '';
      try {
        errorBody = await response.json();
        if (typeof errorBody === 'object' && errorBody !== null && 'detail' in errorBody) {
          const detail = (errorBody as { detail: unknown }).detail;
          errorDetail = typeof detail === 'string' ? detail : JSON.stringify(detail);
        } else {
          errorDetail = JSON.stringify(errorBody);
        }
      } catch {
        errorDetail = await response.text();
      }

      const error: ApiErrorDetails = {
        message: `Backend returned HTTP ${response.status}: ${response.statusText || 'Error'}`,
        status: response.status,
        detail: errorDetail || `Request failed with status ${response.status}`,
        isNetworkError: false,
      };
      throw error;
    }

    const data: PredictionResponse = await response.json();
    return data;
  } catch (err: unknown) {
    clearTimeout(timeoutId);

    if (typeof err === 'object' && err !== null && 'message' in err && 'isNetworkError' in err) {
      throw err;
    }

    const errorObj = err as Error;
    const isTimeout = errorObj?.name === 'AbortError';

    const networkError: ApiErrorDetails = {
      message: isTimeout
        ? 'Request timed out after 12 seconds. The FastAPI server did not respond.'
        : 'Cannot reach the FastAPI backend at ' + endpointUrl,
      detail: isTimeout
        ? 'Check if your FastAPI process is hanging or blocked.'
        : 'Connection refused or blocked by CORS / Mixed-Content. Ensure FastAPI is running on http://127.0.0.1:8000 and has CORSMiddleware enabled.',
      isNetworkError: true,
    };
    throw networkError;
  }
}
