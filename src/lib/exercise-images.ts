import { ADMIN_STORAGE_KEY } from "@/hooks/use-admin";
import { supabase } from "@/integrations/supabase/client";

export const CUSTOM_EXERCISE_IMAGES_STORAGE_KEY = "auctus_custom_exercise_images_v1";
export const EXERCISE_IMAGE_REMOVED_SENTINEL = "__REMOVED__";
export const EXERCISE_IMAGES_EVENT = "auctus:exercise-images-changed";

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"];
const MAX_SOURCE_FILE_BYTES = 12 * 1024 * 1024; // 12 MB pre-resize

export function loadLocalCustomExerciseImages(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CUSTOM_EXERCISE_IMAGES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string" && value.trim()) {
        clean[key] = value;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function mergeExerciseImages(
  serverImages: Record<string, string>,
  localOverrides: Record<string, string>,
): Record<string, string> {
  const merged: Record<string, string> = { ...serverImages };
  for (const [id, val] of Object.entries(localOverrides)) {
    if (val === EXERCISE_IMAGE_REMOVED_SENTINEL) {
      delete merged[id];
    } else if (val.trim()) {
      merged[id] = val;
    }
  }
  return merged;
}

export function writeLocalCustomExerciseImages(next: Record<string, string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOM_EXERCISE_IMAGES_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EXERCISE_IMAGES_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function validateExerciseImageFile(file: File): string | null {
  if (file.size === 0) return "Selected image file is empty.";
  if (file.size > MAX_SOURCE_FILE_BYTES) {
    return "Image file is larger than 12 MB. Please choose a smaller PNG, JPG, or WebP file.";
  }
  const lower = file.name.toLowerCase();
  const hasExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => lower.endsWith(ext));
  const mime = file.type.toLowerCase();
  if (!ALLOWED_IMAGE_TYPES.has(mime) && !hasExt) {
    return "Unsupported image format. Please choose a .png, .jpg, or .webp file.";
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Converts a local PNG/JPG/WebP File into an optimized data URL (max 1200px wide)
 * so custom uploads stay sharp while reliably saving to localStorage and server JSON.
 */
export async function processExerciseImageFile(file: File): Promise<string> {
  const validationError = validateExerciseImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  if (typeof window === "undefined" || typeof Image === "undefined") {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1200;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        if (scale === 1 && rawDataUrl.length < 450_000) {
          resolve(rawDataUrl);
          return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const mime =
          file.type === "image/png"
            ? "image/png"
            : file.type === "image/webp"
              ? "image/webp"
              : "image/jpeg";
        const compressed = canvas.toDataURL(mime, mime === "image/png" ? undefined : 0.88);
        resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export async function getAdminRequestAuth(): Promise<{
  adminToken?: string;
  accessToken?: string;
}> {
  const result: {
    adminToken?: string;
    accessToken?: string;
  } = {};

  if (typeof window !== "undefined") {
    const token = window.sessionStorage?.getItem(ADMIN_STORAGE_KEY);
    if (token) result.adminToken = token;
  }

  try {
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;
    if (accessToken) {
      result.accessToken = accessToken;
    }
  } catch {
    // Ignore missing session
  }

  return result;
}
