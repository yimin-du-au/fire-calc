import type { FireInputs } from "./types";

const KEY_MAP: Record<string, string> = {
  currentSavings: "cs",
  annualSpending: "as",
  annualSavings: "sv",
  expectedReturn: "er",
  withdrawalRate: "wr",
};

export function encodeScenarios(scenarios: FireInputs[]): string {
  const params = new URLSearchParams();
  params.set("n", String(scenarios.length));
  scenarios.forEach((scenario, i) => {
    const prefix = `s${i + 1}_`;
    for (const [key, value] of Object.entries(scenario)) {
      const shortKey = KEY_MAP[key] || key;
      if (typeof value === "number" && isFinite(value)) {
        params.set(`${prefix}${shortKey}`, String(value));
      }
    }
  });
  return params.toString();
}

export function decodeScenarios(
  searchParams: { get(key: string): string | null },
  defaults: FireInputs
): FireInputs[] {
  const nRaw = searchParams.get("n");
  const n = nRaw ? Math.min(Math.max(Number(nRaw) || 1, 1), 3) : 1;

  const scenarios: FireInputs[] = [];
  for (let i = 0; i < n; i++) {
    const prefix = `s${i + 1}_`;
    const scenario = { ...defaults };
    for (const key of Object.keys(defaults)) {
      const shortKey = KEY_MAP[key] || key;
      const raw = searchParams.get(`${prefix}${shortKey}`);
      if (raw !== null) {
        const parsed = Number(raw);
        if (isFinite(parsed)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (scenario as any)[key] = parsed;
        }
      }
    }
    scenarios.push(scenario);
  }

  return scenarios;
}
