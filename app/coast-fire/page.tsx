"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CalculatorShell from "@/components/CalculatorShell";
import InputField from "@/components/InputField";
import ResultCard from "@/components/ResultCard";
import ResultsChart from "@/components/ResultsChart";
import {
  calculateCoastFireResults,
  generateSavingsTimeline,
  formatCurrency,
} from "@/lib/calculations";
import { encodeState, decodeState } from "@/lib/url-state";
import { generateReport, downloadCsv } from "@/lib/export-csv";
import type { CoastFireInputs } from "@/lib/types";

const DEFAULTS: CoastFireInputs = {
  currentAge: 30,
  retirementAge: 65,
  currentSavings: 100000,
  annualSpending: 40000,
  expectedReturn: 0.07,
  withdrawalRate: 0.04,
};

function CoastFireInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [inputs, setInputs] = useState(() =>
    decodeState(searchParams, DEFAULTS)
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = encodeState(inputs);
      router.replace(`?${params}`, { scroll: false });
    }, 300);
    return () => clearTimeout(timeout);
  }, [inputs, router]);

  const results = useMemo(
    () => calculateCoastFireResults(inputs),
    [inputs]
  );

  const coastTimeline = useMemo(
    () =>
      generateSavingsTimeline(
        results.coastFireNumber,
        0,
        inputs.expectedReturn,
        results.yearsUntilRetirement
      ),
    [results, inputs.expectedReturn]
  );

  const update = (field: keyof CoastFireInputs) => (value: number) =>
    setInputs((prev) => ({ ...prev, [field]: value }));

  return (
    <CalculatorShell
      title="Coast FIRE Calculator"
      description="Find out how much you need saved today to stop contributing and still retire on time."
      inputs={
        <>
          <InputField
            label="Current Age"
            value={inputs.currentAge}
            onChange={update("currentAge")}
            min={18}
            max={80}
          />
          <InputField
            label="Retirement Age"
            value={inputs.retirementAge}
            onChange={update("retirementAge")}
            min={inputs.currentAge + 1}
            max={100}
          />
          <InputField
            label="Current Savings"
            value={inputs.currentSavings}
            onChange={update("currentSavings")}
            prefix="$"
            step={1000}
            min={0}
          />
          <InputField
            label="Annual Spending in Retirement"
            value={inputs.annualSpending}
            onChange={update("annualSpending")}
            prefix="$"
            step={1000}
            min={0}
          />
          <InputField
            label="Expected Annual Return"
            value={+(inputs.expectedReturn * 100).toFixed(2)}
            onChange={(v) => update("expectedReturn")(v / 100)}
            suffix="%"
            step={0.5}
            min={0}
            max={30}
          />
          <InputField
            label="Withdrawal Rate"
            value={+(inputs.withdrawalRate * 100).toFixed(2)}
            onChange={(v) => update("withdrawalRate")(v / 100)}
            suffix="%"
            step={0.25}
            min={0.5}
            max={10}
          />
        </>
      }
      results={
        <div className="grid grid-cols-1 gap-4">
          <ResultCard
            label="Coast FIRE Number"
            value={formatCurrency(results.coastFireNumber)}
            subtitle="Save this much, then let it grow"
          />
          <ResultCard
            label="FIRE Number"
            value={formatCurrency(results.fireNumber)}
            subtitle="Your target at retirement"
          />
          <ResultCard
            label="Years Until Retirement"
            value={String(results.yearsUntilRetirement)}
          />
          <div
            className={`rounded-xl p-4 text-center font-semibold ${
              results.alreadyCoastFire
                ? "bg-success/10 text-success"
                : "bg-warning/10 text-warning"
            }`}
          >
            {results.alreadyCoastFire
              ? "You've reached Coast FIRE! You can stop saving and still retire on time."
              : `You need ${formatCurrency(results.coastFireNumber - inputs.currentSavings)} more to reach Coast FIRE.`}
          </div>
        </div>
      }
      chart={
        <ResultsChart data={coastTimeline} fireNumber={results.fireNumber} />
      }
      onExport={() => {
        const csv = generateReport("Coast FIRE Report", [
          {
            title: "Inputs",
            rows: [
              { Parameter: "Current Age", Value: inputs.currentAge },
              { Parameter: "Retirement Age", Value: inputs.retirementAge },
              { Parameter: "Current Savings", Value: formatCurrency(inputs.currentSavings) },
              { Parameter: "Annual Spending", Value: formatCurrency(inputs.annualSpending) },
              { Parameter: "Expected Return", Value: `${(inputs.expectedReturn * 100).toFixed(1)}%` },
              { Parameter: "Withdrawal Rate", Value: `${(inputs.withdrawalRate * 100).toFixed(1)}%` },
            ],
          },
          {
            title: "Results",
            rows: [
              { Metric: "Coast FIRE Number", Value: formatCurrency(results.coastFireNumber) },
              { Metric: "FIRE Number", Value: formatCurrency(results.fireNumber) },
              { Metric: "Years Until Retirement", Value: results.yearsUntilRetirement },
              { Metric: "Status", Value: results.alreadyCoastFire ? "Coast FIRE reached!" : `Need ${formatCurrency(results.coastFireNumber - inputs.currentSavings)} more` },
            ],
          },
          {
            title: "Growth Timeline",
            rows: coastTimeline.map((t) => ({
              Year: t.year,
              "Portfolio ($)": Math.round(t.savings),
            })),
          },
        ]);
        downloadCsv(csv, "coast-fire-report.csv");
      }}
      page="/coast-fire"
      currentParams={encodeState(inputs)}
    />
  );
}

export default function CoastFirePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CoastFireInner />
    </Suspense>
  );
}
