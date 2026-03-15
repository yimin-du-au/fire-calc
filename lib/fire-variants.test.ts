import { describe, it, expect } from "vitest";
import { calculateFireVariants, FireVariantInputs } from "./fire-variants";

function makeInputs(overrides: Partial<FireVariantInputs> = {}): FireVariantInputs {
  return {
    currentSavings: 100000,
    annualSavings: 20000,
    annualSpending: 60000,
    expectedReturn: 0.07,
    withdrawalRate: 0.04,
    partTimeIncome: 15000,
    leanMultiplier: 0.7,
    fatMultiplier: 1.5,
    ...overrides,
  };
}

describe("calculateFireVariants", () => {
  it("returns 4 variants in order", () => {
    const variants = calculateFireVariants(makeInputs());
    expect(variants).toHaveLength(4);
    expect(variants.map((v) => v.id)).toEqual([
      "lean",
      "regular",
      "fat",
      "barista",
    ]);
  });

  it("calculates correct FIRE numbers", () => {
    const variants = calculateFireVariants(makeInputs());
    // Lean: 60K * 0.7 = 42K → 42K / 0.04 = 1,050,000
    expect(variants[0].fireNumber).toBe(1050000);
    // Regular: 60K / 0.04 = 1,500,000
    expect(variants[1].fireNumber).toBe(1500000);
    // Fat: 60K * 1.5 = 90K → 90K / 0.04 = 2,250,000
    expect(variants[2].fireNumber).toBe(2250000);
    // Barista: max(0, 60K - 15K) = 45K → 45K / 0.04 = 1,125,000
    expect(variants[3].fireNumber).toBe(1125000);
  });

  it("calculates correct spending for each variant", () => {
    const variants = calculateFireVariants(makeInputs());
    expect(variants[0].spending).toBe(42000); // Lean
    expect(variants[1].spending).toBe(60000); // Regular
    expect(variants[2].spending).toBe(90000); // Fat
    expect(variants[3].spending).toBe(45000); // Barista
  });

  it("barista spending floors at zero when income exceeds spending", () => {
    const variants = calculateFireVariants(
      makeInputs({ partTimeIncome: 80000 })
    );
    const barista = variants[3];
    expect(barista.spending).toBe(0);
    expect(barista.fireNumber).toBe(0);
    expect(barista.yearsToFire).toBe(0);
    expect(barista.reached).toBe(true);
  });

  it("marks variants as reached when savings exceed FIRE number", () => {
    const variants = calculateFireVariants(
      makeInputs({ currentSavings: 1200000 })
    );
    // Lean (1.05M) → reached
    expect(variants[0].reached).toBe(true);
    // Regular (1.5M) → not reached
    expect(variants[1].reached).toBe(false);
    // Fat (2.25M) → not reached
    expect(variants[2].reached).toBe(false);
    // Barista (1.125M) → reached
    expect(variants[3].reached).toBe(true);
  });

  it("years to FIRE is 0 for reached variants", () => {
    const variants = calculateFireVariants(
      makeInputs({ currentSavings: 2500000 })
    );
    variants.forEach((v) => {
      expect(v.yearsToFire).toBe(0);
      expect(v.reached).toBe(true);
    });
  });

  it("lean multiplier of 1.0 equals regular FIRE", () => {
    const variants = calculateFireVariants(makeInputs({ leanMultiplier: 1.0 }));
    expect(variants[0].fireNumber).toBe(variants[1].fireNumber);
    expect(variants[0].spending).toBe(variants[1].spending);
  });

  it("years to FIRE is Infinity with zero savings and zero return", () => {
    const variants = calculateFireVariants(
      makeInputs({ currentSavings: 0, annualSavings: 0, expectedReturn: 0 })
    );
    variants.filter((v) => v.fireNumber > 0).forEach((v) => {
      expect(v.yearsToFire).toBe(Infinity);
    });
  });

  it("yearsToFire decreases from fat to regular to lean", () => {
    const variants = calculateFireVariants(makeInputs());
    const [lean, regular, fat] = variants;
    expect(lean.yearsToFire).toBeLessThan(regular.yearsToFire);
    expect(regular.yearsToFire).toBeLessThan(fat.yearsToFire);
  });
});
