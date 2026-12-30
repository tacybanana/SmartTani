import { PILOT_PROFILE_VERSION } from "../pilot/profile.ts";
import { assessSeasonalRisk } from "./assess.ts";
import { fetchOpenMeteoSeasonalSnapshot } from "./open-meteo.server.ts";
import type { SeasonalRisk, SeasonalSnapshot } from "./types.ts";

export const MAX_STALE_AGE_MS = 35 * 24 * 60 * 60 * 1_000;

type SnapshotLoader = (
  areaId: string,
  now: Date,
  fetcher?: typeof fetch,
) => Promise<SeasonalSnapshot>;

interface GetSeasonalRiskInput {
  areaId: string;
  cropId: string;
  plantingDate: string;
  now?: Date;
  fetcher?: typeof fetch;
}

export function createSeasonalRiskService(loader: SnapshotLoader = fetchOpenMeteoSeasonalSnapshot) {
  const snapshots = new Map<string, SeasonalSnapshot>();
  const refreshes = new Map<string, Promise<SeasonalSnapshot>>();

  async function refresh(areaId: string, now: Date, fetcher?: typeof fetch): Promise<SeasonalSnapshot> {
    const inFlight = refreshes.get(areaId);
    if (inFlight) return inFlight;

    const request = loader(areaId, now, fetcher);
    refreshes.set(areaId, request);
    try {
      return await request;
    } finally {
      if (refreshes.get(areaId) === request) refreshes.delete(areaId);
    }
  }

  return async function getSeasonalRisk(input: GetSeasonalRiskInput): Promise<SeasonalRisk> {
    const now = input.now ?? new Date();
    // Validate crop/date before provider work so bad client input is not masked as provider failure.
    assessSeasonalRisk(input.areaId, input.cropId, input.plantingDate, null, now);

    const cached = snapshots.get(input.areaId) ?? null;
    if (cached && Date.parse(cached.expiresAt) > now.getTime()) {
      return assessSeasonalRisk(input.areaId, input.cropId, input.plantingDate, cached, now);
    }

    try {
      const snapshot = await refresh(input.areaId, now, input.fetcher);
      const risk = assessSeasonalRisk(input.areaId, input.cropId, input.plantingDate, snapshot, now);
      if (snapshot.provenance !== "provider" || snapshot.profileVersion !== PILOT_PROFILE_VERSION || !risk.snapshot) {
        throw new Error("Provider snapshot failed validation.");
      }
      snapshots.set(input.areaId, structuredClone(snapshot));
      return risk;
    } catch {
      const ageMs = cached ? now.getTime() - Date.parse(cached.fetchedAt) : Number.POSITIVE_INFINITY;
      const stale = cached
        && cached.provenance === "provider"
        && cached.profileVersion === PILOT_PROFILE_VERSION
        && Number.isFinite(ageMs)
        && ageMs >= 0
        && ageMs <= MAX_STALE_AGE_MS
        ? cached
        : null;

      return assessSeasonalRisk(input.areaId, input.cropId, input.plantingDate, stale, now, true);
    }
  };
}

export const getSeasonalRisk = createSeasonalRiskService();
