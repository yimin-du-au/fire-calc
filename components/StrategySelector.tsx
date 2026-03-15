"use client";

import { useSyncExternalStore } from "react";
import { STRATEGIES, getStrategy } from "@/lib/withdrawal-strategies";
import { isPremiumUnlocked } from "@/lib/premium";
import InputField from "./InputField";

interface StrategySelectorProps {
  strategyId: string;
  params: Record<string, number>;
  onStrategyChange: (id: string) => void;
  onParamsChange: (params: Record<string, number>) => void;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export default function StrategySelector({
  strategyId,
  params,
  onStrategyChange,
  onParamsChange,
}: StrategySelectorProps) {
  const premium = useSyncExternalStore(
    subscribe,
    isPremiumUnlocked,
    () => false
  );

  const strategy = getStrategy(strategyId);

  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      <label className="block text-sm font-medium">Withdrawal Strategy</label>
      <select
        value={strategyId}
        onChange={(e) => {
          const newStrategy = getStrategy(e.target.value);
          if (newStrategy.premium && !premium) return;
          onStrategyChange(e.target.value);
          // Initialize params with defaults for new strategy
          const defaults: Record<string, number> = {};
          newStrategy.params.forEach((p) => {
            defaults[p.key] = p.defaultValue;
          });
          onParamsChange(defaults);
        }}
        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm
          focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
      >
        {STRATEGIES.map((s) => (
          <option
            key={s.id}
            value={s.id}
            disabled={s.premium && !premium}
          >
            {s.name}
            {s.premium && !premium ? " (Premium)" : ""}
          </option>
        ))}
      </select>
      <p className="text-xs text-muted-foreground">{strategy.description}</p>

      {strategy.params.length > 0 && (
        <div className="space-y-2 pt-1">
          {strategy.params.map((p) => (
            <InputField
              key={p.key}
              label={p.label}
              value={params[p.key] ?? p.defaultValue}
              onChange={(v) =>
                onParamsChange({ ...params, [p.key]: v })
              }
              min={p.min}
              max={p.max}
              step={p.step}
              prefix={p.prefix}
              suffix={p.suffix}
            />
          ))}
        </div>
      )}
    </div>
  );
}
