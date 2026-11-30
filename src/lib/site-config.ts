import type { ExerciseOverrideMap } from "./exercise-overrides";
import { applyExerciseOverrides } from "./exercise-overrides";
import {
  BODY_PART_FILTERS,
  EQUIPMENT_FILTERS,
  EXERCISE_CATEGORIES,
  TRAINING_AGE_GROUPS,
  TRAINING_EXPERIENCE_LEVELS,
  TRAINING_SPORTS,
  getAgeIntensityGuidance,
  type AgeIntensityGuidance,
  type ExerciseEntry,
} from "./training/types";

export interface CustomFilterOptions {
  ageGroups: string[];
  sports: string[];
  equipment: string[];
  bodyParts: string[];
  levels: string[];
  categories: string[];
}

export interface FilterGuidanceEntry {
  targetEffort?: string; // Manual coach entry (RPE / rep range)
  relativeLoad?: string;
  recoveryPacing?: string;
  progressionRule?: string;
  cautionNote?: string;
}

export type FilterGuidanceMap = Record<string, FilterGuidanceEntry>;

export interface SiteAdminConfig {
  overrides: ExerciseOverrideMap;
  customExercises: ExerciseEntry[];
  deletedExerciseIds: string[];
  customFilters: CustomFilterOptions;
  uiLabels: Record<string, string>;
  filterGuidance?: FilterGuidanceMap;
  updatedAt: string;
}

export const EMPTY_CUSTOM_FILTERS: CustomFilterOptions = {
  ageGroups: [],
  sports: [],
  equipment: [],
  bodyParts: [],
  levels: [],
  categories: [],
};

export const EMPTY_SITE_ADMIN_CONFIG: SiteAdminConfig = {
  overrides: {},
  customExercises: [],
  deletedExerciseIds: [],
  customFilters: { ...EMPTY_CUSTOM_FILTERS },
  uiLabels: {},
  filterGuidance: {},
  updatedAt: "",
};

const LOCAL_SITE_CONFIG_KEY = "auctus_site_admin_config_v1";
export const SITE_CONFIG_EVENT = "auctus:site-config-changed";

export function notifySiteConfigChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SITE_CONFIG_EVENT));
  }
}

function dedupeStrings(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const val of values) {
    const trimmed = val.trim();
    if (!trimmed) continue;
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

export function normalizeCustomFilters(
  input?: Partial<CustomFilterOptions> | null,
): CustomFilterOptions {
  return {
    ageGroups: dedupeStrings(input?.ageGroups ?? []),
    sports: dedupeStrings(input?.sports ?? []),
    equipment: dedupeStrings(input?.equipment ?? []),
    bodyParts: dedupeStrings(input?.bodyParts ?? []),
    levels: dedupeStrings(input?.levels ?? []),
    categories: dedupeStrings(input?.categories ?? []),
  };
}

export function normalizeSiteAdminConfig(raw?: Partial<SiteAdminConfig> | null): SiteAdminConfig {
  return {
    overrides:
      raw?.overrides && typeof raw.overrides === "object" && !Array.isArray(raw.overrides)
        ? raw.overrides
        : {},
    customExercises: Array.isArray(raw?.customExercises) ? raw.customExercises : [],
    deletedExerciseIds: dedupeStrings(raw?.deletedExerciseIds ?? []),
    customFilters: normalizeCustomFilters(raw?.customFilters),
    uiLabels:
      raw?.uiLabels && typeof raw.uiLabels === "object" && !Array.isArray(raw.uiLabels)
        ? Object.fromEntries(
            Object.entries(raw.uiLabels).filter(
              ([k, v]) => typeof k === "string" && typeof v === "string" && v.trim() !== "",
            ),
          )
        : {},
    filterGuidance:
      raw?.filterGuidance &&
      typeof raw.filterGuidance === "object" &&
      !Array.isArray(raw.filterGuidance)
        ? raw.filterGuidance
        : {},
    updatedAt: typeof raw?.updatedAt === "string" ? raw.updatedAt : "",
  };
}

export function resolveFilterGuidance(
  guidanceMap: FilterGuidanceMap | undefined,
  ageGroup: string,
): AgeIntensityGuidance {
  const base = getAgeIntensityGuidance(ageGroup);
  const custom = guidanceMap?.[ageGroup];
  if (!custom) return base;
  return {
    ...base,
    rpeTarget: custom.targetEffort !== undefined ? custom.targetEffort : base.rpeTarget,
    relativeLoad: custom.relativeLoad !== undefined ? custom.relativeLoad : base.relativeLoad,
    recoveryPacing:
      custom.recoveryPacing !== undefined ? custom.recoveryPacing : base.recoveryPacing,
    progressionRule:
      custom.progressionRule !== undefined ? custom.progressionRule : base.progressionRule,
    cautionNote: custom.cautionNote !== undefined ? custom.cautionNote : base.cautionNote,
  };
}

export function loadLocalSiteConfig(): SiteAdminConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_SITE_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SiteAdminConfig>;
    return normalizeSiteAdminConfig(parsed);
  } catch {
    return null;
  }
}

export function writeLocalSiteConfig(config: SiteAdminConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_SITE_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
  notifySiteConfigChange();
}

export function mergeSiteConfig(
  serverConfig: SiteAdminConfig | undefined,
  localConfig: SiteAdminConfig | null | undefined,
): SiteAdminConfig {
  if (!serverConfig && !localConfig) return EMPTY_SITE_ADMIN_CONFIG;
  if (!serverConfig) return localConfig ?? EMPTY_SITE_ADMIN_CONFIG;
  if (!localConfig) return serverConfig;

  const serverTime = Date.parse(serverConfig.updatedAt || "0") || 0;
  const localTime = Date.parse(localConfig.updatedAt || "0") || 0;
  return localTime > serverTime ? localConfig : serverConfig;
}

export function buildEffectiveExercises(
  baseList: ExerciseEntry[],
  config: Pick<SiteAdminConfig, "overrides" | "customExercises" | "deletedExerciseIds">,
): ExerciseEntry[] {
  const deleted = new Set(config.deletedExerciseIds ?? []);
  const customMap = new Map<string, ExerciseEntry>();
  for (const custom of config.customExercises ?? []) {
    if (!deleted.has(custom.id)) {
      customMap.set(custom.id, custom);
    }
  }

  const combined: ExerciseEntry[] = [];
  const seen = new Set<string>();

  for (const base of baseList) {
    if (deleted.has(base.id)) continue;
    const replacement = customMap.get(base.id) ?? base;
    combined.push(replacement);
    seen.add(base.id);
  }

  for (const custom of customMap.values()) {
    if (!seen.has(custom.id)) {
      combined.push(custom);
      seen.add(custom.id);
    }
  }

  return applyExerciseOverrides(combined, config.overrides ?? {});
}

export function getMergedFilterOptions(config?: Pick<SiteAdminConfig, "customFilters">) {
  const custom = config?.customFilters ?? EMPTY_CUSTOM_FILTERS;
  return {
    ageGroups: dedupeStrings([...TRAINING_AGE_GROUPS, ...custom.ageGroups]),
    sports: dedupeStrings([...TRAINING_SPORTS, ...custom.sports]),
    equipment: dedupeStrings([...EQUIPMENT_FILTERS, ...custom.equipment]),
    bodyParts: dedupeStrings([...BODY_PART_FILTERS, ...custom.bodyParts]),
    levels: dedupeStrings([...TRAINING_EXPERIENCE_LEVELS, ...custom.levels]),
    categories: dedupeStrings([...EXERCISE_CATEGORIES, ...custom.categories]),
  };
}
