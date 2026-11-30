import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { CustomFilterOptions, FilterGuidanceMap, SiteAdminConfig } from "./site-config";
import type { ExerciseEntry } from "./training/types";

export const siteConfigResponseSchema = z.object({
  id: z.string().trim().min(1).max(160),
});

const demandTierSchema = z.enum([
  "high_cns",
  "compound",
  "accessory",
  "power_plyo",
  "saq_conditioning",
  "mobility_prehab",
]);

export const exerciseEntryInputSchema = z.object({
  id: z.string().trim().min(2).max(160),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(140),
  subcategory: z.string().trim().max(140).default("Custom"),
  equipment: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  bodyParts: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  primaryMuscles: z.array(z.string().trim().min(1).max(100)).min(1).max(15),
  secondaryMuscles: z.array(z.string().trim().min(1).max(100)).max(15).default([]),
  movementPattern: z.string().trim().min(2).max(160),
  difficulty: z.string().trim().min(2).max(80),
  demandTier: demandTierSchema.default("compound"),
  sports: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  ageGroups: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  purpose: z.string().trim().min(4).max(1000),
  steps: z.array(z.string().trim().min(2).max(500)).min(1).max(15),
  pairings: z.array(z.string().trim().min(1).max(160)).max(12).default([]),
  image: z.string().trim().max(400).default("/images/exercises/hack-squat.jpg"),
  tags: z.array(z.string().trim().min(1).max(60)).max(25).optional(),
  prescriptionNote: z.string().trim().max(500).optional(),
  customSets: z.string().trim().max(40).optional(),
  customReps: z.string().trim().max(80).optional(),
  customRpe: z.string().trim().max(120).optional(),
  customProgressionRule: z.string().trim().max(600).optional(),
  customProgressionPathway: z.array(z.string().trim().min(2).max(200)).max(8).optional(),
});

const customFiltersSchema = z.object({
  ageGroups: z.array(z.string().trim().min(1).max(80)).max(30),
  sports: z.array(z.string().trim().min(1).max(80)).max(30),
  equipment: z.array(z.string().trim().min(1).max(80)).max(30),
  bodyParts: z.array(z.string().trim().min(1).max(80)).max(30),
  levels: z.array(z.string().trim().min(1).max(80)).max(30),
  categories: z.array(z.string().trim().min(1).max(120)).max(30),
});

const adminAuthFields = {
  adminToken: z.string().optional(),
  accessToken: z.string().optional(),
};

export interface SiteConfigPayload {
  config: SiteAdminConfig;
  storageBackend: "supabase" | "local";
}

export const getSiteConfigFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteConfigPayload> => {
    const { loadSiteConfigFromStore } = await import("./site-config.server");
    return loadSiteConfigFromStore();
  },
);

export const siteConfigQuery = () =>
  queryOptions({
    queryKey: ["site-admin-config"],
    queryFn: () => getSiteConfigFn(),
    staleTime: 30_000,
  });

const upsertCustomExerciseInputSchema = z.object({
  ...adminAuthFields,
  exercise: exerciseEntryInputSchema,
});

export const upsertCustomExerciseFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof upsertCustomExerciseInputSchema>) =>
    upsertCustomExerciseInputSchema.parse(input),
  )
  .handler(async ({ data }): Promise<SiteConfigPayload> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin authorization required to add or update exercises.",
    });
    const { upsertSiteExercise } = await import("./site-config.server");
    return upsertSiteExercise(data.exercise as ExerciseEntry);
  });

const exerciseIdActionSchema = z.object({
  ...adminAuthFields,
  exerciseId: z.string().trim().min(1).max(160),
});

export const deleteCatalogExerciseFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof exerciseIdActionSchema>) =>
    exerciseIdActionSchema.parse(input),
  )
  .handler(async ({ data }): Promise<SiteConfigPayload> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin authorization required to delete exercises.",
    });
    const { deleteSiteExercise } = await import("./site-config.server");
    return deleteSiteExercise(data.exerciseId);
  });

export const restoreCatalogExerciseFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof exerciseIdActionSchema>) =>
    exerciseIdActionSchema.parse(input),
  )
  .handler(async ({ data }): Promise<SiteConfigPayload> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin authorization required to restore exercises.",
    });
    const { restoreSiteExercise } = await import("./site-config.server");
    return restoreSiteExercise(data.exerciseId);
  });

const saveCustomFiltersInputSchema = z.object({
  ...adminAuthFields,
  customFilters: customFiltersSchema,
});

export const saveCustomFiltersFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof saveCustomFiltersInputSchema>) =>
    saveCustomFiltersInputSchema.parse(input),
  )
  .handler(async ({ data }): Promise<SiteConfigPayload> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin authorization required to edit filter options.",
    });
    const { saveSiteCustomFilters } = await import("./site-config.server");
    return saveSiteCustomFilters(data.customFilters as CustomFilterOptions);
  });

const saveUiLabelsInputSchema = z.object({
  ...adminAuthFields,
  uiLabels: z.record(z.string().trim().min(1).max(80), z.string().trim().max(400)),
});

export const saveUiLabelsFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof saveUiLabelsInputSchema>) =>
    saveUiLabelsInputSchema.parse(input),
  )
  .handler(async ({ data }): Promise<SiteConfigPayload> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin authorization required to update site labels.",
    });
    const { saveSiteUiLabels } = await import("./site-config.server");
    return saveSiteUiLabels(data.uiLabels);
  });

const filterGuidanceEntrySchema = z.object({
  targetEffort: z.string().trim().max(300).optional(),
  relativeLoad: z.string().trim().max(400).optional(),
  recoveryPacing: z.string().trim().max(400).optional(),
  progressionRule: z.string().trim().max(600).optional(),
  cautionNote: z.string().trim().max(600).optional(),
});

const saveFilterGuidanceInputSchema = z.object({
  ...adminAuthFields,
  filterGuidance: z.record(z.string().trim().min(1).max(120), filterGuidanceEntrySchema),
});

export const saveFilterGuidanceFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof saveFilterGuidanceInputSchema>) =>
    saveFilterGuidanceInputSchema.parse(input),
  )
  .handler(async ({ data }): Promise<SiteConfigPayload> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin authorization required to edit filter guidance.",
    });
    const { saveSiteFilterGuidance } = await import("./site-config.server");
    return saveSiteFilterGuidance(data.filterGuidance as FilterGuidanceMap);
  });
