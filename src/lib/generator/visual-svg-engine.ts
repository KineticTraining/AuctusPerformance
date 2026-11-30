import type { ExerciseCategory } from "@/lib/training/types";

export interface ExerciseVisualQueueItem {
  id: string;
  name: string;
  category: ExerciseCategory | string;
  movementPattern: string;
  primaryMuscles: string[];
  secondaryMuscles?: string[] | undefined;
  equipment: string[];
  cue: string;
  setsReps?: string | undefined;
  notes?: string | undefined;
  /** Generated Standalone SVG markup string */
  svgMarkup?: string | undefined;
  /** Data URL for the SVG */
  svgDataUrl?: string | undefined;
  /** Generated Gemini AI image data URL */
  aiImageDataUrl?: string | undefined;
  /** Status of visual generation */
  status: "idle" | "generating" | "ai_ready" | "svg_only" | "error";
  errorMessage?: string | undefined;
  updatedAt: string;
}

interface DiagramKinematics {
  patternLabel: string;
  defaultCue: string;
  referencePath: string;
  startPath: string;
  startJoints: Array<[number, number]>;
  finishPath: string;
  finishHead: [number, number];
  finishJoints: Array<[number, number]>;
  trajectoryPath: string;
  defaultMuscleCoords: [number, number, number, number]; // cx, cy, rx, ry
}

export const KINEMATICS_BY_CATEGORY: Record<ExerciseCategory, DiagramKinematics> = {
  "Lower Body: Squat & Knee-Dominant": {
    patternLabel: "Knee-Dominant",
    defaultCue: "Hips sit between heels; knees track toes under vertical bar axis.",
    referencePath: "M24 134 H216 M122 20 V134",
    startPath: "M108 32 L108 72 L114 102 L112 132",
    startJoints: [
      [108, 72],
      [114, 102],
    ],
    finishPath: "M116 56 L104 94 L144 96 L128 132 M100 62 H132",
    finishHead: [122, 42],
    finishJoints: [
      [116, 56],
      [104, 94],
      [144, 96],
      [128, 132],
    ],
    trajectoryPath: "M122 48 V92",
    defaultMuscleCoords: [122, 95, 20, 12],
  },
  "Lower Body: Hinge & Posterior Chain": {
    patternLabel: "Hip Hinge",
    defaultCue: "Push hips horizontally back with flat spine and shins nearly vertical.",
    referencePath: "M24 134 H216 M140 24 V134",
    startPath: "M132 30 L132 74 L134 104 L134 132",
    startJoints: [
      [132, 74],
      [134, 104],
    ],
    finishPath: "M156 58 L100 76 L124 104 L126 132 M156 58 L142 104",
    finishHead: [170, 50],
    finishJoints: [
      [156, 58],
      [100, 76],
      [124, 104],
      [142, 104],
    ],
    trajectoryPath: "M130 74 H96 M142 106 V68",
    defaultMuscleCoords: [108, 90, 18, 16],
  },
  "Upper Body: Horizontal Push": {
    patternLabel: "Horizontal Push",
    defaultCue: "Anchor shoulder blades to bench; tuck elbows ~45 degrees to lower chest.",
    referencePath: "M34 114 H206 M70 114 V136 M170 114 V136",
    startPath: "M82 102 L114 102 L124 88 L112 72",
    startJoints: [
      [114, 102],
      [124, 88],
      [112, 72],
    ],
    finishPath: "M74 104 L126 104 L162 104 L172 132 M116 104 L116 40 M96 40 H136",
    finishHead: [60, 100],
    finishJoints: [
      [116, 104],
      [116, 72],
      [116, 40],
    ],
    trajectoryPath: "M116 74 V42",
    defaultMuscleCoords: [116, 94, 18, 12],
  },
  "Upper Body: Vertical Push": {
    patternLabel: "Vertical Push",
    defaultCue: "Ribs stacked over hips; press weight straight over mid-foot and crown.",
    referencePath: "M24 134 H216 M120 18 V134",
    startPath: "M120 68 L98 76 L108 58",
    startJoints: [
      [98, 76],
      [108, 58],
    ],
    finishPath: "M120 48 V92 L114 132 M120 92 L126 132 M120 52 L114 22 M100 22 H140",
    finishHead: [120, 36],
    finishJoints: [
      [120, 52],
      [120, 92],
      [114, 22],
    ],
    trajectoryPath: "M108 56 L116 24",
    defaultMuscleCoords: [120, 52, 18, 11],
  },
  "Upper Body: Vertical Pull": {
    patternLabel: "Vertical Pull",
    defaultCue: "Depress shoulder blades first, then drive elbows smoothly down to ribs.",
    referencePath: "M48 24 H192",
    startPath: "M96 24 L112 66 L112 104 L112 132 M144 24 L128 66",
    startJoints: [
      [96, 24],
      [144, 24],
      [112, 66],
    ],
    finishPath: "M94 24 L88 48 L108 52 H132 L152 48 L146 24 M120 52 V96 L116 128 M120 96 L124 128",
    finishHead: [120, 36],
    finishJoints: [
      [88, 48],
      [108, 52],
      [132, 52],
      [152, 48],
    ],
    trajectoryPath: "M120 82 V50",
    defaultMuscleCoords: [120, 62, 22, 13],
  },
  "Upper Body: Horizontal Pull": {
    patternLabel: "Horizontal Pull",
    defaultCue: "Brace torso angled clean; sweep elbows toward hips without torso heave.",
    referencePath: "M24 134 H216 M64 102 H176",
    startPath: "M154 62 L154 106",
    startJoints: [[154, 106]],
    finishPath: "M154 58 L98 76 L116 106 L114 132 M98 76 L132 104 L132 132 M152 62 L134 78 L116 66",
    finishHead: [168, 48],
    finishJoints: [
      [152, 62],
      [134, 78],
      [116, 66],
      [98, 76],
    ],
    trajectoryPath: "M152 104 L134 78",
    defaultMuscleCoords: [132, 64, 20, 12],
  },
  "Isolation: Arms (Biceps, Triceps, Forearms)": {
    patternLabel: "Arm Hinge",
    defaultCue: "Pin upper arm steady at side; move strictly through clean elbow arc.",
    referencePath: "M42 134 H198 M112 42 V134",
    startPath: "M112 78 L116 112",
    startJoints: [
      [112, 78],
      [116, 112],
    ],
    finishPath: "M112 48 V94 L108 132 M112 94 L118 132 M112 52 L112 80 L148 56",
    finishHead: [112, 34],
    finishJoints: [
      [112, 52],
      [112, 80],
      [148, 56],
    ],
    trajectoryPath: "M120 110 C142 102, 152 82, 148 60",
    defaultMuscleCoords: [122, 72, 14, 15],
  },
  "Core & Rotational Stability": {
    patternLabel: "Anti-Rotation",
    defaultCue: "Stack ribcage over pelvis; resist trunk twist or low-back sag throughout.",
    referencePath: "M24 118 H216 M48 84 H192",
    startPath: "M58 84 H168",
    startJoints: [[112, 84]],
    finishPath: "M64 118 L64 82 L120 82 L176 86 L186 118 M64 82 L82 118",
    finishHead: [52, 74],
    finishJoints: [
      [64, 82],
      [120, 82],
      [176, 86],
      [64, 118],
    ],
    trajectoryPath: "M120 58 C134 62, 134 102, 120 106",
    defaultMuscleCoords: [120, 82, 24, 11],
  },
  "Olympic Weightlifting & Power": {
    patternLabel: "Triple Extension",
    defaultCue: "Keep bar close past knees, then drive hips, knees, and ankles vertically.",
    referencePath: "M24 134 H216 M124 18 V134",
    startPath: "M142 74 L98 92 L118 110 L114 132 M142 74 L132 108",
    startJoints: [
      [142, 74],
      [98, 92],
      [132, 108],
    ],
    finishPath: "M122 38 L120 82 L122 110 L126 132 M122 44 L104 28 M122 44 L140 28 M96 24 H148",
    finishHead: [122, 26],
    finishJoints: [
      [122, 44],
      [120, 82],
      [122, 110],
    ],
    trajectoryPath: "M130 108 C134 84, 120 68, 124 28",
    defaultMuscleCoords: [120, 80, 18, 22],
  },
  "Plyometrics (Upper & Lower)": {
    patternLabel: "Elastic Rebound",
    defaultCue: "Rebound off stiff forefoot with quick ground contact and quiet soft catch.",
    referencePath: "M24 134 H150 M150 134 V92 H214 V134",
    startPath: "M64 78 L52 104 L74 114 L68 132",
    startJoints: [
      [52, 104],
      [74, 114],
    ],
    finishPath: "M180 42 L166 72 L188 76 L180 92 M180 48 L196 36",
    finishHead: [182, 28],
    finishJoints: [
      [180, 48],
      [166, 72],
      [188, 76],
      [180, 92],
    ],
    trajectoryPath: "M72 78 C98 22, 146 22, 174 44",
    defaultMuscleCoords: [176, 78, 18, 14],
  },
  "Speed, Agility, Quickness (SAQ) & Conditioning": {
    patternLabel: "Projection Drive",
    defaultCue: "Project forward on a crisp 45-degree shin angle; drive arms piston-fast.",
    referencePath: "M24 134 H216 M64 134 L152 46",
    startPath: "M72 96 L46 114 L32 132",
    startJoints: [
      [72, 96],
      [46, 114],
    ],
    finishPath: "M132 58 L98 92 L72 132 M98 92 L144 98 L124 124 M132 62 L156 50 M132 62 L106 68",
    finishHead: [144, 44],
    finishJoints: [
      [132, 62],
      [98, 92],
      [144, 98],
      [72, 132],
    ],
    trajectoryPath: "M76 94 L138 56",
    defaultMuscleCoords: [106, 94, 22, 14],
  },
  "Mobility, Prehab & Gymnastics Holds": {
    patternLabel: "Controlled Range",
    defaultCue: "Move slowly into end-range tension while breathing steady and bracing.",
    referencePath: "M24 134 H216 M120 34 V134",
    startPath: "M120 56 L120 94 L94 132 M120 94 L146 132",
    startJoints: [[120, 94]],
    finishPath: "M144 64 L112 96 L80 132 M112 96 L152 104 L164 132 M144 64 L164 32",
    finishHead: [148, 50],
    finishJoints: [
      [144, 64],
      [112, 96],
      [152, 104],
      [164, 32],
    ],
    trajectoryPath: "M122 52 C136 42, 152 38, 162 34",
    defaultMuscleCoords: [144, 64, 20, 14],
  },
};

/**
 * Muscle coordinates map for highlighting the specific target muscle in the kinematic figure
 */
export const MUSCLE_COORDINATES: Record<string, [number, number, number, number]> = {
  Quads: [122, 95, 20, 12],
  Quadriceps: [122, 95, 20, 12],
  Hamstrings: [116, 98, 18, 14],
  Glutes: [108, 90, 18, 16],
  Calves: [126, 122, 14, 10],
  Chest: [116, 94, 18, 12],
  Pecs: [116, 94, 18, 12],
  Delts: [120, 52, 18, 11],
  Shoulders: [120, 52, 18, 11],
  Back: [124, 62, 22, 13],
  Lats: [120, 64, 22, 13],
  Rhomboids: [132, 64, 20, 12],
  Triceps: [128, 68, 14, 12],
  Biceps: [136, 72, 14, 12],
  "Forearms / Grip": [146, 78, 12, 10],
  Core: [120, 82, 24, 11],
  Abs: [120, 82, 24, 11],
  Obliques: [120, 82, 24, 11],
  Hips: [112, 88, 18, 14],
  "Full Body / Mobility": [122, 75, 26, 22],
};

/**
 * Generates valid, standalone SVG string for any exercise
 */
export function generateExerciseSvgMarkup(exercise: {
  name: string;
  category: ExerciseCategory | string;
  movementPattern?: string;
  primaryMuscles?: string[];
  equipment?: string[];
  cue?: string;
}): string {
  const spec =
    KINEMATICS_BY_CATEGORY[exercise.category as ExerciseCategory] ??
    KINEMATICS_BY_CATEGORY["Lower Body: Squat & Knee-Dominant"];
  const pattern = exercise.movementPattern || spec.patternLabel;
  const primaryMuscle = exercise.primaryMuscles?.[0] || "Target Muscle";
  const equip = exercise.equipment?.[0] || "Equipment";
  const cue = exercise.cue || spec.defaultCue;

  // Determine muscle glow coordinates
  const muscleCoords = MUSCLE_COORDINATES[primaryMuscle] ?? spec.defaultMuscleCoords;
  const [mx, my, mrx, mry] = muscleCoords;

  const startJointsMarkup = spec.startJoints
    .map(
      ([sx, sy]) =>
        `<circle cx="${sx}" cy="${sy}" r="3" fill="#0b0f17" stroke="#e2e8f0" stroke-opacity="0.5" stroke-width="1.2" />`,
    )
    .join("\n    ");

  const finishJointsMarkup = spec.finishJoints
    .map(
      ([fx, fy], idx) =>
        `<circle cx="${fx}" cy="${fy}" r="3.4" fill="${idx === 0 ? "#f59e0b" : "#f8fafc"}" stroke="#0b0f17" stroke-width="1" />`,
    )
    .join("\n    ");

  const safeName = escapeXml(exercise.name);
  const safeCue = escapeXml(cue);
  const safeCategory = escapeXml(exercise.category);
  const safePattern = escapeXml(pattern);
  const safePrimaryMuscle = escapeXml(primaryMuscle);
  const safeEquip = escapeXml(equip);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 340" width="100%" height="100%" style="background-color: #0b0f17; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <defs>
    <linearGradient id="auctus-grad" x1="40" y1="260" x2="480" y2="40" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="60%" stop-color="#f97316" />
      <stop offset="100%" stop-color="#6366f1" />
    </linearGradient>
    <radialGradient id="auctus-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#f97316" stop-opacity="0" />
    </radialGradient>
    <marker id="auctus-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 2 L8 5 L1 8" stroke="#f59e0b" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </marker>
    <pattern id="auctus-grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#334155" stroke-width="0.5" stroke-opacity="0.25" />
    </pattern>
  </defs>

  <!-- Background Base & Technical Grid -->
  <rect width="540" height="340" fill="#0b0f17" rx="14" />
  <rect x="16" y="16" width="508" height="308" fill="url(#auctus-grid)" rx="10" stroke="#1e293b" stroke-width="1" />

  <!-- Header: Badge & Category -->
  <g transform="translate(32, 40)">
    <rect x="0" y="0" width="138" height="20" rx="4" fill="#1e293b" />
    <text x="10" y="14" font-size="10" font-weight="700" letter-spacing="1.2" fill="#f59e0b">AUCTUS GUIDE</text>
    <text x="148" y="14" font-size="11" font-weight="600" fill="#94a3b8">${safePattern} · ${safeEquip}</text>
  </g>

  <!-- Exercise Title -->
  <text x="32" y="82" font-size="18" font-weight="700" fill="#f8fafc" letter-spacing="-0.3">${safeName}</text>
  <text x="32" y="100" font-size="11" fill="#64748b">${safeCategory}</text>

  <!-- Kinematic Articulation Area (Center Scaled) -->
  <g transform="translate(150, 80) scale(1.15)">
    <!-- Reference Ground / Apparatus Axis -->
    <path d="${spec.referencePath}" stroke="#475569" stroke-opacity="0.35" stroke-dasharray="3 4" stroke-width="1.4" />

    <!-- Target Muscle Highlight Glow -->
    <ellipse cx="${mx}" cy="${my}" rx="${mrx}" ry="${mry}" fill="url(#auctus-halo)" />
    <ellipse cx="${mx}" cy="${my}" rx="${mrx * 0.65}" ry="${mry * 0.65}" stroke="#f59e0b" stroke-opacity="0.5" stroke-width="1" stroke-dasharray="2 2" />

    <!-- Start Posture (Dashed Skeleton) -->
    <path d="${spec.startPath}" stroke="#94a3b8" stroke-opacity="0.45" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round" stroke-linejoin="round" />
    ${startJointsMarkup}

    <!-- Finish / Peak Posture (Solid Skeleton) -->
    <circle cx="${spec.finishHead[0]}" cy="${spec.finishHead[1]}" r="7.5" stroke="#f8fafc" stroke-width="2.4" fill="#1e293b" />
    <path d="${spec.finishPath}" stroke="#f8fafc" stroke-opacity="0.95" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
    ${finishJointsMarkup}

    <!-- Biomechanical Trajectory Arrow -->
    <path d="${spec.trajectoryPath}" stroke="url(#auctus-grad)" stroke-width="2.6" stroke-linecap="round" marker-end="url(#auctus-arrow)" />
  </g>

  <!-- Legend: Start, Peak & Primary Muscle -->
  <g transform="translate(32, 274)">
    <line x1="0" y1="6" x2="18" y2="6" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 3" />
    <text x="24" y="10" font-size="10.5" font-family="monospace" fill="#94a3b8">Start</text>

    <line x1="74" y1="6" x2="94" y2="6" stroke="#f8fafc" stroke-width="2.6" />
    <text x="100" y="10" font-size="10.5" font-family="monospace" fill="#f8fafc">Peak Execution</text>

    <circle cx="210" cy="6" r="4.5" fill="#f59e0b" />
    <text x="220" y="10" font-size="10.5" font-family="monospace" font-weight="600" fill="#f59e0b">Target: ${safePrimaryMuscle}</text>
  </g>

  <!-- Biomechanical Coaching Cue -->
  <g transform="translate(32, 302)">
    <text x="0" y="12" font-size="11.5" fill="#cbd5e1" font-weight="400">Cue: "${safeCue}"</text>
  </g>
</svg>`;
}

export function generateExerciseSvgDataUrl(exercise: {
  name: string;
  category: ExerciseCategory | string;
  movementPattern?: string;
  primaryMuscles?: string[];
  equipment?: string[];
  cue?: string;
}): string {
  const markup = generateExerciseSvgMarkup(exercise);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * 12 Movement Archetypes across every Auctus Category
 */
export const ARCHETYPE_EXERCISES: Omit<ExerciseVisualQueueItem, "id" | "updatedAt">[] = [
  {
    name: "Barbell Back Squat",
    category: "Lower Body: Squat & Knee-Dominant",
    movementPattern: "Knee-Dominant / Squat",
    primaryMuscles: ["Quads", "Glutes"],
    equipment: ["Barbell & Free Weights"],
    cue: "Hips sit between heels; drive floor away through whole foot.",
    setsReps: "4 sets × 5 reps (RPE 8)",
    status: "idle",
  },
  {
    name: "Romanian Deadlift (RDL)",
    category: "Lower Body: Hinge & Posterior Chain",
    movementPattern: "Hip Hinge",
    primaryMuscles: ["Hamstrings", "Glutes"],
    equipment: ["Barbell & Free Weights"],
    cue: "Push hips back to wall behind you; keep lats pinned and spine neutral.",
    setsReps: "3 sets × 8 reps (RPE 7.5)",
    status: "idle",
  },
  {
    name: "Barbell Flat Bench Press",
    category: "Upper Body: Horizontal Push",
    movementPattern: "Horizontal Push",
    primaryMuscles: ["Chest", "Triceps"],
    equipment: ["Barbell & Free Weights"],
    cue: "Tuck shoulder blades into bench; press bar in subtle J-curve.",
    setsReps: "4 sets × 6 reps (RPE 8)",
    status: "idle",
  },
  {
    name: "Overhead Barbell Military Press",
    category: "Upper Body: Vertical Push",
    movementPattern: "Vertical Push",
    primaryMuscles: ["Delts", "Triceps"],
    equipment: ["Barbell & Free Weights"],
    cue: "Brace glutes and core; press straight overhead through the crown.",
    setsReps: "3 sets × 6 reps (RPE 7.5)",
    status: "idle",
  },
  {
    name: "Weighted Pull-Up (Neutral / Overhand)",
    category: "Upper Body: Vertical Pull",
    movementPattern: "Vertical Pull",
    primaryMuscles: ["Lats", "Biceps"],
    equipment: ["Bodyweight & Calisthenics"],
    cue: "Depress scapulae first; pull chest toward bar without swinging.",
    setsReps: "3 sets × 5 reps (RPE 8)",
    status: "idle",
  },
  {
    name: "Barbell Bent-Over Row",
    category: "Upper Body: Horizontal Pull",
    movementPattern: "Horizontal Pull",
    primaryMuscles: ["Rhomboids", "Lats"],
    equipment: ["Barbell & Free Weights"],
    cue: "Maintain 45-degree hip hinge; pull elbows smoothly to lower ribcage.",
    setsReps: "4 sets × 8 reps (RPE 8)",
    status: "idle",
  },
  {
    name: "Incline Dumbbell Biceps Curl",
    category: "Isolation: Arms (Biceps, Triceps, Forearms)",
    movementPattern: "Arm Isolation",
    primaryMuscles: ["Biceps", "Forearms / Grip"],
    equipment: ["Dumbbells & Kettlebells"],
    cue: "Keep elbows pointed at floor; curl strictly without swinging shoulders.",
    setsReps: "3 sets × 10 reps (RPE 8.5)",
    status: "idle",
  },
  {
    name: "Pallof Press & Anti-Rotation Hold",
    category: "Core & Rotational Stability",
    movementPattern: "Anti-Rotation",
    primaryMuscles: ["Core", "Obliques"],
    equipment: ["Machines & Cables"],
    cue: "Stack ribcage over pelvis; resist torso twist when arms extend.",
    setsReps: "3 sets × 8 reps / side (2s pause)",
    status: "idle",
  },
  {
    name: "Hang Power Clean",
    category: "Olympic Weightlifting & Power",
    movementPattern: "Triple Extension / Olympic",
    primaryMuscles: ["Glutes", "Quads"],
    equipment: ["Barbell & Free Weights"],
    cue: "Jump vertically through floor; whip elbows high and fast on the catch.",
    setsReps: "5 sets × 3 reps (max velocity intent)",
    status: "idle",
  },
  {
    name: "Depth Drop to Hurdle Hop",
    category: "Plyometrics (Upper & Lower)",
    movementPattern: "Elastic Rebound / SSC",
    primaryMuscles: ["Calves", "Quads"],
    equipment: ["Bodyweight & Calisthenics"],
    cue: "Stiff ankles; minimize ground contact time and explode vertically.",
    setsReps: "4 sets × 4 reps (full rest)",
    status: "idle",
  },
  {
    name: "10-Yard Acceleration Sled Sprint",
    category: "Speed, Agility, Quickness (SAQ) & Conditioning",
    movementPattern: "Projection Drive / SAQ",
    primaryMuscles: ["Glutes", "Calves"],
    equipment: ["Machines & Cables"],
    cue: "Attack ground behind center of mass on a crisp 45-degree angle.",
    setsReps: "5 reps × 10m (90s recovery)",
    status: "idle",
  },
  {
    name: "Deep Squat to Thoracic Rotation Hold",
    category: "Mobility, Prehab & Gymnastics Holds",
    movementPattern: "Controlled Range / Mobility",
    primaryMuscles: ["Hips", "Back"],
    equipment: ["Bodyweight & Calisthenics"],
    cue: "Open chest toward ceiling with steady diaphragmatic nasal breathing.",
    setsReps: "2 sets × 30s / side",
    status: "idle",
  },
];

/**
 * 24 Fundamental Lifts for quick starter queue
 */
export const FUNDAMENTAL_EXERCISES: Omit<ExerciseVisualQueueItem, "id" | "updatedAt">[] = [
  ...ARCHETYPE_EXERCISES,
  {
    name: "Bulgarian Split Squat",
    category: "Lower Body: Squat & Knee-Dominant",
    movementPattern: "Unilateral Knee-Dominant",
    primaryMuscles: ["Quads", "Glutes"],
    equipment: ["Dumbbells & Kettlebells"],
    cue: "Keep 80% of load on front heel; drop back knee straight down.",
    setsReps: "3 sets × 8 / side",
    status: "idle",
  },
  {
    name: "Conventional Deadlift",
    category: "Lower Body: Hinge & Posterior Chain",
    movementPattern: "Hip Hinge / Axial Pull",
    primaryMuscles: ["Hamstrings", "Glutes"],
    equipment: ["Barbell & Free Weights"],
    cue: "Pull slack out of bar; push floor away with flat spine.",
    setsReps: "3 sets × 5 reps",
    status: "idle",
  },
  {
    name: "Incline Dumbbell Bench Press",
    category: "Upper Body: Horizontal Push",
    movementPattern: "Incline Push",
    primaryMuscles: ["Chest", "Delts"],
    equipment: ["Dumbbells & Kettlebells"],
    cue: "30-degree incline; tuck elbows to 45 degrees.",
    setsReps: "3 sets × 8–10 reps",
    status: "idle",
  },
  {
    name: "Half-Kneeling Landmine Press",
    category: "Upper Body: Vertical Push",
    movementPattern: "Angled Press",
    primaryMuscles: ["Delts", "Core"],
    equipment: ["Barbell & Free Weights"],
    cue: "Brace down hip; press through shoulder blade glide.",
    setsReps: "3 sets × 8 / side",
    status: "idle",
  },
  {
    name: "Chest-Supported Dumbbell Row",
    category: "Upper Body: Horizontal Pull",
    movementPattern: "Horizontal Pull",
    primaryMuscles: ["Rhomboids", "Lats"],
    equipment: ["Dumbbells & Kettlebells"],
    cue: "Drive elbows toward hips; eliminate momentum.",
    setsReps: "3 sets × 10 reps",
    status: "idle",
  },
  {
    name: "Overhead Rope Cable Triceps Extension",
    category: "Isolation: Arms (Biceps, Triceps, Forearms)",
    movementPattern: "Elbow Extension",
    primaryMuscles: ["Triceps"],
    equipment: ["Machines & Cables"],
    cue: "Keep elbows fixed high; squeeze triceps at lockout.",
    setsReps: "3 sets × 12 reps",
    status: "idle",
  },
  {
    name: "Nordic Hamstring Curl",
    category: "Lower Body: Hinge & Posterior Chain",
    movementPattern: "Eccentric Knee Flexion",
    primaryMuscles: ["Hamstrings"],
    equipment: ["Bodyweight & Calisthenics"],
    cue: "Resist gravity for 4 full seconds; keep hips locked straight.",
    setsReps: "3 sets × 5 reps",
    status: "idle",
  },
  {
    name: "Standing Calf Raise (Barbell / Machine)",
    category: "Lower Body: Squat & Knee-Dominant",
    movementPattern: "Ankle Plantarflexion",
    primaryMuscles: ["Calves"],
    equipment: ["Machines & Cables"],
    cue: "2s deep stretch at bottom; push through big toe at top.",
    setsReps: "4 sets × 12 reps",
    status: "idle",
  },
  {
    name: "Dead Bug with Core Isometric",
    category: "Core & Rotational Stability",
    movementPattern: "Anti-Extension",
    primaryMuscles: ["Core"],
    equipment: ["Bodyweight & Calisthenics"],
    cue: "Glue lower back flat into floor; exhale fully as limbs reach.",
    setsReps: "3 sets × 8 / side",
    status: "idle",
  },
  {
    name: "Trap Bar Jump Shrug",
    category: "Olympic Weightlifting & Power",
    movementPattern: "Loaded Power",
    primaryMuscles: ["Glutes", "Quads"],
    equipment: ["Barbell & Free Weights"],
    cue: "Violent hip extension with 20–30% 1RM load.",
    setsReps: "4 sets × 3 reps",
    status: "idle",
  },
  {
    name: "Broad Jump to Stick",
    category: "Plyometrics (Upper & Lower)",
    movementPattern: "Horizontal Projection",
    primaryMuscles: ["Glutes", "Quads"],
    equipment: ["Bodyweight & Calisthenics"],
    cue: "Swing arms through; stick landing quiet with knees tracking toes.",
    setsReps: "4 sets × 3 reps",
    status: "idle",
  },
  {
    name: "90/90 Hip Internal & External Rotation Flow",
    category: "Mobility, Prehab & Gymnastics Holds",
    movementPattern: "Hip Mobility",
    primaryMuscles: ["Hips"],
    equipment: ["Bodyweight & Calisthenics"],
    cue: "Tall spine; drive trail hip forward without rounding back.",
    setsReps: "2 sets × 6 / side",
    status: "idle",
  },
];

/**
 * Parses user paste text:
 * Supports:
 * 1) "Exercise | Pattern | Muscle | Equipment | Cue"
 * 2) CSV format
 * 3) Single exercise name per line
 */
export function parseExercisePasteText(
  rawText: string,
  existingCatalogNames?: Map<string, ExerciseCategory | string>,
): Omit<ExerciseVisualQueueItem, "id" | "updatedAt">[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));

  const results: Omit<ExerciseVisualQueueItem, "id" | "updatedAt">[] = [];

  for (const line of lines) {
    let name = "";
    let pattern = "";
    let muscle = "";
    let equip = "";
    let cue = "";

    if (line.includes("|")) {
      const parts = line.split("|").map((p) => p.trim());
      name = parts[0] || "";
      pattern = parts[1] || "";
      muscle = parts[2] || "";
      equip = parts[3] || "";
      cue = parts[4] || "";
    } else if (line.includes(",") && line.split(",").length >= 3) {
      const parts = line.split(",").map((p) => p.trim());
      name = parts[0] || "";
      pattern = parts[1] || "";
      muscle = parts[2] || "";
      equip = parts[3] || "";
      cue = parts[4] || "";
    } else {
      name = line;
    }

    if (!name) continue;

    // Infer category
    let category: ExerciseCategory | string = "Lower Body: Squat & Knee-Dominant";
    const lowerName = name.toLowerCase();
    const lowerPattern = pattern.toLowerCase();

    if (existingCatalogNames?.has(lowerName)) {
      category = existingCatalogNames.get(lowerName)!;
    } else if (
      lowerName.includes("deadlift") ||
      lowerName.includes("rdl") ||
      lowerName.includes("hinge") ||
      lowerName.includes("hamstring") ||
      lowerPattern.includes("hinge")
    ) {
      category = "Lower Body: Hinge & Posterior Chain";
    } else if (
      lowerName.includes("bench") ||
      lowerName.includes("push-up") ||
      lowerName.includes("dip") ||
      lowerPattern.includes("horizontal push")
    ) {
      category = "Upper Body: Horizontal Push";
    } else if (
      lowerName.includes("overhead") ||
      lowerName.includes("military") ||
      lowerName.includes("shoulder press") ||
      lowerPattern.includes("vertical push")
    ) {
      category = "Upper Body: Vertical Push";
    } else if (
      lowerName.includes("pull-up") ||
      lowerName.includes("chin-up") ||
      lowerName.includes("lat pulldown") ||
      lowerPattern.includes("vertical pull")
    ) {
      category = "Upper Body: Vertical Pull";
    } else if (
      lowerName.includes("row") ||
      lowerName.includes("face pull") ||
      lowerPattern.includes("horizontal pull")
    ) {
      category = "Upper Body: Horizontal Pull";
    } else if (
      lowerName.includes("curl") ||
      lowerName.includes("triceps") ||
      lowerName.includes("forearm") ||
      lowerName.includes("biceps")
    ) {
      category = "Isolation: Arms (Biceps, Triceps, Forearms)";
    } else if (
      lowerName.includes("plank") ||
      lowerName.includes("pallof") ||
      lowerName.includes("core") ||
      lowerName.includes("ab") ||
      lowerName.includes("hollow")
    ) {
      category = "Core & Rotational Stability";
    } else if (
      lowerName.includes("clean") ||
      lowerName.includes("snatch") ||
      lowerName.includes("jerk") ||
      lowerPattern.includes("olympic")
    ) {
      category = "Olympic Weightlifting & Power";
    } else if (
      lowerName.includes("jump") ||
      lowerName.includes("bound") ||
      lowerName.includes("plyo") ||
      lowerName.includes("hop")
    ) {
      category = "Plyometrics (Upper & Lower)";
    } else if (
      lowerName.includes("sprint") ||
      lowerName.includes("agility") ||
      lowerName.includes("sled") ||
      lowerName.includes("shuttle")
    ) {
      category = "Speed, Agility, Quickness (SAQ) & Conditioning";
    } else if (
      lowerName.includes("stretch") ||
      lowerName.includes("mobility") ||
      lowerName.includes("prehab") ||
      lowerName.includes("hold")
    ) {
      category = "Mobility, Prehab & Gymnastics Holds";
    }

    const defaultMuscle = category.includes("Squat")
      ? "Quads"
      : category.includes("Hinge")
        ? "Hamstrings"
        : category.includes("Push")
          ? "Chest"
          : category.includes("Pull")
            ? "Lats"
            : category.includes("Arms")
              ? "Biceps"
              : category.includes("Core")
                ? "Core"
                : category.includes("SAQ")
                  ? "Glutes"
                  : "Target Muscle";

    results.push({
      name,
      category,
      movementPattern:
        pattern ||
        KINEMATICS_BY_CATEGORY[category as ExerciseCategory]?.patternLabel ||
        "Movement Pattern",
      primaryMuscles: muscle ? [muscle] : [defaultMuscle],
      equipment: equip ? [equip] : ["Barbell & Free Weights"],
      cue:
        cue ||
        KINEMATICS_BY_CATEGORY[category as ExerciseCategory]?.defaultCue ||
        "Maintain strict mechanical alignment.",
      status: "idle",
    });
  }

  return results;
}
