import type { BudgetStage, BudgetUnit } from "./types.ts";
import { PILOT_AREA_ID, PILOT_PROFILE_VERSION, SHALLOT_CROP_ID, SHALLOT_TEMPLATE_VERSION } from "./profile.ts";

export interface SyntheticBudgetLine {
  id: string;
  templateItemId: string;
  stage: BudgetStage;
  label: string;
  quantity: number;
  unit: BudgetUnit;
  unitCostIdr: number;
  date: string;
}

export const syntheticShallotBudgetFixture = {
  id: "fixture-shallot-budget-v1",
  provenance: "synthetic" as const,
  warning: "Angka ini hanya untuk uji/demo. Bukan biaya atau dosis petani Nawungan.",
  areaId: PILOT_AREA_ID,
  profileVersion: PILOT_PROFILE_VERSION,
  cropId: SHALLOT_CROP_ID,
  templateVersion: SHALLOT_TEMPLATE_VERSION,
  areaHa: 0.1,
  lines: [
    {
      id: "00000000-0000-4000-8000-000000000001",
      templateItemId: "land-preparation",
      stage: "preparation",
      label: "CONTOH SINTETIS: persiapan lahan",
      quantity: 1,
      unit: "service",
      unitCostIdr: 1000,
      date: "2027-01-01",
    },
    {
      id: "00000000-0000-4000-8000-000000000002",
      templateItemId: "seed-bulbs",
      stage: "planting",
      label: "CONTOH SINTETIS: umbi bibit",
      quantity: 1,
      unit: "kg",
      unitCostIdr: 1000,
      date: "2027-01-08",
    },
    {
      id: "00000000-0000-4000-8000-000000000003",
      templateItemId: "organic-fertilizer",
      stage: "planting",
      label: "CONTOH SINTETIS: pupuk organik",
      quantity: 1,
      unit: "kg",
      unitCostIdr: 1000,
      date: "2027-01-10",
    },
    {
      id: "00000000-0000-4000-8000-000000000004",
      templateItemId: "biological-pest-management",
      stage: "maintenance",
      label: "CONTOH SINTETIS: pengendalian hama",
      quantity: 1,
      unit: "service",
      unitCostIdr: 1000,
      date: "2027-01-20",
    },
    {
      id: "00000000-0000-4000-8000-000000000005",
      templateItemId: "harvest-and-postharvest",
      stage: "postharvest",
      label: "CONTOH SINTETIS: panen dan sortasi",
      quantity: 1,
      unit: "service",
      unitCostIdr: 1000,
      date: "2027-03-20",
    },
  ] satisfies SyntheticBudgetLine[],
};

export interface SyntheticHarvestScenario {
  id: string;
  label: string;
  harvestDate: string;
  yieldKg: number;
  fallbackPricePerKgIdr: number;
}

export const syntheticShallotHarvestFixture = {
  id: "fixture-shallot-harvest-v1",
  provenance: "synthetic" as const,
  warning: "Hasil panen dan harga ini hanya untuk uji/demo engine Zaki. Bukan data panen Nawungan.",
  areaId: PILOT_AREA_ID,
  profileVersion: PILOT_PROFILE_VERSION,
  cropId: SHALLOT_CROP_ID,
  templateVersion: SHALLOT_TEMPLATE_VERSION,
  unit: "kg" as const,
  scenarios: [
    {
      id: "harvest-normal",
      label: "CONTOH SINTETIS: panen penuh",
      harvestDate: "2027-03-25",
      yieldKg: 1000,
      fallbackPricePerKgIdr: 10000,
    },
    {
      id: "harvest-partial",
      label: "CONTOH SINTETIS: panen sebagian",
      harvestDate: "2027-03-25",
      yieldKg: 500,
      fallbackPricePerKgIdr: 10000,
    },
    {
      id: "harvest-zero",
      label: "CONTOH SINTETIS: gagal panen (nol)",
      harvestDate: "2027-03-25",
      yieldKg: 0,
      fallbackPricePerKgIdr: 10000,
    },
  ] satisfies SyntheticHarvestScenario[],
};

export interface SyntheticCatalogCommodityReference {
  id: string;
  provenance: "synthetic";
  warning: string;
  areaId: string;
  areaLabel: string;
  profileVersion: string;
  cropId: string;
  cropLabel: string;
  templateVersion: string;
  unit: "kg";
  defaultEstimatedVolumeKg: number;
  defaultMinimumOrderKg: number;
  defaultIndicativePricePerKgIdr: number;
}

export const syntheticCatalogCommodityReferenceFixture: SyntheticCatalogCommodityReference = {
  id: "fixture-catalog-commodity-v1",
  provenance: "synthetic",
  warning: "Referensi volume dan harga katalog ini sintetis untuk uji Farell. Bukan harga pasar Nawungan.",
  areaId: PILOT_AREA_ID,
  areaLabel: "Nawungan, Selopamioro, Imogiri, Bantul",
  profileVersion: PILOT_PROFILE_VERSION,
  cropId: SHALLOT_CROP_ID,
  cropLabel: "Bawang merah",
  templateVersion: SHALLOT_TEMPLATE_VERSION,
  unit: "kg",
  defaultEstimatedVolumeKg: 1000,
  defaultMinimumOrderKg: 100,
  defaultIndicativePricePerKgIdr: 10000,
};
