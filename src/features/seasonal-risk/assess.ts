import { SHALLOT_CROP_ID } from "../pilot/profile.ts";
import type { SeasonalRisk, SeasonalSnapshot } from "./types.ts";

function monthFromDate(date: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date ? null : date.slice(0, 7);
}

function isValidSnapshot(snapshot: SeasonalSnapshot): boolean {
  if (!snapshot.id || !snapshot.areaId || !Number.isFinite(Date.parse(snapshot.fetchedAt)) || !Number.isFinite(Date.parse(snapshot.expiresAt))) {
    return false;
  }
  if (!snapshot.coverage || !Number.isFinite(snapshot.coverage.spatialResolutionKm) || snapshot.coverage.spatialResolutionKm <= 0) {
    return false;
  }
  if (!Array.isArray(snapshot.monthly) || snapshot.monthly.length === 0) return false;

  const months = snapshot.monthly.map((item) => item.month);
  return months.every((month, index) =>
    /^\d{4}-(0[1-9]|1[0-2])$/.test(month)
      && (index === 0 || month > months[index - 1]!)
      && (snapshot.monthly[index]!.precipitationMm === null
        || (Number.isFinite(snapshot.monthly[index]!.precipitationMm) && snapshot.monthly[index]!.precipitationMm! >= 0)),
  );
}

export function assessSeasonalRisk(
  areaId: string,
  cropId: string,
  plantingDate: string,
  snapshot: SeasonalSnapshot | null,
  now = new Date(),
  providerUnavailable = false,
): SeasonalRisk {
  const plantingMonth = monthFromDate(plantingDate);
  const matchingSnapshot = snapshot?.areaId === areaId && isValidSnapshot(snapshot) ? snapshot : null;

  if (!plantingMonth || cropId !== SHALLOT_CROP_ID) {
    throw new Error(!plantingMonth ? "Invalid planting date." : "Unsupported crop.");
  }

  if (!matchingSnapshot) {
    return {
      status: "unavailable",
      category: "unknown",
      reasons: [{ month: plantingMonth, code: "provider_unavailable" }],
      suggestedCropIds: [],
      snapshot: null,
    };
  }

  const status = new Date(matchingSnapshot.expiresAt).getTime() <= now.getTime() ? "stale" : "fresh";
  const firstForecastMonth = matchingSnapshot.monthly[0]!.month;
  const relevantMonths = matchingSnapshot.monthly.filter((item) => item.month >= plantingMonth);
  const reasons: SeasonalRisk["reasons"] = [];

  if (relevantMonths.length === 0) {
    reasons.push({ month: plantingMonth, code: "forecast_horizon_missing" });
  } else {
    if (plantingMonth < firstForecastMonth) {
      reasons.push({ month: plantingMonth, code: "forecast_horizon_missing" });
    }
    for (const item of relevantMonths) {
      reasons.push({
        month: item.month,
        code: item.precipitationMm === null ? "missing_data" : "thresholds_unvalidated",
      });
    }
  }

  if (providerUnavailable) reasons.unshift({ month: plantingMonth, code: "provider_unavailable" });

  return {
    status,
    category: "unknown",
    reasons,
    suggestedCropIds: [],
    snapshot: structuredClone(matchingSnapshot),
  };
}
