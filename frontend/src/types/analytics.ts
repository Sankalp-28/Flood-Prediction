/**
 * Types for FloodSense Dataset & Model Analytics (Step 5)
 */

export interface AnalyticsOverviewResponse {
  total_observations: number;
  flood_events: number;
  non_flood_events: number;
  flood_rate_pct: number;
  station_count: number;
  stations: string[];
  years: number[];
  date_min: string;
  date_max: string;
  avg_rainfall_mm: number;
  max_rainfall_mm: number;
  avg_humidity_pct: number;
  avg_river_level_m: number;
  max_river_level_m: number;
  missing_values_dropped: number;
}

export interface MonthlyRainfallPoint {
  month: number;
  month_label: string;
  avg_rainfall_mm: number;
  max_rainfall_mm: number;
  observation_count: number;
  flood_count: number;
}

export interface MonthlyRainfallResponse {
  year: number | null;
  station_id: string | null;
  available_years: number[];
  data: MonthlyRainfallPoint[];
}

export interface RiskDistributionItem {
  label: string;
  risk_label: number;
  count: number;
  percentage: number;
}

export interface RiskDistributionResponse {
  year: number | null;
  station_id: string | null;
  total_observations: number;
  flood_count: number;
  non_flood_count: number;
  flood_pct: number;
  non_flood_pct: number;
  distribution: RiskDistributionItem[];
}

export interface RainfallTrendPoint {
  date: string;
  rainfall_mm: number;
  max_rainfall_mm: number;
  river_level_m: number;
  flood_events: number;
  observation_count: number;
}

export interface RainfallTrendsResponse {
  start_date: string;
  end_date: string;
  min_date: string;
  max_date: string;
  station_id: string | null;
  total_points: number;
  data: RainfallTrendPoint[];
}

export interface StationRainfallItem {
  station_id: string;
  avg_rainfall_mm: number;
  max_rainfall_mm: number;
  total_rainfall_mm: number;
  avg_river_level_m: number;
  avg_humidity_pct: number;
  flood_count: number;
  observation_count: number;
}

export interface StationRainfallResponse {
  year: number | null;
  selected_station: string | null;
  available_stations: string[];
  data: StationRainfallItem[];
  selected_detail: StationRainfallItem | null;
}

export interface FeatureImportanceItem {
  feature: string;
  label: string;
  importance: number;
  importance_pct: number;
}

export interface FeatureImportanceResponse {
  available: boolean;
  model_type: string;
  n_estimators?: number | null;
  reason?: string | null;
  data: FeatureImportanceItem[];
}

export interface ConfusionMatrixData {
  true_negative: number;
  false_positive: number;
  false_negative: number;
  true_positive: number;
}

export interface ModelPerformanceResponse {
  available: boolean;
  evaluation_scope: string;
  sample_count: number;
  model_type: string;
  accuracy?: number | null;
  precision?: number | null;
  recall?: number | null;
  f1_score?: number | null;
  confusion_matrix?: ConfusionMatrixData | null;
  note?: string | null;
  reason?: string | null;
}
