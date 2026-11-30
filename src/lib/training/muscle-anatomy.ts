import type { BodyPartFilter } from "./types";

export type BodyViewAngle = "front" | "side" | "back";

export interface MuscleHeadInfo {
  name: string;
  role: string;
}

export interface MuscleMovementInfo {
  action: string;
  emphasisNote: string;
}

export interface MuscleAnatomyDetail {
  id: BodyPartFilter;
  label: string;
  shortLabel: string;
  anatomicalName: string;
  headCountLabel: string;
  summary: string;
  primaryJointActions: string[];
  shortFunctionalRole: string;
  defaultView: BodyViewAngle;
  visibleViews: BodyViewAngle[];
  sections: MuscleHeadInfo[];
  keyMovements: MuscleMovementInfo[];
}

export const ANATOMICAL_MUSCLE_ORDER: BodyPartFilter[] = [
  "Chest",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Forearms / Grip",
  "Core",
  "Back",
  "Quads",
  "Hamstrings",
  "Hip Adductors",
  "Glutes",
  "Calves",
  "Tibialis / Shins",
];

export const MUSCLE_ANATOMY_MAP: Record<string, MuscleAnatomyDetail> = {
  Chest: {
    id: "Chest",
    label: "Chest (Pectorals)",
    shortLabel: "Chest",
    anatomicalName: "Pectoralis Major & Minor",
    headCountLabel: "2 Major Heads + Pectoralis Minor",
    summary:
      "Fan-shaped anterior chest musculature driving horizontal pressing, arm adduction across the midline, and incline shoulder flexion.",
    primaryJointActions: ["Horizontal Shoulder Adduction", "Shoulder Flexion (Upper Chest)"],
    shortFunctionalRole: "Push · Horizontal & incline pressing power",
    defaultView: "front",
    visibleViews: ["front", "side"],
    sections: [
      {
        name: "Clavicular Head (Upper Chest)",
        role: "Originates on the medial clavicle; targeted with 15°–30° incline presses and upward cable flys.",
      },
      {
        name: "Sternal Head (Mid & Lower Chest)",
        role: "Originates along the sternum and costal cartilages; generates peak force in flat/decline presses and horizontal flys.",
      },
      {
        name: "Pectoralis Minor (Deep Stabilizer)",
        role: "Sits beneath pectoralis major; stabilizes and depresses the scapula during pressing and dips.",
      },
    ],
    keyMovements: [
      {
        action: "Incline Pressing & Upward Flys (15°–30°)",
        emphasisNote:
          "Modest bench incline aligns the upper-arm path directly with the clavicular upper head.",
      },
      {
        action: "Flat / Decline Pressing & Horizontal Flys",
        emphasisNote:
          "Horizontal adduction paths bias the sternal mid and lower chest fibers evenly.",
      },
      {
        action: "Forward-Lean Dips",
        emphasisNote:
          "Downward pressing angles stretch lower sternal fibers while recruiting triceps lockout.",
      },
    ],
  },
  Shoulders: {
    id: "Shoulders",
    label: "Shoulders (Deltoids & Rotator Cuff)",
    shortLabel: "Shoulders",
    anatomicalName: "Deltoid Complex & Rotator Cuff",
    headCountLabel: "3 Deltoid Heads + 4 Rotator Cuff Muscles",
    summary:
      "Multi-directional shoulder cap and deep cuff stabilizers raising, abducting, and centering the humeral head.",
    primaryJointActions: ["Shoulder Abduction", "Shoulder Flexion", "Internal & External Rotation"],
    shortFunctionalRole: "Push & Stability · Overhead drive & glenohumeral control",
    defaultView: "front",
    visibleViews: ["front", "side", "back"],
    sections: [
      {
        name: "Anterior Deltoid",
        role: "Flexes the shoulder forward; primary mover in overhead presses and front raises.",
      },
      {
        name: "Lateral Deltoid",
        role: "Abducts the arm outward in the scapular plane; drives shoulder width and lateral raises.",
      },
      {
        name: "Posterior Deltoid",
        role: "Horizontally abducts the humerus in reverse flys and rear-delt rows.",
      },
      {
        name: "Rotator Cuff (Supraspinatus, Infraspinatus, Teres Minor, Subscapularis)",
        role: "Cuff muscles driving internal/external rotation and dynamic joint centering.",
      },
    ],
    keyMovements: [
      {
        action: "Overhead Pressing & Front Raises",
        emphasisNote: "Vertical presses and controlled front raises load the anterior deltoid.",
      },
      {
        action: "Scapular-Plane Lateral Raises",
        emphasisNote:
          "Raising arms ~20°–30° forward of pure side isolates the lateral head cleanly.",
      },
      {
        action: "Reverse Flys & Internal/External Rotation",
        emphasisNote:
          "Rear-delt rows and cable cuff rotations balance pressing posture and tendon health.",
      },
    ],
  },
  Biceps: {
    id: "Biceps",
    label: "Biceps & Elbow Flexors",
    shortLabel: "Biceps",
    anatomicalName: "Biceps Brachii, Brachialis & Brachioradialis",
    headCountLabel: "2 Biceps Heads + Brachialis + Brachioradialis",
    summary:
      "Anterior upper-arm muscles responsible for elbow flexion, forearm supination, and neutral/pronated pull strength.",
    primaryJointActions: ["Elbow Flexion", "Forearm Supination"],
    shortFunctionalRole: "Pull · Carrying, climbing & upper-arm control",
    defaultView: "front",
    visibleViews: ["front", "side"],
    sections: [
      {
        name: "Long Head (Outer Bicep)",
        role: "Crosses the shoulder joint; emphasized with elbows behind the torso (incline curls).",
      },
      {
        name: "Short Head (Inner Bicep)",
        role: "Originates on the coracoid process; emphasized with elbows in front of the torso (preacher / spider curls).",
      },
      {
        name: "Brachialis",
        role: "Deep pure elbow flexor targeted heavily by neutral-grip hammer curls.",
      },
      {
        name: "Brachioradialis",
        role: "Thick upper-forearm elbow flexor maximized by pronated reverse-grip and neutral curls.",
      },
    ],
    keyMovements: [
      {
        action: "Incline Curls (Elbows Behind Torso)",
        emphasisNote:
          "Extending the shoulder places maximal stretch and tension across the biceps long head.",
      },
      {
        action: "Preacher & Spider Curls (Elbows In Front)",
        emphasisNote:
          "Flexing the shoulder forward biases the inner short head across peak flexion.",
      },
      {
        action: "Neutral Hammer & Pronated Reverse Curls",
        emphasisNote: "Shifts mechanical leverage to the brachialis and brachioradialis.",
      },
    ],
  },
  Triceps: {
    id: "Triceps",
    label: "Triceps",
    shortLabel: "Triceps",
    anatomicalName: "Triceps Brachii",
    headCountLabel: "3 Heads",
    summary:
      "Posterior upper-arm muscle accounting for roughly two-thirds of upper-arm mass, driving every pressing lockout.",
    primaryJointActions: ["Elbow Extension", "Shoulder Extension Assist (Long Head)"],
    shortFunctionalRole: "Push · Pressing lockout & overhead stability",
    defaultView: "back",
    visibleViews: ["back", "side"],
    sections: [
      {
        name: "Long Head",
        role: "Largest head; crosses both shoulder and elbow joints—biased by overhead or behind-body extensions.",
      },
      {
        name: "Lateral Head",
        role: "Outer horseshoe portion visible from the side and back; drives heavy pressing lockout and pushdowns.",
      },
      {
        name: "Medial Head",
        role: "Deep lower-arm head active across every elbow-extension angle, especially standard pushdowns.",
      },
    ],
    keyMovements: [
      {
        action: "Elbow Extension (Arms at Sides)",
        emphasisNote:
          "Cable rope/bar pushdowns and dips strongly target the lateral and medial heads.",
      },
      {
        action: "Overhead Elbow Extension",
        emphasisNote:
          "Elevating the upper arm overhead stretches the biarticular long head for peak recruitment.",
      },
      {
        action: "Close-Grip Pressing & Skullcrushers",
        emphasisNote:
          "Heavy horizontal and supine extensions overload all three heads across mid-to-lockout ranges.",
      },
    ],
  },
  "Forearms / Grip": {
    id: "Forearms / Grip",
    label: "Forearms & Grip",
    shortLabel: "Forearms",
    anatomicalName: "Forearm Flexors, Extensors & Brachioradialis",
    headCountLabel: "3 Functional Compartments",
    summary:
      "Lower-arm musculature transferring force into barbells, dumbbells, and pull-up bars while stabilizing the wrist.",
    primaryJointActions: [
      "Wrist Flexion & Extension",
      "Isometric Grip Hold",
      "Pronated / Neutral Elbow Flexion",
    ],
    shortFunctionalRole: "Stability & Pull · Helps with lifting & grip endurance",
    defaultView: "front",
    visibleViews: ["front", "side", "back"],
    sections: [
      {
        name: "Brachioradialis",
        role: "Upper-forearm elbow flexor maximized during pronated reverse-grip and neutral curls.",
      },
      {
        name: "Forearm Flexors",
        role: "Inner forearm compartment driving wrist curls, deadlift holds, and heavy loaded carries.",
      },
      {
        name: "Forearm Extensors",
        role: "Outer forearm compartment stabilizing wrist alignment during reverse wrist curls and pressing.",
      },
    ],
    keyMovements: [
      {
        action: "Wrist Curls & Reverse Wrist Curls",
        emphasisNote:
          "Balanced flexion and extension training keeps elbow and wrist tendons resilient.",
      },
      {
        action: "Isometric Carries & Dead Hangs",
        emphasisNote: "Farmer's carries and hangs build high-duration crushing grip stamina.",
      },
      {
        action: "Reverse-Grip & Neutral Curls",
        emphasisNote: "Overloads the brachioradialis and outer wrist extensors cleanly.",
      },
    ],
  },
  Core: {
    id: "Core",
    label: "Core & Abdominals",
    shortLabel: "Core",
    anatomicalName: "Rectus Abdominis, Obliques & Transverse Abdominis",
    headCountLabel: "4 Core Layers / Regions",
    summary:
      "Multi-layered trunk cylinder stabilizing spine-to-pelvis alignment, flexing the trunk, and transferring rotational power.",
    primaryJointActions: [
      "Trunk Flexion & Reverse Crunch",
      "Rotation & Lateral Flexion",
      "Spinal Anti-Extension & Bracing",
    ],
    shortFunctionalRole: "Stability · Spine bracing, rotation & force transfer",
    defaultView: "front",
    visibleViews: ["front", "side"],
    sections: [
      {
        name: "Rectus Abdominis — Upper Region",
        role: "Ribcage-to-pelvis spinal flexion trained via cable crunches and decline sit-ups.",
      },
      {
        name: "Rectus Abdominis — Lower Region",
        role: "Pelvis-to-ribcage posterior tilt trained via reverse crunches and hanging leg raises.",
      },
      {
        name: "Obliques (Internal & External)",
        role: "Diagonal waist musculature driving woodchoppers, rotation, and lateral side bends.",
      },
      {
        name: "Transverse Abdominis",
        role: "Deep inner belt stabilizing intra-abdominal pressure during planks, bracing, and Pallof presses.",
      },
    ],
    keyMovements: [
      {
        action: "Ribcage & Pelvic Flexion",
        emphasisNote:
          "Cable crunches target the upper rectus region; hanging leg raises emphasize the lower region.",
      },
      {
        action: "Woodchoppers, Rotation & Side Bends",
        emphasisNote:
          "Diagonal rotational and lateral-flexion patterns recruit internal and external obliques.",
      },
      {
        action: "Planks, Bracing & Pallof Press",
        emphasisNote:
          "Resisting trunk extension and rotation builds deep transverse abdominis bracing.",
      },
    ],
  },
  Back: {
    id: "Back",
    label: "Back (Lats, Traps, Rhomboids & Erectors)",
    shortLabel: "Back",
    anatomicalName: "Latissimus Dorsi, Trapezius, Rhomboids, Teres Major & Erector Spinae",
    headCountLabel: "5 Major Muscle Systems",
    summary:
      "Posterior upper-body pulling engine powering vertical shoulder adduction, horizontal retraction, and spinal posture.",
    primaryJointActions: [
      "Vertical Shoulder Adduction",
      "Horizontal Scapular Retraction",
      "Scapular Elevation/Depression & Spinal Extension",
    ],
    shortFunctionalRole: "Pull · Vertical width, mid-back thickness & posture",
    defaultView: "back",
    visibleViews: ["back", "side", "front"],
    sections: [
      {
        name: "Latissimus Dorsi (Iliac/Lower & Thoracic/Upper Fibers)",
        role: "Iliac/lower fibers bias narrow-grip vertical pulls and pullovers; thoracic/upper fibers bias wide-grip vertical pulls.",
      },
      {
        name: "Trapezius (Upper, Mid & Lower Fibers)",
        role: "Upper traps shrug and rotate upward; mid traps retract on wide rows; lower traps depress and stabilize via Y-raises.",
      },
      {
        name: "Rhomboids (Major & Minor)",
        role: "Deep scapular retractors squeezing shoulder blades together on horizontal rows.",
      },
      {
        name: "Teres Major",
        role: "Upper-lat partner assisting shoulder adduction and extension in wide-grip pulldowns and pull-ups.",
      },
      {
        name: "Erector Spinae",
        role: "Paraspinal columns supporting deadlifts, good mornings, and back extensions.",
      },
    ],
    keyMovements: [
      {
        action: "Narrow vs. Wide Vertical Pulls",
        emphasisNote:
          "Narrow grips and pullovers bias iliac/lower lats; wide grips recruit thoracic/upper lats and teres major.",
      },
      {
        action: "Horizontal Rowing & Shrugs / Y-Raises",
        emphasisNote:
          "Rows load mid-traps and rhomboids; shrugs target upper traps; overhead Y-raises isolate lower traps.",
      },
      {
        action: "Hip Hinges & Back Extensions",
        emphasisNote:
          "Deadlifts, good mornings, and back extensions strengthen the erector spinae along the full spine.",
      },
    ],
  },
  Quads: {
    id: "Quads",
    label: "Quadriceps",
    shortLabel: "Quads",
    anatomicalName: "Quadriceps Femoris",
    headCountLabel: "4 Heads",
    summary:
      "Four-headed anterior thigh group extending the knee in squats, leg presses, and isolated leg extensions.",
    primaryJointActions: ["Knee Extension", "Hip Flexion (Rectus Femoris)"],
    shortFunctionalRole: "Jumping, Sprinting & Lifting · Knee drive & deceleration",
    defaultView: "front",
    visibleViews: ["front", "side"],
    sections: [
      {
        name: "Vastus Lateralis",
        role: "Outer-thigh head generating primary knee-extension torque in squats, leg presses, and extensions.",
      },
      {
        name: "Vastus Medialis (VMO)",
        role: "Teardrop inner-knee head crucial for patellar tracking and terminal knee lockout.",
      },
      {
        name: "Vastus Intermedius",
        role: "Deep central head beneath rectus femoris, working across all knee-extension loads.",
      },
      {
        name: "Rectus Femoris",
        role: "Biarticular central head crossing hip and knee; best isolated via seated leg extensions.",
      },
    ],
    keyMovements: [
      {
        action: "Squats & Leg Presses",
        emphasisNote:
          "Deep knee flexion in squats and leg presses heavily loads vastus lateralis, VMO, and intermedius.",
      },
      {
        action: "Isolated Leg Extensions",
        emphasisNote:
          "Seated leg extensions allow peak rectus femoris shortening alongside all three vasti heads.",
      },
      {
        action: "Unilateral Split-Stance Knee Drive",
        emphasisNote:
          "Bulgarian split squats and lunges build single-leg knee control and VMO stability.",
      },
    ],
  },
  Hamstrings: {
    id: "Hamstrings",
    label: "Hamstrings",
    shortLabel: "Hamstrings",
    anatomicalName: "Posterior Thigh Complex",
    headCountLabel: "2 Functional Biases (4 Heads)",
    summary:
      "Posterior thigh muscles extending the hip in hinges and flexing the knee in seated/lying curls.",
    primaryJointActions: ["Hip Extension (RDLs/SLDLs)", "Knee Flexion (Seated/Lying Curls)"],
    shortFunctionalRole: "Sprinting & Lifting · Hip hinge power & sprint braking",
    defaultView: "back",
    visibleViews: ["back", "side"],
    sections: [
      {
        name: "Hip-Extension Bias (SLDLs / RDLs)",
        role: "Stretches the biarticular biceps femoris long head, semitendinosus, and semimembranosus at the hip.",
      },
      {
        name: "Knee-Flexion Bias (Seated / Lying Leg Curls)",
        role: "Trains knee flexion directly—essential for recruiting the short head of biceps femoris alongside medial hamstrings.",
      },
      {
        name: "Semitendinosus & Semimembranosus",
        role: "Medial posterior thigh muscles supporting high-speed sprint braking and hip-extension force.",
      },
    ],
    keyMovements: [
      {
        action: "Hip Hinge (SLDLs & RDLs)",
        emphasisNote:
          "Loaded hip hinges lengthen the biarticular hamstrings cleanly without excessive knee stress.",
      },
      {
        action: "Knee Flexion (Seated & Lying Leg Curls)",
        emphasisNote:
          "Necessary to train the biceps femoris short head (which does not cross the hip).",
      },
      {
        action: "Eccentric Knee Braking (Nordics)",
        emphasisNote: "Nordic curls build eccentric tolerance across all four hamstring heads.",
      },
    ],
  },
  "Hip Adductors": {
    id: "Hip Adductors",
    label: "Hip Adductors (Inner Thigh)",
    shortLabel: "Adductors",
    anatomicalName: "Adductor Magnus, Longus, Brevis, Pectineus & Gracilis",
    headCountLabel: "5 Inner-Thigh Muscles",
    summary:
      "Inner-thigh group driving hip adduction, cutting stability, pelvic control, and deep-squat hip extension.",
    primaryJointActions: ["Hip Adduction", "Deep-Squat Hip Extension (Adductor Magnus)"],
    shortFunctionalRole: "Cutting, Stability & Squatting · Groin resilience & hip power",
    defaultView: "front",
    visibleViews: ["front"],
    sections: [
      {
        name: "Adductor Magnus",
        role: "Largest inner-thigh muscle assisting hip extension out of deep wide-stance squats and sumo pulls.",
      },
      {
        name: "Adductor Longus & Brevis",
        role: "Primary inner-thigh adductors loaded on hip adduction machines and Copenhagen planks.",
      },
      {
        name: "Pectineus & Gracilis",
        role: "Superficial inner-thigh muscles assisting hip flexion/adduction and lateral cutting control.",
      },
    ],
    keyMovements: [
      {
        action: "Seated Hip Adduction Machine",
        emphasisNote: "Direct isolated hip adduction through a controlled stretch and squeeze.",
      },
      {
        action: "Copenhagen Adductor Plank",
        emphasisNote:
          "High-value isometric/eccentric groin strengthener protecting against cutting strains.",
      },
      {
        action: "Deep Wide-Stance Squats & Sumo Pulls",
        emphasisNote:
          "Deep hip flexion recruits the adductor magnus heavily out of the bottom position.",
      },
    ],
  },
  Glutes: {
    id: "Glutes",
    label: "Glutes & Hip Abductors",
    shortLabel: "Glutes",
    anatomicalName: "Gluteus Maximus, Medius, Minimus & TFL",
    headCountLabel: "4 Hip & Lateral Muscles",
    summary:
      "Primary pelvic and lateral hip powerhouse driving hip extension propulsion, external rotation, and single-leg stability.",
    primaryJointActions: [
      "Hip Extension (Gluteus Maximus)",
      "Hip Abduction & Pelvic Stability (Medius/Minimus/TFL)",
    ],
    shortFunctionalRole: "Sprinting, Jumping & Stability · Lockout & single-leg control",
    defaultView: "back",
    visibleViews: ["back", "side"],
    sections: [
      {
        name: "Gluteus Maximus — Upper Fibers",
        role: "Biased by banded walks and angled kickbacks combining hip extension with external rotation/abduction.",
      },
      {
        name: "Gluteus Maximus — Lower Fibers",
        role: "Biased by deep squats, lunges, RDLs, and hip thrusts driving sagittal hip extension.",
      },
      {
        name: "Gluteus Medius & Minimus",
        role: "Lateral hip abductors trained via cable abductions, side-lying leg raises, and single-leg work.",
      },
      {
        name: "Tensor Fasciae Latae (TFL)",
        role: "Anterior-lateral hip muscle assisting anterior-angled leg raises and hip flexion/abduction.",
      },
    ],
    keyMovements: [
      {
        action: "Squats, Lunges, RDLs & Hip Thrusts",
        emphasisNote:
          "Primary sagittal hip-extension patterns heavily loading lower gluteus maximus fibers.",
      },
      {
        action: "Banded Walks & Angled Kickbacks",
        emphasisNote:
          "Abduction-combined hip extension biases the upper fibers of gluteus maximus.",
      },
      {
        action: "Cable Abductions & Side-Lying / Anterior-Angled Raises",
        emphasisNote:
          "Directly strengthens gluteus medius, minimus, and TFL for clean single-leg pelvis control.",
      },
    ],
  },
  Calves: {
    id: "Calves",
    label: "Calves (Triceps Surae)",
    shortLabel: "Calves",
    anatomicalName: "Gastrocnemius & Soleus",
    headCountLabel: "2 Calf Muscles",
    summary:
      "Posterior lower-leg ankle plantarflexors storing elastic Achilles recoil for sprinting, jumping, and ankle stiffness.",
    primaryJointActions: [
      "Straight-Knee Plantarflexion (Gastrocnemius)",
      "Bent-Knee Plantarflexion (Soleus)",
    ],
    shortFunctionalRole: "Jumping & Sprinting · Push-off & Achilles stability",
    defaultView: "back",
    visibleViews: ["front", "side", "back"],
    sections: [
      {
        name: "Gastrocnemius",
        role: "Two-headed biarticular calf muscle maximally engaged during straight-knee calf raises.",
      },
      {
        name: "Soleus",
        role: "Deep broad lower-calf muscle prioritized when knees are bent (~90°) in seated calf raises.",
      },
    ],
    keyMovements: [
      {
        action: "Straight-Knee Calf Raises",
        emphasisNote: "Standing or leg-press straight-knee raises keep gastrocnemius tension high.",
      },
      {
        action: "Bent-Knee / Seated Calf Raises",
        emphasisNote:
          "Flexing the knee slackens gastrocnemius so mechanical work shifts cleanly onto the soleus.",
      },
      {
        action: "Elastic Ankle Rebound",
        emphasisNote:
          "Box jumps and sprint intervals develop reactive stiffness through the Achilles complex.",
      },
    ],
  },
  "Tibialis / Shins": {
    id: "Tibialis / Shins",
    label: "Tibialis Anterior (Shins)",
    shortLabel: "Shins",
    anatomicalName: "Tibialis Anterior",
    headCountLabel: "Anterior Shin Compartment",
    summary:
      "Anterior shin muscle responsible for ankle dorsiflexion, decelerating foot-slap on impact, and protecting against shin splints.",
    primaryJointActions: ["Ankle Dorsiflexion", "Foot-Strike Deceleration"],
    shortFunctionalRole: "Shin & Knee Resilience · Braking & ankle balance",
    defaultView: "front",
    visibleViews: ["front", "side"],
    sections: [
      {
        name: "Tibialis Anterior",
        role: "Runs along the lateral shin bone; pulls toes upward toward the shin (ankle dorsiflexion) and absorbs impact forces.",
      },
    ],
    keyMovements: [
      {
        action: "Tibialis Raises (Wall or Machine)",
        emphasisNote:
          "Controlled ankle dorsiflexion builds shin endurance and stabilizes patellar/ankle tracking.",
      },
      {
        action: "Sled Backward Drags & Uphill Walking",
        emphasisNote:
          "Coordinates anterior-shin deceleration seamlessly alongside quad-dominant knee extension.",
      },
    ],
  },
};

export function getMuscleAnatomy(filter: string): MuscleAnatomyDetail | null {
  return MUSCLE_ANATOMY_MAP[filter] ?? null;
}
