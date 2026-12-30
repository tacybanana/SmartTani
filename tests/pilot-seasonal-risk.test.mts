import assert from "node:assert/strict";
import test from "node:test";
import { getBudgetTemplate, getPilotProfile, getTemplateReference, PILOT_AREA_ID, SHALLOT_CROP_ID } from "../src/features/pilot/profile.ts";
import { syntheticShallotBudgetFixture } from "../src/features/pilot/fixtures.ts";
import { GET as getPilotRoute } from "../src/app/api/v1/pilot/route.ts";
import { GET as getSeasonalRiskRoute } from "../src/app/api/v1/seasonal-risk/route.ts";
import { assessSeasonalRisk } from "../src/features/seasonal-risk/assess.ts";
import { fetchOpenMeteoSeasonalSnapshot } from "../src/features/seasonal-risk/open-meteo.server.ts";
import { seasonalRiskFixtures } from "../src/features/seasonal-risk/fixtures.ts";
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
      assert.equal(url.searchParams.get("monthly"), "precipitation_sum");
      assert.equal(url.searchParams.get("models"), "ecmwf_seas5");
      assert.equal(url.searchParams.get("latitude"), "-7.951495");
      return new Response(JSON.stringify({
        monthly_units: { precipitation_sum: "mm" },
        monthly: { time: ["2027-01", "2027-02"], precipitation_sum: [110, 140] },
      }), { status: 200, headers: { "content-type": "application/json" } });
    },
  );

  assert.equal(snapshot.referenceLocationLabel, "Kalurahan Selopamioro (titik acuan publik wilayah)");
  assert.equal(snapshot.monthly[0]?.precipitationMm, 110);
  assert.equal(snapshot.coverage.spatialResolutionKm, 36);
  assert.equal(snapshot.issuedAt, null);
  assert.equal(snapshot.expiresAt, "2027-01-05T00:00:00.000Z");
});

test("provider adapter rejects a response with an unsupported unit", async () => {
  await assert.rejects(() => fetchOpenMeteoSeasonalSnapshot(
    PILOT_AREA_ID,
    new Date("2026-12-30T00:00:00.000Z"),
    async () => new Response(JSON.stringify({
      monthly_units: { precipitation_sum: "inch" },
      monthly: { time: ["2027-01"], precipitation_sum: [10] },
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
