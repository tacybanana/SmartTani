import assert from "node:assert/strict";
import test from "node:test";
import { getBudgetTemplate, getPilotProfile, getTemplateReference, PILOT_AREA_ID, SHALLOT_CROP_ID } from "../src/features/pilot/profile.ts";
import { syntheticShallotBudgetFixture } from "../src/features/pilot/fixtures.ts";
import { assessSeasonalRisk } from "../src/features/seasonal-risk/assess.ts";
import { fetchOpenMeteoSeasonalSnapshot } from "../src/features/seasonal-risk/open-meteo.server.ts";
import { seasonalRiskFixtures } from "../src/features/seasonal-risk/fixtures.ts";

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

test("invalid planting dates are rejected", () => {
  assert.throws(() => assessSeasonalRisk(
    PILOT_AREA_ID,
    SHALLOT_CROP_ID,
    "2027-02-31",
    seasonalRiskFixtures.fresh,
  ), /Invalid planting date/);
});
