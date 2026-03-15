import { describe, it, expect } from "vitest";
import {
  runHistoricalBacktest,
  getBacktestSuccessRate,
  getDecadeSummary,
} from "./backtesting";
import { SP500_REAL_RETURNS } from "./historical-returns";

describe("runHistoricalBacktest", () => {
  it("returns correct number of test periods", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 30,
    });
    expect(results).toHaveLength(SP500_REAL_RETURNS.length - 30 + 1);
  });

  it("all periods survive with zero withdrawal", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 0,
      years: 30,
    });
    expect(results.every((r) => r.survived)).toBe(true);
  });

  it("all periods fail with all-negative returns and large withdrawal", () => {
    const returns = Array(20).fill(-0.1);
    const results = runHistoricalBacktest({
      initialPortfolio: 100000,
      annualWithdrawal: 20000,
      years: 10,
      returns,
    });
    expect(results.every((r) => !r.survived)).toBe(true);
  });

  it("all periods survive with all-positive returns and tiny withdrawal", () => {
    const returns = Array(20).fill(0.1);
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 100,
      years: 10,
      returns,
    });
    expect(results.every((r) => r.survived)).toBe(true);
  });

  it("4% withdrawal over 30 years has ~85-100% success rate", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 30,
    });
    const successRate = getBacktestSuccessRate(results);
    expect(successRate).toBeGreaterThanOrEqual(0.85);
    expect(successRate).toBeLessThanOrEqual(1.0);
  });

  it("returns empty array when years > data length", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: SP500_REAL_RETURNS.length + 1,
    });
    expect(results).toHaveLength(0);
  });

  it("1-year test period works correctly", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 1,
    });
    expect(results).toHaveLength(SP500_REAL_RETURNS.length);
    // Each result should have 2 yearly values (start + 1 year)
    results.forEach((r) => {
      expect(r.yearlyValues).toHaveLength(2);
      expect(r.yearlyValues[0]).toBe(1000000);
    });
  });

  it("tracks minimum portfolio correctly", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 30,
    });
    results.forEach((r) => {
      expect(r.minPortfolio).toBeLessThanOrEqual(r.yearlyValues[0]);
      expect(r.minPortfolio).toBeGreaterThanOrEqual(0);
    });
  });

  it("start and end years are correct", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 30,
    });
    expect(results[0].startYear).toBe(1928);
    expect(results[0].endYear).toBe(1957);
    const last = results[results.length - 1];
    expect(last.endYear).toBe(1928 + SP500_REAL_RETURNS.length - 1);
  });
});

describe("getDecadeSummary", () => {
  it("groups results by starting decade", () => {
    const results = runHistoricalBacktest({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 30,
    });
    const summary = getDecadeSummary(results);
    expect(summary.length).toBeGreaterThan(0);
    expect(summary[0].decade).toBe("1920s");
    summary.forEach((s) => {
      expect(s.total).toBeGreaterThan(0);
      expect(s.survived).toBeLessThanOrEqual(s.total);
    });
  });
});

describe("getBacktestSuccessRate", () => {
  it("returns 0 for empty results", () => {
    expect(getBacktestSuccessRate([])).toBe(0);
  });
});
