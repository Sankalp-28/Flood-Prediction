/**
 * Types for the FloodSense Flood Monitoring & Risk Prediction System
 */

export type NavSectionId =
  | 'overview'
  | 'prediction'
  | 'weather'
  | 'analytics'
  | 'historical'
  | 'about';

export interface PredictionRequest {
  rainfall_mm: number;
  humidity_pct: number;
  river_level_m: number;
}

export interface PredictionResponse {
  prediction: number | string;
  risk_label: string;
  probability_label_1?: number;
  [key: string]: unknown;
}

export interface FormValues {
  rainfall_mm: string;
  humidity_pct: string;
  river_level_m: string;
}

export interface FormValidationErrors {
  rainfall_mm?: string;
  humidity_pct?: string;
  river_level_m?: string;
}

export interface ApiErrorDetails {
  message: string;
  status?: number;
  detail?: string;
  isNetworkError?: boolean;
}

export interface BackendHealthState {
  status: 'idle' | 'checking' | 'connected' | 'unreachable';
  checkedAt: string | null;
  detail?: string;
}
