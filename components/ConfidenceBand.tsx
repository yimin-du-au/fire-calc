"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from "recharts";
import { formatCurrency } from "@/lib/calculations";
import type { MonteCarloResult } from "@/lib/types";

interface ConfidenceBandProps {
  percentiles: MonteCarloResult["percentiles"];
}

export default function ConfidenceBand({ percentiles }: ConfidenceBandProps) {
  const data = percentiles.p50.map((_, i) => ({
    year: i,
    p10: percentiles.p10[i],
    p25: percentiles.p25[i],
    p50: percentiles.p50[i],
    p75: percentiles.p75[i],
    p90: percentiles.p90[i],
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis
            dataKey="year"
            label={{ value: "Year", position: "insideBottom", offset: -3 }}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
            tick={{ fontSize: 12 }}
            width={60}
          />
          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value)),
              String(name) === "p50" ? "Median" : String(name).toUpperCase(),
            ]}
            labelFormatter={(label) => `Year ${label}`}
          />
          <Area
            type="monotone"
            dataKey="p10"
            stroke="none"
            fill="var(--color-primary)"
            fillOpacity={0.08}
            stackId="band-outer"
          />
          <Area
            type="monotone"
            dataKey="p90"
            stroke="none"
            fill="var(--color-primary)"
            fillOpacity={0.08}
          />
          <Area
            type="monotone"
            dataKey="p25"
            stroke="none"
            fill="var(--color-primary)"
            fillOpacity={0.15}
          />
          <Area
            type="monotone"
            dataKey="p75"
            stroke="none"
            fill="var(--color-primary)"
            fillOpacity={0.15}
          />
          <Line
            type="monotone"
            dataKey="p50"
            stroke="var(--color-primary)"
            strokeWidth={2}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
