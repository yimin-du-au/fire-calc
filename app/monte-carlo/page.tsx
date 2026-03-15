"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CalculatorShell from "@/components/CalculatorShell";
import InputField from "@/components/InputField";
import ResultCard from "@/components/ResultCard";
import ConfidenceBand from "@/components/ConfidenceBand";
import StrategySelector from "@/components/StrategySelector";
import LifeEventEditor from "@/components/LifeEventEditor";
import PremiumGate from "@/components/PremiumGate";
import { formatCurrency } from "@/lib/calculations";
import { runMonteCarloSimulation } from "@/lib/monte-carlo";
import { getStrategy } from "@/lib/withdrawal-strategies";
import { encodeState, decodeState } from "@/lib/url-state";
import { generateReport, downloadCsv } from "@/lib/export-csv";
import type { MonteCarloParams, MonteCarloResult, LifeEvent } from "@/lib/types";

const DEFAULTS: Omit<MonteCarloParams, "returns" | "strategyId" | "strategyParams" | "lifeEvents"> = {
  initialPortfolio: 1000000,
  annualWithdrawal: 40000,
  years: 30,
  numSimulations: 1000,
};

function MonteCarloInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [inputs, setInputs] = useState(() =>
    decodeState(searchParams, DEFAULTS)
  );
  const [strategyId, setStrategyId] = useState("fixed-dollar");
  const [strategyParams, setStrategyParams] = useState<Record<string, number>>({
    amount: inputs.annualWithdrawal,
  });
  const [lifeEvents, setLifeEvents] = useState<LifeEvent[]>([]);
  const [result, setResult] = useState<MonteCarloResult | null>(null);
  const [running, setRunning] = useState(false);

  const runSimulation = useCallback(() => {
    setRunning(true);
    setTimeout(() => {
      const simParams: MonteCarloParams = {
        ...inputs,
        // For fixed-dollar, use the amount param; otherwise use annualWithdrawal as fallback
        annualWithdrawal:
          strategyId === "fixed-dollar"
            ? strategyParams.amount ?? inputs.annualWithdrawal
            : inputs.annualWithdrawal,
        strategyId: strategyId === "fixed-dollar" ? undefined : strategyId,
        strategyParams: strategyId === "fixed-dollar" ? undefined : strategyParams,
        lifeEvents: lifeEvents.length > 0 ? lifeEvents : undefined,
      };
      const simResult = runMonteCarloSimulation(simParams);
      setResult(simResult);
      setRunning(false);

      const urlParams = encodeState(inputs);
      router.replace(`?${urlParams}`, { scroll: false });
    }, 50);
  }, [inputs, strategyId, strategyParams, lifeEvents, router]);

  // Auto-run when loading from saved scenario or shared URL
  const hasParams = searchParams.toString().length > 0;
  useEffect(() => {
    if (hasParams) {
      runSimulation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update =
    (field: keyof typeof DEFAULTS) => (value: number) =>
      setInputs((prev) => ({ ...prev, [field]: value }));

  const handleStrategyChange = (id: string) => {
    setStrategyId(id);
    // Sync annualWithdrawal input when switching to fixed-dollar
    if (id === "fixed-dollar") {
      setStrategyParams({ amount: inputs.annualWithdrawal });
    }
  };

  const successColor = (rate: number) => {
    if (rate >= 0.9) return "text-success";
    if (rate >= 0.7) return "text-warning";
    return "text-danger";
  };

  return (
    <CalculatorShell
      title="Monte Carlo Simulation"
      description="Stress-test your retirement plan with 1,000+ randomized scenarios using historical S&P 500 returns."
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
            label="Retirement Duration"
            value={inputs.years}
            onChange={update("years")}
            suffix="yrs"
            min={1}
            max={60}
          />
          <InputField
            label="Number of Simulations"
            value={inputs.numSimulations}
            onChange={update("numSimulations")}
            min={100}
            max={10000}
            step={100}
          />

          <StrategySelector
            strategyId={strategyId}
            params={strategyParams}
            onStrategyChange={handleStrategyChange}
            onParamsChange={(p) => {
              setStrategyParams(p);
              if (strategyId === "fixed-dollar" && p.amount !== undefined) {
                setInputs((prev) => ({ ...prev, annualWithdrawal: p.amount }));
              }
            }}
          />

          <PremiumGate
            fallback={
              <div className="rounded-xl border border-border p-4 text-center space-y-2">
                <p className="text-sm font-medium">Life Events</p>
                <p className="text-xs text-muted-foreground">
                  Model Social Security, pensions, and one-time expenses.
                </p>
                <a
                  href="/pricing"
                  className="inline-block text-xs text-primary hover:underline"
                >
                  Unlock with Premium
                </a>
              </div>
            }
          >
            <LifeEventEditor events={lifeEvents} onChange={setLifeEvents} />
          </PremiumGate>

          <button
            onClick={runSimulation}
            disabled={running}
            className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium
              hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {running ? "Running..." : "Run Simulation"}
          </button>
        </>
      }
      results={
        result ? (
          <div className="space-y-4">
            <ResultCard
              label="Success Rate"
              value={`${(result.successRate * 100).toFixed(1)}%`}
              subtitle={`${inputs.numSimulations} simulations over ${inputs.years} years`}
            />
            {strategyId !== "fixed-dollar" && (
              <div className="rounded-xl border border-border p-4">
                <p className="text-sm text-muted-foreground">
                  Strategy: <span className="font-medium text-foreground">{getStrategy(strategyId).name}</span>
                </p>
              </div>
            )}
            <div className="rounded-xl border border-border p-4">
              <h3 className="text-sm font-medium mb-3">
                Withdrawal Rate Analysis
              </h3>
              <div className="space-y-2">
                {result.withdrawalRateAnalysis.map((wr) => (
                  <div
                    key={wr.rate}
                    className="flex justify-between text-sm"
                  >
                    <span>
                      {(wr.rate * 100).toFixed(1)}% (
                      {formatCurrency(inputs.initialPortfolio * wr.rate)}
                      /yr)
                    </span>
                    <span className={`font-medium ${successColor(wr.successRate)}`}>
                      {(wr.successRate * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">
            Click &quot;Run Simulation&quot; to see results
          </div>
        )
      }
      chart={
        result ? <ConfidenceBand percentiles={result.percentiles} /> : undefined
      }
      onExport={
        result
          ? () => {
              const strategyName = strategyId === "fixed-dollar" ? "Fixed Dollar" : getStrategy(strategyId).name;
              const csv = generateReport("Monte Carlo Simulation Report", [
                {
                  title: "Inputs",
                  rows: [
                    { Parameter: "Portfolio Value", Value: formatCurrency(inputs.initialPortfolio) },
                    { Parameter: "Annual Withdrawal", Value: formatCurrency(inputs.annualWithdrawal) },
                    { Parameter: "Retirement Duration", Value: `${inputs.years} years` },
                    { Parameter: "Simulations", Value: inputs.numSimulations },
                    { Parameter: "Strategy", Value: strategyName },
                  ],
                },
                {
                  title: "Results",
                  rows: [
                    { Metric: "Success Rate", Value: `${(result.successRate * 100).toFixed(1)}%` },
                    ...result.withdrawalRateAnalysis.map((wr) => ({
                      Metric: `${(wr.rate * 100).toFixed(1)}% WR (${formatCurrency(inputs.initialPortfolio * wr.rate)}/yr)`,
                      Value: `${(wr.successRate * 100).toFixed(1)}%`,
                    })),
                  ],
                },
                {
                  title: "Portfolio Percentiles",
                  rows: result.percentiles.p50.map((_, i) => ({
                    Year: i,
                    "P10 ($)": Math.round(result.percentiles.p10[i]),
                    "P25 ($)": Math.round(result.percentiles.p25[i]),
                    "P50 ($)": Math.round(result.percentiles.p50[i]),
                    "P75 ($)": Math.round(result.percentiles.p75[i]),
                    "P90 ($)": Math.round(result.percentiles.p90[i]),
                  })),
                },
              ]);
              downloadCsv(csv, "monte-carlo-report.csv");
            }
          : undefined
      }
      page="/monte-carlo"
      currentParams={encodeState(inputs)}
    />
  );
}

export default function MonteCarloPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MonteCarloInner />
    </Suspense>
  );
}
