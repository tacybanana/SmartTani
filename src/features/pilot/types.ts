export type BudgetStage = "preparation" | "planting" | "maintenance" | "harvest" | "postharvest";
export type BudgetUnit = "kg" | "litre" | "unit" | "day" | "service";

export interface SourceReference {
  id: string;
  label: string;
  url: string;
  note: string;
}

export interface BudgetTemplateItem {
  id: string;
  stage: BudgetStage;
  label: string;
  unit: BudgetUnit;
  defaultQuantity: number | null;
  defaultUnitCostIdr: number | null;
  defaultDateOffsetDays: number | null;
  valueProvenance: "unknown" | "synthetic";
  sourceIds: string[];
}

export interface BudgetTemplate {
  id: string;
  version: string;
  status: "local_values_unverified" | "synthetic_demo";
  items: BudgetTemplateItem[];
}

export interface CropProfile {
  id: string;
  label: string;
  template: BudgetTemplate;
}

export interface PilotProfile {
  areaId: string;
  label: string;
  administrativeLabel: string;
  profileVersion: string;
  provenance: "mixed";
  sourceIds: string[];
  sources: SourceReference[];
  crops: CropProfile[];
}

export interface TemplateReference {
  areaId: string;
  profileVersion: string;
  cropId: string;
  templateVersion: string;
}
