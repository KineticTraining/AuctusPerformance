import type { ExerciseEntry } from "./training/types";

export interface ExerciseOverride {
  name?: string;
  category?: string;
  purpose?: string;
  steps?: string[];
  movementPattern?: string;
  difficulty?: string;
  equipment?: string[];
  bodyParts?: string[];
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  sports?: string[];
  ageGroups?: string[];
  tags?: string[];
  prescriptionNote?: string;
  customSets?: string;
  customReps?: string;
  customRpe?: string;
  customProgressionRule?: string;
  customProgressionPathway?: string[];
  updatedAt?: string;
}

export type ExerciseOverrideMap = Record<string, ExerciseOverride>;

const LOCAL_EXERCISE_OVERRIDES_KEY = "auctus_exercise_overrides_v1";
export const EXERCISE_OVERRIDES_EVENT = "auctus:exercise-overrides-change";

function notifyOverridesChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EXERCISE_OVERRIDES_EVENT));
  }
}

export function loadLocalExerciseOverrides(): ExerciseOverrideMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_EXERCISE_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as ExerciseOverrideMap;
  } catch {
    return {};
  }
}

export function writeLocalExerciseOverrides(map: ExerciseOverrideMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_EXERCISE_OVERRIDES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
  notifyOverridesChange();
}

export function mergeExerciseOverrides(
  serverOverrides: ExerciseOverrideMap | undefined,
  localOverrides: ExerciseOverrideMap | undefined,
): ExerciseOverrideMap {
  return {
    ...(serverOverrides ?? {}),
    ...(localOverrides ?? {}),
  };
}

export function applyExerciseOverrides(
  baseList: ExerciseEntry[],
  overrides: ExerciseOverrideMap,
): ExerciseEntry[] {
  if (!overrides || Object.keys(overrides).length === 0) {
    return baseList;
  }
  return baseList.map((entry) => {
    const patch = overrides[entry.id];
    if (!patch) return entry;
    return {
      ...entry,
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.category !== undefined ? { category: patch.category } : {}),
      ...(patch.purpose !== undefined ? { purpose: patch.purpose } : {}),
      ...(patch.steps !== undefined ? { steps: patch.steps } : {}),
      ...(patch.movementPattern !== undefined ? { movementPattern: patch.movementPattern } : {}),
      ...(patch.difficulty !== undefined ? { difficulty: patch.difficulty } : {}),
      ...(patch.equipment !== undefined ? { equipment: patch.equipment } : {}),
      ...(patch.bodyParts !== undefined ? { bodyParts: patch.bodyParts } : {}),
      ...(patch.primaryMuscles !== undefined ? { primaryMuscles: patch.primaryMuscles } : {}),
      ...(patch.secondaryMuscles !== undefined ? { secondaryMuscles: patch.secondaryMuscles } : {}),
      ...(patch.sports !== undefined ? { sports: patch.sports } : {}),
      ...(patch.ageGroups !== undefined ? { ageGroups: patch.ageGroups } : {}),
      ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
      ...(patch.prescriptionNote !== undefined ? { prescriptionNote: patch.prescriptionNote } : {}),
      ...(patch.customSets !== undefined ? { customSets: patch.customSets } : {}),
      ...(patch.customReps !== undefined ? { customReps: patch.customReps } : {}),
      ...(patch.customRpe !== undefined ? { customRpe: patch.customRpe } : {}),
      ...(patch.customProgressionRule !== undefined
        ? { customProgressionRule: patch.customProgressionRule }
        : {}),
      ...(patch.customProgressionPathway !== undefined
        ? { customProgressionPathway: patch.customProgressionPathway }
        : {}),
    };
  });
}
