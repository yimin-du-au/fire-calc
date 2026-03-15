"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CalculatorShell from "@/components/CalculatorShell";
import InputField from "@/components/InputField";
import ResultCard from "@/components/ResultCard";
import PremiumGate from "@/components/PremiumGate";
import BacktestHeatmap from "@/components/BacktestHeatmap";
import { formatCurrency } from "@/lib/calculations";
import {
  runHistoricalBacktest,
  getBacktestSuccessRate,
  getDecadeSummary,
  type BacktestResult,
} from "@/lib/backtesting";
import { encodeState, decodeState } from "@/lib/url-state";
import { generateReport, downloadCsv } from "@/lib/export-csv";

const DEFAULTS = {
  initialPortfolio: 1000000,
  annualWithdrawal: 40000,
  years: 30,
};

function BacktestingInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [inputs, setInputs] = useState(() =>
    decodeState(searchParams, DEFAULTS)
  );
  const [results, setResults] = useState<BacktestResult[] | null>(null);
  const [running, setRunning] = useState(false);

  const runBacktest = useCallback(() => {
    setRunning(true);
    setTimeout(() => {
      const backtestResults = runHistoricalBacktest(inputs);
      setResults(backtestResults);
      setRunning(false);

      const urlParams = encodeState(inputs);
      router.replace(`?${urlParams}`, { scroll: false });
    }, 50);
  }, [inputs, router]);

  // Auto-run when loading from saved scenario or shared URL
  const hasParams = searchParams.toString().length > 0;
  useEffect(() => {
    if (hasParams) {
      runBacktest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update =
    (field: keyof typeof DEFAULTS) => (value: number) =>
      setInputs((prev) => ({ ...prev, [field]: value }));

  const successRate = results ? getBacktestSuccessRate(results) : null;
  const decades = results ? getDecadeSummary(results) : [];

  const successColor = (rate: number) => {
    if (rate >= 0.9) return "text-green-600 dark:text-green-400";
    if (rate >= 0.7) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <PremiumGate>
      <CalculatorShell
        title="Historical Backtesting"
        description="Test your retirement plan against every historical starting year from 1928 to today using real S&P 500 returns."
        inputs={
          <>
            <InputField
              label="Portfolio Value"
              value={inputs.initialPortfolio}
              onChange={update("initialPortfolio")}
              prefix="$"
              step={10000}
              min={0}
            />
            <InputField
              label="Annual Withdrawal"
              value={inputs.annualWithdrawal}
              onChange={update("annualWithdrawal")}
              prefix="$"
              step={1000}
              min={0}
            />
            <InputField
              label="Retirement Duration"
              value={inputs.years}
              onChange={update("years")}
              suffix="yrs"
              min={1}
              max={60}
            />

            <button
              onClick={runBacktest}
              disabled={running}
              className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium
                hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {running ? "Running..." : "Run Backtest"}
            </button>
          </>
        }
        results={
          results && successRate !== null ? (
            <div className="space-y-4">
              <ResultCard
                label="Historical Success Rate"
                value={`${(successRate * 100).toFixed(1)}%`}
                subtitle={`${results.length} historical periods tested`}
              />
              <ResultCard
                label="Withdrawal Rate"
                value={`${((inputs.annualWithdrawal / inputs.initialPortfolio) * 100).toFixed(1)}%`}
                subtitle={`${formatCurrency(inputs.annualWithdrawal)}/yr from ${formatCurrency(inputs.initialPortfolio)}`}
              />

              <div className="rounded-xl border border-border p-4">
                <h3 className="text-sm font-medium mb-3">By Decade</h3>
                <div className="space-y-1.5">
                  {decades.map((d) => (
                    <div
                      key={d.decade}
                      className="flex justify-between text-sm"
                    >
                      <span>{d.decade}</span>
                      <span
                        className={`font-medium ${successColor(d.survived / d.total)}`}
                      >
                        {d.survived}/{d.total} survived
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">
              Click &quot;Run Backtest&quot; to see results
            </div>
          )
        }
        chart={
          results ? (
            <BacktestHeatmap
              results={results}
              initialPortfolio={inputs.initialPortfolio}
            />
          ) : undefined
        }
        onExport={
          results && successRate !== null
            ? () => {
                const csv = generateReport("Historical Backtesting Report", [
                  {
                    title: "Inputs",
                    rows: [
                      { Parameter: "Portfolio Value", Value: formatCurrency(inputs.initialPortfolio) },
                      { Parameter: "Annual Withdrawal", Value: formatCurrency(inputs.annualWithdrawal) },
                      { Parameter: "Retirement Duration", Value: `${inputs.years} years` },
                    ],
                  },
                  {
                    title: "Results",
                    rows: [
                      { Metric: "Historical Success Rate", Value: `${(successRate * 100).toFixed(1)}%` },
                      { Metric: "Periods Tested", Value: results.length },
                      { Metric: "Withdrawal Rate", Value: `${((inputs.annualWithdrawal / inputs.initialPortfolio) * 100).toFixed(1)}%` },
                    ],
                  },
                  {
                    title: "By Decade",
                    rows: decades.map((d) => ({
                      Decade: d.decade,
                      Survived: d.survived,
                      Total: d.total,
                      "Success Rate": `${((d.survived / d.total) * 100).toFixed(0)}%`,
                    })),
                  },
                ]);
                downloadCsv(csv, "backtesting-report.csv");
              }
            : undefined
        }
        page="/backtesting"
        currentParams={encodeState(inputs)}
      />
    </PremiumGate>
  );
}

export default function BacktestingPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BacktestingInner />
    </Suspense>
  );
}
