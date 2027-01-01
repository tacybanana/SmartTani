export interface MonthlyPrecipitation {
  month: string;
  precipitationMm: number | null;
}

export interface SeasonalSnapshot {
  id: string;
  areaId: string;
  referenceLocationLabel: string;
  model: string;
  variable: "precipitation_mean" | "precipitation_sum";
  source: string;
  sourceUrl: string;
  attribution: string;
  issuedAt: string | null;
  fetchedAt: string;
  expiresAt: string;
  profileVersion: string;
  thresholdVersion: string;
  normalizationVersion: string;
  provenance: "provider" | "synthetic";
  coverage: {
    spatialResolutionKm: number;
    interpretation: "regional_area_guidance";
  };
  monthly: MonthlyPrecipitation[];
}

export type SeasonalRiskReasonCode =
  | "thresholds_unvalidated"
  | "missing_data"
  | "forecast_horizon_missing"
  | "provider_unavailable";

export interface SeasonalRisk {
  status: "fresh" | "stale" | "unavailable";
  category: "unknown";
  reasons: Array<{ month: string; code: SeasonalRiskReasonCode }>;
  suggestedCropIds: string[];
  snapshot: SeasonalSnapshot | null;
}
