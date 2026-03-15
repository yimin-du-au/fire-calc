import { SP500_REAL_RETURNS } from "./historical-returns";

const FIRST_YEAR = 1928;

export interface BacktestParams {
  initialPortfolio: number;
  annualWithdrawal: number;
  years: number;
  returns?: number[];
}

export interface BacktestResult {
  startYear: number;
  endYear: number;
  survived: boolean;
  finalPortfolio: number;
  minPortfolio: number;
  yearlyValues: number[];
}

export function runHistoricalBacktest(
  params: BacktestParams
): BacktestResult[] {
  const { initialPortfolio, annualWithdrawal, years } = params;
  const returns = params.returns ?? SP500_REAL_RETURNS;

  if (years > returns.length) return [];

  const results: BacktestResult[] = [];
  const numPeriods = returns.length - years + 1;

  for (let start = 0; start < numPeriods; start++) {
    let portfolio = initialPortfolio;
    let minPortfolio = initialPortfolio;
    const yearlyValues: number[] = [portfolio];
    let survived = true;

    for (let y = 0; y < years; y++) {
      portfolio -= annualWithdrawal;
      if (portfolio <= 0) {
        portfolio = 0;
        survived = false;
        yearlyValues.push(0);
        // Fill remaining years with 0
        for (let r = y + 1; r < years; r++) {
          yearlyValues.push(0);
        }
        break;
      }
      portfolio *= 1 + returns[start + y];
      minPortfolio = Math.min(minPortfolio, portfolio);
      yearlyValues.push(Math.round(portfolio));
    }

    results.push({
      startYear: FIRST_YEAR + start,
      endYear: FIRST_YEAR + start + years - 1,
      survived,
      finalPortfolio: Math.round(portfolio),
      minPortfolio: Math.round(Math.max(0, minPortfolio)),
      yearlyValues,
    });
  }

  return results;
}

export function getBacktestSuccessRate(results: BacktestResult[]): number {
  if (results.length === 0) return 0;
  return results.filter((r) => r.survived).length / results.length;
}

export function getDecadeSummary(
  results: BacktestResult[]
): Array<{ decade: string; total: number; survived: number }> {
  const decades = new Map<string, { total: number; survived: number }>();

  for (const r of results) {
    const decade = `${Math.floor(r.startYear / 10) * 10}s`;
    const entry = decades.get(decade) ?? { total: 0, survived: 0 };
    entry.total++;
    if (r.survived) entry.survived++;
    decades.set(decade, entry);
  }

  return Array.from(decades.entries())
    .map(([decade, data]) => ({ decade, ...data }))
    .sort((a, b) => a.decade.localeCompare(b.decade));
}
