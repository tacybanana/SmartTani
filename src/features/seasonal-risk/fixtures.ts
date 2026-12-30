import type { SeasonalSnapshot } from "./types.ts";
import { PILOT_AREA_ID, PILOT_PROFILE_VERSION } from "../pilot/profile.ts";

const common = {
  areaId: PILOT_AREA_ID,
  referenceLocationLabel: "Kalurahan Selopamioro (titik acuan publik wilayah)",
  model: "ecmwf_seas5",
  source: "Synthetic demo fixture",
  sourceUrl: "https://open-meteo.com/en/docs/seasonal-forecast-api",
  attribution: "Synthetic values; not a provider forecast.",
  issuedAt: null,
  profileVersion: PILOT_PROFILE_VERSION,
  thresholdVersion: "shallot-rainfall-unverified-v1",
  normalizationVersion: "fixture-monthly-precipitation-v1",
  provenance: "synthetic" as const,
  coverage: { spatialResolutionKm: 36, interpretation: "regional_area_guidance" as const },
};

export const seasonalRiskFixtures: Record<string, SeasonalSnapshot | null> = {
  fresh: {
    ...common,
    id: "fixture-weather-fresh-v1",
    fetchedAt: "2026-12-30T00:00:00.000Z",
    expiresAt: "2027-01-05T00:00:00.000Z",
    monthly: [
      { month: "2027-01", precipitationMm: 110 },
      { month: "2027-02", precipitationMm: 140 },
      { month: "2027-03", precipitationMm: 90 },
    ],
  },
  partial: {
    ...common,
    id: "fixture-weather-partial-v1",
    fetchedAt: "2026-12-30T00:00:00.000Z",
    expiresAt: "2027-01-05T00:00:00.000Z",
    monthly: [
      { month: "2027-01", precipitationMm: 110 },
      { month: "2027-02", precipitationMm: null },
      { month: "2027-03", precipitationMm: 90 },
    ],
  },
  stale: {
    ...common,
    id: "fixture-weather-stale-v1",
    fetchedAt: "2026-11-30T00:00:00.000Z",
    expiresAt: "2026-12-05T00:00:00.000Z",
    monthly: [{ month: "2027-01", precipitationMm: 110 }],
  },
  unavailable: null,
};
