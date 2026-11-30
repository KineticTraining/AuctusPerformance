import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

export const listCustomExerciseImagesFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ images: Record<string, string> }> => {
    const { getCustomExerciseImages } = await import("./exercise-images.server");
    return { images: getCustomExerciseImages() };
  },
);

export const customExerciseImagesQuery = () =>
  queryOptions({
    queryKey: ["custom-exercise-images"],
    queryFn: () => listCustomExerciseImagesFn(),
  });

const saveExerciseImageSchema = z.object({
  exerciseId: z.string().trim().min(1).max(160),
  imageDataUrl: z.string().trim().min(10).max(3_500_000),
  adminToken: z.string().optional(),
  accessToken: z.string().optional(),
});

export const saveCustomExerciseImageFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof saveExerciseImageSchema>) =>
    saveExerciseImageSchema.parse(input),
  )
  .handler(async ({ data }): Promise<{ images: Record<string, string> }> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin access required to save or remove exercise images.",
    });
    const { saveCustomExerciseImageRecord } = await import("./exercise-images.server");
    return { images: saveCustomExerciseImageRecord(data.exerciseId, data.imageDataUrl) };
  });

const removeExerciseImageSchema = z.object({
  exerciseId: z.string().trim().min(1).max(160),
  adminToken: z.string().optional(),
  accessToken: z.string().optional(),
});

export const removeCustomExerciseImageFn = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof removeExerciseImageSchema>) =>
    removeExerciseImageSchema.parse(input),
  )
  .handler(async ({ data }): Promise<{ images: Record<string, string> }> => {
    const { assertAdminAuthorization } = await import("./admin-auth.server");
    await assertAdminAuthorization({
      adminToken: data.adminToken,
      accessToken: data.accessToken,
      errorMessage: "Admin access required to save or remove exercise images.",
    });
    const { removeCustomExerciseImageRecord } = await import("./exercise-images.server");
    return { images: removeCustomExerciseImageRecord(data.exerciseId) };
  });
