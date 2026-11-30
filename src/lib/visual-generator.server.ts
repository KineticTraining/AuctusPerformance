import { GoogleGenAI } from "@google/genai";
import { resolveGeminiApiKey } from "./gemini-video.server";

export const GEMINI_IMAGE_MODEL = "gemini-3.1-flash-lite-image" as const;

export interface GenerateVisualInput {
  name: string;
  category?: string | undefined;
  pattern?: string | undefined;
  primaryMuscles?: string[] | undefined;
  equipment?: string[] | undefined;
  cue?: string | undefined;
  aspectRatio?: "16:9" | "4:3" | "1:1" | undefined;
}

export interface GenerateVisualResult {
  ok: boolean;
  imageDataUrl?: string;
  error?: string;
  model?: string;
  promptUsed?: string;
}

export function buildExerciseVisualPrompt(input: GenerateVisualInput): string {
  const muscles =
    (input.primaryMuscles ?? []).filter(Boolean).join(", ") || "target kinetic muscle groups";
  const equip = (input.equipment ?? []).filter(Boolean).join(", ") || "standard gym equipment";
  const cue = input.cue ? `Key biomechanical cue: "${input.cue}".` : "";
  const pattern = input.pattern ? `Movement pattern: ${input.pattern}.` : "";

  return [
    `Original, high-detail, biomechanically accurate 3D anatomical ecorché fitness exercise illustration for Auctus Performance: "${input.name}".`,
    pattern,
    `Category: ${input.category ?? "Athletic Training"}.`,
    `Primary target muscle(s): ${muscles} highlighted in a clean, vibrant coral-red accent color (#EA580C) with visible muscle striation fiber texture.`,
    `Equipment: ${equip} in clean matte white and brushed metallic steel.`,
    cue,
    "Anatomy & Style: Realistic athletic male human anatomy and accurate joint alignment with neutral spine and head/neck. Non-target muscles and skin/anatomical shading in clean cohesive grayscale, matte slate, and graphite tones. Pure solid white studio background (#FFFFFF), crisp defined edges, soft studio floor shadow, no text labels, no arrows with words, no numbers, no logos, no watermarks, minimalist sports-science platform quality.",
  ]
    .filter(Boolean)
    .join(" ");
}

export async function generateAiVisualWithGemini(
  input: GenerateVisualInput,
): Promise<GenerateVisualResult> {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return {
      ok: false,
      error:
        "GEMINI_API_KEY is not configured in server environment secrets. Instant SVG form diagrams remain active as a safe fallback.",
    };
  }

  const prompt = buildExerciseVisualPrompt(input);
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_IMAGE_MODEL,
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: input.aspectRatio ?? "16:9",
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType || "image/png";
        const imageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
        return {
          ok: true,
          imageDataUrl,
          model: GEMINI_IMAGE_MODEL,
          promptUsed: prompt,
        };
      }
    }

    return {
      ok: false,
      error: "The AI model responded without image payload data. Try again or use the SVG diagram.",
      model: GEMINI_IMAGE_MODEL,
      promptUsed: prompt,
    };
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const lower = rawMsg.toLowerCase();

    let friendlyError = `Generation failed: ${rawMsg.slice(0, 200)}`;
    if (lower.includes("429") || lower.includes("quota") || lower.includes("rate limit")) {
      friendlyError =
        "Gemini API rate limit reached (429). The generator paused the queue. Wait 10 seconds before next batch.";
    } else if (
      lower.includes("unauthenticated") ||
      lower.includes("api key") ||
      lower.includes("api_key")
    ) {
      friendlyError =
        "Gemini API authentication failed. Check GEMINI_API_KEY in server environment secrets.";
    } else if (lower.includes("safety") || lower.includes("blocked")) {
      friendlyError = "The prompt triggered a safety filter. Try adjusting exercise notes.";
    }

    return {
      ok: false,
      error: friendlyError,
      model: GEMINI_IMAGE_MODEL,
      promptUsed: prompt,
    };
  }
}
