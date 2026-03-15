import { describe, it, expect, beforeEach } from "vitest";
import {
  getSavedScenarios,
  saveScenario,
  deleteScenario,
  renameScenario,
} from "./saved-scenarios";

beforeEach(() => {
  localStorage.clear();
});

describe("saved scenarios", () => {
  it("returns empty array when no scenarios saved", () => {
    expect(getSavedScenarios()).toEqual([]);
  });

  it("saves and retrieves a scenario", () => {
    const saved = saveScenario({
      name: "Test Plan",
      page: "/fire-calculator",
      params: "cs=100000&as=40000",
    });

    expect(saved.id).toBeDefined();
    expect(saved.savedAt).toBeGreaterThan(0);

    const all = getSavedScenarios();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe("Test Plan");
    expect(all[0].params).toBe("cs=100000&as=40000");
  });

  it("filters by page", () => {
    saveScenario({ name: "A", page: "/fire-calculator", params: "a=1" });
    saveScenario({ name: "B", page: "/monte-carlo", params: "b=2" });
    saveScenario({ name: "C", page: "/fire-calculator", params: "c=3" });

    expect(getSavedScenarios("/fire-calculator")).toHaveLength(2);
    expect(getSavedScenarios("/monte-carlo")).toHaveLength(1);
    expect(getSavedScenarios("/coast-fire")).toHaveLength(0);
    expect(getSavedScenarios()).toHaveLength(3);
  });

  it("deletes a scenario by id", () => {
    const s1 = saveScenario({ name: "A", page: "/fire-calculator", params: "a=1" });
    saveScenario({ name: "B", page: "/fire-calculator", params: "b=2" });

    deleteScenario(s1.id);
    const all = getSavedScenarios();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe("B");
  });

  it("renames a scenario", () => {
    const s = saveScenario({ name: "Old Name", page: "/fire-calculator", params: "a=1" });
    renameScenario(s.id, "New Name");

    const all = getSavedScenarios();
    expect(all[0].name).toBe("New Name");
  });

  it("enforces max 20 scenarios (prunes oldest)", () => {
    for (let i = 0; i < 22; i++) {
      saveScenario({
        name: `Plan ${i}`,
        page: "/fire-calculator",
        params: `i=${i}`,
      });
    }

    const all = getSavedScenarios();
    expect(all).toHaveLength(20);
    // Oldest (Plan 0, Plan 1) should be pruned
    expect(all.find((s) => s.name === "Plan 0")).toBeUndefined();
    expect(all.find((s) => s.name === "Plan 1")).toBeUndefined();
    expect(all.find((s) => s.name === "Plan 21")).toBeDefined();
  });
});
