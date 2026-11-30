import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import type { ExerciseOverride, ExerciseOverrideMap } from "./exercise-overrides";

export const listExerciseOverridesFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ overrides: ExerciseOverrideMap }> => {
    const [{ getExerciseOverrides }, { loadSiteConfigFromStore }] = await Promise.all([
      import("./exercise-overrides.server"),
      import("./site-config.server"),
    ]);
    const siteConfig = await loadSiteConfigFromStore();
    return {
      overrides: {
        ...getExerciseOverrides(),
        ...siteConfig.config.overrides,
      },
    };
  },
);

export const exerciseOverridesQuery = () =>
  queryOptions({
    queryKey: ["exercise-overrides"],
    queryFn: () => listExerciseOverridesFn(),
  });

const overrideBodySchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  category: z.string().trim().min(2).max(140).optional(),
  purpose: z.string().trim().min(4).max(1000).optional(),
  steps: z.array(z.string().trim().min(2).max(500)).min(1).max(15).optional(),
  movementPattern: z.string().trim().min(2).max(160).optional(),
  difficulty: z.string().trim().min(2).max(80).optional(),
  equipment: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  bodyParts: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  primaryMuscles: z.array(z.string().trim().min(1).max(100)).max(15).optional(),
  secondaryMuscles: z.array(z.string().trim().min(1).max(100)).max(15).optional(),
  sports: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  ageGroups: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  tags: z.array(z.string().trim().min(1).max(60)).max(25).optional(),
  prescriptionNote: z.string().trim().max(500).optional(),
  customSets: z.string().trim().max(40).optional(),
  customReps: z.string().trim().max(80).optional(),
  customRpe: z.string().trim().max(120).optional(),
  customProgressionRule: z.string().trim().max(600).optional(),
  customProgressionPathway: z.array(z.string().trim().min(2).max(200)).max(8).optional(),
});

const saveOverrideInputSchema = z.object({
  exerciseId: z.string().trim().min(1).max(160),
  override: overrideBodySchema,
  adminToken: z.string().optional(),
  accessToken: z.string().optional(),
});

export const saveExerciseOverrideFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof saveOverrideInputSchema>) =>
    saveOverrideInputSchema.parse(input),
  )
  .handler(async ({ data }): Promise<{ overrides: ExerciseOverrideMap }> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin access required to edit exercise filters or details.",
    });
    const [{ saveExerciseOverrideRecord }, { saveSiteExerciseOverride }] = await Promise.all([
      import("./exercise-overrides.server"),
      import("./site-config.server"),
    ]);
    const cleanOverride = data.override as ExerciseOverride;
    saveExerciseOverrideRecord(data.exerciseId, cleanOverride);
    const synced = await saveSiteExerciseOverride(data.exerciseId, cleanOverride);
    return { overrides: synced.config.overrides };
  });

const resetOverrideInputSchema = z.object({
  exerciseId: z.string().trim().min(1).max(160),
  adminToken: z.string().optional(),
  accessToken: z.string().optional(),
});

export const resetExerciseOverrideFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof resetOverrideInputSchema>) =>
    resetOverrideInputSchema.parse(input),
  )
  .handler(async ({ data }): Promise<{ overrides: ExerciseOverrideMap }> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin access required to reset exercise overrides.",
    });
    const [{ resetExerciseOverrideRecord }, { resetSiteExerciseOverride }] = await Promise.all([
      import("./exercise-overrides.server"),
      import("./site-config.server"),
    ]);
    resetExerciseOverrideRecord(data.exerciseId);
    const synced = await resetSiteExerciseOverride(data.exerciseId);
    return { overrides: synced.config.overrides };
  });
