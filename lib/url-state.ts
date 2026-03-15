const KEY_MAP: Record<string, string> = {
  currentSavings: "cs",
  annualSpending: "as",
  annualSavings: "sv",
  expectedReturn: "er",
  withdrawalRate: "wr",
  currentAge: "ca",
  retirementAge: "ra",
  initialPortfolio: "ip",
  annualWithdrawal: "aw",
  years: "yr",
  numSimulations: "ns",
  partTimeIncome: "pt",
  leanMultiplier: "lm",
  fatMultiplier: "fm",
};

const REVERSE_KEY_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(KEY_MAP).map(([k, v]) => [v, k])
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function encodeState(inputs: any): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(inputs)) {
    const shortKey = KEY_MAP[key] || key;
    if (typeof value === "number" && isFinite(value)) {
      params.set(shortKey, String(value));
    }
  }
  return params.toString();
}

export function decodeState<T>(
  searchParams: { get(key: string): string | null },
  defaults: T
): T {
  const result = { ...defaults };

  for (const key of Object.keys(defaults as object)) {
    const shortKey = KEY_MAP[key] || key;
    const raw = searchParams.get(shortKey);
    if (raw !== null) {
      const parsed = Number(raw);
      if (isFinite(parsed)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (result as any)[key] = parsed;
      }
    }
  }

  return result;
}

export function getShortKey(key: string): string {
  return KEY_MAP[key] || key;
}

export function getLongKey(shortKey: string): string {
  return REVERSE_KEY_MAP[shortKey] || shortKey;
}
