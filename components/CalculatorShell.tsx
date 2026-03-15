"use client";

import { useState } from "react";
import ShareButton from "./ShareButton";
import ExportButton from "./ExportButton";
import SavedScenariosList from "./SavedScenariosList";

type Tab = "inputs" | "results" | "chart";

interface CalculatorShellProps {
  title: string;
  description: string;
  inputs: React.ReactNode;
  results: React.ReactNode;
  chart?: React.ReactNode;
  extra?: React.ReactNode;
  onExport?: () => void;
  page?: string;
  currentParams?: string;
}

export default function CalculatorShell({
  title,
  description,
  inputs,
  results,
  chart,
  extra,
  onExport,
  page,
  currentParams,
}: CalculatorShellProps) {
  const [activeTab, setActiveTab] = useState<Tab>("inputs");

  const tabs: { id: Tab; label: string }[] = [
    { id: "inputs", label: "Inputs" },
    { id: "results", label: "Results" },
    ...(chart ? [{ id: "chart" as Tab, label: "Chart" }] : []),
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-muted-foreground mt-2">{description}</p>
      </div>

      {/* Mobile tab bar */}
      <div className="flex md:hidden border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "text-foreground border-b-2 border-primary"
                : "text-muted-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Mobile: active tab only */}
      <div className="md:hidden">
        {activeTab === "inputs" && <div className="space-y-4">{inputs}</div>}
        {activeTab === "results" && <div className="space-y-4">{results}</div>}
        {activeTab === "chart" && chart && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Projection</h2>
            {chart}
          </div>
        )}
      </div>

      {/* Desktop: side-by-side layout */}
      <div className="hidden md:grid md:grid-cols-2 gap-8">
        <div className="space-y-4">{inputs}</div>
        <div className="space-y-4">{results}</div>
      </div>

      {/* Desktop chart */}
      {chart && (
        <div className="hidden md:block space-y-3">
          <h2 className="text-lg font-semibold">Projection</h2>
          {chart}
        </div>
      )}

      {extra}

      {page && currentParams !== undefined && (
        <SavedScenariosList page={page} currentParams={currentParams} />
      )}

      <div className="flex justify-end gap-2">
        {onExport && <ExportButton onExport={onExport} />}
        <ShareButton />
      </div>
    </div>
  );
}
