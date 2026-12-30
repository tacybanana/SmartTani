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
