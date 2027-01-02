import type { SeasonalSnapshot } from "./types.ts";
import { PILOT_AREA_ID, PILOT_PROFILE_VERSION } from "../pilot/profile.ts";

const common = {
  areaId: PILOT_AREA_ID,
  referenceLocationLabel: "Kalurahan Selopamioro (titik acuan publik wilayah)",
  model: "ecmwf_seas5",
  variable: "precipitation_mean" as const,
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
  wet: {
    ...common,
    id: "fixture-weather-wet-v1",
    fetchedAt: "2026-12-30T00:00:00.000Z",
    expiresAt: "2027-01-05T00:00:00.000Z",
    monthly: [
      { month: "2027-01", precipitationMm: 320 },
      { month: "2027-02", precipitationMm: 380 },
      { month: "2027-03", precipitationMm: 290 },
    ],
  },
  dry: {
    ...common,
    id: "fixture-weather-dry-v1",
    fetchedAt: "2026-12-30T00:00:00.000Z",
    expiresAt: "2027-01-05T00:00:00.000Z",
    monthly: [
      { month: "2027-01", precipitationMm: 25 },
      { month: "2027-02", precipitationMm: 15 },
      { month: "2027-03", precipitationMm: 30 },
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

export const openMeteoMonthlyProviderResponseFixture = {
  latitude: -8.009368,
  longitude: 110.37162,
  generationtime_ms: 0.05,
  utc_offset_seconds: 0,
  timezone: "GMT",
  timezone_abbreviation: "GMT",
  elevation: 22.0,
  monthly_units: {
    time: "iso8601",
    precipitation_mean: "mm",
  },
  monthly: {
    time: [
      "2027-01-01",
      "2027-02-01",
      "2027-03-01",
      "2027-04-01",
      "2027-05-01",
      "2027-06-01",
    ],
    precipitation_mean: [312.1, 333.2, 379.5, 314.6, 178.2, 55.9],
  },
};
