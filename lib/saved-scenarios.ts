const STORAGE_KEY = "firepath_scenarios";
const MAX_SCENARIOS = 20;

export interface SavedScenario {
  id: string;
  name: string;
  page: string;
  params: string;
  savedAt: number;
}

function readAll(): SavedScenario[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(scenarios: SavedScenario[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
}

export function getSavedScenarios(page?: string): SavedScenario[] {
  const all = readAll();
  if (page) return all.filter((s) => s.page === page);
  return all;
}

export function saveScenario(
  scenario: Omit<SavedScenario, "id" | "savedAt">
): SavedScenario {
  const all = readAll();
  const newScenario: SavedScenario = {
    ...scenario,
    id: crypto.randomUUID(),
    savedAt: Date.now(),
  };

  all.push(newScenario);

  // Prune oldest if over limit
  if (all.length > MAX_SCENARIOS) {
    all.sort((a, b) => a.savedAt - b.savedAt);
    all.splice(0, all.length - MAX_SCENARIOS);
  }

  writeAll(all);
  return newScenario;
}

export function deleteScenario(id: string): void {
  const all = readAll().filter((s) => s.id !== id);
  writeAll(all);
}

export function renameScenario(id: string, name: string): void {
  const all = readAll();
  const scenario = all.find((s) => s.id === id);
  if (scenario) {
    scenario.name = name;
    writeAll(all);
  }
}
