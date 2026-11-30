import type { BodyPartFilter, ExerciseEntry } from "./types";

export type FunctionalRoleTag =
  "Push" | "Pull" | "Stability" | "Helps with lifting" | "Sprinting" | "Jumping";

export interface HierarchyJointActionNode {
  id: string;
  label: string;
  regionalBias: string;
  functionalRoles: FunctionalRoleTag[];
  matchFn: (ex: ExerciseEntry) => boolean;
}

export interface HierarchySpecificMuscleNode {
  id: string;
  label: string;
  bodyPartFilter: BodyPartFilter;
  summary: string;
  jointActions: HierarchyJointActionNode[];
}

export interface HierarchyMuscleGroupNode {
  id: string;
  label: string;
  bodyPartFilter: string;
  specificMuscles: HierarchySpecificMuscleNode[];
}

export interface HierarchySelection {
  level: "group" | "muscle" | "action" | "role";
  groupId: string;
  groupLabel: string;
  muscleId?: string;
  muscleLabel?: string;
  bodyPartFilter?: string;
  actionId?: string;
  actionLabel?: string;
  role?: FunctionalRoleTag;
  matchFn: (ex: ExerciseEntry) => boolean;
}

export const MUSCLE_HIERARCHY_GROUPS: HierarchyMuscleGroupNode[] = [
  {
    id: "group-chest",
    label: "1. Chest (Pectorals)",
    bodyPartFilter: "Chest",
    specificMuscles: [
      {
        id: "muscle-chest-pectorals",
        label: "Pectoralis Major (Clavicular & Sternal Heads)",
        bodyPartFilter: "Chest",
        summary: "Upper chest incline pressing and mid/lower chest horizontal adduction.",
        jointActions: [
          {
            id: "chest-clavicular-upper",
            label: "Incline Pressing (15°–30°) / Upward Flys",
            regionalBias: "Clavicular Head (Upper Chest)",
            functionalRoles: ["Push", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Chest") &&
              (ex.name.toLowerCase().includes("incline") ||
                ex.name.toLowerCase().includes("landmine")),
          },
          {
            id: "chest-sternal-mid-lower",
            label: "Flat / Decline Pressing & Horizontal Flys",
            regionalBias: "Sternal Head (Mid/Lower Chest)",
            functionalRoles: ["Push", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Chest") && !ex.name.toLowerCase().includes("incline"),
          },
        ],
      },
    ],
  },
  {
    id: "group-back",
    label: "2. Back",
    bodyPartFilter: "Back",
    specificMuscles: [
      {
        id: "muscle-lats",
        label: "Latissimus Dorsi",
        bodyPartFilter: "Back",
        summary: "Lower/iliac lats via narrow vertical pulls & upper/thoracic lats via wide pulls.",
        jointActions: [
          {
            id: "back-lats-iliac",
            label: "Narrow-Grip Vertical Pulls & Pullovers",
            regionalBias: "Iliac / Lower Fibers",
            functionalRoles: ["Pull", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.name.toLowerCase().includes("chin-up") ||
                ex.name.toLowerCase().includes("neutral") ||
                ex.name.toLowerCase().includes("straight-arm") ||
                ex.name.toLowerCase().includes("close-grip") ||
                ex.name.toLowerCase().includes("pullover")),
          },
          {
            id: "back-lats-thoracic",
            label: "Wide-Grip Vertical Pulls",
            regionalBias: "Thoracic / Upper Fibers",
            functionalRoles: ["Pull", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.name.toLowerCase().includes("pulldown") ||
                ex.name.toLowerCase().includes("pull-up")),
          },
        ],
      },
      {
        id: "muscle-traps",
        label: "Trapezius (Upper, Mid & Lower)",
        bodyPartFilter: "Back",
        summary: "Upper shrugs, mid scapular retraction rows, and lower overhead Y-raises.",
        jointActions: [
          {
            id: "back-traps-upper",
            label: "Scapular Elevation & Upward Rotation",
            regionalBias: "Upper Trapezius (Shrugs / Carries)",
            functionalRoles: ["Pull", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.name.toLowerCase().includes("shrug") ||
                ex.name.toLowerCase().includes("carry") ||
                ex.name.toLowerCase().includes("snatch") ||
                ex.name.toLowerCase().includes("clean")),
          },
          {
            id: "back-traps-mid",
            label: "Wide-Grip Horizontal Rows & Retraction",
            regionalBias: "Mid Trapezius",
            functionalRoles: ["Pull", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.category.includes("Horizontal Pull") || ex.name.toLowerCase().includes("row")),
          },
          {
            id: "back-traps-lower",
            label: "Scapular Depression & Overhead Y-Raises",
            regionalBias: "Lower Trapezius",
            functionalRoles: ["Stability", "Pull"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.name.toLowerCase().includes("y-raise") ||
                ex.name.toLowerCase().includes("face pull") ||
                ex.name.toLowerCase().includes("scapular")),
          },
        ],
      },
      {
        id: "muscle-rhomboids",
        label: "Rhomboids (Major & Minor)",
        bodyPartFilter: "Back",
        summary: "Deep scapular retractors stabilizing shoulder blades in horizontal rows.",
        jointActions: [
          {
            id: "back-rhomboids-row",
            label: "Horizontal Rowing & Scapular Retraction",
            regionalBias: "Rhomboids Major & Minor",
            functionalRoles: ["Pull", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.category.includes("Horizontal Pull") ||
                ex.name.toLowerCase().includes("row") ||
                ex.name.toLowerCase().includes("face pull")),
          },
        ],
      },
      {
        id: "muscle-teres-major",
        label: "Teres Major",
        bodyPartFilter: "Back",
        summary: "Upper-back adductor powering wide-grip pulldowns and pull-ups.",
        jointActions: [
          {
            id: "back-teres-major-pull",
            label: "Wide-Grip Pulldowns & Pull-Ups",
            regionalBias: "Teres Major",
            functionalRoles: ["Pull", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.category.includes("Vertical Pull") ||
                ex.name.toLowerCase().includes("pulldown") ||
                ex.name.toLowerCase().includes("pull-up")),
          },
        ],
      },
      {
        id: "muscle-erectors",
        label: "Erector Spinae",
        bodyPartFilter: "Back",
        summary: "Spinal extensors supporting deadlifts, good mornings, and back extensions.",
        jointActions: [
          {
            id: "back-erectors-hinge",
            label: "Deadlifts, Good Mornings & Back Extensions",
            regionalBias: "Erector Spinae (Lumbar & Thoracic)",
            functionalRoles: ["Helps with lifting", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Back") &&
              (ex.category.includes("Hinge") ||
                ex.name.toLowerCase().includes("deadlift") ||
                ex.name.toLowerCase().includes("good morning") ||
                ex.name.toLowerCase().includes("extension")),
          },
        ],
      },
    ],
  },
  {
    id: "group-shoulders",
    label: "3. Shoulders (Deltoids & Rotator Cuff)",
    bodyPartFilter: "Shoulders",
    specificMuscles: [
      {
        id: "muscle-ant-delt",
        label: "Anterior Deltoid",
        bodyPartFilter: "Shoulders",
        summary: "Front shoulder head driving overhead presses and front raises.",
        jointActions: [
          {
            id: "delt-anterior",
            label: "Overhead Pressing & Front Raises",
            regionalBias: "Anterior Deltoid",
            functionalRoles: ["Push", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Shoulders") &&
              (ex.category.includes("Vertical Push") ||
                ex.name.toLowerCase().includes("front raise") ||
                ex.name.toLowerCase().includes("overhead press") ||
                ex.name.toLowerCase().includes("arnold")),
          },
        ],
      },
      {
        id: "muscle-lat-delt",
        label: "Lateral Deltoid",
        bodyPartFilter: "Shoulders",
        summary: "Side shoulder head abducting the arm in the scapular plane.",
        jointActions: [
          {
            id: "delt-lateral",
            label: "Scapular-Plane Lateral Raises",
            regionalBias: "Lateral Deltoid",
            functionalRoles: ["Push", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Shoulders") &&
              (ex.name.toLowerCase().includes("lateral raise") ||
                ex.name.toLowerCase().includes("upright") ||
                ex.name.toLowerCase().includes("overhead press")),
          },
        ],
      },
      {
        id: "muscle-post-delt",
        label: "Posterior Deltoid",
        bodyPartFilter: "Shoulders",
        summary: "Rear shoulder head performing horizontal abduction and rear-delt rows.",
        jointActions: [
          {
            id: "delt-posterior",
            label: "Reverse Flys & Rear-Delt Rows",
            regionalBias: "Posterior Deltoid",
            functionalRoles: ["Pull", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Shoulders") &&
              (ex.name.toLowerCase().includes("reverse fly") ||
                ex.name.toLowerCase().includes("face pull") ||
                ex.name.toLowerCase().includes("rear") ||
                ex.name.toLowerCase().includes("y-raise")),
          },
        ],
      },
      {
        id: "muscle-rotator-cuff",
        label: "Rotator Cuff (Supraspinatus, Infraspinatus, Teres Minor, Subscapularis)",
        bodyPartFilter: "Shoulders",
        summary: "Deep stabilizing cuff controlling internal and external shoulder rotation.",
        jointActions: [
          {
            id: "delt-rotator-cuff",
            label: "Internal & External Rotation",
            regionalBias: "Rotator Cuff Complex",
            functionalRoles: ["Stability", "Pull"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Shoulders") &&
              (ex.name.toLowerCase().includes("rotation") ||
                ex.name.toLowerCase().includes("face pull") ||
                ex.name.toLowerCase().includes("y-raise")),
          },
        ],
      },
    ],
  },
  {
    id: "group-arms",
    label: "4. Arms",
    bodyPartFilter: "Arms",
    specificMuscles: [
      {
        id: "muscle-biceps",
        label: "Biceps Brachii (Long & Short Heads)",
        bodyPartFilter: "Biceps",
        summary: "Elbow flexion biased behind torso (Long Head) or in front (Short Head).",
        jointActions: [
          {
            id: "bicep-long-head",
            label: "Elbows Behind Torso (Incline Curls)",
            regionalBias: "Biceps Long Head",
            functionalRoles: ["Pull", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Biceps") &&
              (ex.name.toLowerCase().includes("incline") ||
                ex.name.toLowerCase().includes("bayesian") ||
                ex.name.toLowerCase().includes("barbell bicep")),
          },
          {
            id: "bicep-short-head",
            label: "Elbows In Front (Preacher / Spider Curls)",
            regionalBias: "Biceps Short Head",
            functionalRoles: ["Pull", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Biceps") &&
              (ex.name.toLowerCase().includes("preacher") ||
                ex.name.toLowerCase().includes("spider") ||
                ex.name.toLowerCase().includes("concentration") ||
                ex.name.toLowerCase().includes("ez-bar")),
          },
        ],
      },
      {
        id: "muscle-brachialis",
        label: "Brachialis & Brachioradialis",
        bodyPartFilter: "Biceps",
        summary:
          "Neutral-grip hammer curls (Brachialis) and pronated reverse curls (Brachioradialis).",
        jointActions: [
          {
            id: "arms-brachialis-hammer",
            label: "Neutral-Grip Hammer Curls",
            regionalBias: "Brachialis",
            functionalRoles: ["Pull", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Biceps") && ex.name.toLowerCase().includes("hammer"),
          },
          {
            id: "arms-brachioradialis-reverse",
            label: "Pronated Reverse-Grip & Neutral Curls",
            regionalBias: "Brachioradialis",
            functionalRoles: ["Pull", "Stability"],
            matchFn: (ex) =>
              (ex.bodyParts.includes("Biceps") || ex.bodyParts.includes("Forearms / Grip")) &&
              (ex.name.toLowerCase().includes("reverse-grip") ||
                ex.name.toLowerCase().includes("hammer")),
          },
        ],
      },
      {
        id: "muscle-triceps",
        label: "Triceps Brachii (Long, Lateral & Medial Heads)",
        bodyPartFilter: "Triceps",
        summary:
          "Overhead extensions for Long Head; pushdowns & arms at sides for Lateral & Medial.",
        jointActions: [
          {
            id: "tricep-long-head",
            label: "Overhead / Behind-Body Extension",
            regionalBias: "Triceps Long Head",
            functionalRoles: ["Push", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Triceps") &&
              (ex.name.toLowerCase().includes("overhead") ||
                ex.name.toLowerCase().includes("skullcrusher")),
          },
          {
            id: "tricep-lateral-medial",
            label: "Standard Pushdowns & Arms at Sides",
            regionalBias: "Triceps Lateral & Medial Heads",
            functionalRoles: ["Push", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Triceps") && !ex.name.toLowerCase().includes("overhead"),
          },
        ],
      },
      {
        id: "muscle-forearms",
        label: "Forearm Flexors & Extensors",
        bodyPartFilter: "Forearms / Grip",
        summary: "Wrist curls, reverse wrist curls, and heavy isometric grip holds.",
        jointActions: [
          {
            id: "forearm-wrist-grip",
            label: "Wrist Curls, Reverse Curls & Heavy Grip / Carries",
            regionalBias: "Forearm Flexors & Extensors",
            functionalRoles: ["Stability", "Helps with lifting", "Pull"],
            matchFn: (ex) => ex.bodyParts.includes("Forearms / Grip"),
          },
        ],
      },
    ],
  },
  {
    id: "group-core",
    label: "5. Core & Abdominals",
    bodyPartFilter: "Core",
    specificMuscles: [
      {
        id: "muscle-rectus-abs",
        label: "Rectus Abdominis (Upper & Lower Regions)",
        bodyPartFilter: "Core",
        summary: "Ribcage-to-pelvis crunches (Upper) and pelvis-to-ribcage raises (Lower).",
        jointActions: [
          {
            id: "core-upper-abs",
            label: "Ribcage-to-Pelvis Crunches",
            regionalBias: "Rectus Abdominis (Upper Region)",
            functionalRoles: ["Stability", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Core") &&
              (ex.name.toLowerCase().includes("crunch") ||
                ex.name.toLowerCase().includes("rollout")),
          },
          {
            id: "core-lower-abs",
            label: "Pelvis-to-Ribcage Reverse Crunches / Leg Raises",
            regionalBias: "Rectus Abdominis (Lower Region)",
            functionalRoles: ["Stability", "Sprinting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Core") &&
              (ex.name.toLowerCase().includes("leg raise") ||
                ex.name.toLowerCase().includes("dead bug") ||
                ex.name.toLowerCase().includes("l-sit")),
          },
        ],
      },
      {
        id: "muscle-obliques",
        label: "Obliques (Internal & External)",
        bodyPartFilter: "Core",
        summary: "Woodchoppers, rotational twists, and side bends / lateral flexion.",
        jointActions: [
          {
            id: "core-obliques-rot",
            label: "Woodchoppers, Rotation & Side Bends",
            regionalBias: "Internal & External Obliques",
            functionalRoles: ["Stability", "Sprinting", "Jumping"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Core") &&
              (ex.movementPattern.toLowerCase().includes("rotation") ||
                ex.name.toLowerCase().includes("woodchopper") ||
                ex.name.toLowerCase().includes("twist") ||
                ex.name.toLowerCase().includes("side") ||
                ex.name.toLowerCase().includes("suitcase")),
          },
        ],
      },
      {
        id: "muscle-transverse-abs",
        label: "Transverse Abdominis",
        bodyPartFilter: "Core",
        summary: "Deep core cylinder bracing during planks and Pallof presses.",
        jointActions: [
          {
            id: "core-transverse-bracing",
            label: "Planks, Bracing & Pallof Press",
            regionalBias: "Transverse Abdominis",
            functionalRoles: ["Stability", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Core") &&
              (ex.name.toLowerCase().includes("plank") ||
                ex.name.toLowerCase().includes("pallof") ||
                ex.name.toLowerCase().includes("dead bug") ||
                ex.name.toLowerCase().includes("rollout")),
          },
        ],
      },
    ],
  },
  {
    id: "group-upper-legs",
    label: "6. Upper Legs (Quads, Hamstrings & Adductors)",
    bodyPartFilter: "Legs",
    specificMuscles: [
      {
        id: "muscle-quads",
        label: "Quadriceps (Vasti & Rectus Femoris)",
        bodyPartFilter: "Quads",
        summary: "Squats & leg presses for Vasti heads; seated leg extensions for Rectus Femoris.",
        jointActions: [
          {
            id: "quad-vasti-squat",
            label: "Squats, Leg Press & Knee Extensions",
            regionalBias: "Vastus Lateralis, Medialis (VMO) & Intermedius",
            functionalRoles: ["Jumping", "Helps with lifting", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Quads") &&
              (ex.category.includes("Squat") ||
                ex.name.toLowerCase().includes("squat") ||
                ex.name.toLowerCase().includes("leg press") ||
                ex.name.toLowerCase().includes("extension")),
          },
          {
            id: "quad-rectus-femoris",
            label: "Isolated Seated Leg Extensions",
            regionalBias: "Rectus Femoris",
            functionalRoles: ["Sprinting", "Jumping"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Quads") &&
              (ex.name.toLowerCase().includes("leg extension") ||
                ex.name.toLowerCase().includes("sissy") ||
                ex.name.toLowerCase().includes("split")),
          },
        ],
      },
      {
        id: "muscle-hamstrings",
        label: "Hamstrings (Hip Extension & Knee Flexion)",
        bodyPartFilter: "Hamstrings",
        summary:
          "SLDLs/RDLs for hip extension; seated/lying leg curls for knee flexion & short head.",
        jointActions: [
          {
            id: "ham-hip-ext",
            label: "Hip-Extension Hinges (SLDLs / RDLs)",
            regionalBias: "Long Head Biceps Femoris, Semitendinosus & Semimembranosus",
            functionalRoles: ["Helps with lifting", "Sprinting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Hamstrings") &&
              (ex.category.includes("Hinge") ||
                ex.name.toLowerCase().includes("deadlift") ||
                ex.name.toLowerCase().includes("good morning")),
          },
          {
            id: "ham-knee-flex",
            label: "Knee-Flexion Curls (Seated & Lying Leg Curls)",
            regionalBias: "Short Head Biceps Femoris + Semitendinosus/Semimembranosus",
            functionalRoles: ["Sprinting", "Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Hamstrings") &&
              (ex.name.toLowerCase().includes("curl") || ex.name.toLowerCase().includes("nordic")),
          },
        ],
      },
      {
        id: "muscle-adductors",
        label: "Hip Adductors (Magnus, Longus, Brevis, Pectineus, Gracilis)",
        bodyPartFilter: "Hip Adductors",
        summary:
          "Inner-thigh strength via hip adduction machine, Copenhagen planks, and deep wide squats.",
        jointActions: [
          {
            id: "upper-leg-adductors",
            label: "Hip Adduction Machine, Copenhagen Planks & Wide Squats",
            regionalBias: "Adductors Magnus, Longus, Brevis, Pectineus & Gracilis",
            functionalRoles: ["Stability", "Sprinting", "Helps with lifting"],
            matchFn: (ex) => ex.bodyParts.includes("Hip Adductors"),
          },
        ],
      },
    ],
  },
  {
    id: "group-glutes",
    label: "7. Glutes & Hip Abductors",
    bodyPartFilter: "Glutes",
    specificMuscles: [
      {
        id: "muscle-glute-max",
        label: "Gluteus Maximus (Upper & Lower Fibers)",
        bodyPartFilter: "Glutes",
        summary:
          "Banded/angled extensions for upper fibers; squats, lunges, RDLs & thrusts for lower fibers.",
        jointActions: [
          {
            id: "glute-max-upper",
            label: "Banded Walks & Angled Kickbacks",
            regionalBias: "Gluteus Maximus (Upper Fibers)",
            functionalRoles: ["Stability", "Sprinting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Glutes") &&
              (ex.name.toLowerCase().includes("kickback") ||
                ex.name.toLowerCase().includes("abduction") ||
                ex.name.toLowerCase().includes("leg raise")),
          },
          {
            id: "glute-max-lower",
            label: "Squats, Lunges, RDLs & Hip Thrusts",
            regionalBias: "Gluteus Maximus (Lower Fibers)",
            functionalRoles: ["Sprinting", "Jumping", "Helps with lifting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Glutes") &&
              (ex.category.includes("Hinge") ||
                ex.category.includes("Squat") ||
                ex.name.toLowerCase().includes("thrust") ||
                ex.name.toLowerCase().includes("bridge") ||
                ex.name.toLowerCase().includes("lunge")),
          },
        ],
      },
      {
        id: "muscle-glute-med-tfl",
        label: "Gluteus Medius, Minimus & Tensor Fasciae Latae (TFL)",
        bodyPartFilter: "Glutes",
        summary:
          "Cable abductions, side-lying/anterior-angled leg raises, and single-leg stability.",
        jointActions: [
          {
            id: "glute-med-minimus",
            label: "Cable Abductions & Side-Lying Leg Raises",
            regionalBias: "Gluteus Medius & Minimus",
            functionalRoles: ["Stability", "Sprinting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Glutes") &&
              (ex.name.toLowerCase().includes("abduction") ||
                ex.name.toLowerCase().includes("side-lying") ||
                ex.name.toLowerCase().includes("split") ||
                ex.name.toLowerCase().includes("step-up")),
          },
          {
            id: "glute-tfl-anterior",
            label: "Anterior-Angled Leg Raises",
            regionalBias: "Tensor Fasciae Latae (TFL)",
            functionalRoles: ["Stability"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Glutes") &&
              (ex.name.toLowerCase().includes("anterior-angled") ||
                ex.name.toLowerCase().includes("abduction")),
          },
        ],
      },
    ],
  },
  {
    id: "group-lower-legs",
    label: "8. Lower Legs (Calves & Shins)",
    bodyPartFilter: "Calves",
    specificMuscles: [
      {
        id: "muscle-gastroc-soleus",
        label: "Gastrocnemius & Soleus",
        bodyPartFilter: "Calves",
        summary: "Straight-knee calf raises for Gastrocnemius; bent-knee/seated raises for Soleus.",
        jointActions: [
          {
            id: "calf-straight-knee",
            label: "Straight-Knee Calf Raises",
            regionalBias: "Gastrocnemius",
            functionalRoles: ["Jumping", "Sprinting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Calves") &&
              !ex.name.toLowerCase().includes("bent-knee") &&
              (ex.name.toLowerCase().includes("calf") ||
                ex.demandTier === "power_plyo" ||
                ex.demandTier === "saq_conditioning"),
          },
          {
            id: "calf-bent-knee",
            label: "Bent-Knee / Seated Calf Raises",
            regionalBias: "Soleus",
            functionalRoles: ["Stability", "Sprinting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Calves") &&
              (ex.name.toLowerCase().includes("seated") ||
                ex.name.toLowerCase().includes("bent-knee") ||
                ex.name.toLowerCase().includes("calf")),
          },
        ],
      },
      {
        id: "muscle-tibialis",
        label: "Tibialis Anterior (Shins)",
        bodyPartFilter: "Tibialis / Shins",
        summary: "Tibialis raises and ankle dorsiflexion for deceleration & shin durability.",
        jointActions: [
          {
            id: "shin-tibialis-raise",
            label: "Tibialis Raises & Ankle Dorsiflexion",
            regionalBias: "Tibialis Anterior",
            functionalRoles: ["Stability", "Sprinting"],
            matchFn: (ex) =>
              ex.bodyParts.includes("Tibialis / Shins") ||
              ex.name.toLowerCase().includes("tibialis"),
          },
        ],
      },
    ],
  },
];

export const FUNCTIONAL_ROLE_DESCRIPTIONS: Record<FunctionalRoleTag, string> = {
  Push: "Pressing away, overhead drive, and lockout force",
  Pull: "Rowing, vertical pulling, and upper-back posture",
  Stability: "Joint alignment, anti-rotation, and single-leg control",
  "Helps with lifting": "Heavy compound force transfer and bracing",
  Sprinting: "Horizontal propulsion and high-speed hamstring braking",
  Jumping: "Vertical triple extension and elastic ankle rebound",
};
