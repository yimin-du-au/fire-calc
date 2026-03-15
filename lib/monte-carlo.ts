import type { MonteCarloParams, MonteCarloResult } from "./types";
import { SP500_REAL_RETURNS } from "./historical-returns";
import { getStrategy, WithdrawalContext } from "./withdrawal-strategies";
import { applyLifeEvents } from "./life-events";

function simulateSuccessRate(
  initialPortfolio: number,
  annualWithdrawal: number,
  years: number,
  numSimulations: number,
  returns: number[]
): number {
  let successes = 0;

  for (let sim = 0; sim < numSimulations; sim++) {
    let portfolio = initialPortfolio;
    let failed = false;

    for (let year = 1; year <= years; year++) {
      const returnIndex = Math.floor(Math.random() * returns.length);
      portfolio = portfolio * (1 + returns[returnIndex]) - annualWithdrawal;
      if (portfolio <= 0) {
        failed = true;
        break;
      }
    }

    if (!failed) successes++;
  }

  return successes / numSimulations;
}

export function runMonteCarloSimulation(
  params: MonteCarloParams
): MonteCarloResult {
  const {
    initialPortfolio,
    annualWithdrawal,
    years,
    numSimulations,
    returns = SP500_REAL_RETURNS,
    strategyId,
    strategyParams = {},
    lifeEvents = [],
  } = params;

  const useStrategy = !!strategyId;
  const strategy = useStrategy ? getStrategy(strategyId) : null;

  const allTrajectories: number[][] = [];
  let successes = 0;

  for (let sim = 0; sim < numSimulations; sim++) {
    const trajectory: number[] = [initialPortfolio];
    let portfolio = initialPortfolio;
    let failed = false;
    let previousWithdrawal = annualWithdrawal;

    for (let year = 1; year <= years; year++) {
      const returnIndex = Math.floor(Math.random() * returns.length);
      const yearReturn = returns[returnIndex];
      portfolio = portfolio * (1 + yearReturn);

      let withdrawal: number;
      if (strategy) {
        const ctx: WithdrawalContext = {
          portfolio,
          year,
          totalYears: years,
          initialPortfolio,
          params: strategyParams,
          previousWithdrawal,
          yearReturn,
        };
        withdrawal = strategy.calculate(ctx);
      } else {
        withdrawal = annualWithdrawal;
      }

      // Apply life events
      if (lifeEvents.length > 0) {
        withdrawal = applyLifeEvents(withdrawal, year, lifeEvents, 0.025);
      }

      portfolio -= withdrawal;
      previousWithdrawal = withdrawal;

      if (portfolio <= 0) {
        portfolio = 0;
        failed = true;
      }
      trajectory.push(Math.round(portfolio));
    }

    allTrajectories.push(trajectory);
    if (!failed) successes++;
  }

  const percentiles = calculatePercentiles(allTrajectories, years);

  const withdrawalRates = [0.03, 0.035, 0.04, 0.045, 0.05];
  const withdrawalRateAnalysis = withdrawalRates.map((rate) => {
    const withdrawal = initialPortfolio * rate;
    if (
      !useStrategy &&
      lifeEvents.length === 0 &&
      Math.abs(withdrawal - annualWithdrawal) < 1
    ) {
      return { rate, successRate: successes / numSimulations };
    }
    return {
      rate,
      successRate: simulateSuccessRate(
        initialPortfolio,
        withdrawal,
        years,
        Math.min(numSimulations, 500),
        returns
      ),
    };
  });

  return {
    successRate: successes / numSimulations,
    percentiles,
    withdrawalRateAnalysis,
  };
}

function calculatePercentiles(
  trajectories: number[][],
  years: number
): MonteCarloResult["percentiles"] {
  const p10: number[] = [];
  const p25: number[] = [];
  const p50: number[] = [];
  const p75: number[] = [];
  const p90: number[] = [];

  for (let year = 0; year <= years; year++) {
    const values = trajectories
      .map((t) => t[year])
      .sort((a, b) => a - b);

    const n = values.length;
    p10.push(values[Math.floor(n * 0.1)]);
    p25.push(values[Math.floor(n * 0.25)]);
    p50.push(values[Math.floor(n * 0.5)]);
    p75.push(values[Math.floor(n * 0.75)]);
    p90.push(values[Math.floor(n * 0.9)]);
  }

  return { p10, p25, p50, p75, p90 };
}
