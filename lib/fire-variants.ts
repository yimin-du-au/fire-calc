import {
  calculateFireNumber,
  calculateYearsToFire,
  calculateMonthlySavingsNeeded,
} from "./calculations";

export interface FireVariantInputs {
  currentSavings: number;
  annualSavings: number;
  annualSpending: number;
  expectedReturn: number; // decimal, e.g. 0.07
  withdrawalRate: number; // decimal, e.g. 0.04
  partTimeIncome: number; // annual, for Barista FIRE
  leanMultiplier: number; // 0.7 = 70% of spending
  fatMultiplier: number; // 1.5 = 150% of spending
}

export interface FireVariant {
  id: string;
  name: string;
  spending: number;
  fireNumber: number;
  yearsToFire: number;
  monthlySavingsNeeded: number;
  reached: boolean;
}

export function calculateFireVariants(
  inputs: FireVariantInputs
): FireVariant[] {
  const {
    currentSavings,
    annualSavings,
    annualSpending,
    expectedReturn,
    withdrawalRate,
    partTimeIncome,
    leanMultiplier,
    fatMultiplier,
  } = inputs;

  const variants: { id: string; name: string; spending: number }[] = [
    { id: "lean", name: "Lean FIRE", spending: annualSpending * leanMultiplier },
    { id: "regular", name: "Regular FIRE", spending: annualSpending },
    { id: "fat", name: "Fat FIRE", spending: annualSpending * fatMultiplier },
    {
      id: "barista",
      name: "Barista FIRE",
      spending: Math.max(0, annualSpending - partTimeIncome),
    },
  ];

  return variants.map(({ id, name, spending }) => {
    const fireNumber = calculateFireNumber(spending, withdrawalRate);
    const yearsToFire = calculateYearsToFire(
      currentSavings,
      annualSavings,
      fireNumber,
      expectedReturn
    );
    const monthlySavingsNeeded = calculateMonthlySavingsNeeded(
      currentSavings,
      fireNumber,
      yearsToFire,
      expectedReturn
    );

    return {
      id,
      name,
      spending,
      fireNumber,
      yearsToFire,
      monthlySavingsNeeded,
      reached: currentSavings >= fireNumber,
    };
  });
}
