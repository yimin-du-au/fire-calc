import { describe, it, expect } from "vitest";
import {
  calculateFireNumber,
  calculateYearsToFire,
  calculateMonthlySavingsNeeded,
  calculateCoastFireNumber,
  generateSavingsTimeline,
  formatCurrency,
  calculateFireResults,
  calculateCoastFireResults,
} from "./calculations";

describe("calculateFireNumber", () => {
  it("calculates standard 4% rule", () => {
    expect(calculateFireNumber(40000, 0.04)).toBe(1000000);
  });

  it("calculates with 3% withdrawal rate", () => {
    expect(calculateFireNumber(30000, 0.03)).toBeCloseTo(1000000);
  });

  it("returns Infinity for zero withdrawal rate", () => {
    expect(calculateFireNumber(40000, 0)).toBe(Infinity);
  });
});

describe("calculateYearsToFire", () => {
  it("returns 0 when already at FIRE number", () => {
    expect(calculateYearsToFire(1000000, 20000, 1000000, 0.07)).toBe(0);
  });

  it("returns 0 when savings exceed FIRE number", () => {
    expect(calculateYearsToFire(1500000, 20000, 1000000, 0.07)).toBe(0);
  });

  it("calculates years with returns", () => {
    const years = calculateYearsToFire(100000, 20000, 1000000, 0.07);
    expect(years).toBeGreaterThan(10);
    expect(years).toBeLessThan(30);
  });

  it("calculates years with zero return", () => {
    const years = calculateYearsToFire(0, 50000, 1000000, 0);
    expect(years).toBe(20);
  });

  it("returns Infinity when impossible", () => {
    expect(calculateYearsToFire(0, 0, 1000000, 0)).toBe(Infinity);
  });
});

describe("calculateMonthlySavingsNeeded", () => {
  it("returns 0 when already at FIRE number", () => {
    expect(calculateMonthlySavingsNeeded(1000000, 1000000, 20, 0.07)).toBe(0);
  });

  it("calculates monthly savings with zero return", () => {
    const monthly = calculateMonthlySavingsNeeded(0, 120000, 10, 0);
    expect(monthly).toBe(1000);
  });

  it("calculates monthly savings with returns", () => {
    const monthly = calculateMonthlySavingsNeeded(0, 1000000, 30, 0.07);
    expect(monthly).toBeGreaterThan(0);
    expect(monthly).toBeLessThan(2800); // without returns it'd be ~2778
  });

  it("returns Infinity for zero years", () => {
    expect(calculateMonthlySavingsNeeded(0, 1000000, 0, 0.07)).toBe(Infinity);
  });
});

describe("calculateCoastFireNumber", () => {
  it("calculates coast fire number", () => {
    const coast = calculateCoastFireNumber(1000000, 0.07, 35);
    expect(coast).toBeGreaterThan(90000);
    expect(coast).toBeLessThan(110000);
  });

  it("equals FIRE number with zero years", () => {
    expect(calculateCoastFireNumber(1000000, 0.07, 0)).toBe(1000000);
  });

  it("decreases as years increase", () => {
    const coast20 = calculateCoastFireNumber(1000000, 0.07, 20);
    const coast30 = calculateCoastFireNumber(1000000, 0.07, 30);
    expect(coast30).toBeLessThan(coast20);
  });
});

describe("generateSavingsTimeline", () => {
  it("generates correct number of entries", () => {
    const timeline = generateSavingsTimeline(100000, 20000, 0.07, 10);
    expect(timeline).toHaveLength(11); // year 0 through 10
  });

  it("starts with current savings", () => {
    const timeline = generateSavingsTimeline(50000, 10000, 0.05, 5);
    expect(timeline[0]).toEqual({ year: 0, savings: 50000 });
  });

  it("increases over time with positive return and savings", () => {
    const timeline = generateSavingsTimeline(100000, 20000, 0.07, 5);
    for (let i = 1; i < timeline.length; i++) {
      expect(timeline[i].savings).toBeGreaterThan(timeline[i - 1].savings);
    }
  });
});

describe("formatCurrency", () => {
  it("formats positive numbers", () => {
    expect(formatCurrency(1000000)).toBe("$1,000,000");
  });

  it("handles Infinity", () => {
    expect(formatCurrency(Infinity)).toBe("N/A");
  });
});

describe("calculateFireResults", () => {
  it("produces consistent results", () => {
    const results = calculateFireResults({
      currentSavings: 100000,
      annualSpending: 40000,
      annualSavings: 20000,
      expectedReturn: 0.07,
      withdrawalRate: 0.04,
    });
    expect(results.fireNumber).toBe(1000000);
    expect(results.yearsToFire).toBeGreaterThan(0);
    expect(results.timeline.length).toBeGreaterThan(0);
  });
});

describe("calculateCoastFireResults", () => {
  it("produces consistent results", () => {
    const results = calculateCoastFireResults({
      currentAge: 30,
      retirementAge: 65,
      currentSavings: 200000,
      annualSpending: 40000,
      expectedReturn: 0.07,
      withdrawalRate: 0.04,
    });
    expect(results.fireNumber).toBe(1000000);
    expect(results.yearsUntilRetirement).toBe(35);
    expect(results.coastFireNumber).toBeGreaterThan(0);
    expect(results.coastFireNumber).toBeLessThan(results.fireNumber);
  });

  it("detects already at coast fire", () => {
    const results = calculateCoastFireResults({
      currentAge: 30,
      retirementAge: 65,
      currentSavings: 500000,
      annualSpending: 40000,
      expectedReturn: 0.07,
      withdrawalRate: 0.04,
    });
    expect(results.alreadyCoastFire).toBe(true);
  });
});
