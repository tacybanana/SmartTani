import assert from "node:assert/strict";
import test from "node:test";
import { getBudgetTemplate, getPilotProfile, getTemplateReference, PILOT_AREA_ID, SHALLOT_CROP_ID } from "../src/features/pilot/profile.ts";
import {
  syntheticCatalogCommodityReferenceFixture,
  syntheticShallotBudgetFixture,
  syntheticShallotHarvestFixture,
} from "../src/features/pilot/fixtures.ts";
import { GET as getPilotRoute } from "../src/app/api/v1/pilot/route.ts";
import { GET as getSeasonalRiskRoute } from "../src/app/api/v1/seasonal-risk/route.ts";
import { assessSeasonalRisk } from "../src/features/seasonal-risk/assess.ts";
import { fetchOpenMeteoSeasonalSnapshot } from "../src/features/seasonal-risk/open-meteo.server.ts";
import { openMeteoMonthlyProviderResponseFixture, seasonalRiskFixtures } from "../src/features/seasonal-risk/fixtures.ts";
import { createSeasonalRiskService, MAX_STALE_AGE_MS } from "../src/features/seasonal-risk/service.server.ts";

test("pilot template keeps unverified local values blank and has source references", () => {
  const profile = getPilotProfile();
  const template = getBudgetTemplate(SHALLOT_CROP_ID);

  assert.equal(profile.areaId, PILOT_AREA_ID);
  assert.equal(template?.status, "local_values_unverified");
  assert.ok(template && template.items.length > 0);
  assert.ok(template?.items.every((item) => item.defaultQuantity === null && item.defaultUnitCostIdr === null));
  assert.ok(template?.items.every((item) => item.valueProvenance === "unknown" && item.sourceIds.length > 0));
});

test("plan template reference pins the area, profile, crop, and template versions", () => {
  assert.deepEqual(getTemplateReference(SHALLOT_CROP_ID), {
    areaId: PILOT_AREA_ID,
    profileVersion: "nawungan-profile-v1",
    cropId: SHALLOT_CROP_ID,
    templateVersion: "nawungan-shallot-template-v1",
  });
});

test("demo budget fixture is explicitly synthetic and separate from the pilot template", () => {
  const template = getBudgetTemplate(SHALLOT_CROP_ID);
  assert.equal(syntheticShallotBudgetFixture.provenance, "synthetic");
  assert.match(syntheticShallotBudgetFixture.warning, /bukan biaya atau dosis petani Nawungan/i);
  assert.ok(syntheticShallotBudgetFixture.lines.every((item) => item.label.startsWith("CONTOH SINTETIS:")));
  assert.ok(template?.items.every((item) => item.defaultQuantity === null));
});

test("pilot route serves the public profile without storing the response", async () => {
  const response = getPilotRoute();
  const profile = await response.json();

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(profile.areaId, PILOT_AREA_ID);
});

test("seasonal-risk route rejects missing input and unknown public areas", async () => {
  const missing = await getSeasonalRiskRoute(new Request("http://localhost/api/v1/seasonal-risk"));
  const unknownArea = await getSeasonalRiskRoute(new Request(
    `http://localhost/api/v1/seasonal-risk?areaId=unknown&cropId=${SHALLOT_CROP_ID}&plantingDate=2027-01-08`,
  ));

  assert.equal(missing.status, 400);
  assert.equal(missing.headers.get("cache-control"), "no-store");
  assert.equal(unknownArea.status, 404);
});

test("fresh weather data remains unknown until local rainfall thresholds are validated", () => {
  const risk = assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-01-08",
    seasonalRiskFixtures.fresh,
    new Date("2026-12-30T00:00:00.000Z"),
  );

  assert.equal(risk.status, "fresh");
  assert.equal(risk.category, "unknown");
  assert.ok(risk.reasons.every((reason) => reason.code === "thresholds_unvalidated"));
});

test("partial weather fixtures preserve missing-month reasons", () => {
  const risk = assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-01-01",
    seasonalRiskFixtures.partial,
    new Date("2026-12-30T00:00:00.000Z"),
  );

  assert.equal(risk.category, "unknown");
  assert.ok(risk.reasons.some((reason) => reason.month === "2027-02" && reason.code === "missing_data"));
});

test("expired snapshots are stale and unavailable snapshots stay unknown", () => {
  const stale = assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-01-01",
    seasonalRiskFixtures.stale,
    new Date("2026-12-30T00:00:00.000Z"),
  );
  const unavailable = assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-01-01",
    null,
    new Date("2026-12-30T00:00:00.000Z"),
  );

  assert.equal(stale.status, "stale");
  assert.equal(stale.category, "unknown");
  assert.equal(unavailable.status, "unavailable");
  assert.equal(unavailable.category, "unknown");
});

test("provider adapter validates monthly values, units, and public area provenance", async () => {
  const snapshot = await fetchOpenMeteoSeasonalSnapshot(
    PILOT_AREA_ID,
    new Date("2026-12-30T00:00:00.000Z"),
    async (input) => {
      const url = new URL(input.toString());
      assert.equal(url.searchParams.get("monthly"), "precipitation_mean");
      assert.equal(url.searchParams.get("models"), "ecmwf_seas5");
      assert.equal(url.searchParams.get("latitude"), "-7.951495");
      return new Response(JSON.stringify(openMeteoMonthlyProviderResponseFixture), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  );

  assert.equal(snapshot.referenceLocationLabel, "Kalurahan Selopamioro (titik acuan publik wilayah)");
  assert.equal(snapshot.variable, "precipitation_mean");
  assert.equal(snapshot.monthly[0]?.month, "2027-01");
  assert.equal(snapshot.monthly[0]?.precipitationMm, 312.1);
  assert.equal(snapshot.coverage.spatialResolutionKm, 36);
  assert.equal(snapshot.issuedAt, null);
  assert.equal(snapshot.expiresAt, "2027-01-05T00:00:00.000Z");
});

test("provider adapter rejects a response with an unsupported unit", async () => {
  await assert.rejects(() => fetchOpenMeteoSeasonalSnapshot(
    PILOT_AREA_ID,
    new Date("2026-12-30T00:00:00.000Z"),
    async () => new Response(JSON.stringify({
      monthly_units: { precipitation_mean: "inch" },
      monthly: { time: ["2027-01-01"], precipitation_mean: [10] },
    }), { status: 200 }),
  ), /unit is missing or unsupported/);
});

test("weather service reuses a fresh provider snapshot from its cache", async () => {
  let loads = 0;
  const snapshot = {
    ...seasonalRiskFixtures.fresh!,
    provenance: "provider" as const,
    source: "Open-Meteo Seasonal Forecast API",
  };
  const service = createSeasonalRiskService(async () => {
    loads += 1;
    return snapshot;
  });
  const now = new Date("2026-12-30T00:00:00.000Z");

  const first = await service({ areaId: PILOT_AREA_ID, cropId: SHALLOT_CROP_ID, plantingDate: "2027-01-08", now });
  const second = await service({ areaId: PILOT_AREA_ID, cropId: SHALLOT_CROP_ID, plantingDate: "2027-02-08", now });

  assert.equal(loads, 1);
  assert.equal(first.status, "fresh");
  assert.equal(second.status, "fresh");
});

test("weather service uses a recent cached snapshot when refresh fails", async () => {
  let loads = 0;
  const snapshot = {
    ...seasonalRiskFixtures.fresh!,
    provenance: "provider" as const,
    source: "Open-Meteo Seasonal Forecast API",
    fetchedAt: "2026-12-30T00:00:00.000Z",
    expiresAt: "2027-01-01T00:00:00.000Z",
  };
  const service = createSeasonalRiskService(async () => {
    loads += 1;
    if (loads > 1) throw new Error("provider unavailable");
    return snapshot;
  });

  const first = await service({ areaId: PILOT_AREA_ID, cropId: SHALLOT_CROP_ID, plantingDate: "2027-01-08", now: new Date("2026-12-30T00:00:00.000Z") });
  const fallback = await service({ areaId: PILOT_AREA_ID, cropId: SHALLOT_CROP_ID, plantingDate: "2027-01-08", now: new Date("2027-01-02T00:00:00.000Z") });

  assert.equal(first.status, "fresh");
  assert.equal(fallback.status, "stale");
  assert.equal(fallback.category, "unknown");
  assert.equal(fallback.snapshot?.id, snapshot.id);
  assert.ok(fallback.reasons.some((reason) => reason.code === "provider_unavailable"));
});

test("weather service stops serving cached data after the stale age limit", async () => {
  let loads = 0;
  const snapshot = {
    ...seasonalRiskFixtures.fresh!,
    provenance: "provider" as const,
    source: "Open-Meteo Seasonal Forecast API",
    fetchedAt: "2026-12-30T00:00:00.000Z",
    expiresAt: "2027-01-01T00:00:00.000Z",
  };
  const service = createSeasonalRiskService(async () => {
    loads += 1;
    if (loads > 1) throw new Error("provider unavailable");
    return snapshot;
  });

  await service({ areaId: PILOT_AREA_ID, cropId: SHALLOT_CROP_ID, plantingDate: "2027-01-08", now: new Date("2026-12-30T00:00:00.000Z") });
  const tooOld = await service({
    areaId: PILOT_AREA_ID,
    cropId: SHALLOT_CROP_ID,
    plantingDate: "2027-01-08",
    now: new Date(Date.parse(snapshot.fetchedAt) + MAX_STALE_AGE_MS + 1),
  });

  assert.equal(tooOld.status, "unavailable");
  assert.equal(tooOld.category, "unknown");
  assert.equal(tooOld.snapshot, null);
});

test("invalid planting dates are rejected", () => {
  assert.throws(() => assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-02-31",
    seasonalRiskFixtures.fresh,
  ), /Invalid planting date/);
});

test("handoff fixtures for Zaki and Farell are synthetic and pin template versions", () => {
  assert.equal(syntheticShallotHarvestFixture.provenance, "synthetic");
  assert.equal(syntheticShallotHarvestFixture.areaId, PILOT_AREA_ID);
  assert.equal(syntheticShallotHarvestFixture.cropId, SHALLOT_CROP_ID);
  assert.deepEqual(
    syntheticShallotHarvestFixture.scenarios.map((item) => item.yieldKg),
    [1000, 500, 0],
  );

  assert.equal(syntheticCatalogCommodityReferenceFixture.provenance, "synthetic");
  assert.equal(syntheticCatalogCommodityReferenceFixture.areaId, PILOT_AREA_ID);
  assert.equal(syntheticCatalogCommodityReferenceFixture.cropId, SHALLOT_CROP_ID);
  assert.equal(syntheticCatalogCommodityReferenceFixture.unit, "kg");
});

test("wet and dry fixtures keep category unknown until local thresholds are validated", () => {
  const now = new Date("2026-12-30T00:00:00.000Z");
  const wet = assessSeasonalRisk(PILOT_AREA_ID, SHALLOT_CROP_ID, "2027-01-08", seasonalRiskFixtures.wet, now);
  const dry = assessSeasonalRisk(PILOT_AREA_ID, SHALLOT_CROP_ID, "2027-01-08", seasonalRiskFixtures.dry, now);

  assert.equal(wet.status, "fresh");
  assert.equal(wet.category, "unknown");
  assert.equal(dry.status, "fresh");
  assert.equal(dry.category, "unknown");
});

test("provider adapter retries once on transient HTTP 503 and does not retry on HTTP 400", async () => {
  let attempts = 0;
  const snapshot = await fetchOpenMeteoSeasonalSnapshot(
    PILOT_AREA_ID,
    new Date("2026-12-30T00:00:00.000Z"),
    async () => {
      attempts += 1;
      if (attempts === 1) return new Response("busy", { status: 503 });
      return new Response(JSON.stringify({
        monthly_units: { precipitation_mean: "mm" },
        monthly: { time: ["2027-01-01"], precipitation_mean: [120] },
      }), { status: 200 });
    },
  );
  assert.equal(attempts, 2);
  assert.equal(snapshot.monthly[0]?.precipitationMm, 120);

  let badRequestAttempts = 0;
  await assert.rejects(() => fetchOpenMeteoSeasonalSnapshot(
    PILOT_AREA_ID,
    new Date("2026-12-30T00:00:00.000Z"),
    async () => {
      badRequestAttempts += 1;
      return new Response("bad request", { status: 400 });
    },
  ), /HTTP 400/);
  assert.equal(badRequestAttempts, 1);
});

test("provider expiry rolls over at the monthly update boundary and treats exact expiry as stale", async () => {
  const okResponse = () => new Response(JSON.stringify({
    monthly_units: { precipitation_mean: "mm" },
    monthly: { time: ["2027-01-01", "2027-02-01"], precipitation_mean: [110, 120] },
  }), { status: 200 });

  const beforeBoundary = await fetchOpenMeteoSeasonalSnapshot(
    PILOT_AREA_ID,
    new Date("2027-01-04T23:59:59.000Z"),
    async () => okResponse(),
  );
  const atBoundary = await fetchOpenMeteoSeasonalSnapshot(
    PILOT_AREA_ID,
    new Date("2027-01-05T00:00:00.000Z"),
    async () => okResponse(),
  );

  assert.equal(beforeBoundary.expiresAt, "2027-01-05T00:00:00.000Z");
  assert.equal(atBoundary.expiresAt, "2027-02-05T00:00:00.000Z");

  const staleAtExpiry = assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-01-08",
    beforeBoundary,
    new Date("2027-01-05T00:00:00.000Z"),
  );
  assert.equal(staleAtExpiry.status, "stale");
});

test("planting dates before the first forecast month flag missing planting-month coverage", () => {
  const risk = assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2026-10-08",
    seasonalRiskFixtures.fresh,
    new Date("2026-12-30T00:00:00.000Z"),
  );

  assert.equal(risk.status, "fresh");
  assert.equal(risk.category, "unknown");
  assert.deepEqual(risk.reasons[0], { month: "2026-10", code: "forecast_horizon_missing" });
  assert.ok(risk.reasons.some((reason) => reason.month === "2027-01" && reason.code === "thresholds_unvalidated"));
});

test("flags a planting month omitted between forecast months", () => {
  const snapshot = seasonalRiskFixtures.fresh!;
  const risk = assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-02-08",
    { ...snapshot, monthly: snapshot.monthly.filter(({ month }) => month !== "2027-02") },
    new Date("2026-12-30T00:00:00.000Z"),
  );

  assert.equal(risk.status, "fresh");
  assert.deepEqual(risk.reasons, [
    { month: "2027-02", code: "forecast_horizon_missing" },
    { month: "2027-03", code: "thresholds_unvalidated" },
  ]);
});

test("weather service isolates cached snapshots from caller mutation and limits synthetic fallback to demo mode", async () => {
  const providerSnapshot = {
    ...seasonalRiskFixtures.fresh!,
    provenance: "provider" as const,
    source: "Open-Meteo Seasonal Forecast API",
  };
  const cachedService = createSeasonalRiskService(async () => providerSnapshot);
  const now = new Date("2026-12-30T00:00:00.000Z");

  const first = await cachedService({ areaId: PILOT_AREA_ID, cropId: SHALLOT_CROP_ID, plantingDate: "2027-01-08", now });
  first.snapshot!.monthly[0]!.precipitationMm = 9999;

  const second = await cachedService({ areaId: PILOT_AREA_ID, cropId: SHALLOT_CROP_ID, plantingDate: "2027-01-08", now });
  assert.equal(second.snapshot?.monthly[0]?.precipitationMm, 110);

  const failingService = createSeasonalRiskService(async () => {
    throw new Error("provider unavailable");
  });
  const pilotResult = await failingService({
    areaId: PILOT_AREA_ID,
    cropId: SHALLOT_CROP_ID,
    plantingDate: "2027-01-08",
    datasetMode: "pilot",
    now,
  });
  const demoResult = await failingService({
    areaId: PILOT_AREA_ID,
    cropId: SHALLOT_CROP_ID,
    plantingDate: "2027-01-08",
    datasetMode: "demo",
    now,
  });

  assert.equal(pilotResult.status, "unavailable");
  assert.equal(pilotResult.snapshot, null);
  assert.equal(demoResult.status, "fresh");
  assert.equal(demoResult.snapshot?.provenance, "synthetic");
  assert.ok(demoResult.reasons.some((reason) => reason.code === "provider_unavailable"));
});
