import type { ExerciseEntry } from "./types";

export interface ExerciseProgressionInfo {
  jointActionLabel: string;
  pathway: string[];
  progressionRule: string;
}

/**
 * Derives a clear, concise primary joint action label for any exercise card
 * (shown immediately on the 2x2 grid and Muscle Breakdown cards).
 */
export function getExerciseJointActionLabel(ex: ExerciseEntry): string {
  const name = ex.name.toLowerCase();
  const pattern = ex.movementPattern.toLowerCase();
  const cat = ex.category.toLowerCase();
  const bodyParts = ex.bodyParts;

  if (name.includes("leg extension")) return "Knee Extension";
  if (name.includes("leg curl") || name.includes("nordic"))
    return "Knee Flexion · Eccentric Braking";
  if (name.includes("hip adduction") || name.includes("copenhagen"))
    return "Hip Adduction · Inner-Thigh Control";
  if (
    name.includes("hip abduction") ||
    name.includes("side-lying") ||
    name.includes("anterior-angled")
  )
    return "Hip Abduction · Lateral Hip / TFL";
  if (name.includes("hip thrust") || name.includes("glute bridge")) {
    return "Hip Extension · Pelvic Lockout";
  }
  if (name.includes("tibialis")) {
    return "Ankle Dorsiflexion · Shin Control";
  }
  if (name.includes("calf raise")) {
    return name.includes("seated") || name.includes("bent-knee")
      ? "Bent-Knee Ankle Plantarflexion (Soleus)"
      : "Ankle Plantarflexion";
  }
  if (name.includes("external rotation") || name.includes("internal rotation")) {
    return "Glenohumeral Rotation · Rotator Cuff";
  }
  if (name.includes("y-raise")) return "Scapular Depression · Lower Trap";
  if (name.includes("face pull") || name.includes("reverse fly")) {
    return "Horizontal Abduction · External Rotation";
  }
  if (name.includes("lateral raise")) return "Shoulder Abduction";
  if (name.includes("front raise")) return "Shoulder Flexion · Anterior Delt";
  if (name.includes("incline") && bodyParts.includes("Chest")) {
    return "Shoulder Flexion · Upper Chest";
  }
  if (
    (name.includes("bench") || name.includes("fly") || name.includes("push-up")) &&
    bodyParts.includes("Chest")
  ) {
    return "Horizontal Shoulder Adduction";
  }
  if (name.includes("dip") && (bodyParts.includes("Chest") || bodyParts.includes("Triceps"))) {
    return "Shoulder Extension · Elbow Extension";
  }
  if (
    cat.includes("vertical pull") ||
    name.includes("pulldown") ||
    name.includes("pull-up") ||
    name.includes("chin-up")
  ) {
    return "Vertical Shoulder Adduction · Elbow Flexion";
  }
  if (cat.includes("horizontal pull") || name.includes("row")) {
    return "Shoulder Extension · Scapular Retraction";
  }
  if (name.includes("shrug")) return "Scapular Elevation";
  if (bodyParts.includes("Biceps") && cat.includes("isolation")) {
    if (name.includes("reverse-grip")) return "Pronated Elbow Flexion · Brachioradialis";
    if (name.includes("hammer")) return "Neutral Elbow Flexion · Brachialis";
    return "Elbow Flexion · Forearm Supination";
  }
  if (bodyParts.includes("Triceps") && cat.includes("isolation")) {
    return name.includes("overhead") ? "Overhead Elbow Extension" : "Elbow Extension";
  }
  if (bodyParts.includes("Forearms / Grip") && cat.includes("isolation")) {
    return name.includes("carry") || name.includes("hang")
      ? "Isometric Grip Stabilization"
      : "Wrist Flexion & Extension";
  }
  if (
    cat.includes("squat") ||
    name.includes("lunge") ||
    name.includes("split squat") ||
    name.includes("step-up")
  ) {
    return "Knee Extension · Hip Extension";
  }
  if (cat.includes("hinge") || name.includes("deadlift") || name.includes("good morning")) {
    return "Hip Extension · Posterior Hinge";
  }
  if (
    cat.includes("vertical push") ||
    name.includes("overhead press") ||
    name.includes("push press")
  ) {
    return "Shoulder Flexion & Abduction · Elbow Extension";
  }
  if (cat.includes("core")) {
    if (name.includes("woodchopper")) return "Diagonal Trunk Rotation · Obliques";
    if (
      pattern.includes("anti-rotation") ||
      pattern.includes("rotation") ||
      name.includes("pallof") ||
      name.includes("chop")
    ) {
      return "Trunk Anti-Rotation · Oblique Drive";
    }
    if (name.includes("raise") || name.includes("crunch")) {
      return "Spinal & Hip Flexion";
    }
    return "Spinal Anti-Extension · Core Bracing";
  }
  if (cat.includes("olympic") || cat.includes("plyometrics")) {
    return "Explosive Triple Extension (Hip, Knee, Ankle)";
  }
  if (cat.includes("saq")) {
    return "Horizontal Propulsion & Deceleration";
  }
  if (cat.includes("mobility")) {
    return "End-Range Joint Mobility & Control";
  }

  return ex.movementPattern;
}

/**
 * Generates realistic, gradual progression guidance and variation pathways
 * without forcing unnecessary shifts in programming (honoring Admin edits if provided).
 */
export function getExerciseProgression(
  ex: ExerciseEntry,
  ctx?: { equipment?: string; purpose?: string },
): ExerciseProgressionInfo {
  const name = ex.name.toLowerCase();
  const jointActionLabel = getExerciseJointActionLabel(ex);
  const purposeLower = (ctx?.purpose ?? "").toLowerCase();
  const equipmentLower = (ctx?.equipment ?? "").toLowerCase();

  let pathway: string[] = [];
  let progressionRule =
    "Complete all sets with steady posture and clean tempo before adding 2.5–5 lb or 1–2 reps per set.";

  // Specific realistic progression ladders
  if (name.includes("lunge") || name.includes("split squat") || name.includes("step-up")) {
    pathway = [
      "Bodyweight Lunges / Split Squat",
      "Weighted Dumbbell or Goblet Lunges",
      "Bulgarian Split Squat",
    ];
    progressionRule =
      "Own balanced knee tracking on bodyweight reps first, then hold dumbbells or elevate the rear foot into a Bulgarian Split Squat rather than jumping straight to heavy barbell loads.";
  } else if (
    name.includes("back squat") ||
    name.includes("front squat") ||
    name.includes("goblet squat")
  ) {
    pathway = [
      "Goblet Squat (Tempo Control)",
      "Barbell Back Squat (High-Bar / Low-Bar)",
      "Paused or Micro-Loaded Barbell Squat (+2.5–5 lb)",
    ];
    progressionRule =
      "On staple squats, stay with the same lift and add 2.5–5 lb once reps move with clean depth and steady bar speed—add a 2s pause before jumping weights if form drifts.";
  } else if (name.includes("romanian deadlift") || name.includes("deadlift")) {
    pathway = [
      "Dumbbell Romanian Deadlift",
      "Barbell Romanian Deadlift / Trap Bar",
      "Micro-Loaded Barbell Hinge (+5 lb)",
    ];
    progressionRule =
      "Maintain neutral spine and hamstrings tension at the knee-level turnaround; add 5 lb only when every rep keeps the same depth without lower-back rounding.";
  } else if (name.includes("nordic") || name.includes("leg curl")) {
    pathway = [
      "Assisted Band / Swiss Ball Leg Curl",
      "Seated or Lying Leg Curl (Full ROM)",
      "Controlled Eccentric Nordic Hamstring Curl",
    ];
    progressionRule =
      "Extend lowering tempo to 3–4 seconds before increasing range or removing band assistance.";
  } else if (name.includes("copenhagen") || name.includes("hip adduction")) {
    pathway = [
      "Short-Lever Knee Copenhagen Hold",
      "Seated Hip Adduction Machine (2s Pause)",
      "Full-Lever Copenhagen Adductor Plank",
    ];
    progressionRule =
      "Hold smooth hip alignment for 20–30s on short-lever variations before extending to straight-leg Copenhagen holds.";
  } else if (
    name.includes("hip abduction") ||
    name.includes("side-lying") ||
    name.includes("anterior-angled")
  ) {
    pathway = [
      "Side-Lying / Anterior-Angled Bodyweight Raise",
      "Ankle-Weight or Light Banded Abduction",
      "Cable Standing Hip Abduction",
    ];
    progressionRule =
      "Keep pelvis stacked cleanly without low-back hiking; pause 1 second at top abduction before increasing cable resistance.";
  } else if (name.includes("external rotation") || name.includes("internal rotation")) {
    pathway = [
      "Light Band Side-Lying / Standing Rotation",
      "Cable Shoulder Rotation (Towel Support)",
      "90/90 Overhead External Rotation Control",
    ];
    progressionRule =
      "Build smooth 3-second lowering control on light resistance before stepping up one cable pin.";
  } else if (name.includes("tibialis")) {
    pathway = [
      "Long-Stance Wall Tibialis Raise (Both Feet)",
      "Short-Stance Deeper Wall Tibialis Raise",
      "Single-Leg or Weighted Tibialis Bar Raise",
    ];
    progressionRule =
      "Start further from the wall if shins fatigue early and shorten stance gradually over weeks as ankle dorsiflexion strengthens.";
  } else if (name.includes("push-up")) {
    pathway = [
      "Incline Hands-Elevated Push-Up",
      "Standard Floor Push-Up",
      "Deficit or Weighted Push-Up / Dumbbell Press",
    ];
    progressionRule =
      "Lower hand elevation gradually as core bracing stays rigid with zero hip sag.";
  } else if (name.includes("bench press") || name.includes("chest press")) {
    pathway = [
      "Dumbbell Floor / Flat Press",
      "Barbell or Machine Chest Press",
      "Progressive Load (+2.5–5 lb) or 1s Chest Pause",
    ];
    progressionRule =
      "Keep shoulder blades pinned and add 2.5–5 lb only once all working sets move cleanly through full range.";
  } else if (name.includes("pull-up") || name.includes("chin-up") || name.includes("pulldown")) {
    pathway = [
      "Lat Pulldown / Band-Assisted Pull-Up",
      "Bodyweight Pull-Up / Chin-Up",
      "Weighted Pull-Up (+2.5–5 lb Belt)",
    ];
    progressionRule =
      "Use controlled 2-second lowering from full dead-hang to chest-to-bar before adding external weight.";
  } else if (name.includes("plank") || name.includes("ab wheel") || name.includes("dead bug")) {
    pathway = [
      "Dead Bug / Short-Lever Forearm Plank",
      "RKC Plank or Pallof Press",
      "Ab Wheel Rollout / Loaded Carry",
    ];
    progressionRule =
      "Increase crisp brace hold time by 5–10 seconds or add slow reach distance while keeping pelvis tucked.";
  } else if (name.includes("calf raise")) {
    pathway = [
      "Bilateral Bodyweight Calf Raise",
      "Single-Leg Calf Raise (2s Bottom Pause)",
      "Weighted Standing / Seated Calf Raise",
    ];
    progressionRule =
      "Pause 2 full seconds at the bottom stretch to remove Achilles bounce before adding weight.";
  } else if (name.includes("wrist curl")) {
    pathway = [
      "Light Dumbbell Seated Wrist Curl & Reverse Curl",
      "Controlled 3s Eccentric Supination/Pronation",
      "Micro-Loaded Barbell Wrist Curl (+2.5 lb)",
    ];
    progressionRule =
      "Keep elbows resting steadily on bench/thighs and progress reps smoothly before bumping weight.";
  } else if (ex.demandTier === "power_plyo") {
    pathway = [
      "Low Box / Snap-Down Landing",
      "Continuous Submaximal Pogo / Jump",
      "Max-Intent Box Jump or Depth Jump",
    ];
    progressionRule =
      "Master quiet, symmetrical landings first; keep efforts crisp and stop if ground contact slows.";
  } else if (ex.demandTier === "mobility_prehab") {
    pathway = [
      "Supported Isometric Hold (20–30s)",
      "Slow Controlled Full-ROM Repetitions",
      "Light Resistance End-Range Control",
    ];
    progressionRule =
      "Build comfortable pain-free range and smooth breathing before adding light resistance.";
  } else if (ex.demandTier === "saq_conditioning") {
    pathway = [
      "Submaximal Rhythm Drills (70–80% effort)",
      "Crisp Technical Sprints / Cuts (Full Rest)",
      "Higher-Velocity or Resisted Sled Intervals",
    ];
    progressionRule =
      "Keep full recovery between reps so movement mechanics stay fast rather than fatiguing into sloppy strides.";
  } else {
    pathway = [
      `${ex.difficulty} Baseline Control`,
      "Add 1–2 Clean Reps Within Full Range",
      "Small Load Increment (+2.5–5 lb) or Slower Eccentric",
    ];
  }

  // Honor Admin custom overrides if provided
  if (ex.customProgressionPathway && ex.customProgressionPathway.length > 0) {
    pathway = ex.customProgressionPathway;
  }
  if (ex.customProgressionRule?.trim()) {
    progressionRule = ex.customProgressionRule.trim();
  } else {
    // Tailor progression note gently to selected Purpose or Equipment Level
    if (purposeLower.includes("tendon")) {
      progressionRule = `${progressionRule} For tendon care, progress isometric hold time or 3–4s lowering first and monitor next-morning stiffness before adding load.`;
    } else if (purposeLower.includes("joint pain") || purposeLower.includes("mobility")) {
      progressionRule = `${progressionRule} Keep pain below mild discomfort and prioritize controlled range over heavier weight.`;
    } else if (equipmentLower.includes("bodyweight")) {
      progressionRule = `${progressionRule} Without extra weights, progress via slower 3s lowering, pauses, or single-leg leverage.`;
    }
  }

  return {
    jointActionLabel,
    pathway,
    progressionRule,
  };
}
