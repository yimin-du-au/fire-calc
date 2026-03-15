"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { formatCurrency } from "@/lib/calculations";

interface ResultsChartProps {
  data: Array<{ year: number; savings: number }>;
  fireNumber?: number;
}

export default function ResultsChart({ data, fireNumber }: ResultsChartProps) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis
            dataKey="year"
            label={{ value: "Year", position: "insideBottom", offset: -3 }}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fontSize: 12 }}
            width={60}
          />
          <Tooltip
            formatter={(value) => [formatCurrency(Number(value)), "Savings"]}
            labelFormatter={(label) => `Year ${label}`}
          />
          <Line
            type="monotone"
            dataKey="savings"
            stroke="var(--color-primary)"
            strokeWidth={2}
            dot={false}
          />
          {fireNumber && isFinite(fireNumber) && (
            <ReferenceLine
              y={fireNumber}
              stroke="var(--color-success)"
              strokeDasharray="5 5"
              label={{
                value: `FIRE: ${formatCurrency(fireNumber)}`,
                position: "right",
                fontSize: 12,
              }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
