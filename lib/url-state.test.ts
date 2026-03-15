import { describe, it, expect } from "vitest";
import { encodeState, decodeState } from "./url-state";

const DEFAULTS = {
  currentSavings: 100000,
  annualSpending: 40000,
  annualSavings: 20000,
  expectedReturn: 0.07,
  withdrawalRate: 0.04,
};

describe("encodeState", () => {
  it("encodes values with short keys", () => {
    const encoded = encodeState({ currentSavings: 50000 });
    expect(encoded).toContain("cs=50000");
  });

  it("skips non-finite values", () => {
    const encoded = encodeState({ currentSavings: Infinity });
    expect(encoded).not.toContain("cs");
  });
});

describe("decodeState", () => {
  it("round-trips correctly", () => {
    const input = { ...DEFAULTS, currentSavings: 250000 };
    const encoded = encodeState(input);
    const params = new URLSearchParams(encoded);
    const decoded = decodeState(params, DEFAULTS);
    expect(decoded).toEqual(input);
  });

  it("returns defaults for empty params", () => {
    const params = new URLSearchParams();
    const decoded = decodeState(params, DEFAULTS);
    expect(decoded).toEqual(DEFAULTS);
  });

  it("returns defaults for invalid params", () => {
    const params = new URLSearchParams("cs=notanumber&as=40000");
    const decoded = decodeState(params, DEFAULTS);
    expect(decoded.currentSavings).toBe(DEFAULTS.currentSavings);
    expect(decoded.annualSpending).toBe(40000);
  });

  it("ignores unknown params", () => {
    const params = new URLSearchParams("unknown=123");
    const decoded = decodeState(params, DEFAULTS);
    expect(decoded).toEqual(DEFAULTS);
  });
});
