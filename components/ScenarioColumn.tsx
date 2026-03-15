"use client";

import InputField from "./InputField";
import type { FireInputs } from "@/lib/types";

const SCENARIO_COLORS = ["#2563eb", "#dc2626", "#16a34a"];

interface ScenarioColumnProps {
  index: number;
  inputs: FireInputs;
  onChange: (inputs: FireInputs) => void;
  onRemove?: () => void;
}

export default function ScenarioColumn({
  index,
  inputs,
  onChange,
  onRemove,
}: ScenarioColumnProps) {
  const color = SCENARIO_COLORS[index] || SCENARIO_COLORS[0];
  const update = (field: keyof FireInputs) => (value: number) =>
    onChange({ ...inputs, [field]: value });

  return (
    <div className="rounded-xl border border-border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <h3 className="text-sm font-semibold">Scenario {index + 1}</h3>
        </div>
        {onRemove && (
          <button
            onClick={onRemove}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Remove
          </button>
        )}
      </div>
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
        label="Return Rate"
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
    </div>
  );
}

export { SCENARIO_COLORS };
