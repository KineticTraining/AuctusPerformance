import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { slugifyExercise } from "./training/types";

export const EXERCISE_IMAGE_REMOVED_MARKER = "__REMOVED__";

const DEFAULT_CUSTOM_EXERCISE_IMAGES: Record<string, string> = {
  [slugifyExercise(0, "Barbell Back Squat (High-Bar)")]: "/images/exercises/barbell-back-squat.jpg",
  [slugifyExercise(0, "Barbell Back Squat (Low-Bar)")]: "/images/exercises/barbell-back-squat.jpg",
  [slugifyExercise(5, "Seated Cable Row")]: "/images/exercises/seated-cable-row.jpg",
};

type ExerciseImageStore = Record<string, string>;

const GLOBAL_KEY = "__auctus_custom_exercise_images_store__";
const g = globalThis as unknown as Record<string, unknown>;

function storePath(): string {
  return resolve(process.cwd(), ".data", "exercise-images.json");
}

function loadRawStore(): ExerciseImageStore {
  if (g[GLOBAL_KEY]) {
    return g[GLOBAL_KEY] as ExerciseImageStore;
  }
  try {
    const file = storePath();
    if (existsSync(file)) {
      const raw = readFileSync(file, "utf8");
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const cleaned: ExerciseImageStore = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === "string") {
            cleaned[k] = v;
          }
        }
        g[GLOBAL_KEY] = cleaned;
        return cleaned;
      }
    }
  } catch {
    // Fall back to empty in-memory store
  }
  const empty: ExerciseImageStore = {};
  g[GLOBAL_KEY] = empty;
  return empty;
}

function persistRawStore(store: ExerciseImageStore): void {
  g[GLOBAL_KEY] = store;
  try {
    const file = storePath();
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Non-fatal on read-only filesystem
  }
}

export function getCustomExerciseImages(): Record<string, string> {
  const raw = loadRawStore();
  const merged: Record<string, string> = { ...DEFAULT_CUSTOM_EXERCISE_IMAGES };

  for (const [exerciseId, value] of Object.entries(raw)) {
    if (value === EXERCISE_IMAGE_REMOVED_MARKER || value === "") {
      delete merged[exerciseId];
    } else if (typeof value === "string" && value.trim()) {
      merged[exerciseId] = value;
    }
  }

  return merged;
}

export function saveCustomExerciseImageRecord(
  exerciseId: string,
  imageDataUrl: string,
): Record<string, string> {
  const cleanId = exerciseId.trim();
  if (!cleanId) {
    throw new Error("Exercise ID is required.");
  }
  const cleanImage = imageDataUrl.trim();
  const isValidImageSource =
    /^data:image\/(png|jpeg|jpg|webp);base64,[a-zA-Z0-9+/=]+$/i.test(cleanImage) ||
    cleanImage.startsWith("/images/");
  if (!isValidImageSource) {
    throw new Error("Only PNG, JPG, or WebP images are supported.");
  }
  if (cleanImage.length > 3_500_000) {
    throw new Error("Image payload is too large. Please upload a smaller PNG, JPG, or WebP file.");
  }

  const store = { ...loadRawStore(), [cleanId]: cleanImage };
  persistRawStore(store);
  return getCustomExerciseImages();
}

export function removeCustomExerciseImageRecord(exerciseId: string): Record<string, string> {
  const cleanId = exerciseId.trim();
  if (!cleanId) {
    throw new Error("Exercise ID is required.");
  }
  const store = { ...loadRawStore() };
  if (cleanId in DEFAULT_CUSTOM_EXERCISE_IMAGES) {
    store[cleanId] = EXERCISE_IMAGE_REMOVED_MARKER;
  } else {
    delete store[cleanId];
  }
  persistRawStore(store);
  return getCustomExerciseImages();
}
