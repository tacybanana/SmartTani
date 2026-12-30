import { PILOT_AREA_ID, getBudgetTemplate } from "../../../../features/pilot/profile.ts";
import { getSeasonalRisk } from "../../../../features/seasonal-risk/service.server.ts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };
const waterSources = new Set(["rainfed", "irrigation", "other", "unknown"]);

function problem(status: 400 | 404, code: "BAD_REQUEST" | "NOT_FOUND", message: string): Response {
  return Response.json({ code, message }, { status, headers });
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  for (const key of ["areaId", "cropId", "plantingDate", "waterSource"]) {
    if (params.getAll(key).length > 1) return problem(400, "BAD_REQUEST", `Parameter ${key} must be sent once.`);
  }

  const areaId = params.get("areaId") ?? PILOT_AREA_ID;
  const cropId = params.get("cropId");
  const plantingDate = params.get("plantingDate");
  const waterSource = params.get("waterSource");

  if (!areaId.trim() || !cropId?.trim() || !plantingDate) {
    return problem(400, "BAD_REQUEST", "areaId, cropId, and plantingDate must be valid values.");
  }
  if (!isCalendarDate(plantingDate)) return problem(400, "BAD_REQUEST", "plantingDate must use a valid YYYY-MM-DD date.");
  if (waterSource !== null && !waterSources.has(waterSource)) {
    return problem(400, "BAD_REQUEST", "waterSource is not supported.");
  }
  if (areaId !== PILOT_AREA_ID) return problem(404, "NOT_FOUND", "The requested public pilot area was not found.");
  if (!getBudgetTemplate(cropId)) return problem(404, "NOT_FOUND", "The requested crop profile was not found.");

  const risk = await getSeasonalRisk({ areaId, cropId, plantingDate });
  return Response.json(risk, { headers });
}
