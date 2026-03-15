export interface FireInputs {
  currentSavings: number;
  annualSpending: number;
  annualSavings: number;
  expectedReturn: number; // decimal, e.g. 0.07
  withdrawalRate: number; // decimal, e.g. 0.04
}

export interface FireResults {
  fireNumber: number;
  yearsToFire: number;
  monthlySavingsNeeded: number;
  timeline: Array<{ year: number; savings: number }>;
}

export interface CoastFireInputs {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  annualSpending: number;
  expectedReturn: number; // decimal
  withdrawalRate: number; // decimal
}

export interface CoastFireResults {
  coastFireNumber: number;
  fireNumber: number;
  yearsUntilRetirement: number;
  alreadyCoastFire: boolean;
}

export interface LifeEvent {
  name: string;
  type: "income" | "expense";
  amount: number;
  startYear: number;
  endYear?: number;
  inflationAdjusted: boolean;
}

export interface MonteCarloParams {
  initialPortfolio: number;
  annualWithdrawal: number;
  years: number;
  numSimulations: number;
  returns?: number[];
  strategyId?: string;
  strategyParams?: Record<string, number>;
  lifeEvents?: LifeEvent[];
}

export interface MonteCarloResult {
  successRate: number;
  percentiles: {
    p10: number[];
    p25: number[];
    p50: number[];
    p75: number[];
    p90: number[];
  };
  withdrawalRateAnalysis: Array<{
    rate: number;
    successRate: number;
  }>;
}
