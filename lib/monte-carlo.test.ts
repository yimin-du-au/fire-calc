import { describe, it, expect } from "vitest";
import { runMonteCarloSimulation } from "./monte-carlo";
import { SP500_REAL_RETURNS } from "./historical-returns";

describe("runMonteCarloSimulation", () => {
  it("returns 100% success with constant positive returns and safe withdrawal", () => {
    const result = runMonteCarloSimulation({
      initialPortfolio: 1000000,
      annualWithdrawal: 10000, // 1% withdrawal from growing portfolio
      years: 30,
      numSimulations: 100,
      returns: [0.07], // constant 7%
    });
    expect(result.successRate).toBe(1);
  });

  it("returns 0% success with constant negative returns", () => {
    const result = runMonteCarloSimulation({
      initialPortfolio: 1000000,
      annualWithdrawal: 50000,
      years: 30,
      numSimulations: 100,
      returns: [-0.1], // lose 10% every year
    });
    expect(result.successRate).toBe(0);
  });

  it("has correct percentile array lengths", () => {
    const years = 30;
    const result = runMonteCarloSimulation({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years,
      numSimulations: 50,
      returns: [0.07],
    });
    expect(result.percentiles.p10).toHaveLength(years + 1);
    expect(result.percentiles.p50).toHaveLength(years + 1);
    expect(result.percentiles.p90).toHaveLength(years + 1);
  });

  it("all percentiles start at initial portfolio value", () => {
    const result = runMonteCarloSimulation({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 10,
      numSimulations: 50,
      returns: [0.07],
    });
    expect(result.percentiles.p10[0]).toBe(1000000);
    expect(result.percentiles.p50[0]).toBe(1000000);
    expect(result.percentiles.p90[0]).toBe(1000000);
  });

  it("returns withdrawal rate analysis entries", () => {
    const result = runMonteCarloSimulation({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000,
      years: 30,
      numSimulations: 50,
      returns: [0.07],
    });
    expect(result.withdrawalRateAnalysis.length).toBe(5);
    expect(result.withdrawalRateAnalysis[0].rate).toBe(0.03);
    expect(result.withdrawalRateAnalysis[4].rate).toBe(0.05);
  });

  it("produces reasonable success rate with historical data at 4% withdrawal", () => {
    const result = runMonteCarloSimulation({
      initialPortfolio: 1000000,
      annualWithdrawal: 40000, // 4% of portfolio
      years: 30,
      numSimulations: 500,
      returns: SP500_REAL_RETURNS,
    });
    // The 4% rule historically succeeds ~90-95% of the time
    expect(result.successRate).toBeGreaterThan(0.8);
    expect(result.successRate).toBeLessThanOrEqual(1);
  });

  it("historical returns array has expected size", () => {
    expect(SP500_REAL_RETURNS.length).toBeGreaterThan(90);
  });
});
