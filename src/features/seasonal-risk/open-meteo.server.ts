import { PILOT_PROFILE_VERSION } from "../pilot/profile.ts";
import { publicWeatherReferencePoints } from "./reference-points.server.ts";
import type { MonthlyPrecipitation, SeasonalSnapshot } from "./types.ts";

const ENDPOINT = "https://seasonal-api.open-meteo.com/v1/seasonal";
export const OPEN_METEO_MODEL = "ecmwf_seas5";
export const OPEN_METEO_VARIABLE = "precipitation_mean" as const;
const THRESHOLD_VERSION = "shallot-rainfall-unverified-v1";
export const OPEN_METEO_NORMALIZATION_VERSION = "open-meteo-monthly-precipitation-mean-v1";
const SOURCE_URL = "https://open-meteo.com/en/docs/seasonal-forecast-api";
const ATTRIBUTION = "Weather data by Open-Meteo.com (CC BY 4.0)";
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_ATTEMPTS = 2;
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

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

function normalizeMonth(rawTime: unknown): string {
  if (typeof rawTime !== "string") {
    throw new Error("Open-Meteo returned an invalid month.");
  }
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(rawTime)) {
    return rawTime;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawTime)) {
    const parsed = new Date(`${rawTime}T00:00:00.000Z`);
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === rawTime) {
      return rawTime.slice(0, 7);
    }
  }
  throw new Error("Open-Meteo returned an invalid month.");
}

function parseMonthly(data: SeasonalApiResponse["monthly"], units: SeasonalApiResponse["monthly_units"]): MonthlyPrecipitation[] {
  const monthly = asRecord(data);
  const monthlyUnits = asRecord(units);
  const times = monthly?.time;
  const values = monthly?.[OPEN_METEO_VARIABLE];

  if (!Array.isArray(times) || !Array.isArray(values) || times.length === 0 || times.length !== values.length || times.length > 7) {
    throw new Error("Open-Meteo monthly forecast shape is invalid.");
  }
  if (monthlyUnits?.[OPEN_METEO_VARIABLE] !== "mm") {
    throw new Error("Open-Meteo precipitation unit is missing or unsupported.");
  }

  let previousMonth = "";
  return times.map((rawTime, index) => {
    const month = normalizeMonth(rawTime);
    if (month <= previousMonth) throw new Error("Open-Meteo months are duplicated or out of order.");
    previousMonth = month;
    const value = values[index];
    if (value !== null && (typeof value !== "number" || !Number.isFinite(value) || value < 0)) {
      throw new Error("Open-Meteo returned an invalid precipitation value.");
    }
    return { month, precipitationMm: value };
  });
}

async function fetchWithRetry(url: URL, fetcher: Fetcher): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetcher(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (response.ok) return response;
      if (!RETRYABLE_STATUSES.has(response.status) || attempt === MAX_ATTEMPTS) {
        throw new Error(`Open-Meteo returned HTTP ${response.status}.`);
      }
      lastError = new Error(`Open-Meteo returned HTTP ${response.status}.`);
    } catch (error) {
      lastError = error;
      if (attempt === MAX_ATTEMPTS || (error instanceof Error && error.message.startsWith("Open-Meteo returned HTTP "))) {
        throw error;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Open-Meteo request failed.");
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
    models: OPEN_METEO_MODEL,
    monthly: OPEN_METEO_VARIABLE,
    timezone: "UTC",
  }).toString();

  const response = await fetchWithRetry(url, fetcher);

  const body = await response.json() as SeasonalApiResponse;
  const monthly = parseMonthly(body.monthly, body.monthly_units);
  const fetchedAt = now.toISOString();

  return {
    id: `open-meteo-${areaId}-${fetchedAt}`,
    areaId,
    referenceLocationLabel: point.label,
    model: OPEN_METEO_MODEL,
    variable: OPEN_METEO_VARIABLE,
    source: "Open-Meteo Seasonal Forecast API",
    sourceUrl: SOURCE_URL,
    attribution: ATTRIBUTION,
    issuedAt: null,
    fetchedAt,
    expiresAt: nextExpectedUpdate(now),
    profileVersion: PILOT_PROFILE_VERSION,
    thresholdVersion: THRESHOLD_VERSION,
    normalizationVersion: OPEN_METEO_NORMALIZATION_VERSION,
    provenance: "provider",
    coverage: {
      spatialResolutionKm: 36,
      interpretation: "regional_area_guidance",
    },
    monthly,
  };
}

