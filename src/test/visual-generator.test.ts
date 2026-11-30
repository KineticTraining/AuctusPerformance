import { describe, expect, it } from "vitest";
import {
  ARCHETYPE_EXERCISES,
  FUNDAMENTAL_EXERCISES,
  KINEMATICS_BY_CATEGORY,
  MUSCLE_COORDINATES,
  generateExerciseSvgDataUrl,
  generateExerciseSvgMarkup,
  parseExercisePasteText,
} from "@/lib/generator/visual-svg-engine";
import { buildExerciseVisualPrompt } from "@/lib/visual-generator.server";
import { EXERCISE_CATEGORIES } from "@/lib/training/types";

describe("Auctus Visual Generator Engine & Workspace", () => {
  it("provides kinematics diagrams for all 12 Auctus movement categories", () => {
    for (const category of EXERCISE_CATEGORIES) {
      const spec = KINEMATICS_BY_CATEGORY[category];
      expect(spec, `Missing spec for ${category}`).toBeDefined();
      expect(spec.patternLabel.length).toBeGreaterThan(2);
      expect(spec.defaultCue.length).toBeGreaterThan(10);
      expect(spec.referencePath).toContain("M");
      expect(spec.startPath).toContain("M");
      expect(spec.finishPath).toContain("M");
      expect(spec.finishJoints.length).toBeGreaterThanOrEqual(2);
      expect(spec.trajectoryPath).toContain("M");
    }
  });

  it("generates valid standalone SVG markup and data URL for any exercise", () => {
    const markup = generateExerciseSvgMarkup({
      name: "Barbell Back Squat",
      category: "Lower Body: Squat & Knee-Dominant",
      movementPattern: "Knee-Dominant / Squat",
      primaryMuscles: ["Quads"],
      equipment: ["Barbell & Free Weights"],
      cue: "Hips sit between heels; drive floor away through whole foot.",
    });

    expect(markup).toContain("<svg xmlns=");
    expect(markup).toContain('viewBox="0 0 540 340"');
    expect(markup).toContain("Barbell Back Squat");
    expect(markup).toContain("Knee-Dominant / Squat");
    expect(markup).toContain("AUCTUS GUIDE");
    expect(markup).toContain("Target: Quads");
    expect(markup).toContain("auctus-arrow");
    expect(markup).toContain("</svg>");

    const dataUrl = generateExerciseSvgDataUrl({
      name: "Barbell Back Squat",
      category: "Lower Body: Squat & Knee-Dominant",
    });
    expect(dataUrl).toContain("data:image/svg+xml;charset=utf-8,");
  });

  it("correctly maps specific muscle coordinates for highlight glow", () => {
    expect(MUSCLE_COORDINATES["Quads"]).toBeDefined();
    expect(MUSCLE_COORDINATES["Hamstrings"]).toBeDefined();
    expect(MUSCLE_COORDINATES["Glutes"]).toBeDefined();
    expect(MUSCLE_COORDINATES["Chest"]).toBeDefined();
    expect(MUSCLE_COORDINATES["Lats"]).toBeDefined();
    expect(MUSCLE_COORDINATES["Delts"]).toBeDefined();
    expect(MUSCLE_COORDINATES["Core"]).toBeDefined();
  });

  it("parses bulk exercise paste text across formats with heuristic pattern detection", () => {
    const sampleInput = `
# Comment line
Barbell Deadlift | Hip Hinge | Hamstrings | Barbell | Push floor away with flat spine
Incline Dumbbell Press, Horizontal Push, Chest, Dumbbells, Tuck elbows 45 degrees
Weighted Pull-Up
Overhead Press
Walking Lunge
`;

    const parsed = parseExercisePasteText(sampleInput);
    expect(parsed.length).toBe(5);

    expect(parsed[0]!.name).toBe("Barbell Deadlift");
    expect(parsed[0]!.category).toBe("Lower Body: Hinge & Posterior Chain");
    expect(parsed[0]!.primaryMuscles).toContain("Hamstrings");

    expect(parsed[1]!.name).toBe("Incline Dumbbell Press");
    expect(parsed[1]!.category).toBe("Upper Body: Horizontal Push");
    expect(parsed[1]!.primaryMuscles).toContain("Chest");

    expect(parsed[2]!.name).toBe("Weighted Pull-Up");
    expect(parsed[2]!.category).toBe("Upper Body: Vertical Pull");

    expect(parsed[3]!.name).toBe("Overhead Press");
    expect(parsed[3]!.category).toBe("Upper Body: Vertical Push");

    expect(parsed[4]!.name).toBe("Walking Lunge");
    expect(parsed[4]!.category).toBe("Lower Body: Squat & Knee-Dominant");
  });

  it("includes all 12 core archetypes and 24 fundamental exercises in starter presets", () => {
    expect(ARCHETYPE_EXERCISES.length).toBe(12);
    expect(FUNDAMENTAL_EXERCISES.length).toBe(24);

    const archetypeCategories = new Set(ARCHETYPE_EXERCISES.map((e) => e.category));
    expect(archetypeCategories.size).toBe(12);
  });

  it("builds 3D anatomical ecorché sports-science prompts for Gemini image generation", () => {
    const prompt = buildExerciseVisualPrompt({
      name: "Bulgarian Split Squat",
      category: "Lower Body: Squat & Knee-Dominant",
      pattern: "Unilateral Knee-Dominant",
      primaryMuscles: ["Quads", "Glutes"],
      equipment: ["Dumbbells"],
      cue: "Keep load on front heel; drop back knee straight down.",
    });

    expect(prompt).toContain(
      'Original, high-detail, biomechanically accurate 3D anatomical ecorché fitness exercise illustration for Auctus Performance: "Bulgarian Split Squat"',
    );
    expect(prompt).toContain("Movement pattern: Unilateral Knee-Dominant");
    expect(prompt).toContain("Primary target muscle(s): Quads, Glutes");
    expect(prompt).toContain("Equipment: Dumbbells");
    expect(prompt).toContain(
      'Key biomechanical cue: "Keep load on front heel; drop back knee straight down."',
    );
    expect(prompt).toContain("Pure solid white studio background (#FFFFFF)");
  });

  it("defines admin gating storage keys and default security state", async () => {
    const { ADMIN_STORAGE_KEY, ADMIN_MODE_KEY } = await import("@/hooks/use-admin");
    expect(ADMIN_STORAGE_KEY).toBe("auctus_admin_session_token");
    expect(ADMIN_MODE_KEY).toBe("auctus_admin_mode_enabled");
  });
});
