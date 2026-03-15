"use client";

import { useState } from "react";
import type { SensitivityMatrix } from "@/lib/sensitivity";

interface SensitivityTableProps {
  matrix: SensitivityMatrix;
  /** Format cell values for display */
  formatValue: (value: number) => string;
  /** Color scale: return a CSS color based on the value and min/max range */
  colorScale?: (value: number, min: number, max: number) => string;
  /** Current base value for the row variable (highlighted) */
  highlightRow?: number;
  /** Current base value for the col variable (highlighted) */
  highlightCol?: number;
}

function defaultColorScale(value: number, min: number, max: number): string {
  if (!isFinite(value)) return "var(--color-danger)";
  const range = max - min;
  if (range === 0) return "var(--color-success)";
  // 0 = best (green), 1 = worst (red). Lower values = better for years/amounts
  const t = (value - min) / range;
  if (t < 0.33) return "var(--color-success)";
  if (t < 0.66) return "var(--color-warning)";
  return "var(--color-danger)";
}

export default function SensitivityTable({
  matrix,
  formatValue,
  colorScale = defaultColorScale,
  highlightRow,
  highlightCol,
}: SensitivityTableProps) {
  const [expanded, setExpanded] = useState(false);

  // Compute global min/max for color scale
  const allValues = matrix.values.flat().filter(isFinite);
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);

  const rowFmt = matrix.rowVar.format ?? ((v: number) => String(v));
  const colFmt = matrix.colVar.format ?? ((v: number) => String(v));

  return (
    <div className="space-y-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <span
          className="inline-block transition-transform"
          style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          ▶
        </span>
        Sensitivity Analysis
      </button>

      {expanded && (
        <div className="overflow-x-auto">
          <table className="text-sm border-collapse w-full">
            <thead>
              <tr>
                <th className="p-2 text-left text-xs text-muted-foreground border border-border bg-muted">
                  {matrix.rowVar.label} ↓ / {matrix.colVar.label} →
                </th>
                {matrix.colValues.map((col) => (
                  <th
                    key={col}
                    className={`p-2 text-center text-xs border border-border ${
                      highlightCol !== undefined &&
                      Math.abs(col - highlightCol) < matrix.colVar.step * 0.01
                        ? "bg-primary/20 font-bold"
                        : "bg-muted"
                    }`}
                  >
                    {colFmt(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.rowValues.map((row, ri) => (
                <tr key={row}>
                  <td
                    className={`p-2 text-xs font-medium border border-border ${
                      highlightRow !== undefined &&
                      Math.abs(row - highlightRow) < matrix.rowVar.step * 0.01
                        ? "bg-primary/20 font-bold"
                        : "bg-muted"
                    }`}
                  >
                    {rowFmt(row)}
                  </td>
                  {matrix.colValues.map((col, ci) => {
                    const val = matrix.values[ri][ci];
                    const isHighlight =
                      highlightRow !== undefined &&
                      highlightCol !== undefined &&
                      Math.abs(row - highlightRow) <
                        matrix.rowVar.step * 0.01 &&
                      Math.abs(col - highlightCol) <
                        matrix.colVar.step * 0.01;
                    return (
                      <td
                        key={col}
                        className={`p-2 text-center text-xs border border-border ${
                          isHighlight ? "ring-2 ring-primary font-bold" : ""
                        }`}
                        style={{
                          color: colorScale(val, min, max),
                        }}
                      >
                        {formatValue(val)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground mt-2">
            Shows how changing {matrix.rowVar.label.toLowerCase()} and{" "}
            {matrix.colVar.label.toLowerCase()} affects your results.
          </p>
        </div>
      )}
    </div>
  );
}
