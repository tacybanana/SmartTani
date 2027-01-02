import type { BudgetTemplate, PilotProfile, TemplateReference } from "./types.ts";

export const PILOT_AREA_ID = "id-diy-bantul-imogiri-selopamioro-nawungan";
export const PILOT_PROFILE_VERSION = "nawungan-profile-v1";
export const SHALLOT_CROP_ID = "bawang-merah";
export const SHALLOT_TEMPLATE_VERSION = "nawungan-shallot-template-v1";

const profile: PilotProfile = {
  areaId: PILOT_AREA_ID,
  label: "Nawungan, Selopamioro, Imogiri, Bantul",
  administrativeLabel: "Padukuhan Nawungan · Kalurahan Selopamioro · Kapanewon Imogiri · Kabupaten Bantul · DI Yogyakarta",
  profileVersion: PILOT_PROFILE_VERSION,
  provenance: "mixed",
  sourceIds: ["selopamioro-area", "bantul-shallot", "shallot-cultivation-sop", "selopamioro-reference-point"],
  sources: [
    {
      id: "selopamioro-area",
      label: "Kalurahan Selopamioro: wilayah administratif",
      url: "https://selopamioro.bantulkab.go.id/first/wilayah",
      note: "Situs kalurahan mencatat Nawungan 1 dan Nawungan 2 sebagai padukuhan. Profil ini mempertahankan nama area yang dipilih pengguna dan tidak memilih lahan petani.",
    },
    {
      id: "bantul-shallot",
      label: "Pemkab Bantul: bawang merah Nawungan dan Kelompok Tani Lestari Mulyo",
      url: "https://bantulkab.go.id/berita/detail/4373/pjs-bupati-bantul-kunker-ke-lahan-pertanian-bawang-merah--glowing-semi-organik.html",
      note: "Mendukung keberadaan budidaya bawang merah di Nawungan I. Artikel ini tidak memuat anggaran atau kuantitas yang berlaku bagi semua petani.",
    },
    {
      id: "shallot-cultivation-sop",
      label: "Direktorat Jenderal Hortikultura: SOP budidaya bawang merah",
      url: "https://hortikultura.pertanian.go.id/wp-content/uploads/2021/03/SOP-Budidaya-Bawang-Merah-Umbi.pdf",
      note: "Dipakai untuk menamai tahap budidaya. Validasi lokal dokumen berasal dari Nganjuk; tidak dipakai sebagai harga atau dosis Nawungan.",
    },
    {
      id: "selopamioro-reference-point",
      label: "IOP Conference Series: koordinat wilayah Kalurahan Selopamioro",
      url: "https://doi.org/10.1088/1755-1315/355/1/012017",
      note: "Koordinat yang disebut sebagai referensi wilayah desa Selopamioro, bukan koordinat lahan petani. Dipakai hanya untuk acuan cuaca kawasan yang beresolusi kasar.",
    },
  ],
  crops: [
    {
      id: SHALLOT_CROP_ID,
      label: "Bawang merah",
      template: {
        id: "bawang-merah-nawungan",
        version: SHALLOT_TEMPLATE_VERSION,
        status: "local_values_unverified",
        items: [
          {
            id: "land-preparation",
            stage: "preparation",
            label: "Pengolahan dan persiapan lahan",
            unit: "service",
            defaultQuantity: null,
            defaultUnitCostIdr: null,
            defaultDateOffsetDays: null,
            valueProvenance: "unknown",
            sourceIds: ["shallot-cultivation-sop"],
          },
          {
            id: "seed-bulbs",
            stage: "planting",
            label: "Umbi bibit",
            unit: "kg",
            defaultQuantity: null,
            defaultUnitCostIdr: null,
            defaultDateOffsetDays: null,
            valueProvenance: "unknown",
            sourceIds: ["shallot-cultivation-sop"],
          },
          {
            id: "organic-fertilizer",
            stage: "planting",
            label: "Pupuk organik",
            unit: "kg",
            defaultQuantity: null,
            defaultUnitCostIdr: null,
            defaultDateOffsetDays: null,
            valueProvenance: "unknown",
            sourceIds: ["bantul-shallot"],
          },
          {
            id: "biological-pest-management",
            stage: "maintenance",
            label: "Pengendalian hama dan penyakit",
            unit: "service",
            defaultQuantity: null,
            defaultUnitCostIdr: null,
            defaultDateOffsetDays: null,
            valueProvenance: "unknown",
            sourceIds: ["bantul-shallot", "shallot-cultivation-sop"],
          },
          {
            id: "field-labor",
            stage: "maintenance",
            label: "Tenaga kerja perawatan",
            unit: "day",
            defaultQuantity: null,
            defaultUnitCostIdr: null,
            defaultDateOffsetDays: null,
            valueProvenance: "unknown",
            sourceIds: ["shallot-cultivation-sop"],
          },
          {
            id: "harvest-and-postharvest",
            stage: "postharvest",
            label: "Panen, pengeringan, dan sortasi",
            unit: "service",
            defaultQuantity: null,
            defaultUnitCostIdr: null,
            defaultDateOffsetDays: null,
            valueProvenance: "unknown",
            sourceIds: ["shallot-cultivation-sop"],
          },
        ],
      },
    },
  ],
};

export function getPilotProfile(): PilotProfile {
  return structuredClone(profile);
}

export function getBudgetTemplate(cropId: string): BudgetTemplate | null {
  const crop = profile.crops.find((item) => item.id === cropId);
  return crop ? structuredClone(crop.template) : null;
}

export function getTemplateReference(cropId: string): TemplateReference | null {
  const crop = profile.crops.find((item) => item.id === cropId);
  if (!crop) return null;

  return {
    areaId: profile.areaId,
    profileVersion: profile.profileVersion,
    cropId: crop.id,
    templateVersion: crop.template.version,
  };
}
