"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CalculatorShell from "@/components/CalculatorShell";
import InputField from "@/components/InputField";
import ResultCard from "@/components/ResultCard";
import { formatCurrency, generateSavingsTimeline } from "@/lib/calculations";
import {
  calculateFireVariants,
  type FireVariantInputs,
} from "@/lib/fire-variants";
import { encodeState, decodeState } from "@/lib/url-state";
import { generateReport, downloadCsv } from "@/lib/export-csv";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";

const VARIANT_COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#a855f7"];

const DEFAULTS: FireVariantInputs = {
  currentSavings: 100000,
  annualSavings: 30000,
  annualSpending: 60000,
  expectedReturn: 0.07,
  withdrawalRate: 0.04,
  partTimeIncome: 15000,
  leanMultiplier: 0.7,
  fatMultiplier: 1.5,
};

function FireVariantsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [inputs, setInputs] = useState<FireVariantInputs>(() =>
    decodeState(searchParams, DEFAULTS)
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = encodeState(inputs);
      router.replace(`?${params}`, { scroll: false });
    }, 300);
    return () => clearTimeout(timeout);
  }, [inputs, router]);

  const variants = useMemo(() => calculateFireVariants(inputs), [inputs]);

  const update =
    (field: keyof FireVariantInputs) => (value: number) =>
      setInputs((prev) => ({ ...prev, [field]: value }));

  // Build chart data: one growth line per variant
  const maxYears = Math.min(
    Math.max(...variants.map((v) => (isFinite(v.yearsToFire) ? Math.ceil(v.yearsToFire) + 5 : 50))),
    60
  );

  const chartData = useMemo(() => {
    const timeline = generateSavingsTimeline(
      inputs.currentSavings,
      inputs.annualSavings,
      inputs.expectedReturn,
      maxYears
    );
    return timeline.map((point) => ({
      year: point.year,
      savings: point.savings,
    }));
  }, [inputs.currentSavings, inputs.annualSavings, inputs.expectedReturn, maxYears]);

  const maxVal = Math.max(
    ...chartData.map((d) => d.savings),
    ...variants.map((v) => v.fireNumber)
  );
  const formatTick = (v: number) =>
    maxVal >= 1000000
      ? `$${(v / 1000000).toFixed(1)}M`
      : `$${(v / 1000).toFixed(0)}k`;

  return (
    <CalculatorShell
      title="FIRE Variants Calculator"
      description="Compare Lean, Regular, Fat, and Barista FIRE numbers side-by-side to see which you can reach first."
      inputs={
        <>
          <InputField
            label="Current Savings"
            value={inputs.currentSavings}
            onChange={update("currentSavings")}
            prefix="$"
            step={5000}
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
          />
          <InputField
            label="Part-Time Income (Barista)"
            value={inputs.partTimeIncome}
            onChange={update("partTimeIncome")}
            prefix="$"
            step={1000}
            min={0}
            helpText="Annual income from part-time work for Barista FIRE"
          />
          <InputField
            label="Lean Multiplier"
            value={inputs.leanMultiplier}
            onChange={update("leanMultiplier")}
            suffix="×"
            step={0.05}
            min={0.3}
            max={0.9}
            helpText="Fraction of spending for Lean FIRE (0.7 = 70%)"
          />
          <InputField
            label="Fat Multiplier"
            value={inputs.fatMultiplier}
            onChange={update("fatMultiplier")}
            suffix="×"
            step={0.1}
            min={1.2}
            max={3.0}
            helpText="Multiple of spending for Fat FIRE (1.5 = 150%)"
          />
        </>
      }
      results={
        <div className="grid grid-cols-2 gap-3">
          {variants.map((v) => (
            <ResultCard
              key={v.id}
              label={v.name}
              value={formatCurrency(v.fireNumber)}
              subtitle={
                v.reached
                  ? "Reached!"
                  : isFinite(v.yearsToFire)
                    ? `${v.yearsToFire.toFixed(1)} years`
                    : "N/A"
              }
            />
          ))}
        </div>
      }
      chart={
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="year"
                label={{ value: "Year", position: "insideBottom", offset: -3 }}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                tickFormatter={formatTick}
                tick={{ fontSize: 12 }}
                width={70}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value)), "Portfolio"]}
                labelFormatter={(label) => `Year ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="savings"
                name="Portfolio Growth"
                stroke="#6b7280"
                strokeWidth={2}
                dot={false}
              />
              {variants.map((v, i) => (
                <ReferenceLine
                  key={v.id}
                  y={v.fireNumber}
                  stroke={VARIANT_COLORS[i]}
                  strokeDasharray="6 3"
                  label={{
                    value: v.name,
                    position: "right",
                    fontSize: 11,
                    fill: VARIANT_COLORS[i],
                  }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      }
      onExport={() => {
        const csv = generateReport("FIRE Variants Report", [
          {
            title: "Inputs",
            rows: [
              { Parameter: "Current Savings", Value: formatCurrency(inputs.currentSavings) },
              { Parameter: "Annual Spending", Value: formatCurrency(inputs.annualSpending) },
              { Parameter: "Annual Savings", Value: formatCurrency(inputs.annualSavings) },
              { Parameter: "Expected Return", Value: `${(inputs.expectedReturn * 100).toFixed(1)}%` },
              { Parameter: "Withdrawal Rate", Value: `${(inputs.withdrawalRate * 100).toFixed(1)}%` },
              { Parameter: "Part-Time Income", Value: formatCurrency(inputs.partTimeIncome) },
              { Parameter: "Lean Multiplier", Value: `${inputs.leanMultiplier}x` },
              { Parameter: "Fat Multiplier", Value: `${inputs.fatMultiplier}x` },
            ],
          },
          {
            title: "Variants",
            rows: variants.map((v) => ({
              Variant: v.name,
              "Annual Spending ($)": Math.round(v.spending),
              "FIRE Number ($)": Math.round(v.fireNumber),
              "Years to FIRE": isFinite(v.yearsToFire)
                ? Number(v.yearsToFire.toFixed(1))
                : "N/A",
              Reached: v.reached ? "Yes" : "No",
            })),
          },
        ]);
        downloadCsv(csv, "fire-variants-report.csv");
      }}
      page="/fire-variants"
      currentParams={encodeState(inputs)}
    />
  );
}

export default function FireVariantsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FireVariantsInner />
    </Suspense>
  );
}
