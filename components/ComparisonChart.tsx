"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { formatCurrency } from "@/lib/calculations";
import { SCENARIO_COLORS } from "./ScenarioColumn";

interface ScenarioData {
  timeline: Array<{ year: number; savings: number }>;
  fireNumber: number;
}

interface ComparisonChartProps {
  scenarios: ScenarioData[];
}

export default function ComparisonChart({ scenarios }: ComparisonChartProps) {
  // Merge timelines into a single data array keyed by year
  const maxYears = Math.max(...scenarios.map((s) => s.timeline.length));
  const data: Record<string, number>[] = [];

  for (let i = 0; i < maxYears; i++) {
    const point: Record<string, number> = { year: i };
    scenarios.forEach((s, si) => {
      if (i < s.timeline.length) {
        point[`s${si + 1}`] = s.timeline[i].savings;
      }
    });
    data.push(point);
  }

  // Find max value for smart Y-axis formatting
  const maxVal = Math.max(
    ...scenarios.flatMap((s) => s.timeline.map((t) => t.savings))
  );
  const formatTick = (v: number) =>
    maxVal >= 1000000
      ? `$${(v / 1000000).toFixed(1)}M`
      : `$${(v / 1000).toFixed(0)}k`;

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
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
            formatter={(value, name) => [
              formatCurrency(Number(value)),
              `Scenario ${String(name).replace("s", "")}`,
            ]}
            labelFormatter={(label) => `Year ${label}`}
          />
          <Legend
            formatter={(value) =>
              `Scenario ${String(value).replace("s", "")}`
            }
          />
          {scenarios.map((_, i) => (
            <Line
              key={i}
              type="monotone"
              dataKey={`s${i + 1}`}
              stroke={SCENARIO_COLORS[i]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
