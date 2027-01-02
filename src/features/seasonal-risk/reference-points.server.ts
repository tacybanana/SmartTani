import { PILOT_AREA_ID } from "../pilot/profile.ts";

export interface PublicWeatherReferencePoint {
  label: string;
  latitude: number;
  longitude: number;
  sourceUrl: string;
  description: string;
}

// Public Selopamioro village reference, not a farmer's field location.
export const publicWeatherReferencePoints: Record<string, PublicWeatherReferencePoint> = {
  [PILOT_AREA_ID]: {
    label: "Kalurahan Selopamioro (titik acuan publik wilayah)",
    latitude: -7.951495,
    longitude: 110.39204,
    sourceUrl: "https://doi.org/10.1088/1755-1315/355/1/012017",
    description: "Reference point for Kalurahan Selopamioro, used for coarse area guidance only.",
  },
};
