import {
  CATEGORY_SUMMARIES,
  slugifyExercise,
  type BodyPartFilter,
  type DemandTier,
  type EquipmentBucket,
  type ExerciseCategory,
  type ExerciseEntry,
  type TrainingAgeGroup,
  type TrainingExperienceLevel,
  type TrainingSport,
} from "./types";

interface CondSeedItem {
  name: string;
  subcategory: string;
  equipment: EquipmentBucket[];
  bodyParts: BodyPartFilter[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  movementPattern: string;
  difficulty: TrainingExperienceLevel;
  demandTier: DemandTier;
  sports?: TrainingSport[];
  ageGroups?: TrainingAgeGroup[];
  purpose: string;
  steps: string[];
  pairings: string[];
}

const ALL_SPORTS: TrainingSport[] = [
  "General Gym / Strength",
  "Basketball",
  "Soccer / Field Sports",
  "Track & Sprint",
  "Court / Combat",
];

function buildEntries(
  catIdx: number,
  category: ExerciseCategory,
  items: CondSeedItem[],
): ExerciseEntry[] {
  const defaultImg = CATEGORY_SUMMARIES[category].defaultImage;
  return items.map((item) => ({
    id: slugifyExercise(catIdx, item.name),
    name: item.name,
    category,
    subcategory: item.subcategory,
    equipment: item.equipment,
    bodyParts: item.bodyParts,
    primaryMuscles: item.primaryMuscles,
    secondaryMuscles: item.secondaryMuscles,
    movementPattern: item.movementPattern,
    difficulty: item.difficulty,
    demandTier: item.demandTier,
    sports: item.sports ?? ALL_SPORTS,
    ...(item.ageGroups ? { ageGroups: item.ageGroups } : {}),
    purpose: item.purpose,
    steps: item.steps,
    pairings: item.pairings,
    image: defaultImg,
  }));
}

const PLYO: ExerciseCategory = "Plyometrics (Upper & Lower)";
const SAQ: ExerciseCategory = "Speed, Agility, Quickness (SAQ) & Conditioning";

export const PLYO_SAQ_MOBILITY_EXERCISES: ExerciseEntry[] = [
  ...buildEntries(9, PLYO, [
    {
      name: "Box Jump",
      subcategory: "Plyometrics & Power",
      equipment: ["Bodyweight & Calisthenics"],
      bodyParts: ["Quads", "Glutes", "Calves", "Full Body / Mobility"],
      primaryMuscles: ["Quadriceps", "Gluteus Maximus", "Calves"],
      secondaryMuscles: ["Core"],
      movementPattern: "Low-Impact Concentric Jump",
      difficulty: "Beginner",
      demandTier: "power_plyo",
      purpose:
        "Develops explosive triple extension and upward hip projection while minimizing landing impact stress.",
      steps: [
        "Set feet hip-width facing a sturdy box with arms cocked back cleanly.",
        "Snap hips and arms explosively upward together and land quietly on top with knees bent.",
        "Stand tall to full extension on top and step smoothly back down—never jump backward off the box.",
      ],
      pairings: ["Trap Bar Deadlift", "Barbell Front Squat", "Calf Raise (Standing or Seated)"],
    },
    {
      name: "Medicine Ball Slam",
      subcategory: "Plyometrics & Power",
      equipment: ["Dumbbells & Kettlebells", "Bodyweight & Calisthenics"],
      bodyParts: ["Core", "Back", "Shoulders", "Full Body / Mobility"],
      primaryMuscles: ["Latissimus Dorsi", "Rectus Abdominis", "Shoulders"],
      secondaryMuscles: ["Glutes", "Quads"],
      movementPattern: "Explosive Overhead Flexion Power",
      difficulty: "Beginner",
      demandTier: "power_plyo",
      purpose: "Trains rapid core and lat power output with zero eccentric joint soreness.",
      steps: [
        "Reach tall overhead lifting a non-bounce slam ball onto balls of feet.",
        "Whip arms and hips forcefully downward to drive ball straight into the floor between feet.",
        "Drop into an athletic hinge to gather and repeat cleanly.",
      ],
      pairings: ["Push Press", "Russian Twist", "Battle Ropes"],
    },
  ]),

  ...buildEntries(10, SAQ, [
    {
      name: "Sled Push",
      subcategory: "Conditioning & Turf",
      equipment: ["Machines & Cables"],
      bodyParts: ["Quads", "Glutes", "Calves", "Full Body / Mobility"],
      primaryMuscles: ["Quadriceps", "Gluteus Maximus", "Calves"],
      secondaryMuscles: ["Core", "Shoulders"],
      movementPattern: "Horizontal Acceleration Drive",
      difficulty: "Beginner",
      demandTier: "saq_conditioning",
      purpose:
        "Grooves optimal ~45-degree sprint projection angles and concentric lower-body drive with minimal soreness.",
      steps: [
        "Lean torso forward at ~45 degrees with arms locked or bent cleanly on poles and head neutral.",
        "Punch knees forward and drive forcefully back through the balls of the feet.",
        "Maintain crisp, powerful strides for 15–30 meter bouts.",
      ],
      pairings: ["Sled Pull / Drag", "Sprint Intervals (Track / Turf)"],
    },
    {
      name: "Sled Pull / Drag",
      subcategory: "Conditioning & Turf",
      equipment: ["Machines & Cables"],
      bodyParts: ["Quads", "Hamstrings", "Glutes", "Full Body / Mobility"],
      primaryMuscles: ["Quadriceps (Backward Drag)", "Hamstrings & Glutes (Forward)"],
      secondaryMuscles: ["Calves", "Core"],
      movementPattern: "Concentric Lower-Body Conditioning",
      difficulty: "Beginner",
      demandTier: "saq_conditioning",
      purpose:
        "Builds knee-friendly quad pump (backward drag) or posterior sprint propulsion (forward drag).",
      steps: [
        "Attach belt or handles securely and sit hips slightly back with chest tall.",
        "Walk backward step-by-step extending knees cleanly on each stride (or drive forward for speed).",
        "Keep smooth tension on the strap without slack jerks.",
      ],
      pairings: ["Sled Push", "Nordic Hamstring Curl"],
    },
    {
      name: "Kettlebell Swing",
      subcategory: "Dumbbells & Kettlebells",
      equipment: ["Dumbbells & Kettlebells"],
      bodyParts: ["Glutes", "Hamstrings", "Core", "Full Body / Mobility"],
      primaryMuscles: ["Gluteus Maximus", "Hamstrings"],
      secondaryMuscles: ["Core", "Lats", "Forearms / Grip"],
      movementPattern: "Ballistic Hip Hinge",
      difficulty: "Beginner",
      demandTier: "power_plyo",
      purpose:
        "Builds explosive hip-snap power, posterior-chain conditioning, and crisp bracing rhythm.",
      steps: [
        "Hike kettlebell back high between upper thighs with flat back—wait until wrists touch thighs to hinge.",
        "Snap hips violently forward into a standing plank so bell floats effortlessly to chest height.",
        "Let bell drop naturally back into the next hinge without squatting down.",
      ],
      pairings: ["Goblet Squat", "Push-Up", "Farmer's Carry"],
    },
    {
      name: "Battle Ropes",
      subcategory: "Conditioning & Turf",
      equipment: ["Bodyweight & Calisthenics"],
      bodyParts: ["Shoulders", "Core", "Forearms / Grip", "Full Body / Mobility"],
      primaryMuscles: ["Anterior/Lateral Deltoids", "Core", "Forearms"],
      secondaryMuscles: ["Upper Back", "Quadriceps (Athletic Stance)"],
      movementPattern: "High-Output Upper Conditioning",
      difficulty: "Beginner",
      demandTier: "saq_conditioning",
      purpose:
        "Delivers rapid metabolic and shoulder endurance intervals with minimal joint impact.",
      steps: [
        "Drop into a balanced quarter-squat athletic stance holding rope ends firmly.",
        "Generate fast alternating waves or synchronized power slams from shoulders and hips.",
        "Breathe rhythmically across 15–30 second intervals.",
      ],
      pairings: ["Medicine Ball Slam", "Russian Twist"],
    },
    {
      name: "Assault / Air Bike Intervals",
      subcategory: "Conditioning & Machines",
      equipment: ["Machines & Cables"],
      bodyParts: ["Quads", "Hamstrings", "Shoulders", "Full Body / Mobility"],
      primaryMuscles: ["Cardiorespiratory System", "Quadriceps", "Upper-Body Push/Pull"],
      secondaryMuscles: ["Glutes", "Core"],
      movementPattern: "Full-Body Ergometer Sprint",
      difficulty: "Beginner",
      demandTier: "saq_conditioning",
      purpose:
        "Scales peak anaerobic and aerobic conditioning cleanly with self-limiting air resistance.",
      steps: [
        "Set seat height so knee maintains a ~15-degree bend at bottom pedal stroke.",
        "Coordinate vigorous leg drive with simultaneous push/pull arm pacing.",
        "Alternate hard 15–30s intervals with full 60–90s easy recovery spins.",
      ],
      pairings: ["Rowing Machine Intervals", "Plank"],
    },
    {
      name: "Rowing Machine Intervals",
      subcategory: "Conditioning & Machines",
      equipment: ["Machines & Cables"],
      bodyParts: ["Back", "Quads", "Hamstrings", "Full Body / Mobility"],
      primaryMuscles: ["Posterior Chain", "Quadriceps", "Latissimus Dorsi"],
      secondaryMuscles: ["Biceps", "Core"],
      movementPattern: "Ergometer Drive Sequence",
      difficulty: "Beginner",
      demandTier: "saq_conditioning",
      purpose:
        "Develops repeatable aerobic power and leg-hip-arm sequencing with zero ground impact.",
      steps: [
        "Drive legs powerfully away first while arms stay straight and torso holds slight forward lean.",
        "Pivot hips slightly back and finish by pulling handle cleanly to lower ribs.",
        "Recover in reverse order: hands forward, hinge torso, then bend knees cleanly.",
      ],
      pairings: ["Assault / Air Bike Intervals", "Kettlebell Swing"],
    },
    {
      name: "Sprint Intervals (Track / Turf)",
      subcategory: "Linear Speed & Acceleration",
      equipment: ["Bodyweight & Calisthenics"],
      bodyParts: ["Hamstrings", "Glutes", "Calves", "Quads", "Full Body / Mobility"],
      primaryMuscles: ["Hamstrings", "Gluteus Maximus", "Calves"],
      secondaryMuscles: ["Hip Flexors", "Core"],
      movementPattern: "Maximal Locomotor Velocity",
      difficulty: "Intermediate",
      demandTier: "saq_conditioning",
      purpose:
        "Top stimulus for speed mechanics, horizontal force production, and elastic hamstring resilience.",
      steps: [
        "Complete thorough dynamic warm-up strides before maximal efforts.",
        "Project aggressively out of the start, relax shoulders/jaw at top speed, and strike mid-foot beneath hips.",
        "Take full 2–4 minutes walk-back recovery between maximal sprint bouts.",
      ],
      pairings: ["Nordic Hamstring Curl", "Barbell Hip Thrust", "Calf Raise (Standing or Seated)"],
    },
  ]),
];
