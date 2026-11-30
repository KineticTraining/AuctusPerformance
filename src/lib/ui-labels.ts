export interface UiLabelDefinition {
  key: UiLabelKey;
  section: "Navigation & Tabs" | "Training Controls" | "Home & Ecosystem";
  label: string;
  defaultValue: string;
}

export const DEFAULT_UI_LABELS = {
  "tab.muscleMap": "Muscle Map (Find exercises that match your goals)",
  "tab.exercises": "Exercises",
  "tab.aiVideo": "AI Video",
  "training.recommendationsTab":
    "Exercise Recommendations (choose the right exercises for your goals)",
  "training.tryDemo": "Try Demo",
  "training.session": "Session",
  "training.filters": "Filters",
  "training.ageFilter": "Age",
  "training.searchPlaceholder": "Search exercise...",
  "training.muscleBreakdownEyebrow": "Muscle Breakdown",
  "training.recommendedEyebrow": "Recommended",
  "training.seeMore": "See more →",
  "training.seeAllExercises": "Exercises",
  "training.intensityGuideTitle": "Age Intensity Guide",
  "training.wizardTitle": "Choose the right exercises for your goals",
  "training.wizardCta": "Generate My Exercise Plan",
  "nav.training": "Training",
  "nav.nutrition": "Nutrition",
  "nav.articles": "Latest Science",
  "nav.aiVideo": "AI Video",
  "nav.plans": "Plans",
  "home.heroTitle": "Understand the science behind athletics and health—",
  "home.heroAccent": "without wasting time.",
  "home.heroSubtitle":
    "Evidence-based training progressions, verified micronutrient data, latest sports science, and objective AI video feedback on your movement mechanics.",
  "home.heroCtaPrimary": "Explore 139 Exercises",
  "home.heroCtaSecondary": "AI Movement Review",
} as const;

export type UiLabelKey = keyof typeof DEFAULT_UI_LABELS;

export const UI_LABEL_DEFINITIONS: UiLabelDefinition[] = [
  {
    key: "tab.muscleMap",
    section: "Navigation & Tabs",
    label: "Training Tab 1",
    defaultValue: DEFAULT_UI_LABELS["tab.muscleMap"],
  },
  {
    key: "tab.exercises",
    section: "Navigation & Tabs",
    label: "Training Tab 2",
    defaultValue: DEFAULT_UI_LABELS["tab.exercises"],
  },
  {
    key: "tab.aiVideo",
    section: "Navigation & Tabs",
    label: "Training Tab 3",
    defaultValue: DEFAULT_UI_LABELS["tab.aiVideo"],
  },
  {
    key: "nav.training",
    section: "Navigation & Tabs",
    label: "Top Nav: Training",
    defaultValue: DEFAULT_UI_LABELS["nav.training"],
  },
  {
    key: "nav.nutrition",
    section: "Navigation & Tabs",
    label: "Top Nav: Nutrition",
    defaultValue: DEFAULT_UI_LABELS["nav.nutrition"],
  },
  {
    key: "nav.articles",
    section: "Navigation & Tabs",
    label: "Top Nav: Latest Science",
    defaultValue: DEFAULT_UI_LABELS["nav.articles"],
  },
  {
    key: "nav.aiVideo",
    section: "Navigation & Tabs",
    label: "Top Nav: AI Video",
    defaultValue: DEFAULT_UI_LABELS["nav.aiVideo"],
  },
  {
    key: "nav.plans",
    section: "Navigation & Tabs",
    label: "Top Nav: Plans",
    defaultValue: DEFAULT_UI_LABELS["nav.plans"],
  },
  {
    key: "training.recommendationsTab",
    section: "Training Controls",
    label: "Recommendations Mode Tab",
    defaultValue: DEFAULT_UI_LABELS["training.recommendationsTab"],
  },
  {
    key: "training.muscleBreakdownEyebrow",
    section: "Training Controls",
    label: "Muscle Breakdown Title",
    defaultValue: DEFAULT_UI_LABELS["training.muscleBreakdownEyebrow"],
  },
  {
    key: "training.intensityGuideTitle",
    section: "Training Controls",
    label: "Age Intensity Guide Title",
    defaultValue: DEFAULT_UI_LABELS["training.intensityGuideTitle"],
  },
  {
    key: "training.recommendedEyebrow",
    section: "Training Controls",
    label: "Side Panel Eyebrow",
    defaultValue: DEFAULT_UI_LABELS["training.recommendedEyebrow"],
  },
  {
    key: "training.filters",
    section: "Training Controls",
    label: "Filters Toggle Label",
    defaultValue: DEFAULT_UI_LABELS["training.filters"],
  },
  {
    key: "training.ageFilter",
    section: "Training Controls",
    label: "Age Filter Label",
    defaultValue: DEFAULT_UI_LABELS["training.ageFilter"],
  },
  {
    key: "training.searchPlaceholder",
    section: "Training Controls",
    label: "Exercise Search Placeholder",
    defaultValue: DEFAULT_UI_LABELS["training.searchPlaceholder"],
  },
  {
    key: "training.seeMore",
    section: "Training Controls",
    label: "Exercise Detail Link Text",
    defaultValue: DEFAULT_UI_LABELS["training.seeMore"],
  },
  {
    key: "training.seeAllExercises",
    section: "Training Controls",
    label: "Bottom Library Drawer Title",
    defaultValue: DEFAULT_UI_LABELS["training.seeAllExercises"],
  },
  {
    key: "training.tryDemo",
    section: "Training Controls",
    label: "Try Demo Button",
    defaultValue: DEFAULT_UI_LABELS["training.tryDemo"],
  },
  {
    key: "training.session",
    section: "Training Controls",
    label: "Session Button",
    defaultValue: DEFAULT_UI_LABELS["training.session"],
  },
  {
    key: "training.wizardTitle",
    section: "Training Controls",
    label: "Wizard Heading",
    defaultValue: DEFAULT_UI_LABELS["training.wizardTitle"],
  },
  {
    key: "training.wizardCta",
    section: "Training Controls",
    label: "Wizard Action Button",
    defaultValue: DEFAULT_UI_LABELS["training.wizardCta"],
  },
  {
    key: "home.heroTitle",
    section: "Home & Ecosystem",
    label: "Home Hero Headline",
    defaultValue: DEFAULT_UI_LABELS["home.heroTitle"],
  },
  {
    key: "home.heroAccent",
    section: "Home & Ecosystem",
    label: "Home Hero Accent Line",
    defaultValue: DEFAULT_UI_LABELS["home.heroAccent"],
  },
  {
    key: "home.heroSubtitle",
    section: "Home & Ecosystem",
    label: "Home Hero Subtitle",
    defaultValue: DEFAULT_UI_LABELS["home.heroSubtitle"],
  },
  {
    key: "home.heroCtaPrimary",
    section: "Home & Ecosystem",
    label: "Home Primary Button",
    defaultValue: DEFAULT_UI_LABELS["home.heroCtaPrimary"],
  },
  {
    key: "home.heroCtaSecondary",
    section: "Home & Ecosystem",
    label: "Home Secondary Button",
    defaultValue: DEFAULT_UI_LABELS["home.heroCtaSecondary"],
  },
];

export function resolveUiLabel(
  overrides: Record<string, string> | undefined,
  key: UiLabelKey,
): string {
  const custom = overrides?.[key]?.trim();
  return custom ? custom : DEFAULT_UI_LABELS[key];
}
