import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { SITE_CONFIG_ARTICLE_SLUG } from "./cms-store.server";
import type { ExerciseOverride } from "./exercise-overrides";
import {
  EMPTY_SITE_ADMIN_CONFIG,
  normalizeCustomFilters,
  normalizeSiteAdminConfig,
  type CustomFilterOptions,
  type FilterGuidanceMap,
  type SiteAdminConfig,
} from "./site-config";
import type { ExerciseEntry } from "./training/types";
import { DEFAULT_UI_LABELS, type UiLabelKey } from "./ui-labels";

const GLOBAL_KEY = "__auctus_site_admin_config_store__";
const g = globalThis as unknown as Record<string, unknown>;

function storePath(): string {
  return resolve(process.cwd(), ".data", "site-config.json");
}

function hasLiveSupabaseAdmin(): boolean {
  return Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]);
}

function loadLocalStore(): SiteAdminConfig {
  const cached = g[GLOBAL_KEY] as SiteAdminConfig | undefined;
  if (cached) return normalizeSiteAdminConfig(cached);

  try {
    const file = storePath();
    if (existsSync(file)) {
      const raw = readFileSync(file, "utf8");
      const parsed = JSON.parse(raw) as Partial<SiteAdminConfig>;
      const normalized = normalizeSiteAdminConfig(parsed);
      g[GLOBAL_KEY] = normalized;
      return normalized;
    }
  } catch {
    // Fall back to empty config
  }

  const empty = normalizeSiteAdminConfig(EMPTY_SITE_ADMIN_CONFIG);
  g[GLOBAL_KEY] = empty;
  return empty;
}

function persistLocalStore(config: SiteAdminConfig): void {
  g[GLOBAL_KEY] = config;
  try {
    const file = storePath();
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(config, null, 2), "utf8");
  } catch {
    // Non-fatal on read-only filesystem
  }
}

export async function loadSiteConfigFromStore(): Promise<{
  config: SiteAdminConfig;
  storageBackend: "supabase" | "local";
}> {
  const local = loadLocalStore();
  if (!hasLiveSupabaseAdmin()) {
    return { config: local, storageBackend: "local" };
  }

  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("articles")
      .select("body")
      .eq("slug", SITE_CONFIG_ARTICLE_SLUG)
      .maybeSingle();

    if (!error && data && typeof data.body === "string" && data.body.trim().startsWith("{")) {
      const parsed = normalizeSiteAdminConfig(JSON.parse(data.body) as Partial<SiteAdminConfig>);
      const localTime = Date.parse(local.updatedAt || "0") || 0;
      const remoteTime = Date.parse(parsed.updatedAt || "0") || 0;
      if (remoteTime >= localTime) {
        persistLocalStore(parsed);
        return { config: parsed, storageBackend: "supabase" };
      }
    }
    return { config: local, storageBackend: "supabase" };
  } catch {
    return { config: local, storageBackend: "local" };
  }
}

export async function saveSiteConfigToStore(
  nextPartial: SiteAdminConfig,
): Promise<{ config: SiteAdminConfig; storageBackend: "supabase" | "local" }> {
  const normalized: SiteAdminConfig = normalizeSiteAdminConfig({
    ...nextPartial,
    updatedAt: new Date().toISOString(),
  });
  persistLocalStore(normalized);

  if (!hasLiveSupabaseAdmin()) {
    return { config: normalized, storageBackend: "local" };
  }

  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("articles").upsert(
      {
        slug: SITE_CONFIG_ARTICLE_SLUG,
        title: "Auctus Site Config",
        category: "System",
        author: "Auctus System",
        author_role: "System",
        excerpt: "Internal persistent admin configuration",
        read_minutes: 1,
        featured: false,
        published_at: "2026-01-01",
        sports: [],
        body: JSON.stringify(normalized),
      },
      { onConflict: "slug" },
    );
    if (error) {
      throw new Error(error.message);
    }
    return { config: normalized, storageBackend: "supabase" };
  } catch (err) {
    console.warn("Supabase site config upsert fell back to local store:", err);
    return { config: normalized, storageBackend: "local" };
  }
}

export async function upsertSiteExercise(entry: ExerciseEntry) {
  const { config } = await loadSiteConfigFromStore();
  const nextDeleted = config.deletedExerciseIds.filter((id) => id !== entry.id);
  const idx = config.customExercises.findIndex((ex) => ex.id === entry.id);
  const nextCustom = [...config.customExercises];
  if (idx >= 0) {
    nextCustom[idx] = entry;
  } else {
    nextCustom.push(entry);
  }
  const nextOverrides = { ...config.overrides };
  delete nextOverrides[entry.id];

  return saveSiteConfigToStore({
    ...config,
    overrides: nextOverrides,
    customExercises: nextCustom,
    deletedExerciseIds: nextDeleted,
  });
}

export async function deleteSiteExercise(exerciseId: string) {
  const cleanId = exerciseId.trim();
  const { config } = await loadSiteConfigFromStore();
  const isCustomOnly = config.customExercises.some((ex) => ex.id === cleanId);
  const nextCustom = config.customExercises.filter((ex) => ex.id !== cleanId);
  const nextOverrides = { ...config.overrides };
  delete nextOverrides[cleanId];
  const nextDeleted = isCustomOnly
    ? config.deletedExerciseIds.filter((id) => id !== cleanId)
    : Array.from(new Set([...config.deletedExerciseIds, cleanId]));

  return saveSiteConfigToStore({
    ...config,
    overrides: nextOverrides,
    customExercises: nextCustom,
    deletedExerciseIds: nextDeleted,
  });
}

export async function restoreSiteExercise(exerciseId: string) {
  const cleanId = exerciseId.trim();
  const { config } = await loadSiteConfigFromStore();
  return saveSiteConfigToStore({
    ...config,
    deletedExerciseIds: config.deletedExerciseIds.filter((id) => id !== cleanId),
  });
}

export async function saveSiteExerciseOverride(exerciseId: string, override: ExerciseOverride) {
  const cleanId = exerciseId.trim();
  const { config } = await loadSiteConfigFromStore();
  return saveSiteConfigToStore({
    ...config,
    overrides: {
      ...config.overrides,
      [cleanId]: {
        ...override,
        updatedAt: new Date().toISOString(),
      },
    },
  });
}

export async function resetSiteExerciseOverride(exerciseId: string) {
  const cleanId = exerciseId.trim();
  const { config } = await loadSiteConfigFromStore();
  const nextOverrides = { ...config.overrides };
  delete nextOverrides[cleanId];
  return saveSiteConfigToStore({
    ...config,
    overrides: nextOverrides,
  });
}

export async function saveSiteCustomFilters(customFilters: CustomFilterOptions) {
  const { config } = await loadSiteConfigFromStore();
  return saveSiteConfigToStore({
    ...config,
    customFilters: normalizeCustomFilters(customFilters),
  });
}

export async function saveSiteUiLabels(uiLabels: Record<string, string>) {
  const { config } = await loadSiteConfigFromStore();
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(uiLabels)) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    const defaultVal = DEFAULT_UI_LABELS[key as UiLabelKey];
    if (defaultVal && trimmed === defaultVal) continue;
    clean[key] = trimmed;
  }
  return saveSiteConfigToStore({
    ...config,
    uiLabels: clean,
  });
}

export async function saveSiteFilterGuidance(filterGuidance: FilterGuidanceMap) {
  const { config } = await loadSiteConfigFromStore();
  const cleanGuidance: FilterGuidanceMap = { ...(config.filterGuidance ?? {}) };
  for (const [key, entry] of Object.entries(filterGuidance)) {
    cleanGuidance[key] = {
      ...(cleanGuidance[key] ?? {}),
      ...(entry.targetEffort !== undefined ? { targetEffort: entry.targetEffort.trim() } : {}),
      ...(entry.relativeLoad !== undefined ? { relativeLoad: entry.relativeLoad.trim() } : {}),
      ...(entry.recoveryPacing !== undefined
        ? { recoveryPacing: entry.recoveryPacing.trim() }
        : {}),
      ...(entry.progressionRule !== undefined
        ? { progressionRule: entry.progressionRule.trim() }
        : {}),
      ...(entry.cautionNote !== undefined ? { cautionNote: entry.cautionNote.trim() } : {}),
    };
  }
  return saveSiteConfigToStore({
    ...config,
    filterGuidance: cleanGuidance,
  });
}
