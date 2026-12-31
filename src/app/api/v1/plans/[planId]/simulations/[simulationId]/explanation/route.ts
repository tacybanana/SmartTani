import { createExplanationPost } from "@/features/plan-explanation/explanation-http";
import { explainSimulation } from "@/features/plan-explanation/explain-simulation";
import { createGeminiSelector } from "@/features/plan-explanation/gemini";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: RouteContext<"/api/v1/plans/[planId]/simulations/[simulationId]/explanation">,
) {
  // shortcut: deny deployed requests until verified sessions, scoped reads, and rate limiting are wired.
  const post = createExplanationPost(explainSimulation, {
    readSession: async () => null,
    readSimulation: async () => null,
    retryAfterSeconds: async () => 60,
    selectWithModel: createGeminiSelector(process.env.GEMINI_API_KEY),
  });
  return post(request, await context.params);
}
