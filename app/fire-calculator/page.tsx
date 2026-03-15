"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CalculatorShell from "@/components/CalculatorShell";
import InputField from "@/components/InputField";
import ResultCard from "@/components/ResultCard";
import ResultsChart from "@/components/ResultsChart";
import {
  calculateFireResults,
  calculateFireNumber,
  calculateYearsToFire,
  formatCurrency,
} from "@/lib/calculations";
import { encodeState, decodeState } from "@/lib/url-state";
import { generateReport, downloadCsv } from "@/lib/export-csv";
import { generateSensitivityMatrix } from "@/lib/sensitivity";
import SensitivityTable from "@/components/SensitivityTable";
import type { FireInputs } from "@/lib/types";

const DEFAULTS: FireInputs = {
  currentSavings: 100000,
  annualSpending: 40000,
  annualSavings: 20000,
  expectedReturn: 0.07,
  withdrawalRate: 0.04,
};

function FireCalculatorInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [inputs, setInputs] = useState<FireInputs>(() =>
    decodeState(searchParams, DEFAULTS)
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = encodeState(inputs);
      router.replace(`?${params}`, { scroll: false });
    }, 300);
    return () => clearTimeout(timeout);
  }, [inputs, router]);

  const results = useMemo(() => calculateFireResults(inputs), [inputs]);

  const sensitivityMatrix = useMemo(
    () =>
      generateSensitivityMatrix(
        inputs,
        {
          key: "expectedReturn",
          label: "Return Rate",
          min: 0.04,
          max: 0.1,
          step: 0.01,
          format: (v) => `${(v * 100).toFixed(0)}%`,
        },
        {
          key: "withdrawalRate",
          label: "Withdrawal Rate",
          min: 0.03,
          max: 0.05,
          step: 0.005,
          format: (v) => `${(v * 100).toFixed(1)}%`,
        },
        (i) => {
          const fireNum = calculateFireNumber(i.annualSpending, i.withdrawalRate);
          return calculateYearsToFire(
            i.currentSavings,
            i.annualSavings,
            fireNum,
            i.expectedReturn
          );
        }
      ),
    [inputs]
  );

  const update = (field: keyof FireInputs) => (value: number) =>
    setInputs((prev) => ({ ...prev, [field]: value }));

  return (
    <CalculatorShell
      title="FIRE Calculator"
      description="Calculate your Financial Independence number and timeline to early retirement."
      inputs={
        <>
          <InputField
            label="Current Savings"
            value={inputs.currentSavings}
            onChange={update("currentSavings")}
            prefix="$"
            step={1000}
            min={0}
          />
          <InputField
            label="Annual Spending"
            value={inputs.annualSpending}
            onChange={update("annualSpending")}
            prefix="$"
            step={1000}
            min={0}
          />
          <InputField
            label="Annual Savings"
            value={inputs.annualSavings}
            onChange={update("annualSavings")}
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
            helpText="The classic 4% rule suggests withdrawing 4% per year"
          />
        </>
      }
      results={
        <div className="grid grid-cols-1 gap-4">
          <ResultCard
            label="Your FIRE Number"
            value={formatCurrency(results.fireNumber)}
            subtitle="The portfolio size you need to retire"
          />
          <ResultCard
            label="Years to FIRE"
            value={
              isFinite(results.yearsToFire)
                ? results.yearsToFire.toFixed(1)
                : "N/A"
            }
            subtitle={
              isFinite(results.yearsToFire)
                ? `At your current savings rate`
                : "Increase savings or return rate"
            }
          />
          <ResultCard
            label="Monthly Savings Needed"
            value={formatCurrency(results.monthlySavingsNeeded)}
            subtitle="To reach FIRE in the calculated time"
          />
        </div>
      }
      chart={
        <ResultsChart
          data={results.timeline}
          fireNumber={results.fireNumber}
        />
      }
      onExport={() => {
        const csv = generateReport("FIRE Calculator Report", [
          {
            title: "Inputs",
            rows: [
              { Parameter: "Current Savings", Value: formatCurrency(inputs.currentSavings) },
              { Parameter: "Annual Spending", Value: formatCurrency(inputs.annualSpending) },
              { Parameter: "Annual Savings", Value: formatCurrency(inputs.annualSavings) },
              { Parameter: "Expected Return", Value: `${(inputs.expectedReturn * 100).toFixed(1)}%` },
              { Parameter: "Withdrawal Rate", Value: `${(inputs.withdrawalRate * 100).toFixed(1)}%` },
            ],
          },
          {
            title: "Results",
            rows: [
              { Metric: "FIRE Number", Value: formatCurrency(results.fireNumber) },
              { Metric: "Years to FIRE", Value: isFinite(results.yearsToFire) ? results.yearsToFire.toFixed(1) : "N/A" },
              { Metric: "Monthly Savings Needed", Value: formatCurrency(results.monthlySavingsNeeded) },
            ],
          },
          {
            title: "Portfolio Timeline",
            rows: results.timeline.map((t) => ({
              Year: t.year,
              "Portfolio ($)": Math.round(t.savings),
            })),
          },
        ]);
        downloadCsv(csv, "fire-calculator-report.csv");
      }}
      page="/fire-calculator"
      currentParams={encodeState(inputs)}
      extra={
        <SensitivityTable
          matrix={sensitivityMatrix}
          formatValue={(v) => (isFinite(v) ? `${v.toFixed(1)}yr` : "N/A")}
          highlightRow={inputs.expectedReturn}
          highlightCol={inputs.withdrawalRate}
        />
      }
    />
  );
}

export default function FireCalculatorPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FireCalculatorInner />
    </Suspense>
  );
}
