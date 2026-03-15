import type { FireInputs, FireResults, CoastFireInputs, CoastFireResults } from "./types";

export function calculateFireNumber(
  annualSpending: number,
  withdrawalRate: number
): number {
  if (withdrawalRate <= 0) return Infinity;
  return annualSpending / withdrawalRate;
}

export function calculateYearsToFire(
  currentSavings: number,
  annualSavings: number,
  fireNumber: number,
  annualReturn: number
): number {
  if (currentSavings >= fireNumber) return 0;
  if (annualSavings <= 0 && annualReturn <= 0) return Infinity;

  if (annualReturn === 0) {
    // Simple case: no growth, just saving
    return (fireNumber - currentSavings) / annualSavings;
  }

  const r = annualReturn;
  const numerator = fireNumber * r + annualSavings;
  const denominator = currentSavings * r + annualSavings;

  if (denominator <= 0) return Infinity;
  if (numerator / denominator <= 0) return Infinity;

  return Math.log(numerator / denominator) / Math.log(1 + r);
}

export function calculateMonthlySavingsNeeded(
  currentSavings: number,
  fireNumber: number,
  years: number,
  annualReturn: number
): number {
  if (currentSavings >= fireNumber) return 0;
  if (years <= 0) return Infinity;

  if (annualReturn === 0) {
    return (fireNumber - currentSavings) / (years * 12);
  }

  const monthlyRate = annualReturn / 12;
  const months = years * 12;
  // Future value of current savings
  const fvCurrent = currentSavings * Math.pow(1 + monthlyRate, months);
  const remaining = fireNumber - fvCurrent;

  if (remaining <= 0) return 0;

  // PMT formula: remaining / ((((1+r)^n - 1) / r))
  const fvFactor =
    (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
  return remaining / fvFactor;
}

export function calculateCoastFireNumber(
  fireNumber: number,
  annualReturn: number,
  yearsUntilRetirement: number
): number {
  if (annualReturn <= 0) return fireNumber;
  return fireNumber / Math.pow(1 + annualReturn, yearsUntilRetirement);
}

export function generateSavingsTimeline(
  currentSavings: number,
  annualSavings: number,
  annualReturn: number,
  years: number
): Array<{ year: number; savings: number }> {
  const timeline: Array<{ year: number; savings: number }> = [];
  let savings = currentSavings;

  for (let year = 0; year <= years; year++) {
    timeline.push({ year, savings: Math.round(savings) });
    savings = savings * (1 + annualReturn) + annualSavings;
  }

  return timeline;
}

export function formatCurrency(value: number): string {
  if (!isFinite(value)) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function calculateFireResults(inputs: FireInputs): FireResults {
  const fireNumber = calculateFireNumber(
    inputs.annualSpending,
    inputs.withdrawalRate
  );
  const yearsToFire = calculateYearsToFire(
    inputs.currentSavings,
    inputs.annualSavings,
    fireNumber,
    inputs.expectedReturn
  );
  const monthlySavingsNeeded = calculateMonthlySavingsNeeded(
    inputs.currentSavings,
    fireNumber,
    yearsToFire,
    inputs.expectedReturn
  );
  const timelineYears = Math.min(Math.ceil(yearsToFire) + 5, 100);
  const timeline = generateSavingsTimeline(
    inputs.currentSavings,
    inputs.annualSavings,
    inputs.expectedReturn,
    isFinite(timelineYears) ? timelineYears : 50
  );

  return { fireNumber, yearsToFire, monthlySavingsNeeded, timeline };
}

export function calculateCoastFireResults(
  inputs: CoastFireInputs
): CoastFireResults {
  const yearsUntilRetirement = inputs.retirementAge - inputs.currentAge;
  const fireNumber = calculateFireNumber(
    inputs.annualSpending,
    inputs.withdrawalRate
  );
  const coastFireNumber = calculateCoastFireNumber(
    fireNumber,
    inputs.expectedReturn,
    yearsUntilRetirement
  );

  return {
    coastFireNumber,
    fireNumber,
    yearsUntilRetirement,
    alreadyCoastFire: inputs.currentSavings >= coastFireNumber,
  };
}
