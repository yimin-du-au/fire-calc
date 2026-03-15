import { describe, it, expect } from "vitest";
import { STRATEGIES, getStrategy, WithdrawalContext } from "./withdrawal-strategies";

function makeContext(overrides: Partial<WithdrawalContext> = {}): WithdrawalContext {
  return {
    portfolio: 1000000,
    year: 1,
    totalYears: 30,
    initialPortfolio: 1000000,
    params: {},
    previousWithdrawal: 40000,
    yearReturn: 0.07,
    ...overrides,
  };
}

describe("withdrawal strategies", () => {
  it("has 6 strategies registered", () => {
    expect(STRATEGIES).toHaveLength(6);
  });

  it("has 3 free and 3 premium strategies", () => {
    expect(STRATEGIES.filter((s) => !s.premium)).toHaveLength(3);
    expect(STRATEGIES.filter((s) => s.premium)).toHaveLength(3);
  });

  describe("fixed-percentage (4% rule)", () => {
    const strategy = getStrategy("fixed-percentage");

    it("withdraws initial portfolio * rate in year 1", () => {
      const ctx = makeContext({ params: { rate: 4, inflation: 0 } });
      expect(strategy.calculate(ctx)).toBe(40000);
    });

    it("adjusts for inflation in subsequent years", () => {
      const ctx = makeContext({
        year: 2,
        params: { rate: 4, inflation: 3 },
      });
      expect(strategy.calculate(ctx)).toBeCloseTo(40000 * 1.03, 0);
    });

    it("year 10 with 2.5% inflation", () => {
      const ctx = makeContext({
        year: 10,
        params: { rate: 4, inflation: 2.5 },
      });
      const expected = 40000 * Math.pow(1.025, 9);
      expect(strategy.calculate(ctx)).toBeCloseTo(expected, 0);
    });
  });

  describe("fixed-dollar", () => {
    const strategy = getStrategy("fixed-dollar");

    it("returns the fixed amount regardless of portfolio", () => {
      const ctx = makeContext({ portfolio: 500000, params: { amount: 50000 } });
      expect(strategy.calculate(ctx)).toBe(50000);
    });

    it("same amount in year 1 and year 20", () => {
      const params = { amount: 30000 };
      const year1 = strategy.calculate(makeContext({ year: 1, params }));
      const year20 = strategy.calculate(makeContext({ year: 20, params }));
      expect(year1).toBe(year20);
    });
  });

  describe("percent-of-portfolio", () => {
    const strategy = getStrategy("percent-of-portfolio");

    it("withdraws percentage of current portfolio", () => {
      const ctx = makeContext({ portfolio: 800000, params: { rate: 5 } });
      expect(strategy.calculate(ctx)).toBe(40000);
    });

    it("adapts when portfolio drops", () => {
      const ctx = makeContext({ portfolio: 400000, params: { rate: 4 } });
      expect(strategy.calculate(ctx)).toBe(16000);
    });

    it("can never deplete portfolio (withdrawal < portfolio)", () => {
      const ctx = makeContext({ portfolio: 100, params: { rate: 4 } });
      expect(strategy.calculate(ctx)).toBe(4);
      expect(strategy.calculate(ctx)).toBeLessThan(ctx.portfolio);
    });
  });

  describe("guyton-klinger", () => {
    const strategy = getStrategy("guyton-klinger");
    const params = { initialRate: 5, guardrailWidth: 20, adjustmentSize: 10 };

    it("year 1: withdraws initial rate * portfolio", () => {
      const ctx = makeContext({ year: 1, params });
      expect(strategy.calculate(ctx)).toBe(50000);
    });

    it("triggers upper guardrail cut when withdrawal rate too high", () => {
      // Portfolio dropped, so effective WR is high
      const ctx = makeContext({
        year: 5,
        portfolio: 500000,
        previousWithdrawal: 50000, // 10% WR, above 6% upper guardrail
        params,
        yearReturn: 0.05,
      });
      const withdrawal = strategy.calculate(ctx);
      // Should cut by 10%: 50000 * 1.025 * 0.9 ≈ 46125
      expect(withdrawal).toBeLessThan(50000);
    });

    it("triggers lower guardrail raise when withdrawal rate too low", () => {
      // Portfolio grew, so effective WR is low
      const ctx = makeContext({
        year: 5,
        portfolio: 2000000,
        previousWithdrawal: 50000, // 2.5% WR, below 4% lower guardrail
        params,
        yearReturn: 0.1,
      });
      const withdrawal = strategy.calculate(ctx);
      // Should increase by 10%
      expect(withdrawal).toBeGreaterThan(50000);
    });

    it("skips inflation adjustment in negative return years", () => {
      const ctx = makeContext({
        year: 3,
        portfolio: 900000,
        previousWithdrawal: 50000,
        params,
        yearReturn: -0.15,
      });
      const withdrawal = strategy.calculate(ctx);
      // No inflation, within guardrails (5.6% is within 4-6%) → same as previous
      expect(withdrawal).toBeCloseTo(50000, 0);
    });

    it("respects longevity rule (no cuts in final 15 years)", () => {
      const ctx = makeContext({
        year: 20,
        totalYears: 30,
        portfolio: 300000,
        previousWithdrawal: 50000, // 16.7% WR, way above upper guardrail
        params,
        yearReturn: 0.05,
      });
      const withdrawal = strategy.calculate(ctx);
      // Should NOT cut despite high WR (only 10 years remaining < 15)
      expect(withdrawal).toBeCloseTo(50000 * 1.025, 0);
    });
  });

  describe("vpw", () => {
    const strategy = getStrategy("vpw");

    it("withdraws low percentage with many years remaining", () => {
      const ctx = makeContext({
        portfolio: 1000000,
        year: 1,
        totalYears: 40,
      });
      const withdrawal = strategy.calculate(ctx);
      // 39 years remaining → low percentage
      expect(withdrawal).toBeLessThan(50000);
      expect(withdrawal).toBeGreaterThan(0);
    });

    it("withdraws higher percentage with fewer years remaining", () => {
      const ctxEarly = makeContext({ year: 1, totalYears: 40 });
      const ctxLate = makeContext({ year: 35, totalYears: 40 });
      expect(strategy.calculate(ctxLate)).toBeGreaterThan(
        strategy.calculate(ctxEarly)
      );
    });

    it("caps at 10% of portfolio", () => {
      const ctx = makeContext({
        portfolio: 1000000,
        year: 29,
        totalYears: 30, // 1 year remaining
      });
      const withdrawal = strategy.calculate(ctx);
      expect(withdrawal).toBeLessThanOrEqual(100000); // 10% cap
    });
  });

  describe("floor-ceiling", () => {
    const strategy = getStrategy("floor-ceiling");
    const params = { rate: 4, floor: 85, ceiling: 120 };

    it("returns desired amount when within bounds", () => {
      const ctx = makeContext({
        portfolio: 1000000,
        initialPortfolio: 1000000,
        params,
      });
      // desired = 1M * 4% = 40K, floor = 34K, ceiling = 48K
      expect(strategy.calculate(ctx)).toBe(40000);
    });

    it("respects floor when portfolio drops", () => {
      const ctx = makeContext({
        portfolio: 500000,
        initialPortfolio: 1000000,
        params,
      });
      // desired = 500K * 4% = 20K, but floor = 40K * 85% = 34K
      expect(strategy.calculate(ctx)).toBe(34000);
    });

    it("respects ceiling when portfolio grows", () => {
      const ctx = makeContext({
        portfolio: 2000000,
        initialPortfolio: 1000000,
        params,
      });
      // desired = 2M * 4% = 80K, but ceiling = 40K * 120% = 48K
      expect(strategy.calculate(ctx)).toBe(48000);
    });
  });

  describe("getStrategy", () => {
    it("returns correct strategy by id", () => {
      expect(getStrategy("vpw").id).toBe("vpw");
      expect(getStrategy("guyton-klinger").id).toBe("guyton-klinger");
    });

    it("falls back to fixed-percentage for unknown id", () => {
      expect(getStrategy("nonexistent").id).toBe("fixed-percentage");
    });
  });
});
