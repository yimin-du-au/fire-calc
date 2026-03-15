"use client";

import { useState } from "react";
import type { LifeEvent } from "@/lib/types";
import { LIFE_EVENT_PRESETS } from "@/lib/life-events";

interface LifeEventEditorProps {
  events: LifeEvent[];
  onChange: (events: LifeEvent[]) => void;
}

export default function LifeEventEditor({
  events,
  onChange,
}: LifeEventEditorProps) {
  const [expanded, setExpanded] = useState(events.length > 0);

  const addEvent = (preset?: Omit<LifeEvent, "startYear" | "endYear">) => {
    const newEvent: LifeEvent = preset
      ? { ...preset, startYear: 10 }
      : {
          name: "New Event",
          type: "expense",
          amount: 10000,
          startYear: 1,
          inflationAdjusted: false,
        };
    onChange([...events, newEvent]);
  };

  const updateEvent = (index: number, updates: Partial<LifeEvent>) => {
    onChange(events.map((e, i) => (i === index ? { ...e, ...updates } : e)));
  };

  const removeEvent = (index: number) => {
    onChange(events.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-medium"
      >
        <span
          className="inline-block transition-transform"
          style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          ▶
        </span>
        Life Events
        {events.length > 0 && (
          <span className="text-xs text-muted-foreground">
            ({events.length})
          </span>
        )}
      </button>

      {expanded && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Add income sources (Social Security, pensions) or one-time expenses
            that affect your retirement cash flow.
          </p>

          {events.map((event, i) => (
            <div
              key={i}
              className="grid grid-cols-[1fr_auto] gap-2 items-start rounded-lg bg-muted/50 p-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={event.name}
                  onChange={(e) => updateEvent(i, { name: e.target.value })}
                  className="col-span-2 rounded border border-border bg-background px-2 py-1.5 text-sm"
                  placeholder="Event name"
                />
                <select
                  value={event.type}
                  onChange={(e) =>
                    updateEvent(i, {
                      type: e.target.value as "income" | "expense",
                    })
                  }
                  className="rounded border border-border bg-background px-2 py-1.5 text-sm"
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    $
                  </span>
                  <input
                    type="number"
                    value={event.amount}
                    onChange={(e) =>
                      updateEvent(i, { amount: Number(e.target.value) })
                    }
                    className="w-full rounded border border-border bg-background pl-5 pr-2 py-1.5 text-sm"
                    min={0}
                    step={1000}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <label className="text-xs text-muted-foreground">Start yr</label>
                  <input
                    type="number"
                    value={event.startYear}
                    onChange={(e) =>
                      updateEvent(i, { startYear: Number(e.target.value) })
                    }
                    className="w-16 rounded border border-border bg-background px-2 py-1.5 text-sm"
                    min={1}
                    max={60}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <label className="text-xs text-muted-foreground">End yr</label>
                  <input
                    type="number"
                    value={event.endYear ?? ""}
                    onChange={(e) =>
                      updateEvent(i, {
                        endYear: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                    placeholder="--"
                    className="w-16 rounded border border-border bg-background px-2 py-1.5 text-sm"
                    min={1}
                    max={60}
                  />
                </div>
                <label className="col-span-2 flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={event.inflationAdjusted}
                    onChange={(e) =>
                      updateEvent(i, { inflationAdjusted: e.target.checked })
                    }
                    className="rounded"
                  />
                  Adjust for inflation (2.5%/yr)
                </label>
              </div>
              <button
                onClick={() => removeEvent(i)}
                className="text-muted-foreground hover:text-danger text-sm p-1"
              >
                ✕
              </button>
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => addEvent()}
              className="px-3 py-1.5 text-xs border border-border rounded-lg hover:bg-muted transition-colors"
            >
              + Custom Event
            </button>
            {LIFE_EVENT_PRESETS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => addEvent(preset)}
                className="px-3 py-1.5 text-xs border border-border rounded-lg hover:bg-muted transition-colors text-muted-foreground"
              >
                + {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
