import { describe, it, expect } from "vitest";
import {
  applyLifeEvents,
  encodeLifeEvents,
  decodeLifeEvents,
} from "./life-events";
import type { LifeEvent } from "./types";

describe("applyLifeEvents", () => {
  it("returns base withdrawal when no events", () => {
    expect(applyLifeEvents(40000, 5, [])).toBe(40000);
  });

  it("reduces withdrawal for income events", () => {
    const events: LifeEvent[] = [
      {
        name: "Social Security",
        type: "income",
        amount: 24000,
        startYear: 1,
        inflationAdjusted: false,
      },
    ];
    expect(applyLifeEvents(40000, 5, events)).toBe(16000);
  });

  it("increases withdrawal for expense events", () => {
    const events: LifeEvent[] = [
      {
        name: "Medical",
        type: "expense",
        amount: 10000,
        startYear: 1,
        inflationAdjusted: false,
      },
    ];
    expect(applyLifeEvents(40000, 5, events)).toBe(50000);
  });

  it("ignores events before start year", () => {
    const events: LifeEvent[] = [
      {
        name: "SS",
        type: "income",
        amount: 24000,
        startYear: 10,
        inflationAdjusted: false,
      },
    ];
    expect(applyLifeEvents(40000, 5, events)).toBe(40000);
  });

  it("ignores events after end year", () => {
    const events: LifeEvent[] = [
      {
        name: "Part-time",
        type: "income",
        amount: 20000,
        startYear: 1,
        endYear: 5,
        inflationAdjusted: false,
      },
    ];
    expect(applyLifeEvents(40000, 6, events)).toBe(40000);
    expect(applyLifeEvents(40000, 5, events)).toBe(20000);
  });

  it("applies inflation adjustment", () => {
    const events: LifeEvent[] = [
      {
        name: "SS",
        type: "income",
        amount: 24000,
        startYear: 1,
        inflationAdjusted: true,
      },
    ];
    // Year 1: 24000 * 1.025^0 = 24000
    expect(applyLifeEvents(40000, 1, events, 0.025)).toBe(16000);
    // Year 10: 24000 * 1.025^9 ≈ 29,937
    const year10 = applyLifeEvents(40000, 10, events, 0.025);
    expect(year10).toBeCloseTo(40000 - 24000 * Math.pow(1.025, 9), 0);
  });

  it("never returns negative (income exceeds withdrawal)", () => {
    const events: LifeEvent[] = [
      {
        name: "Big pension",
        type: "income",
        amount: 100000,
        startYear: 1,
        inflationAdjusted: false,
      },
    ];
    expect(applyLifeEvents(40000, 5, events)).toBe(0);
  });

  it("handles multiple events simultaneously", () => {
    const events: LifeEvent[] = [
      {
        name: "SS",
        type: "income",
        amount: 24000,
        startYear: 1,
        inflationAdjusted: false,
      },
      {
        name: "Home repair",
        type: "expense",
        amount: 5000,
        startYear: 3,
        endYear: 3,
        inflationAdjusted: false,
      },
    ];
    // Year 3: 40000 - 24000 + 5000 = 21000
    expect(applyLifeEvents(40000, 3, events)).toBe(21000);
    // Year 4: 40000 - 24000 = 16000 (home repair ended)
    expect(applyLifeEvents(40000, 4, events)).toBe(16000);
  });
});

describe("encodeLifeEvents / decodeLifeEvents", () => {
  it("round-trips events correctly", () => {
    const events: LifeEvent[] = [
      {
        name: "SS",
        type: "income",
        amount: 24000,
        startYear: 10,
        inflationAdjusted: true,
      },
      {
        name: "Medical",
        type: "expense",
        amount: 50000,
        startYear: 5,
        endYear: 5,
        inflationAdjusted: false,
      },
    ];
    const encoded = encodeLifeEvents(events);
    const decoded = decodeLifeEvents(encoded);
    expect(decoded).toEqual(events);
  });

  it("returns empty array for empty string", () => {
    expect(decodeLifeEvents("")).toEqual([]);
  });

  it("returns empty array for invalid base64", () => {
    expect(decodeLifeEvents("not-valid-base64!!!")).toEqual([]);
  });

  it("returns empty string for empty events", () => {
    expect(encodeLifeEvents([])).toBe("");
  });

  it("filters invalid events during decode", () => {
    const invalid = btoa(JSON.stringify([{ bad: true }, { name: "ok", type: "income", amount: 100, startYear: 1 }]));
    const decoded = decodeLifeEvents(invalid);
    expect(decoded).toHaveLength(1);
    expect(decoded[0].name).toBe("ok");
  });
});
