export interface WithdrawalStrategy {
  id: string;
  name: string;
  description: string;
  premium: boolean;
  params: StrategyParam[];
  /** Calculate withdrawal amount for a given year */
  calculate: (context: WithdrawalContext) => number;
}

export interface StrategyParam {
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  prefix?: string;
}

export interface WithdrawalContext {
  portfolio: number;
  year: number; // 1-based year of retirement
  totalYears: number;
  initialPortfolio: number;
  params: Record<string, number>;
  /** Previous year's withdrawal (inflation-adjusted tracking) */
  previousWithdrawal: number;
  /** This year's return rate (already applied to portfolio) */
  yearReturn: number;
}

// --- Strategy Implementations ---

const fixedPercentage: WithdrawalStrategy = {
  id: "fixed-percentage",
  name: "Fixed Percentage (4% Rule)",
  description:
    "Withdraw a fixed percentage of your initial portfolio, adjusted for inflation each year. Based on William Bengen's 1994 research.",
  premium: false,
  params: [
    {
      key: "rate",
      label: "Withdrawal Rate",
      defaultValue: 4,
      min: 1,
      max: 10,
      step: 0.25,
      suffix: "%",
    },
    {
      key: "inflation",
      label: "Annual Inflation",
      defaultValue: 2.5,
      min: 0,
      max: 10,
      step: 0.5,
      suffix: "%",
    },
  ],
  calculate: ({ year, initialPortfolio, params }) => {
    const rate = (params.rate ?? 4) / 100;
    const inflation = (params.inflation ?? 2.5) / 100;
    const baseWithdrawal = initialPortfolio * rate;
    return baseWithdrawal * Math.pow(1 + inflation, year - 1);
  },
};

const fixedDollar: WithdrawalStrategy = {
  id: "fixed-dollar",
  name: "Fixed Dollar Amount",
  description:
    "Withdraw a fixed dollar amount each year, regardless of portfolio performance. Simple and predictable.",
  premium: false,
  params: [
    {
      key: "amount",
      label: "Annual Withdrawal",
      defaultValue: 40000,
      min: 1000,
      max: 500000,
      step: 1000,
      prefix: "$",
    },
  ],
  calculate: ({ params }) => {
    return params.amount ?? 40000;
  },
};

const percentOfPortfolio: WithdrawalStrategy = {
  id: "percent-of-portfolio",
  name: "Percentage of Portfolio",
  description:
    "Withdraw a fixed percentage of your current portfolio each year. Automatically adapts to market performance — can never fully deplete.",
  premium: false,
  params: [
    {
      key: "rate",
      label: "Withdrawal Rate",
      defaultValue: 4,
      min: 1,
      max: 15,
      step: 0.5,
      suffix: "%",
    },
  ],
  calculate: ({ portfolio, params }) => {
    const rate = (params.rate ?? 4) / 100;
    return portfolio * rate;
  },
};

const guytonKlinger: WithdrawalStrategy = {
  id: "guyton-klinger",
  name: "Guyton-Klinger Guardrails",
  description:
    "Starts with an initial withdrawal rate, then adjusts up or down based on guardrail triggers. Published by Guyton & Klinger (2006).",
  premium: true,
  params: [
    {
      key: "initialRate",
      label: "Initial Withdrawal Rate",
      defaultValue: 5,
      min: 2,
      max: 8,
      step: 0.25,
      suffix: "%",
    },
    {
      key: "guardrailWidth",
      label: "Guardrail Width",
      defaultValue: 20,
      min: 10,
      max: 40,
      step: 5,
      suffix: "%",
    },
    {
      key: "adjustmentSize",
      label: "Adjustment Size",
      defaultValue: 10,
      min: 5,
      max: 20,
      step: 5,
      suffix: "%",
    },
  ],
  calculate: ({
    portfolio,
    year,
    totalYears,
    initialPortfolio,
    params,
    previousWithdrawal,
    yearReturn,
  }) => {
    const initialRate = (params.initialRate ?? 5) / 100;
    const guardrailWidth = (params.guardrailWidth ?? 20) / 100;
    const adjustmentSize = (params.adjustmentSize ?? 10) / 100;

    if (year === 1) {
      return initialPortfolio * initialRate;
    }

    // Start from previous withdrawal, skip inflation adjustment if negative return year
    let withdrawal = previousWithdrawal;
    if (yearReturn >= 0) {
      withdrawal *= 1.025; // apply ~2.5% inflation
    }

    // Check guardrails based on current withdrawal rate
    const currentRate = withdrawal / portfolio;
    const upperGuardrail = initialRate * (1 + guardrailWidth);
    const lowerGuardrail = initialRate * (1 - guardrailWidth);

    if (currentRate > upperGuardrail) {
      // Spending too high relative to portfolio — cut
      // Longevity rule: no cuts in final 15 years
      const remainingYears = totalYears - year;
      if (remainingYears >= 15) {
        withdrawal *= 1 - adjustmentSize;
      }
    } else if (currentRate < lowerGuardrail) {
      // Spending too low relative to portfolio — raise
      withdrawal *= 1 + adjustmentSize;
    }

    return withdrawal;
  },
};

// VPW percentage table (simplified): percentage to withdraw based on remaining years
// Source: Bogleheads Variable Percentage Withdrawal wiki
function getVpwPercentage(remainingYears: number): number {
  // Approximate VPW table for balanced portfolio (60/40)
  if (remainingYears <= 0) return 100;
  if (remainingYears >= 50) return 2.6;
  // Linear interpolation from ~2.6% at 50yr to ~10% at 5yr, capped at 10%
  const pct = 2.6 + ((50 - remainingYears) / 45) * 7.4;
  return Math.min(pct, 10);
}

const vpw: WithdrawalStrategy = {
  id: "vpw",
  name: "Variable Percentage Withdrawal (VPW)",
  description:
    "Withdraw an increasing percentage based on remaining retirement years. Developed by the Bogleheads community. Mathematically prevents full depletion.",
  premium: true,
  params: [], // No user-configurable params — driven by remaining years
  calculate: ({ portfolio, year, totalYears }) => {
    const remainingYears = totalYears - year;
    const pct = getVpwPercentage(remainingYears) / 100;
    return portfolio * pct;
  },
};

const floorCeiling: WithdrawalStrategy = {
  id: "floor-ceiling",
  name: "Floor & Ceiling",
  description:
    "Withdraw a percentage of your portfolio, but never below a floor or above a ceiling. Balances spending stability with portfolio responsiveness.",
  premium: true,
  params: [
    {
      key: "rate",
      label: "Target Withdrawal Rate",
      defaultValue: 4,
      min: 1,
      max: 10,
      step: 0.25,
      suffix: "%",
    },
    {
      key: "floor",
      label: "Floor (% of initial)",
      defaultValue: 85,
      min: 50,
      max: 100,
      step: 5,
      suffix: "%",
    },
    {
      key: "ceiling",
      label: "Ceiling (% of initial)",
      defaultValue: 120,
      min: 100,
      max: 200,
      step: 5,
      suffix: "%",
    },
  ],
  calculate: ({ portfolio, initialPortfolio, params }) => {
    const rate = (params.rate ?? 4) / 100;
    const floorPct = (params.floor ?? 85) / 100;
    const ceilingPct = (params.ceiling ?? 120) / 100;

    const baseWithdrawal = initialPortfolio * rate;
    const floor = baseWithdrawal * floorPct;
    const ceiling = baseWithdrawal * ceilingPct;

    const desired = portfolio * rate;
    return Math.max(floor, Math.min(ceiling, desired));
  },
};

// --- Registry ---

export const STRATEGIES: WithdrawalStrategy[] = [
  fixedPercentage,
  fixedDollar,
  percentOfPortfolio,
  guytonKlinger,
  vpw,
  floorCeiling,
];

export function getStrategy(id: string): WithdrawalStrategy {
  return STRATEGIES.find((s) => s.id === id) ?? fixedPercentage;
}
