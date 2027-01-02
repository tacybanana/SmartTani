const scenarioNames = {
  success: "Panen berhasil",
  partial: "Panen sebagian",
  failure: "Panen gagal",
} as const;

const riskNames = { low: "rendah", medium: "sedang", high: "tinggi", unknown: "belum diketahui" };
const weatherReasons = {
  below_rainfall_range: "curah hujan di bawah kisaran",
  above_rainfall_range: "curah hujan di atas kisaran",
  missing_data: "data belum tersedia",
  within_range: "curah hujan dalam kisaran",
  thresholds_unvalidated: "ambang curah hujan lokal belum tervalidasi",
  forecast_horizon_missing: "bulan tanam di luar cakupan prakiraan",
  provider_unavailable: "penyedia cuaca sedang tidak tersedia",
};

const actions = {
  review_flexible_spending: "Tinjau belanja yang masih bisa ditunda.",
  review_payment_schedule: "Tinjau tanggal pembayaran dan hubungi pemberi pinjaman untuk membahas opsi yang tersedia.",
  review_planting_window: "Tinjau jendela tanam dengan memperhatikan bulan yang terdampak.",
} as const;

type Scenario = keyof typeof scenarioNames;
type Action = keyof typeof actions;
type Purpose = "summary" | "restructuring_draft";
type Session = { userId: string; datasetId: string; role: "farmer" | "buyer" };

type Snapshot = {
  id: string;
  planId: string;
  ownerId: string;
  datasetId: string;
  risk: {
    status: "fresh" | "stale" | "unavailable";
    category: keyof typeof riskNames;
    reasons: ReadonlyArray<{ month: string; code: keyof typeof weatherReasons }>;
    snapshot: {
      issuedAt: string | null;
      fetchedAt?: string;
      provenance: "synthetic" | "provider";
    } | null;
  };
  scenarios: Record<Scenario, {
    firstDeficitDate: string | null;
    cashPositions: ReadonlyArray<{
      date: string;
      closingCashIdr: number;
      installmentDueIdr: number;
      shortfallIdr: number;
    }>;
  }>;
  additionalReserveIdr: number;
};

type WeatherContext = {
  category: Snapshot["risk"]["category"];
  reasons: Snapshot["risk"]["reasons"];
};

type Fact = {
  id: Scenario | "weather" | "reserve";
  signal: "installment_shortfall" | "cash_deficit" | "no_deficit" | "reserve" | "fresh" | "stale" | "unavailable";
  text: string;
  actions: readonly Action[];
  weather?: WeatherContext;
};

type ModelInput = {
  purpose: Purpose;
  facts: Array<Pick<Fact, "id" | "signal" | "actions" | "weather">>;
};

type Dependencies = {
  readSimulation: (scope: {
    ownerId: string;
    datasetId: string;
    planId: string;
    simulationId: string;
  }) => Promise<Snapshot | null>;
  selectWithModel?: (input: ModelInput, signal: AbortSignal) => Promise<unknown>;
  modelTimeoutMs?: number;
};

type Explanation = { source: "ai" | "template"; text: string };
type Result =
  | { status: 200; body: Explanation }
  | { status: 400 | 401 | 403 | 404; code: "BAD_REQUEST" | "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" };

const defaultModelTimeoutMs = 15000;
const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isRupiah(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function weatherFact(risk: Snapshot["risk"]): Fact {
  const reasons = risk.reasons.map(({ month, code }) => ({ month, code }));
  const uniqueReasons = new Set(reasons.map(({ month, code }) => month + ":" + code));
  const validReasons = uniqueReasons.size === reasons.length && reasons.every(({ month, code }) =>
    /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && Object.hasOwn(weatherReasons, code),
  );
  const details = validReasons
    ? reasons.map(({ month, code }) => `${month}: ${weatherReasons[code]}`).join("; ")
    : "";
  const snapshot = risk.snapshot;
  const timestamp = snapshot?.issuedAt ?? snapshot?.fetchedAt;
  const date = timestamp?.slice(0, 10);
  if (
    risk.status === "unavailable" || !snapshot || !timestamp || !date || !isDate(date)
    || !Number.isFinite(Date.parse(timestamp)) || !validReasons || !Object.hasOwn(riskNames, risk.category)
    || reasons.every(({ code }) => code === "missing_data")
  ) {
    const unavailableDetails = risk.status === "unavailable" && details ? ` ${details}.` : "";
    return {
      id: "weather", signal: "unavailable", actions: [],
      text: `Data cuaca belum memadai. Simulasi kas tetap bisa ditinjau.${unavailableDetails}`,
      ...(unavailableDetails && { weather: { category: "unknown", reasons } }),
    };
  }

  const source = snapshot.provenance === "synthetic" ? "data simulasi" : "data penyedia cuaca";
  const dateLabel = snapshot.issuedAt === null
    ? `diambil ${date}. Tanggal terbit tidak diketahui`
    : `terbit ${date}`;
  const stale = risk.status === "stale" ? " Data ini sudah usang." : "";
  const canReviewWindow = risk.status === "fresh"
    && (risk.category === "medium" || risk.category === "high")
    && reasons.some(({ code }) => code === "above_rainfall_range" || code === "below_rainfall_range")
    && !reasons.some(({ code }) =>
      code === "thresholds_unvalidated" || code === "forecast_horizon_missing" || code === "provider_unavailable",
    );
  return {
    id: "weather",
    signal: risk.status,
    text: `Risiko cuaca ${riskNames[risk.category]} menurut ${source} ${dateLabel}.${stale} ${details}.`,
    actions: canReviewWindow ? ["review_planting_window"] : [],
    weather: { category: risk.category, reasons },
  };
}

function financeFacts(snapshot: Snapshot): Fact[] {
  const facts: Fact[] = [];
  for (const id of Object.keys(scenarioNames) as Scenario[]) {
    const { cashPositions, firstDeficitDate } = snapshot.scenarios[id];
    const dates = new Set(cashPositions.map((position) => position.date));
    if (dates.size !== cashPositions.length || cashPositions.some((position) =>
      !isDate(position.date) || !Number.isSafeInteger(position.closingCashIdr)
      || !isRupiah(position.installmentDueIdr) || !isRupiah(position.shortfallIdr),
    )) continue;

    const ordered = [...cashPositions].sort((a, b) => a.date.localeCompare(b.date));
    const firstDeficit = ordered.find((position) => position.closingCashIdr < 0);
    if ((firstDeficit?.date ?? null) !== firstDeficitDate) continue;

    const missedPayment = ordered.find((position) =>
      position.installmentDueIdr > 0 && position.shortfallIdr > 0 && position.closingCashIdr < 0,
    );
    if (missedPayment) {
      facts.push({
        id, signal: "installment_shortfall",
        text: `${scenarioNames[id]}: kas diproyeksikan kurang ${rupiah.format(missedPayment.shortfallIdr)} saat angsuran jatuh tempo pada ${missedPayment.date}.`,
        actions: ["review_flexible_spending", "review_payment_schedule"],
      });
    } else if (firstDeficit) {
      facts.push({
        id, signal: "cash_deficit",
        text: `${scenarioNames[id]}: saldo kas pertama kali negatif pada ${firstDeficit.date} (${rupiah.format(firstDeficit.closingCashIdr)}).`,
        actions: ["review_flexible_spending"],
      });
    } else if (ordered.length > 0) {
      facts.push({
        id, signal: "no_deficit", actions: [],
        text: `${scenarioNames[id]}: tidak ada saldo negatif pada tanggal yang disimulasikan.`,
      });
    }
  }

  if (facts.length === 3 && isRupiah(snapshot.additionalReserveIdr) && snapshot.additionalReserveIdr > 0) {
    facts.push({
      id: "reserve", signal: "reserve", actions: [],
      text: `Cadangan tambahan menurut mesin kas: ${rupiah.format(snapshot.additionalReserveIdr)}.`,
    });
  }
  return facts;
}

function readModelSelection(value: unknown, facts: Fact[]): { fact: Fact; action: Action } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const output = value as Record<string, unknown>;
  if (Object.keys(output).length !== 2 || !Object.hasOwn(output, "factId") || !Object.hasOwn(output, "action")) {
    return null;
  }
  const fact = facts.find(({ id }) => id === output.factId);
  const action = fact?.actions.find((candidate) => candidate === output.action);
  return fact && action ? { fact, action } : null;
}

async function selectAction(
  selectWithModel: NonNullable<Dependencies["selectWithModel"]>,
  purpose: Purpose,
  facts: Fact[],
  timeoutMs: number,
) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timedOut = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error("Model timed out"));
      }, timeoutMs);
    });
    const output = await Promise.race([
      selectWithModel({
        purpose,
        facts: facts.map(({ id, signal, actions: allowed, weather }) => ({
          id, signal, actions: [...allowed],
          ...(weather && { weather }),
        })),
      }, controller.signal),
      timedOut,
    ]);
    return readModelSelection(output, facts);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function explainSimulation(
  request: { session: Session | null; planId: string; simulationId: string; purpose: unknown },
  dependencies: Dependencies,
): Promise<Result> {
  const { session, planId, simulationId, purpose } = request;
  if (!session) return { status: 401, code: "UNAUTHENTICATED" };
  if (session.role !== "farmer") return { status: 403, code: "FORBIDDEN" };
  if (purpose !== "summary" && purpose !== "restructuring_draft") return { status: 400, code: "BAD_REQUEST" };

  const scope = { ownerId: session.userId, datasetId: session.datasetId, planId, simulationId };
  const snapshot = await dependencies.readSimulation(scope);
  if (!snapshot || snapshot.id !== simulationId || snapshot.planId !== planId
    || snapshot.ownerId !== scope.ownerId || snapshot.datasetId !== scope.datasetId) {
    return { status: 404, code: "NOT_FOUND" };
  }

  const finance = financeFacts(snapshot);
  const weather = weatherFact(snapshot.risk);
  const paymentFacts = finance
    .filter((fact) => fact.signal === "installment_shortfall")
    .map((fact) => ({ ...fact, actions: ["review_payment_schedule"] as const }));
  const candidates = purpose === "summary"
    ? [...finance, weather].filter((fact) => fact.actions.length > 0)
    : paymentFacts;
  const modelFacts = purpose === "summary" && weather.actions.length === 0
    ? [...candidates, weather]
    : candidates;
  const selection = dependencies.selectWithModel && candidates.length > 0
    ? await selectAction(dependencies.selectWithModel, purpose, modelFacts, dependencies.modelTimeoutMs ?? defaultModelTimeoutMs)
    : null;

  if (purpose === "restructuring_draft") {
    const fact = selection?.fact ?? paymentFacts[0];
    const text = fact
      ? `Draf untuk ditinjau sebelum dikirim:\n\nYth. pemberi pinjaman, berdasarkan simulasi usaha tani saya, ${fact.text} Saya ingin membahas opsi penyesuaian jadwal pembayaran yang tersedia. Mohon informasi mengenai proses dan dokumen yang dibutuhkan.`
      : "Belum ada proyeksi kekurangan pada tanggal angsuran yang dapat dipakai untuk menyusun draf.";
    return { status: 200, body: { source: selection ? "ai" : "template", text } };
  }

  const lines = [weather.text, ...finance.map(({ text }) => text)];
  if (finance.filter(({ id }) => id !== "reserve").length < 3) {
    lines.push("Sebagian hasil kas belum cukup lengkap atau konsisten untuk diringkas.");
  }
  if (selection) {
    const reference = selection.fact.id === "weather" ? "Cuaca" : scenarioNames[selection.fact.id as Scenario];
    lines.push(`Saran untuk ${reference}: ${actions[selection.action]}`);
  } else {
    const fallbackActions = new Set(candidates.flatMap((fact) => fact.actions));
    lines.push(...Array.from(fallbackActions, (action) => actions[action]));
  }
  return { status: 200, body: { source: selection ? "ai" : "template", text: lines.join("\n") } };
}
