import type { explainSimulation } from "./explain-simulation";

type Selector = NonNullable<Parameters<typeof explainSimulation>[1]["selectWithModel"]>;

export const geminiModel = "gemini-3.5-flash-lite";
const generateUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent";

type Candidate = {
  finishReason?: string;
  content?: { parts?: Array<{ text?: string; thought?: boolean }> };
};

export function createGeminiSelector(apiKey: string | undefined, request: typeof fetch = fetch): Selector | undefined {
  const key = apiKey?.trim();
  if (!key) return undefined;

  return async (input, signal) => {
    const eligibleFacts = input.facts.filter((fact) => fact.actions.length > 0);
    const response = await request(generateUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      cache: "no-store",
      redirect: "error",
      signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: "Choose one contingency action for the supplied purpose. Pair a fact ID with an action listed for that exact fact. For summaries, prioritize an installment shortfall, then another cash deficit, then actionable weather. For a restructuring draft, use an installment shortfall. Return only factId and action as JSON.",
          }],
        },
        contents: [{ role: "user", parts: [{ text: JSON.stringify(input) }] }],
        generationConfig: {
          maxOutputTokens: 256,
          responseMimeType: "application/json",
          responseJsonSchema: {
            type: "object",
            properties: {
              factId: { type: "string", enum: eligibleFacts.map(({ id }) => id) },
              action: { type: "string", enum: [...new Set(eligibleFacts.flatMap(({ actions }) => actions))] },
            },
            required: ["factId", "action"],
            additionalProperties: false,
          },
        },
      }),
    });
    if (!response.ok) throw new Error("Gemini request failed");

    const payload = await response.json() as { candidates?: Candidate[] };
    const candidate = payload.candidates?.[0];
    if (candidate?.finishReason !== "STOP" || !Array.isArray(candidate.content?.parts)) {
      throw new Error("Gemini returned an incomplete response");
    }

    const text = candidate.content.parts
      .filter((part) => part.thought !== true && typeof part.text === "string")
      .map((part) => part.text)
      .join("");
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new Error("Gemini response was not JSON");
    }
  };
}
