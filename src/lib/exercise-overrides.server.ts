import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import type { ExerciseOverride, ExerciseOverrideMap } from "./exercise-overrides";

const GLOBAL_KEY = "__auctus_exercise_overrides_store__";
const g = globalThis as unknown as Record<string, unknown>;

function storePath(): string {
  return resolve(process.cwd(), ".data", "exercise-overrides.json");
}

function loadRawStore(): ExerciseOverrideMap {
  if (g[GLOBAL_KEY]) {
    return g[GLOBAL_KEY] as ExerciseOverrideMap;
  }
  try {
    const file = storePath();
    if (existsSync(file)) {
      const raw = readFileSync(file, "utf8");
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        g[GLOBAL_KEY] = parsed as ExerciseOverrideMap;
        return g[GLOBAL_KEY] as ExerciseOverrideMap;
      }
    }
  } catch {
    // Fall back to empty in-memory store
  }
  const empty: ExerciseOverrideMap = {};
  g[GLOBAL_KEY] = empty;
  return empty;
}

function persistRawStore(store: ExerciseOverrideMap): void {
  g[GLOBAL_KEY] = store;
  try {
    const file = storePath();
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Non-fatal on read-only filesystem
  }
}

export function getExerciseOverrides(): ExerciseOverrideMap {
  return { ...loadRawStore() };
}

export function saveExerciseOverrideRecord(
  exerciseId: string,
  override: ExerciseOverride,
): ExerciseOverrideMap {
  const cleanId = exerciseId.trim();
  if (!cleanId) {
    throw new Error("Exercise ID is required.");
  }
  const store = {
    ...loadRawStore(),
    [cleanId]: {
      ...override,
      updatedAt: new Date().toISOString(),
    },
  };
  persistRawStore(store);
  return getExerciseOverrides();
}

export function resetExerciseOverrideRecord(exerciseId: string): ExerciseOverrideMap {
  const cleanId = exerciseId.trim();
  if (!cleanId) {
    throw new Error("Exercise ID is required.");
  }
  const store = { ...loadRawStore() };
  delete store[cleanId];
  persistRawStore(store);
  return getExerciseOverrides();
}
