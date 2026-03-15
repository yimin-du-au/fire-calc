"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/calculations";
import type { BacktestResult } from "@/lib/backtesting";

interface BacktestHeatmapProps {
  results: BacktestResult[];
  initialPortfolio: number;
}

function getCellColor(value: number, initial: number): string {
  if (value === 0) return "#ef4444"; // red — depleted
  const ratio = value / initial;
  if (ratio >= 1.5) return "#22c55e"; // green — growing
  if (ratio >= 1.0) return "#86efac"; // light green
  if (ratio >= 0.5) return "#fbbf24"; // yellow — declining
  return "#f87171"; // light red — nearly depleted
}

const CELL_SIZE = 14;
const LABEL_WIDTH = 50;
const GAP = 1;

export default function BacktestHeatmap({
  results,
  initialPortfolio,
}: BacktestHeatmapProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    text: string;
  } | null>(null);

  if (results.length === 0) return null;

  const years = results[0].yearlyValues.length - 1; // exclude year 0
  const svgWidth = LABEL_WIDTH + years * (CELL_SIZE + GAP) + 20;
  const svgHeight = results.length * (CELL_SIZE + GAP) + 30;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium">Historical Heatmap</h3>
      <p className="text-xs text-muted-foreground">
        Each row is a retirement starting year. Green = portfolio growing, red = depleted.
      </p>
      <div className="overflow-x-auto rounded-lg border border-border">
        <svg
          width={svgWidth}
          height={svgHeight}
          className="block"
          onMouseLeave={() => setTooltip(null)}
        >
          {results.map((result, ri) => (
            <g key={result.startYear}>
              <text
                x={LABEL_WIDTH - 6}
                y={ri * (CELL_SIZE + GAP) + CELL_SIZE - 2}
                textAnchor="end"
                fontSize={9}
                fill="currentColor"
                className="text-muted-foreground"
              >
                {result.startYear}
              </text>
              {result.yearlyValues.slice(1).map((val, yi) => (
                <rect
                  key={yi}
                  x={LABEL_WIDTH + yi * (CELL_SIZE + GAP)}
                  y={ri * (CELL_SIZE + GAP)}
                  width={CELL_SIZE}
                  height={CELL_SIZE}
                  rx={2}
                  fill={getCellColor(val, initialPortfolio)}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltip({
                      x: rect.left,
                      y: rect.top,
                      text: `${result.startYear} Year ${yi + 1}: ${formatCurrency(val)}`,
                    });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                  className="cursor-crosshair"
                />
              ))}
              {/* Survived indicator */}
              <text
                x={LABEL_WIDTH + years * (CELL_SIZE + GAP) + 4}
                y={ri * (CELL_SIZE + GAP) + CELL_SIZE - 2}
                fontSize={9}
                fill={result.survived ? "#22c55e" : "#ef4444"}
              >
                {result.survived ? "+" : "x"}
              </text>
            </g>
          ))}
        </svg>
      </div>
      {tooltip && (
        <div
          className="fixed z-50 bg-background border border-border rounded px-2 py-1 text-xs shadow-lg pointer-events-none"
          style={{ left: tooltip.x, top: tooltip.y - 30 }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
