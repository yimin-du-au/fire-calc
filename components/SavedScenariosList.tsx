"use client";

import { useState, useCallback } from "react";
import PremiumGate from "./PremiumGate";
import {
  getSavedScenarios,
  saveScenario,
  deleteScenario,
  type SavedScenario,
} from "@/lib/saved-scenarios";

interface SavedScenariosListProps {
  page: string;
  currentParams: string;
}

function ScenariosPanel({ page, currentParams }: SavedScenariosListProps) {
  const [expanded, setExpanded] = useState(false);
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() =>
    getSavedScenarios(page)
  );
  const [saveName, setSaveName] = useState("");

  const refresh = useCallback(() => {
    setScenarios(getSavedScenarios(page));
  }, [page]);

  const handleSave = () => {
    if (!saveName.trim()) return;
    saveScenario({
      name: saveName.trim(),
      page,
      params: currentParams,
    });
    setSaveName("");
    refresh();
  };

  const handleLoad = (scenario: SavedScenario) => {
    window.location.assign(`${scenario.page}?${scenario.params}`);
  };

  const handleDelete = (id: string) => {
    deleteScenario(id);
    refresh();
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="rounded-xl border border-border p-4 space-y-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-medium"
      >
        <span
          className="inline-block transition-transform"
          style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          &#9654;
        </span>
        Saved Scenarios
        {scenarios.length > 0 && (
          <span className="text-xs text-muted-foreground">
            ({scenarios.length})
          </span>
        )}
      </button>

      {expanded && (
        <div className="space-y-3">
          {/* Save current */}
          <div className="flex gap-2">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              placeholder="Scenario name..."
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm
                focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
            />
            <button
              onClick={handleSave}
              disabled={!saveName.trim()}
              className="px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg
                font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              Save
            </button>
          </div>

          {/* Saved list */}
          {scenarios.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No saved scenarios yet. Enter a name and click Save.
            </p>
          ) : (
            <div className="space-y-1.5">
              {scenarios
                .toSorted((a, b) => b.savedAt - a.savedAt)
                .map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{s.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(s.savedAt)}
                      </p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        onClick={() => handleLoad(s)}
                        className="px-2.5 py-1 text-xs border border-border rounded hover:bg-muted transition-colors"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="px-2 py-1 text-xs text-muted-foreground hover:text-red-600 transition-colors"
                      >
                        &#10005;
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SavedScenariosList(props: SavedScenariosListProps) {
  return (
    <PremiumGate
      fallback={
        <div className="rounded-xl border border-border p-4 text-center space-y-2">
          <p className="text-sm font-medium">Saved Scenarios</p>
          <p className="text-xs text-muted-foreground">
            Save and reload your calculator setups.
          </p>
          <a
            href="/pricing"
            className="inline-block text-xs text-primary hover:underline"
          >
            Unlock with Premium
          </a>
        </div>
      }
    >
      <ScenariosPanel {...props} />
    </PremiumGate>
  );
}
