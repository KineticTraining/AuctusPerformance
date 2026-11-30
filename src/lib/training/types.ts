export const EXERCISE_CATEGORIES = [
  "Lower Body: Squat & Knee-Dominant",
  "Lower Body: Hinge & Posterior Chain",
  "Upper Body: Horizontal Push",
  "Upper Body: Vertical Push",
  "Upper Body: Vertical Pull",
  "Upper Body: Horizontal Pull",
  "Isolation: Arms (Biceps, Triceps, Forearms)",
  "Core & Rotational Stability",
  "Olympic Weightlifting & Power",
  "Plyometrics (Upper & Lower)",
  "Speed, Agility, Quickness (SAQ) & Conditioning",
  "Mobility, Prehab & Gymnastics Holds",
] as const;

export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

export const BODY_PART_FILTERS = [
  "Quads",
  "Hamstrings",
  "Hip Adductors",
  "Glutes",
  "Calves",
  "Tibialis / Shins",
  "Chest",
  "Back",
  "Shoulders",
  "Triceps",
  "Biceps",
  "Forearms / Grip",
  "Core",
  "Full Body / Mobility",
] as const;

export type BodyPartFilter = (typeof BODY_PART_FILTERS)[number];

export const PRIMARY_MUSCLE_GROUPS = ["Legs", "Arms", "Core", "Full-Body"] as const;

export type PrimaryMuscleGroup = (typeof PRIMARY_MUSCLE_GROUPS)[number];

export const UPPER_BODY_PART_FILTERS = ["Chest", "Back", "Shoulders"] as const;

export function matchesMuscleGroupFilter(ex: ExerciseEntry, filterValue: string): boolean {
  if (!filterValue || filterValue === "All") return true;
  if (filterValue === "Legs") {
    return (
      ex.bodyParts.includes("Quads") ||
      ex.bodyParts.includes("Hamstrings") ||
      ex.bodyParts.includes("Hip Adductors") ||
      ex.bodyParts.includes("Glutes") ||
      ex.bodyParts.includes("Calves") ||
      ex.bodyParts.includes("Tibialis / Shins")
    );
  }
  if (filterValue === "Arms") {
    return (
      ex.bodyParts.includes("Biceps") ||
      ex.bodyParts.includes("Triceps") ||
      ex.bodyParts.includes("Forearms / Grip")
    );
  }
  if (filterValue === "Core") {
    return ex.bodyParts.includes("Core");
  }
  if (filterValue === "Full-Body") {
    const hasLower =
      ex.bodyParts.includes("Quads") ||
      ex.bodyParts.includes("Hamstrings") ||
      ex.bodyParts.includes("Hip Adductors") ||
      ex.bodyParts.includes("Glutes");
    const hasUpperOrCore =
      ex.bodyParts.includes("Back") ||
      ex.bodyParts.includes("Shoulders") ||
      ex.bodyParts.includes("Chest") ||
      ex.bodyParts.includes("Core");
    return ex.bodyParts.includes("Full Body / Mobility") || (hasLower && hasUpperOrCore);
  }
  return ex.bodyParts.includes(filterValue as BodyPartFilter);
}

export const PURPOSE_SPORT_OPTIONS = [
  "General Gym / Strength",
  "Basketball",
  "Soccer",
  "Track & Sprint",
  "Baseball / Softball",
  "Football",
  "Tennis / Court Sports",
  "Combat / Wrestling",
  "Swimming",
  "Rowing / Cycling",
  "Volleyball",
] as const;

export const PURPOSE_CARE_GOAL_OPTIONS = [
  "Tendonitis & Tendon Care",
  "Joint Pain / Aches & Mobility",
  "Strength & Power",
  "Speed & Agility",
  "Hypertrophy / Muscle Building",
  "Endurance & Conditioning",
  "Stability & Prehab",
] as const;

export const PURPOSE_FILTERS = [...PURPOSE_SPORT_OPTIONS, ...PURPOSE_CARE_GOAL_OPTIONS] as const;

export type PurposeFilter = (typeof PURPOSE_FILTERS)[number];

export function matchesPurposeFilter(ex: ExerciseEntry, purpose: string): boolean {
  if (!purpose || purpose === "All") return true;
  if (ex.sports.includes(purpose)) return true;

  const lower = purpose.toLowerCase();
  const purposeText = ex.purpose.toLowerCase();
  const pattern = ex.movementPattern.toLowerCase();
  const nameLower = ex.name.toLowerCase();
  const stepsText = ex.steps.join(" ").toLowerCase();
  const tags = (ex.tags ?? []).join(" ").toLowerCase();

  // Sport mappings beyond the 5 base sports tags
  if (lower === "soccer" || lower === "soccer / field sports") {
    return (
      ex.sports.includes("Soccer / Field Sports") ||
      ex.demandTier === "saq_conditioning" ||
      ex.bodyParts.some((bp) =>
        ["Quads", "Hamstrings", "Hip Adductors", "Glutes", "Calves", "Core"].includes(bp),
      )
    );
  }
  if (lower === "volleyball") {
    return (
      ex.sports.includes("Basketball") ||
      ex.demandTier === "power_plyo" ||
      purposeText.includes("jump") ||
      purposeText.includes("vertical") ||
      ex.bodyParts.some((bp) => ["Quads", "Glutes", "Calves", "Shoulders", "Core"].includes(bp))
    );
  }
  if (lower.includes("baseball") || lower.includes("softball")) {
    return (
      ex.sports.includes("Court / Combat") ||
      pattern.includes("rotation") ||
      purposeText.includes("rotat") ||
      purposeText.includes("shoulder") ||
      purposeText.includes("scap") ||
      ex.bodyParts.some((bp) => ["Shoulders", "Core", "Forearms / Grip", "Back"].includes(bp)) ||
      ex.demandTier === "power_plyo"
    );
  }
  if (lower === "football") {
    return (
      ex.demandTier === "high_cns" ||
      ex.demandTier === "compound" ||
      ex.demandTier === "power_plyo" ||
      ex.demandTier === "saq_conditioning" ||
      ex.sports.includes("Soccer / Field Sports")
    );
  }
  if (lower.includes("tennis") || lower.includes("court")) {
    return (
      ex.sports.includes("Court / Combat") ||
      ex.sports.includes("Basketball") ||
      pattern.includes("rotation") ||
      ex.demandTier === "saq_conditioning" ||
      ex.bodyParts.some((bp) => ["Forearms / Grip", "Shoulders", "Core", "Quads"].includes(bp))
    );
  }
  if (lower.includes("combat") || lower.includes("wrestling")) {
    return (
      ex.sports.includes("Court / Combat") ||
      ex.demandTier === "high_cns" ||
      ex.demandTier === "saq_conditioning" ||
      ex.bodyParts.some((bp) => ["Back", "Forearms / Grip", "Core", "Glutes"].includes(bp))
    );
  }
  if (lower === "swimming") {
    return (
      ex.bodyParts.some((bp) => ["Back", "Shoulders", "Core", "Triceps"].includes(bp)) ||
      ex.demandTier === "mobility_prehab" ||
      purposeText.includes("lat") ||
      purposeText.includes("scap") ||
      purposeText.includes("rotator")
    );
  }
  if (lower.includes("rowing") || lower.includes("cycling")) {
    return (
      ex.bodyParts.some((bp) =>
        ["Quads", "Hamstrings", "Glutes", "Back", "Calves", "Core"].includes(bp),
      ) || ex.demandTier === "saq_conditioning"
    );
  }

  // Pain / Tendonitis / Joint Care & Training Goals
  if (lower.includes("tendon")) {
    return (
      purposeText.includes("tendon") ||
      purposeText.includes("isometric") ||
      purposeText.includes("eccentric") ||
      purposeText.includes("achilles") ||
      purposeText.includes("patellar") ||
      purposeText.includes("shin") ||
      stepsText.includes("pause") ||
      stepsText.includes("control") ||
      nameLower.includes("nordic") ||
      nameLower.includes("spanish") ||
      nameLower.includes("calf raise") ||
      nameLower.includes("tibialis") ||
      nameLower.includes("copenhagen") ||
      nameLower.includes("face pull") ||
      nameLower.includes("rotation") ||
      nameLower.includes("curl") ||
      ex.demandTier === "mobility_prehab"
    );
  }
  if (lower.includes("joint pain") || lower.includes("aches") || lower.includes("mobility")) {
    return (
      ex.demandTier === "mobility_prehab" ||
      purposeText.includes("joint") ||
      purposeText.includes("mobility") ||
      purposeText.includes("scapular") ||
      purposeText.includes("stability") ||
      purposeText.includes("rotator") ||
      pattern.includes("stability") ||
      ex.equipment.includes("Machines & Cables") ||
      ex.equipment.includes("Bodyweight & Calisthenics")
    );
  }
  if (lower.includes("strength") || lower.includes("power")) {
    return (
      ex.demandTier === "compound" ||
      ex.demandTier === "high_cns" ||
      ex.demandTier === "power_plyo" ||
      purposeText.includes("strength") ||
      purposeText.includes("power")
    );
  }
  if (lower.includes("speed") || lower.includes("agility")) {
    return (
      ex.demandTier === "saq_conditioning" ||
      ex.demandTier === "power_plyo" ||
      purposeText.includes("speed") ||
      purposeText.includes("agility") ||
      purposeText.includes("sprint")
    );
  }
  if (lower.includes("hypertrophy") || lower.includes("muscle")) {
    return (
      ex.demandTier === "compound" ||
      ex.demandTier === "accessory" ||
      purposeText.includes("hypertrophy") ||
      purposeText.includes("stretch")
    );
  }
  if (lower.includes("endurance") || lower.includes("conditioning")) {
    return (
      ex.demandTier === "saq_conditioning" ||
      ex.demandTier === "accessory" ||
      purposeText.includes("endurance") ||
      purposeText.includes("stamina")
    );
  }
  if (lower.includes("stability") || lower.includes("prehab")) {
    return (
      ex.demandTier === "mobility_prehab" ||
      pattern.includes("stability") ||
      pattern.includes("anti-") ||
      purposeText.includes("stabil")
    );
  }

  return purposeText.includes(lower) || tags.includes(lower) || nameLower.includes(lower);
}

export const EQUIPMENT_FILTERS = [
  "Barbell & Free Weights",
  "Dumbbells & Kettlebells",
  "Machines & Cables",
  "Bodyweight & Calisthenics",
] as const;

export type EquipmentBucket = (typeof EQUIPMENT_FILTERS)[number];

export const EQUIPMENT_SHORT_LABELS: Record<EquipmentBucket, string> = {
  "Barbell & Free Weights": "Barbell",
  "Dumbbells & Kettlebells": "DB / KB",
  "Machines & Cables": "Machines",
  "Bodyweight & Calisthenics": "Bodyweight",
};

export const TRAINING_AGE_GROUPS = [
  "Youth / Teen (Under 18)",
  "Young Adult (18–29)",
  "Adult (30–45)",
  "Older Adult / Masters (45+)",
] as const;

export type TrainingAgeGroup = (typeof TRAINING_AGE_GROUPS)[number];

export const AGE_SHORT_LABELS: Record<TrainingAgeGroup, string> = {
  "Youth / Teen (Under 18)": "Under 18",
  "Young Adult (18–29)": "18–29",
  "Adult (30–45)": "30–45",
  "Older Adult / Masters (45+)": "45+",
};

export const TRAINING_EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export type TrainingExperienceLevel = (typeof TRAINING_EXPERIENCE_LEVELS)[number];

export const TRAINING_SPORTS = [
  "General Gym / Strength",
  "Basketball",
  "Soccer / Field Sports",
  "Track & Sprint",
  "Court / Combat",
] as const;

export type TrainingSport = (typeof TRAINING_SPORTS)[number];

export const SPORT_SHORT_LABELS: Record<TrainingSport, string> = {
  "General Gym / Strength": "General Gym",
  Basketball: "Basketball",
  "Soccer / Field Sports": "Field Sports",
  "Track & Sprint": "Track & Sprint",
  "Court / Combat": "Court / Combat",
};

export const SORT_OPTIONS = [
  { value: "category", label: "Category Order" },
  { value: "az", label: "Alphabetical (A–Z)" },
  { value: "muscle", label: "Primary Muscle" },
  { value: "level", label: "Experience Level" },
] as const;

export type ExerciseSortOption = (typeof SORT_OPTIONS)[number]["value"];

export interface AgeIntensityGuidance {
  ageGroup: string;
  shortLabel: string;
  badge: string;
  rpeTarget: string;
  relativeLoad: string;
  recoveryPacing: string;
  progressionRule: string;
  cautionNote: string;
}

export const AGE_INTENSITY_GUIDANCE: Record<TrainingAgeGroup, AgeIntensityGuidance> = {
  "Youth / Teen (Under 18)": {
    ageGroup: "Youth / Teen (Under 18)",
    shortLabel: "Under 18",
    badge: "Technical Mastery",
    rpeTarget: "", // left blank for manual coach entry
    relativeLoad: "Bodyweight to light/moderate resistance · Crisp bar speed",
    recoveryPacing: "48h between heavy patterns · Cap plyo ground contacts conservatively",
    progressionRule:
      "Earn clean depth, spinal alignment, and symmetrical landings across 2+ weeks before adding load.",
    cautionNote:
      "Prioritize motor skill, tendon tolerance, and growth-plate-safe deceleration over max weights.",
  },
  "Young Adult (18–29)": {
    ageGroup: "Young Adult (18–29)",
    shortLabel: "18–29",
    badge: "Peak Output & Progression",
    rpeTarget: "", // left blank for manual coach entry
    relativeLoad: "Progressive resistance on primary athletic patterns · Max concentric intent",
    recoveryPacing: "48–72h between high-CNS patterns · Adequate rest spacing on heavy sets",
    progressionRule:
      "Progress load or volume gradually while velocity and joint tracking stay crisp.",
    cautionNote:
      "Highest recovery ceiling—balance peak intensity blocks with scheduled deload weeks.",
  },
  "Adult (30–45)": {
    ageGroup: "Adult (30–45)",
    shortLabel: "30–45",
    badge: "Sustained Strength & Durability",
    rpeTarget: "", // left blank for manual coach entry
    relativeLoad: "Moderate-to-heavy resistance after progressive warm-up sets",
    recoveryPacing: "48–72h between axial-loaded lifts · Controlled 2–3s eccentrics",
    progressionRule:
      "Progress via tempo control or micro-loading every 1–2 weeks with technical reserve.",
    cautionNote:
      "Longer ramp-up warm-ups and controlled lowering preserve joint comfort and strength gains.",
  },
  "Older Adult / Masters (45+)": {
    ageGroup: "Older Adult / Masters (45+)",
    shortLabel: "45+",
    badge: "Tendon-Sparing Strength & Power",
    rpeTarget: "", // left blank for manual coach entry
    relativeLoad: "Volume managed · Smooth eccentric, fast intent on safe loads",
    recoveryPacing: "72h recovery between heavy lower/axial days · Low-impact plyo volume",
    progressionRule:
      "Progress with paused control, steady lowering tempo, and small load jumps; stop if speed drops sharply.",
    cautionNote:
      "Protect connective tissue and spinal bracing while maintaining fast-twitch power and lean mass.",
  },
};

export function getAgeIntensityGuidance(ageGroup: string): AgeIntensityGuidance {
  const known = AGE_INTENSITY_GUIDANCE[ageGroup as TrainingAgeGroup];
  if (known) return known;
  const clean = ageGroup.trim() || "Custom Age Group";
  return {
    ageGroup: clean,
    shortLabel: clean,
    badge: "Custom Age Profile",
    rpeTarget: "", // left blank for manual coach entry
    relativeLoad: "Controlled resistance · Crisp intent and smooth movement quality",
    recoveryPacing: "48–72h recovery between high-CNS or heavy axial sessions",
    progressionRule: "Add load gradually only when movement quality and bar speed stay sharp.",
    cautionNote: "Adjust weekly volume and rest spacing based on joint readiness and recovery.",
  };
}

export type DemandTier =
  "high_cns" | "compound" | "accessory" | "power_plyo" | "saq_conditioning" | "mobility_prehab";

export interface ExerciseEntry {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  equipment: string[];
  bodyParts: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  movementPattern: string;
  difficulty: string;
  demandTier: DemandTier;
  sports: string[];
  ageGroups?: string[];
  purpose: string;
  steps: string[];
  pairings: string[];
  image: string;
  tags?: string[];
  prescriptionNote?: string;
  customSets?: string;
  customReps?: string;
  customRpe?: string;
  customProgressionRule?: string;
  customProgressionPathway?: string[];
}

export interface PrescriptionContext {
  ageGroup: string;
  experienceLevel: string;
  sport: string;
  equipment: string;
}

export interface ExercisePrescription {
  setsRepsDefault: { sets: number | null; reps: string; note: string };
  howToLoad: string;
  howFrequently: string;
  recommendedPairings: string[];
  contextSummary: string;
}

export const CATEGORY_SUMMARIES: Record<
  ExerciseCategory,
  { shortLabel: string; focus: string; defaultImage: string }
> = {
  "Lower Body: Squat & Knee-Dominant": {
    shortLabel: "Squat & Knee",
    focus: "Quadriceps, glutes, adductors, and core stability.",
    defaultImage: "/images/exercises/hack-squat.jpg",
  },
  "Lower Body: Hinge & Posterior Chain": {
    shortLabel: "Hinge & Posterior",
    focus: "Hamstrings, glutes, spinal erectors, and calves.",
    defaultImage: "/images/exercises/romanian-deadlift.jpg",
  },
  "Upper Body: Horizontal Push": {
    shortLabel: "Horizontal Push",
    focus: "Pectorals, anterior deltoids, and triceps.",
    defaultImage: "/images/exercises/bench-press.jpg",
  },
  "Upper Body: Vertical Push": {
    shortLabel: "Vertical Push",
    focus: "Anterior/lateral deltoids, upper trapezius, and triceps.",
    defaultImage: "/images/exercises/overhead-press.jpg",
  },
  "Upper Body: Vertical Pull": {
    shortLabel: "Vertical Pull",
    focus: "Latissimus dorsi, teres major, rhomboids, biceps, and forearms.",
    defaultImage: "/images/exercises/lat-pulldown.jpg",
  },
  "Upper Body: Horizontal Pull": {
    shortLabel: "Horizontal Pull",
    focus: "Mid/upper back (trapezius, rhomboids), rear deltoids, lats, and biceps.",
    defaultImage: "/images/exercises/seated-cable-row.jpg",
  },
  "Isolation: Arms (Biceps, Triceps, Forearms)": {
    shortLabel: "Arms & Grip",
    focus: "Elbow flexors, elbow extensors, and wrist/grip musculature.",
    defaultImage: "/images/exercises/bicep-curl.jpg",
  },
  "Core & Rotational Stability": {
    shortLabel: "Core & Rotation",
    focus: "Rectus abdominis, obliques, transverse abdominis, and anti-movement.",
    defaultImage: "/images/exercises/core-woodchopper.jpg",
  },
  "Olympic Weightlifting & Power": {
    shortLabel: "Olympic & Power",
    focus: "Explosive triple extension, rate of force development, and coordination.",
    defaultImage: "/images/exercises/power-plyo.jpg",
  },
  "Plyometrics (Upper & Lower)": {
    shortLabel: "Plyometrics",
    focus: "Stretch-shortening cycle (SSC), reactive strength, and elastic recoil.",
    defaultImage: "/images/exercises/power-plyo.jpg",
  },
  "Speed, Agility, Quickness (SAQ) & Conditioning": {
    shortLabel: "SAQ & Conditioning",
    focus: "Acceleration, top-end velocity, change of direction, and energy systems.",
    defaultImage: "/images/exercises/power-plyo.jpg",
  },
  "Mobility, Prehab & Gymnastics Holds": {
    shortLabel: "Mobility & Prehab",
    focus: "End-range joint control, scapular health, and isometric tension.",
    defaultImage: "/images/exercises/hip-adduction.jpg",
  },
};

export function getCategorySummary(category: string): {
  shortLabel: string;
  focus: string;
  defaultImage: string;
} {
  const known = CATEGORY_SUMMARIES[category as ExerciseCategory];
  if (known) return known;
  return {
    shortLabel: category.includes(":") ? (category.split(":")[1]?.trim() ?? category) : category,
    focus: "Targeted movement pattern and strength progression.",
    defaultImage: "/images/exercises/hack-squat.jpg",
  };
}

export function slugifyExercise(categoryIdx: number, name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `ex-${categoryIdx + 1}-${clean}`;
}

export function createCustomExerciseId(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
  const rand = Math.random().toString(36).slice(2, 6);
  return `ex-custom-${clean || "movement"}-${Date.now().toString(36)}${rand}`;
}

export function computeExercisePrescription(
  exercise: ExerciseEntry,
  ctx: PrescriptionContext,
): ExercisePrescription {
  const exp: TrainingExperienceLevel =
    ctx.experienceLevel === "Beginner" ||
    ctx.experienceLevel === "Intermediate" ||
    ctx.experienceLevel === "Advanced"
      ? ctx.experienceLevel
      : exercise.difficulty === "Beginner" ||
          exercise.difficulty === "Intermediate" ||
          exercise.difficulty === "Advanced"
        ? exercise.difficulty
        : "Intermediate";

  const age = ctx.ageGroup !== "All" ? ctx.ageGroup : "Young Adult (18–29)";
  const sport = ctx.sport !== "All" ? ctx.sport : "General Gym / Strength";

  const isYouth = age.includes("Youth");
  const isMasters = age.includes("Older Adult") || age.includes("Masters");
  const isAdult = age.includes("Adult (30");

  // Qualitative execution & loading focus ONLY — zero auto-generated RPE or rep ranges
  let loadCue = "Move through full pain-free range with crisp posture and controlled lowering.";

  switch (exercise.demandTier) {
    case "high_cns": {
      if (exp === "Beginner") {
        loadCue = isYouth
          ? "Prioritize clean alignment, controlled depth, and crisp bar speed before adding load."
          : "Use a controlled lowering phase and pause cleanly in strong mechanical positions.";
      } else if (exp === "Intermediate") {
        loadCue = isMasters
          ? "Include progressive ramp-up warm-up sets and prioritize joint alignment throughout."
          : "Accelerate cleanly out of each rep with full recovery rest between demanding efforts.";
      } else {
        loadCue = isMasters
          ? "Maintain controlled eccentric tempo and strict bar-path speed on heavier efforts."
          : "Take full CNS recovery between demanding efforts and keep technical execution crisp.";
      }
      break;
    }
    case "compound": {
      if (exp === "Beginner") {
        loadCue =
          "Own full range of motion and balanced left-right joint tracking before adding load.";
      } else if (exp === "Intermediate") {
        loadCue = isMasters
          ? "Use a smooth 2–3s lowering tempo to load the target muscle cleanly without joint rush."
          : "Progress weight gradually only when posture and range of motion remain consistent.";
      } else {
        loadCue =
          "Use micro-loading or pause/tempo control to keep tension squarely on the prime movers.";
      }
      break;
    }
    case "accessory": {
      loadCue =
        exp === "Beginner"
          ? "Control the full stretch and contraction without using torso momentum."
          : "Emphasize a smooth 2-second lowering phase and crisp peak tension on the target muscle.";
      break;
    }
    case "power_plyo": {
      loadCue = isMasters
        ? "Focus on crisp landings and full recovery rest; end efforts if ground contact speed slows."
        : exp === "Beginner"
          ? "Stick quiet, symmetrical landings before chasing extra height or distance."
          : "Move with maximum velocity intent and allow full recovery rest so output stays sharp.";
      break;
    }
    case "saq_conditioning": {
      loadCue = isMasters
        ? "Build intensity progressively across warm-up efforts while keeping joint impact smooth."
        : "Take full recovery between high-speed sprints or agility cuts so mechanics stay fast.";
      break;
    }
    case "mobility_prehab": {
      loadCue = "Move in a pain-free range with steady nasal breathing and calm end-range pauses.";
      break;
    }
  }

  if (isYouth && exercise.demandTier !== "mobility_prehab") {
    loadCue = `${loadCue} Keep external loading secondary to posture and clean movement patterns.`;
  } else if (isAdult && exercise.demandTier === "high_cns") {
    loadCue = `${loadCue} Include progressive ramp-up warm-up sets before working loads.`;
  }

  // Frequency guidance by demandTier, age, and sport season
  let freq = "2x / week";
  if (exercise.demandTier === "high_cns") {
    if (isMasters) {
      freq = "1–2x / week (72h recovery between heavy lower/axial sessions)";
    } else if (sport !== "General Gym / Strength") {
      freq = `Off-season: 2x / week · In-season ${sport}: 1x / week`;
    } else {
      freq =
        exp === "Beginner" ? "2x / week (non-consecutive days)" : "1–2x / week per primary lift";
    }
  } else if (exercise.demandTier === "compound") {
    freq = isMasters
      ? "2x / week with 48–72h between overlapping patterns"
      : sport !== "General Gym / Strength"
        ? `2x / week in off-season · 1–2x / week in-season (${sport})`
        : "2–3x / week";
  } else if (exercise.demandTier === "accessory") {
    freq = exp === "Beginner" ? "2x / week" : "2–3x / week at the end of strength sessions";
  } else if (exercise.demandTier === "power_plyo") {
    freq = isMasters
      ? "1–2x / week on fresh legs with gentle contact volume"
      : "2x / week before heavy lifting on fresh legs (48–72h spacing)";
  } else if (exercise.demandTier === "saq_conditioning") {
    freq =
      sport === "Track & Sprint"
        ? "2–3x / week (max-velocity & acceleration spaced by 48h)"
        : "1–2x / week paired with practice or conditioning days";
  } else {
    freq = "3–5x / week in warm-ups or recovery blocks";
  }

  const equipNote =
    ctx.equipment !== "All" && !exercise.equipment.includes(ctx.equipment as EquipmentBucket)
      ? `Adapted outside ${ctx.equipment}`
      : null;

  const activeTags = [
    ctx.experienceLevel !== "All" ? ctx.experienceLevel : `${exercise.difficulty} baseline`,
    ctx.ageGroup !== "All" ? ctx.ageGroup : null,
    ctx.sport !== "All" ? ctx.sport : null,
    equipNote,
  ].filter(Boolean);

  const finalLoadCue = exercise.prescriptionNote?.trim()
    ? `${loadCue} Admin note: ${exercise.prescriptionNote.trim()}`
    : loadCue;

  const parsedCustomSets = exercise.customSets?.trim()
    ? Number.parseInt(exercise.customSets.trim(), 10)
    : Number.NaN;

  return {
    setsRepsDefault: {
      sets: Number.isFinite(parsedCustomSets) && parsedCustomSets > 0 ? parsedCustomSets : null,
      reps: exercise.customReps?.trim() ?? "",
      note: exercise.customRpe?.trim() ?? "",
    },
    howToLoad: finalLoadCue,
    howFrequently: freq,
    recommendedPairings: exercise.pairings,
    contextSummary: activeTags.join(" · "),
  };
}

export interface ExerciseFilterState {
  search: string;
  category: string | string[];
  bodyPart: string;
  equipment: string | string[];
  ageGroup: string | string[];
  experienceLevel: string | string[];
  sport: string | string[];
  sortBy: ExerciseSortOption;
}

function toSelectedList(val: string | string[]): string[] {
  if (Array.isArray(val)) {
    return val.filter((v) => v && v !== "All");
  }
  return val && val !== "All" ? [val] : [];
}

const LEVEL_RANK: Record<string, number> = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
};

const CATEGORY_RANK = new Map<string, number>(EXERCISE_CATEGORIES.map((cat, idx) => [cat, idx]));

export function filterAndSortExercises(
  list: ExerciseEntry[],
  filters: ExerciseFilterState,
): ExerciseEntry[] {
  const q = filters.search.trim().toLowerCase();
  const categories = toSelectedList(filters.category);
  const equipments = toSelectedList(filters.equipment);
  const levels = toSelectedList(filters.experienceLevel);
  const ages = toSelectedList(filters.ageGroup);
  const sports = toSelectedList(filters.sport);

  const filtered = list.filter((ex) => {
    if (categories.length > 0 && !categories.includes(ex.category)) return false;
    if (!matchesMuscleGroupFilter(ex, filters.bodyPart)) {
      return false;
    }
    if (equipments.length > 0 && !ex.equipment.some((eq) => equipments.includes(eq))) {
      return false;
    }
    if (levels.length > 0 && !levels.includes(ex.difficulty)) {
      return false;
    }
    if (ages.length > 0 && ex.ageGroups && !ex.ageGroups.some((ag) => ages.includes(ag))) {
      return false;
    }
    if (sports.length > 0 && !ex.sports.some((sp) => sports.includes(sp))) {
      return false;
    }
    if (q) {
      const haystack = [
        ex.name,
        ex.category,
        ex.subcategory,
        ex.movementPattern,
        ...ex.primaryMuscles,
        ...ex.secondaryMuscles,
        ...ex.bodyParts,
        ...ex.equipment,
        ...(ex.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (filters.sortBy === "az") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters.sortBy === "muscle") {
    sorted.sort((a, b) => {
      const mA = a.primaryMuscles[0] ?? "";
      const mB = b.primaryMuscles[0] ?? "";
      return mA.localeCompare(mB) || a.name.localeCompare(b.name);
    });
  } else if (filters.sortBy === "level") {
    sorted.sort(
      (a, b) =>
        (LEVEL_RANK[a.difficulty] ?? 99) - (LEVEL_RANK[b.difficulty] ?? 99) ||
        a.name.localeCompare(b.name),
    );
  } else {
    sorted.sort((a, b) => {
      const cA = CATEGORY_RANK.get(a.category) ?? 99;
      const cB = CATEGORY_RANK.get(b.category) ?? 99;
      return cA - cB;
    });
  }

  return sorted;
}
