import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { existsSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AgeIntensityCard } from "@/components/training/age-intensity-card";
import { AnatomicalBodyExplorer } from "@/components/training/anatomical-body-explorer";
import { applyExerciseOverrides, mergeExerciseOverrides } from "@/lib/exercise-overrides";
import {
  getExerciseOverrides,
  resetExerciseOverrideRecord,
  saveExerciseOverrideRecord,
} from "@/lib/exercise-overrides.server";
import {
  buildEffectiveExercises,
  EMPTY_SITE_ADMIN_CONFIG,
  getMergedFilterOptions,
} from "@/lib/site-config";
import {
  AGE_INTENSITY_GUIDANCE,
  ANATOMICAL_MUSCLE_ORDER,
  computeExercisePrescription,
  createCustomExerciseId,
  EXERCISE_CATEGORIES,
  filterAndSortExercises,
  findExerciseByPairingName,
  getAgeIntensityGuidance,
  getExerciseJointActionLabel,
  getExerciseProgression,
  getMuscleAnatomy,
  matchesPurposeFilter,
  MUSCLE_ANATOMY_MAP,
  MUSCLE_HIERARCHY_GROUPS,
  TRAINING_AGE_GROUPS,
  TRAINING_EXERCISES,
  type ExerciseEntry,
  type ExerciseFilterState,
} from "@/lib/training";
import { DEFAULT_UI_LABELS, resolveUiLabel } from "@/lib/ui-labels";

const BASE_FILTERS: ExerciseFilterState = {
  search: "",
  category: "All",
  bodyPart: "All",
  equipment: "All",
  ageGroup: "All",
  experienceLevel: "All",
  sport: "All",
  sortBy: "category",
};

describe("Auctus Performance Curated 139-Exercise Catalog", () => {
  const overridesFile = resolve(process.cwd(), ".data", "exercise-overrides.json");

  afterEach(() => {
    cleanup();
    const g = globalThis as unknown as Record<string, unknown>;
    delete g["__auctus_exercise_overrides_store__"];
    if (existsSync(overridesFile)) {
      try {
        unlinkSync(overridesFile);
      } catch {
        // Ignore cleanup errors
      }
    }
  });

  it("contains exactly 139 unique exercises across active movement categories", () => {
    expect(EXERCISE_CATEGORIES).toHaveLength(12);
    expect(TRAINING_EXERCISES).toHaveLength(139);

    const ids = new Set(TRAINING_EXERCISES.map((ex) => ex.id));
    expect(ids.size).toBe(139);

    const activeCategories = EXERCISE_CATEGORIES.filter((cat) =>
      TRAINING_EXERCISES.some((ex) => ex.category === cat),
    );
    expect(activeCategories.length).toBeGreaterThanOrEqual(8);
  });

  it("includes key curated exercises across every group with complete instructions and valid pairings", () => {
    const requiredNames = [
      "Barbell Back Squat (High-Bar)",
      "Barbell Back Squat (Low-Bar)",
      "Pendulum Squat",
      "Calf Raise (Standing or Seated)",
      "Conventional Deadlift",
      "Nordic Hamstring Curl",
      "Flat Barbell Bench Press",
      "Floor Press",
      "Standing Barbell Overhead Press",
      "Cable Face Pull",
      "Pull-Up (Pronated Grip)",
      "Seated Cable Row",
      "Barbell Bicep Curl",
      "JM Press",
      "Ab Wheel Rollout",
      "Farmer's Carry",
      "Box Jump",
      "Sprint Intervals (Track / Turf)",
    ];

    for (const name of requiredNames) {
      const found = TRAINING_EXERCISES.find((ex) => ex.name === name);
      expect(found, `Expected exercise ${name}`).toBeDefined();
      expect(found?.purpose.length).toBeGreaterThan(15);
      expect(found?.primaryMuscles.length).toBeGreaterThanOrEqual(1);
      expect(found?.steps.length).toBeGreaterThanOrEqual(2);
      expect(found?.pairings.length).toBeGreaterThanOrEqual(1);
    }

    for (const ex of TRAINING_EXERCISES) {
      expect(ex.purpose.length).toBeGreaterThan(10);
      expect(ex.primaryMuscles.length).toBeGreaterThanOrEqual(1);
      expect(ex.steps.length).toBeGreaterThanOrEqual(2);
      expect(ex.pairings.length).toBeGreaterThanOrEqual(1);
      for (const pairing of ex.pairings) {
        expect(
          findExerciseByPairingName(pairing),
          `Expected pairing "${pairing}" on "${ex.name}" to resolve in catalog`,
        ).toBeDefined();
      }
    }

    expect(findExerciseByPairingName("Nordic Hamstring Curl")?.name).toBe("Nordic Hamstring Curl");
  });

  it("filters accurately by search, bodyPart, equipment, ageGroup, experienceLevel, and sport and sorts correctly", () => {
    const quadBarbell = filterAndSortExercises(TRAINING_EXERCISES, {
      ...BASE_FILTERS,
      bodyPart: "Quads",
      equipment: "Barbell & Free Weights",
    });
    expect(quadBarbell.length).toBeGreaterThan(5);
    expect(
      quadBarbell.every(
        (ex) => ex.bodyParts.includes("Quads") && ex.equipment.includes("Barbell & Free Weights"),
      ),
    ).toBe(true);

    const basketballConditioning = filterAndSortExercises(TRAINING_EXERCISES, {
      ...BASE_FILTERS,
      category: "Speed, Agility, Quickness (SAQ) & Conditioning",
      sport: "Basketball",
      sortBy: "az",
    });
    expect(basketballConditioning.length).toBeGreaterThan(3);
    for (let i = 1; i < basketballConditioning.length; i += 1) {
      expect(
        basketballConditioning[i - 1]!.name.localeCompare(basketballConditioning[i]!.name),
      ).toBeLessThanOrEqual(0);
    }

    const searchNordic = filterAndSortExercises(TRAINING_EXERCISES, {
      ...BASE_FILTERS,
      search: "nordic",
    });
    expect(searchNordic.some((ex) => ex.name.includes("Nordic"))).toBe(true);

    for (const group of ["Legs", "Arms", "Core", "Full-Body"] as const) {
      const matched = filterAndSortExercises(TRAINING_EXERCISES, {
        ...BASE_FILTERS,
        bodyPart: group,
      });
      expect(matched.length, `Expected exercises for muscle group ${group}`).toBeGreaterThan(10);
    }

    const multiSelectGear = filterAndSortExercises(TRAINING_EXERCISES, {
      ...BASE_FILTERS,
      bodyPart: "Quads",
      equipment: ["Barbell & Free Weights", "Machines & Cables"],
    });
    expect(multiSelectGear.length).toBeGreaterThan(quadBarbell.length);
    expect(
      multiSelectGear.every(
        (ex) =>
          ex.bodyParts.includes("Quads") &&
          (ex.equipment.includes("Barbell & Free Weights") ||
            ex.equipment.includes("Machines & Cables")),
      ),
    ).toBe(true);
  });

  it("computes context-aware smart prescriptions tailored to age, experience, and sport", () => {
    const backSquat = TRAINING_EXERCISES.find((ex) => ex.name === "Barbell Back Squat (High-Bar)");
    expect(backSquat).toBeDefined();

    const beginnerYouth = computeExercisePrescription(backSquat!, {
      ageGroup: "Youth / Teen (Under 18)",
      experienceLevel: "Beginner",
      sport: "Basketball",
      equipment: "Barbell & Free Weights",
    });
    const advancedMasters = computeExercisePrescription(backSquat!, {
      ageGroup: "Older Adult / Masters (45+)",
      experienceLevel: "Advanced",
      sport: "General Gym / Strength",
      equipment: "Barbell & Free Weights",
    });

    expect(beginnerYouth.setsRepsDefault).toEqual({ sets: null, reps: "", note: "" });
    expect(advancedMasters.setsRepsDefault).toEqual({ sets: null, reps: "", note: "" });
    expect(beginnerYouth.howToLoad.toLowerCase()).toContain("posture");
    expect(advancedMasters.howFrequently).toContain("72h");
    expect(beginnerYouth.howFrequently).toContain("Basketball");

    const withAdminTargets = computeExercisePrescription(
      {
        ...backSquat!,
        customSets: "4",
        customReps: "6–8",
        customRpe: "RPE 8",
      },
      {
        ageGroup: "Young Adult (18–29)",
        experienceLevel: "Intermediate",
        sport: "General Gym / Strength",
        equipment: "Barbell & Free Weights",
      },
    );
    expect(withAdminTargets.setsRepsDefault).toEqual({
      sets: 4,
      reps: "6–8",
      note: "RPE 8",
    });
  });

  it("provides detailed anatomical heads and key movements for every clickable muscle group", () => {
    expect(ANATOMICAL_MUSCLE_ORDER).toHaveLength(13);
    for (const muscleId of ANATOMICAL_MUSCLE_ORDER) {
      const anatomy = MUSCLE_ANATOMY_MAP[muscleId];
      expect(anatomy, `Expected anatomy detail for ${muscleId}`).toBeDefined();
      expect(anatomy?.sections.length).toBeGreaterThanOrEqual(1);
      expect(anatomy?.keyMovements.length).toBeGreaterThanOrEqual(2);
      expect(anatomy?.visibleViews.length).toBeGreaterThanOrEqual(1);
    }

    const triceps = getMuscleAnatomy("Triceps");
    expect(triceps?.sections.map((s) => s.name)).toEqual([
      "Long Head",
      "Lateral Head",
      "Medial Head",
    ]);
    expect(
      triceps?.keyMovements.some((m) => m.action.toLowerCase().includes("elbow extension")),
    ).toBe(true);

    const quads = getMuscleAnatomy("Quads");
    expect(quads?.sections.length).toBe(4);
    expect(quads?.sections.some((s) => s.name.includes("Rectus Femoris"))).toBe(true);
  });

  it("renders interactive Front/Side/Back views, highlights muscles in orange, and instantly displays Muscle Breakdown & joint actions on selection", () => {
    const onSelectMuscle = vi.fn();

    const { rerender } = render(
      createElement(AnatomicalBodyExplorer, {
        selectedMuscle: "Quads",
        onSelectMuscle,
        matchingCount: 19,
        totalCount: 139,
      }),
    );

    // Front view active by default; Muscle Breakdown displays immediately with joint actions first
    expect(screen.getByRole("button", { name: "Front view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("Quadriceps")).toBeInTheDocument();
    expect(screen.getByText(/Primary Joint Actions/i)).toBeInTheDocument();
    expect(screen.queryByText("Rectus Femoris")).toBeNull();

    // Expand full biomechanical details on demand
    const detailsToggle = screen.getByRole("button", {
      name: /Toggle full biomechanical breakdown/i,
    });
    fireEvent.click(detailsToggle);
    expect(screen.getByText("Rectus Femoris")).toBeInTheDocument();
    expect(screen.getByText("Vastus Medialis (VMO)")).toBeInTheDocument();

    // Toggle to Side view
    fireEvent.click(screen.getByRole("button", { name: "Side view" }));
    expect(screen.getByRole("button", { name: "Side view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("img", { name: /interactive (3d )?anatomical side body diagram/i }),
    ).toBeInTheDocument();

    // Toggle to Back view and click Triceps on the figure
    fireEvent.click(screen.getByRole("button", { name: "Back view" }));
    expect(screen.getByRole("button", { name: "Back view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Select Triceps" }));
    expect(onSelectMuscle).toHaveBeenCalledWith("Triceps");

    // Re-render with Triceps selected to verify instant Muscle Breakdown updates
    rerender(
      createElement(AnatomicalBodyExplorer, {
        selectedMuscle: "Triceps",
        onSelectMuscle,
        matchingCount: 18,
        totalCount: 139,
      }),
    );
    expect(screen.getAllByText(/Triceps/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Primary Joint Actions/i)).toBeInTheDocument();

    // Expand full details for Triceps
    fireEvent.click(screen.getByRole("button", { name: /Toggle full biomechanical breakdown/i }));
    expect(screen.getByText("Long Head")).toBeInTheDocument();
    expect(screen.getByText("Lateral Head")).toBeInTheDocument();
    expect(screen.getByText("Medial Head")).toBeInTheDocument();
  });

  it("applies and persists admin exercise overrides across filters, tags, and prescription notes", () => {
    const squat = TRAINING_EXERCISES[0]!;
    const saved = saveExerciseOverrideRecord(squat.id, {
      name: "Barbell Back Squat (Custom Admin)",
      tags: ["Knee-friendly", "Preseason priority"],
      sports: ["Court / Combat"],
      ageGroups: ["Young Adult (18–29)"],
      prescriptionNote: "Pause 2 seconds at parallel on warm-up sets.",
    });

    expect(saved[squat.id]?.name).toBe("Barbell Back Squat (Custom Admin)");
    expect(getExerciseOverrides()[squat.id]?.tags).toContain("Preseason priority");

    const merged = mergeExerciseOverrides(saved, {});
    const customized = applyExerciseOverrides(TRAINING_EXERCISES, merged);
    const updatedSquat = customized.find((ex) => ex.id === squat.id)!;

    expect(updatedSquat.name).toBe("Barbell Back Squat (Custom Admin)");
    expect(updatedSquat.sports).toEqual(["Court / Combat"]);

    const searchTag = filterAndSortExercises(customized, {
      ...BASE_FILTERS,
      search: "preseason priority",
    });
    expect(searchTag.some((ex) => ex.id === squat.id)).toBe(true);

    const rx = computeExercisePrescription(updatedSquat, {
      ageGroup: "Young Adult (18–29)",
      experienceLevel: "Intermediate",
      sport: "Court / Combat",
      equipment: "All",
    });
    expect(rx.howToLoad).toContain("Pause 2 seconds at parallel");

    const afterReset = resetExerciseOverrideRecord(squat.id);
    expect(afterReset[squat.id]).toBeUndefined();
  });

  it("provides age-based intensity guidance, supports editable filter guidance, and leaves default RPE blank for manual entry", () => {
    for (const age of TRAINING_AGE_GROUPS) {
      const guide = AGE_INTENSITY_GUIDANCE[age];
      expect(guide.rpeTarget).toBe("");
      expect(guide.relativeLoad.length).toBeGreaterThan(5);
      expect(guide.recoveryPacing.length).toBeGreaterThan(5);
    }

    expect(getAgeIntensityGuidance("Youth / Teen (Under 18)").shortLabel).toBe("Under 18");
    expect(getAgeIntensityGuidance("Custom Seniors (65+)").shortLabel).toBe("Custom Seniors (65+)");

    const { container, rerender } = render(
      createElement(AgeIntensityCard, {
        selectedAges: [],
        compact: true,
      }),
    );
    expect(container.innerHTML).toBe("");

    rerender(
      createElement(AgeIntensityCard, {
        selectedAges: ["Older Adult / Masters (45+)"],
        compact: true,
      }),
    );
    expect(screen.getByText(/Age Intensity Guide/i)).toBeInTheDocument();
    expect(screen.getByText(/Self-regulated \/ manual coach entry/i)).toBeInTheDocument();

    const toggle = screen.getByRole("button", { name: /Pacing & notes/i });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/72h recovery between heavy lower\/axial days/i)).toBeInTheDocument();

    rerender(
      createElement(AgeIntensityCard, {
        selectedAges: ["Older Adult / Masters (45+)"],
        compact: true,
        guidanceMap: {
          "Older Adult / Masters (45+)": {
            targetEffort: "RPE 7–8 · 8–12 reps",
          },
        },
      }),
    );
    expect(screen.getByText(/RPE 7–8 · 8–12 reps/i)).toBeInTheDocument();
  });

  it("supports admin custom exercise creation, deletion, restoration, custom filter options, and UI label fallback", () => {
    const customExercise: ExerciseEntry = {
      id: createCustomExerciseId("Landmine Rotational Press"),
      name: "Landmine Rotational Press",
      category: "Horizontal & Vertical Press (Chest & Shoulders)",
      subcategory: "Custom Added",
      equipment: ["Barbell & Free Weights", "Landmine Attachment"],
      bodyParts: ["Shoulders", "Core"],
      primaryMuscles: ["Anterior Deltoids", "Obliques"],
      secondaryMuscles: ["Triceps"],
      movementPattern: "Rotational Press",
      difficulty: "Intermediate",
      demandTier: "compound",
      sports: ["Baseball / Rotational"],
      ageGroups: ["Young Adult (18–29)", "Adult (30–45)"],
      purpose: "Builds rotational power transfer from hips to upper torso.",
      steps: ["Pivot back foot aggressively.", "Drive bar upward in a smooth arc."],
      pairings: [],
      image: "/images/squat.jpg",
    };

    const removedId = TRAINING_EXERCISES[0]!.id;
    const withChanges = buildEffectiveExercises(TRAINING_EXERCISES, {
      ...EMPTY_SITE_ADMIN_CONFIG,
      customExercises: [customExercise],
      deletedExerciseIds: [removedId],
      overrides: {},
    });

    expect(withChanges).toHaveLength(139);
    expect(withChanges.some((ex) => ex.id === removedId)).toBe(false);
    expect(withChanges.some((ex) => ex.name === "Landmine Rotational Press")).toBe(true);

    const mergedFilters = getMergedFilterOptions({
      customFilters: {
        ageGroups: ["College Club (18–22)"],
        sports: ["Lacrosse"],
        equipment: ["Landmine Attachment"],
        bodyParts: ["Rotator Cuff"],
        levels: ["Elite"],
        categories: ["Rotational Power"],
      },
    });
    expect(mergedFilters.equipment).toContain("Landmine Attachment");
    expect(mergedFilters.sports).toContain("Lacrosse");
    expect(mergedFilters.ageGroups).toContain("College Club (18–22)");

    expect(resolveUiLabel({}, "tab.muscleMap")).toBe(DEFAULT_UI_LABELS["tab.muscleMap"]);
    expect(resolveUiLabel({ "tab.muscleMap": "Body Explorer" }, "tab.muscleMap")).toBe(
      "Body Explorer",
    );
  });

  it("matches comprehensive sport and tendon/joint care purposes, derives joint action labels, provides 4-level muscle hierarchy, and generates gradual progressions", () => {
    const volleyballMatches = TRAINING_EXERCISES.filter((ex) =>
      matchesPurposeFilter(ex, "Volleyball"),
    );
    const swimmingMatches = TRAINING_EXERCISES.filter((ex) => matchesPurposeFilter(ex, "Swimming"));
    const tendonCareMatches = TRAINING_EXERCISES.filter((ex) =>
      matchesPurposeFilter(ex, "Tendonitis & Tendon Care"),
    );
    const jointCareMatches = TRAINING_EXERCISES.filter((ex) =>
      matchesPurposeFilter(ex, "Joint Pain / Aches & Mobility"),
    );

    expect(volleyballMatches.length).toBeGreaterThan(10);
    expect(swimmingMatches.length).toBeGreaterThan(10);
    expect(tendonCareMatches.length).toBeGreaterThan(8);
    expect(jointCareMatches.length).toBeGreaterThan(8);

    // Joint action labels & realistic gradual progressions
    const backSquat = TRAINING_EXERCISES.find((ex) => ex.name.includes("Barbell Back Squat"))!;
    const squatProgression = getExerciseProgression(backSquat);
    expect(squatProgression.jointActionLabel).toContain("Knee Extension");
    expect(squatProgression.progressionRule.toLowerCase()).toContain("2.5–5 lb");

    const walkingLunge = TRAINING_EXERCISES.find((ex) => ex.name.toLowerCase().includes("lunge"))!;
    const lungeProgression = getExerciseProgression(walkingLunge, {
      purpose: "Tendonitis & Tendon Care",
    });
    expect(lungeProgression.pathway).toEqual([
      "Bodyweight Lunges / Split Squat",
      "Weighted Dumbbell or Goblet Lunges",
      "Bulgarian Split Squat",
    ]);
    expect(lungeProgression.progressionRule.toLowerCase()).toContain("tendon");

    // 4-level hierarchy structure and exercise matching
    expect(MUSCLE_HIERARCHY_GROUPS.length).toBe(8);
    for (const group of MUSCLE_HIERARCHY_GROUPS) {
      expect(group.specificMuscles.length).toBeGreaterThanOrEqual(1);
      for (const muscle of group.specificMuscles) {
        expect(muscle.jointActions.length).toBeGreaterThanOrEqual(1);
        for (const action of muscle.jointActions) {
          expect(action.functionalRoles.length).toBeGreaterThanOrEqual(1);
          const matched = TRAINING_EXERCISES.filter(action.matchFn);
          expect(
            matched.length,
            `Expected exercises matching hierarchy action ${action.label}`,
          ).toBeGreaterThan(0);
        }
      }
    }

    const legExt = TRAINING_EXERCISES.find((ex) => ex.name.toLowerCase().includes("leg extension"));
    if (legExt) {
      expect(getExerciseJointActionLabel(legExt)).toBe("Knee Extension");
    }

    const customProg = getExerciseProgression({
      ...backSquat,
      customProgressionPathway: ["Step A", "Step B"],
      customProgressionRule: "Admin progression cue.",
    });
    expect(customProg.pathway).toEqual(["Step A", "Step B"]);
    expect(customProg.progressionRule).toBe("Admin progression cue.");
  });
});
