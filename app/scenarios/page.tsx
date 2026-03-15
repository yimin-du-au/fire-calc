"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ScenarioColumn from "@/components/ScenarioColumn";
import ComparisonChart from "@/components/ComparisonChart";
import ResultCard from "@/components/ResultCard";
import ShareButton from "@/components/ShareButton";
import {
  calculateFireResults,
  formatCurrency,
} from "@/lib/calculations";
import { encodeScenarios, decodeScenarios } from "@/lib/scenario-url-state";
import type { FireInputs } from "@/lib/types";

const DEFAULTS: FireInputs = {
  currentSavings: 100000,
  annualSpending: 40000,
  annualSavings: 20000,
  expectedReturn: 0.07,
  withdrawalRate: 0.04,
};

function ScenariosInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [scenarios, setScenarios] = useState<FireInputs[]>(() =>
    decodeScenarios(searchParams, DEFAULTS)
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = encodeScenarios(scenarios);
      router.replace(`?${params}`, { scroll: false });
    }, 300);
    return () => clearTimeout(timeout);
  }, [scenarios, router]);

  const results = useMemo(
    () => scenarios.map((s) => calculateFireResults(s)),
    [scenarios]
  );

  const updateScenario = (index: number) => (inputs: FireInputs) => {
    setScenarios((prev) => prev.map((s, i) => (i === index ? inputs : s)));
  };

  const addScenario = () => {
    if (scenarios.length >= 3) return;
    setScenarios((prev) => [...prev, { ...DEFAULTS }]);
  };

  const removeScenario = (index: number) => {
    if (scenarios.length <= 1) return;
    setScenarios((prev) => prev.filter((_, i) => i !== index));
  };

  const chartData = results.map((r) => ({
    timeline: r.timeline,
    fireNumber: r.fireNumber,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Compare Scenarios</h1>
        <p className="text-muted-foreground mt-2">
          Compare up to 3 FIRE scenarios side-by-side to see how different
          assumptions affect your timeline.
        </p>
      </div>

      <div className={`grid grid-cols-1 gap-6 ${
        scenarios.length === 1 ? "md:grid-cols-1 max-w-md" :
        scenarios.length === 2 ? "md:grid-cols-2" :
        "md:grid-cols-3"
      }`}>
        {scenarios.map((s, i) => (
          <ScenarioColumn
            key={i}
            index={i}
            inputs={s}
            onChange={updateScenario(i)}
            onRemove={scenarios.length > 1 ? () => removeScenario(i) : undefined}
          />
        ))}
      </div>

      {scenarios.length < 3 && (
        <button
          onClick={addScenario}
          className="px-4 py-2 border border-border rounded-lg text-sm font-medium
            hover:bg-muted transition-colors"
        >
          + Add Scenario
        </button>
      )}

      {/* Results comparison */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Results</h2>
        <div className={`grid grid-cols-1 gap-4 ${
          scenarios.length === 2 ? "md:grid-cols-2" :
          scenarios.length === 3 ? "md:grid-cols-3" : ""
        }`}>
          {results.map((r, i) => (
            <div
              key={i}
              className="rounded-xl border border-border p-4 space-y-3"
              style={{ borderLeftColor: ["#2563eb", "#dc2626", "#16a34a"][i], borderLeftWidth: 4 }}
            >
              <h3 className="text-sm font-semibold">Scenario {i + 1}</h3>
              <ResultCard
                label="FIRE Number"
                value={formatCurrency(r.fireNumber)}
              />
              <ResultCard
                label="Years to FIRE"
                value={
                  isFinite(r.yearsToFire) ? r.yearsToFire.toFixed(1) : "N/A"
                }
              />
              <ResultCard
                label="Monthly Savings"
                value={formatCurrency(r.monthlySavingsNeeded)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Projection Comparison</h2>
        <ComparisonChart scenarios={chartData} />
      </div>

      <div className="flex justify-end">
        <ShareButton />
      </div>
    </div>
  );
}

export default function ScenariosPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ScenariosInner />
    </Suspense>
  );
}
