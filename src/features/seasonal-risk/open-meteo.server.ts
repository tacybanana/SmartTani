import { PILOT_PROFILE_VERSION } from "../pilot/profile.ts";
import { publicWeatherReferencePoints } from "./reference-points.server.ts";
import type { MonthlyPrecipitation, SeasonalRisk, SeasonalSnapshot } from "./types.ts";
import { assessSeasonalRisk } from "./assess.ts";

const ENDPOINT = "https://seasonal-api.open-meteo.com/v1/seasonal";
const MODEL = "ecmwf_seas5";
const THRESHOLD_VERSION = "shallot-rainfall-unverified-v1";
const NORMALIZATION_VERSION = "open-meteo-monthly-precipitation-v1";
const SOURCE_URL = "https://open-meteo.com/en/docs/seasonal-forecast-api";
const ATTRIBUTION = "Weather data by Open-Meteo.com (CC BY 4.0)";
const REQUEST_TIMEOUT_MS = 10_000;

type Fetcher = typeof fetch;

interface SeasonalApiResponse {
  monthly?: unknown;
  monthly_units?: unknown;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? value as Record<string, unknown> : null;
}

function nextExpectedUpdate(now: Date): string {
  let update = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 5));
  if (update <= now) update = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 5));
  return update.toISOString();
}

function parseMonthly(data: SeasonalApiResponse["monthly"], units: SeasonalApiResponse["monthly_units"]): MonthlyPrecipitation[] {
  const monthly = asRecord(data);
  const monthlyUnits = asRecord(units);
  const times = monthly?.time;
  const values = monthly?.precipitation_sum;

  if (!Array.isArray(times) || !Array.isArray(values) || times.length === 0 || times.length !== values.length || times.length > 7) {
    throw new Error("Open-Meteo monthly forecast shape is invalid.");
  }
  if (monthlyUnits?.precipitation_sum !== "mm") {
    throw new Error("Open-Meteo precipitation unit is missing or unsupported.");
  }

  let previousMonth = "";
  return times.map((month, index) => {
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      throw new Error("Open-Meteo returned an invalid month.");
    }
    if (month <= previousMonth) throw new Error("Open-Meteo months are duplicated or out of order.");
    previousMonth = month;
    const value = values[index];
    if (value !== null && (typeof value !== "number" || !Number.isFinite(value) || value < 0)) {
      throw new Error("Open-Meteo returned an invalid precipitation value.");
    }
    return { month, precipitationMm: value };
  });
}

export async function fetchOpenMeteoSeasonalSnapshot(
  areaId: string,
  now = new Date(),
  fetcher: Fetcher = fetch,
): Promise<SeasonalSnapshot> {
  const point = publicWeatherReferencePoints[areaId];
  if (!point) throw new Error("No verified public weather reference exists for this area.");

  const url = new URL(ENDPOINT);
  url.search = new URLSearchParams({
    latitude: String(point.latitude),
    longitude: String(point.longitude),
    models: MODEL,
    monthly: "precipitation_sum",
    timezone: "UTC",
  }).toString();

  const response = await fetcher(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Open-Meteo returned HTTP ${response.status}.`);

  const body = await response.json() as SeasonalApiResponse;
  const monthly = parseMonthly(body.monthly, body.monthly_units);
  const fetchedAt = now.toISOString();

  return {
    id: `open-meteo-${areaId}-${fetchedAt}`,
    areaId,
    referenceLocationLabel: point.label,
    model: MODEL,
    source: "Open-Meteo Seasonal Forecast API",
    sourceUrl: SOURCE_URL,
    attribution: ATTRIBUTION,
    issuedAt: null,
    fetchedAt,
    expiresAt: nextExpectedUpdate(now),
    profileVersion: PILOT_PROFILE_VERSION,
    thresholdVersion: THRESHOLD_VERSION,
    normalizationVersion: NORMALIZATION_VERSION,
    provenance: "provider",
    coverage: {
      spatialResolutionKm: 36,
      interpretation: "regional_area_guidance",
    },
    monthly,
  };
}

export async function getSeasonalRisk(input: {
  areaId: string;
  cropId: string;
  plantingDate: string;
  previousSnapshot?: SeasonalSnapshot | null;
  now?: Date;
  fetcher?: Fetcher;
}): Promise<SeasonalRisk> {
  const now = input.now ?? new Date();
  try {
    const snapshot = await fetchOpenMeteoSeasonalSnapshot(input.areaId, now, input.fetcher);
    return assessSeasonalRisk(input.areaId, input.cropId, input.plantingDate, snapshot, now);
  } catch {
    const previousSnapshot = input.previousSnapshot?.areaId === input.areaId ? input.previousSnapshot : null;
    return assessSeasonalRisk(input.areaId, input.cropId, input.plantingDate, previousSnapshot, now, true);
  }
}

