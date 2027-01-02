import { getPilotProfile } from "../../../../features/pilot/profile.ts";

const headers = { "Cache-Control": "no-store" };

export function GET(): Response {
  return Response.json(getPilotProfile(), { headers });
}
