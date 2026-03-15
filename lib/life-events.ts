import type { LifeEvent } from "./types";

/**
 * Adjust base withdrawal for life events in a given year.
 * Income events reduce withdrawal need; expense events increase it.
 */
export function applyLifeEvents(
  baseWithdrawal: number,
  year: number,
  events: LifeEvent[],
  inflationRate: number = 0.025
): number {
  let net = baseWithdrawal;
  for (const event of events) {
    if (year < event.startYear) continue;
    if (event.endYear !== undefined && year > event.endYear) continue;

    let amount = event.amount;
    if (event.inflationAdjusted) {
      amount *= Math.pow(1 + inflationRate, year - 1);
    }

    if (event.type === "income") {
      net -= amount; // income reduces withdrawal need
    } else {
      net += amount; // expense increases withdrawal need
    }
  }
  return Math.max(0, net);
}

/** Common life event presets */
export const LIFE_EVENT_PRESETS: Omit<LifeEvent, "startYear" | "endYear">[] = [
  {
    name: "Social Security",
    type: "income",
    amount: 24000,
    inflationAdjusted: true,
  },
  {
    name: "Pension",
    type: "income",
    amount: 18000,
    inflationAdjusted: false,
  },
  {
    name: "Home Purchase",
    type: "expense",
    amount: 50000,
    inflationAdjusted: false,
  },
  {
    name: "Medical Expense",
    type: "expense",
    amount: 30000,
    inflationAdjusted: false,
  },
  {
    name: "Inheritance",
    type: "income",
    amount: 100000,
    inflationAdjusted: false,
  },
];

/** Encode life events to URL-safe string */
export function encodeLifeEvents(events: LifeEvent[]): string {
  if (events.length === 0) return "";
  return btoa(JSON.stringify(events));
}

/** Decode life events from URL-safe string */
export function decodeLifeEvents(encoded: string): LifeEvent[] {
  if (!encoded) return [];
  try {
    const parsed = JSON.parse(atob(encoded));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e: LifeEvent) =>
        typeof e.name === "string" &&
        (e.type === "income" || e.type === "expense") &&
        typeof e.amount === "number" &&
        typeof e.startYear === "number"
    );
  } catch {
    return [];
  }
}
