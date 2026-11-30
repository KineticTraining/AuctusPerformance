import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateAiVisualWithGemini, type GenerateVisualResult } from "./visual-generator.server";

export const generateVisualInputSchema = z.object({
  name: z.string().trim().min(1, "Exercise name is required"),
  category: z.string().optional(),
  pattern: z.string().optional(),
  primaryMuscles: z.array(z.string()).optional(),
  equipment: z.array(z.string()).optional(),
  cue: z.string().optional(),
  aspectRatio: z.enum(["16:9", "4:3", "1:1"]).optional(),
});

export type GenerateVisualServerInput = z.infer<typeof generateVisualInputSchema>;

export const generateExerciseVisualFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => generateVisualInputSchema.parse(input))
  .handler(async ({ data }): Promise<GenerateVisualResult> => {
    return await generateAiVisualWithGemini(data);
  });
