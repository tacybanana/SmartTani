import type { explainSimulation } from "./explain-simulation";

type Service = typeof explainSimulation;
type ServiceDependencies = Parameters<Service>[1];
type VerifiedSession = NonNullable<Parameters<Service>[0]["session"]> & { mode: "pilot" | "demo" };
type RouteDependencies = ServiceDependencies & {
  readSession: (request: Request) => Promise<VerifiedSession | null>;
  retryAfterSeconds: (session: VerifiedSession) => Promise<number | null>;
};

const messages = {
  BAD_REQUEST: "Isi permintaan atau parameter tidak valid.",
  UNAUTHENTICATED: "Sesi tidak ada atau sudah kedaluwarsa.",
  FORBIDDEN: "Role atau asal permintaan tidak diizinkan.",
  NOT_FOUND: "Simulasi tidak ditemukan.",
  RATE_LIMITED: "Batas permintaan tercapai.",
};

export function explanationProblem(status: number, code: keyof typeof messages, retryAfter?: number) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (retryAfter !== undefined) headers.set("Retry-After", String(retryAfter));
  return Response.json({ code, message: messages[code] }, { status, headers });
}

export function createExplanationPost(explain: Service, deps: RouteDependencies) {
  return async (request: Request, params: { planId: string; simulationId: string }) => {
    const session = await deps.readSession(request);
    if (!session) return explanationProblem(401, "UNAUTHENTICATED");
    const requestUrl = new URL(request.url);
    const host = request.headers.get("host")?.toLowerCase() ?? requestUrl.host;
    const expectedOrigin = requestUrl.protocol + "//" + host;
    if (session.role !== "farmer" || request.headers.get("origin") !== expectedOrigin) {
      return explanationProblem(403, "FORBIDDEN");
    }

    if (!params.planId || !params.simulationId) return explanationProblem(400, "BAD_REQUEST");
    const mediaType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
    if (mediaType !== "application/json") return explanationProblem(400, "BAD_REQUEST");
    let input: unknown;
    try {
      input = await request.json();
    } catch {
      return explanationProblem(400, "BAD_REQUEST");
    }
    if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).length !== 1
      || !("purpose" in input) || (input.purpose !== "summary" && input.purpose !== "restructuring_draft")) {
      return explanationProblem(400, "BAD_REQUEST");
    }

    const retryAfter = await deps.retryAfterSeconds(session);
    if (retryAfter !== null) return explanationProblem(429, "RATE_LIMITED", Math.max(1, Math.ceil(retryAfter)));

    const result = await explain({ ...params, session, purpose: input.purpose }, {
      readSimulation: deps.readSimulation,
      selectWithModel: session.mode === "demo" ? deps.selectWithModel : undefined,
    });
    if (result.status !== 200) return explanationProblem(result.status, result.code);
    return Response.json(result.body, { headers: { "Cache-Control": "private, no-store" } });
  };
}
