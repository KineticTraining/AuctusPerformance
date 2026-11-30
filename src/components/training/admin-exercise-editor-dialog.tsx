import { CheckSquare, Loader2, Plus, RotateCcw, Save, Square, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ExerciseOverride } from "@/lib/exercise-overrides";
import type { CustomFilterOptions } from "@/lib/site-config";
import {
  BODY_PART_FILTERS,
  createCustomExerciseId,
  EQUIPMENT_FILTERS,
  EXERCISE_CATEGORIES,
  TRAINING_AGE_GROUPS,
  TRAINING_EXPERIENCE_LEVELS,
  TRAINING_SPORTS,
  type DemandTier,
  type ExerciseEntry,
} from "@/lib/training/types";
import { cn } from "@/lib/utils";
import { ExerciseVisual } from "./exercise-visual";

export function AdminExerciseEditorDialog({
  open,
  mode = "edit",
  exercise,
  hasOverride = false,
  saving = false,
  customImageUrl = null,
  imageBusy = false,
  availableCategories = EXERCISE_CATEGORIES,
  availableLevels = TRAINING_EXPERIENCE_LEVELS,
  availableBodyParts = BODY_PART_FILTERS,
  availableEquipment = EQUIPMENT_FILTERS,
  availableSports = TRAINING_SPORTS,
  availableAgeGroups = TRAINING_AGE_GROUPS,
  onSaveOverride,
  onCreateExercise,
  onDeleteExercise,
  onAddFilterOption,
  onResetOverride,
  onSaveImage,
  onRemoveImage,
  onClose,
}: {
  open?: boolean;
  mode?: "create" | "edit";
  exercise: ExerciseEntry | null;
  hasOverride?: boolean;
  saving?: boolean;
  customImageUrl?: string | null;
  imageBusy?: boolean;
  availableCategories?: readonly string[];
  availableLevels?: readonly string[];
  availableBodyParts?: readonly string[];
  availableEquipment?: readonly string[];
  availableSports?: readonly string[];
  availableAgeGroups?: readonly string[];
  onSaveOverride: (exerciseId: string, override: ExerciseOverride) => Promise<void> | void;
  onCreateExercise?: (exercise: ExerciseEntry) => Promise<void> | void;
  onDeleteExercise?: (exerciseId: string) => Promise<void> | void;
  onAddFilterOption?: (bucket: keyof CustomFilterOptions, value: string) => Promise<void> | void;
  onResetOverride?: (exerciseId: string) => Promise<void> | void;
  onSaveImage?: (exerciseId: string, imageDataUrl: string) => Promise<void> | void;
  onRemoveImage?: (exerciseId: string) => Promise<void> | void;
  onClose: () => void;
}) {
  const isCreateMode = mode === "create";
  const isDialogOpen = open !== undefined ? open : Boolean(exercise || isCreateMode);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(
    availableCategories[0] ?? EXERCISE_CATEGORIES[0],
  );
  const [difficulty, setDifficulty] = useState<string>("Intermediate");
  const [demandTier, setDemandTier] = useState<DemandTier>("compound");
  const [movementPattern, setMovementPattern] = useState("Controlled Strength Pattern");
  const [purpose, setPurpose] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [primaryMusclesText, setPrimaryMusclesText] = useState("");
  const [secondaryMusclesText, setSecondaryMusclesText] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [prescriptionNote, setPrescriptionNote] = useState("");
  const [customSets, setCustomSets] = useState("");
  const [customReps, setCustomReps] = useState("");
  const [customRpe, setCustomRpe] = useState("");
  const [customProgressionRule, setCustomProgressionRule] = useState("");
  const [customProgressionPathwayText, setCustomProgressionPathwayText] = useState("");
  const [equipment, setEquipment] = useState<string[]>([]);
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [sports, setSports] = useState<string[]>([]);
  const [ageGroups, setAgeGroups] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    if (isCreateMode) {
      setName("");
      setCategory(availableCategories[0] ?? EXERCISE_CATEGORIES[0]);
      setDifficulty(availableLevels[1] ?? "Intermediate");
      setDemandTier("compound");
      setMovementPattern("Controlled Strength");
      setPurpose("");
      setStepsText(
        "Set athletic stance and brace core.\nMove smoothly through full range of motion.",
      );
      setPrimaryMusclesText("Quadriceps");
      setSecondaryMusclesText("Core stabilizers");
      setTagsText("");
      setPrescriptionNote("");
      setCustomSets("");
      setCustomReps("");
      setCustomRpe("");
      setCustomProgressionRule("");
      setCustomProgressionPathwayText("");
      setEquipment([availableEquipment[0] ?? EQUIPMENT_FILTERS[0]]);
      setBodyParts([availableBodyParts[0] ?? BODY_PART_FILTERS[0]]);
      setSports([availableSports[0] ?? TRAINING_SPORTS[0]]);
      setAgeGroups([...availableAgeGroups]);
      return;
    }

    if (!exercise) return;
    setName(exercise.name);
    setCategory(exercise.category);
    setDifficulty(exercise.difficulty);
    setDemandTier(exercise.demandTier);
    setMovementPattern(exercise.movementPattern);
    setPurpose(exercise.purpose);
    setStepsText(exercise.steps.join("\n"));
    setPrimaryMusclesText(exercise.primaryMuscles.join(", "));
    setSecondaryMusclesText(exercise.secondaryMuscles.join(", "));
    setTagsText((exercise.tags ?? []).join(", "));
    setPrescriptionNote(exercise.prescriptionNote ?? "");
    setCustomSets(exercise.customSets ?? "");
    setCustomReps(exercise.customReps ?? "");
    setCustomRpe(exercise.customRpe ?? "");
    setCustomProgressionRule(exercise.customProgressionRule ?? "");
    setCustomProgressionPathwayText((exercise.customProgressionPathway ?? []).join("\n"));
    setEquipment([...exercise.equipment]);
    setBodyParts([...exercise.bodyParts]);
    setSports([...exercise.sports]);
    setAgeGroups(
      exercise.ageGroups && exercise.ageGroups.length > 0
        ? [...exercise.ageGroups]
        : [...availableAgeGroups],
    );
  }, [
    isCreateMode,
    exercise,
    availableCategories,
    availableLevels,
    availableEquipment,
    availableBodyParts,
    availableSports,
    availableAgeGroups,
  ]);

  function toggleArrayValue(list: string[], value: string, setter: (next: string[]) => void) {
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanSteps = stepsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const cleanPrimary = primaryMusclesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanSecondary = secondaryMusclesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanTags = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanPathway = customProgressionPathwayText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    if (isCreateMode) {
      if (!onCreateExercise || !name.trim()) return;
      const newEntry: ExerciseEntry = {
        id: createCustomExerciseId(name.trim()),
        name: name.trim(),
        category: category || EXERCISE_CATEGORIES[0],
        subcategory: "Custom Added",
        equipment:
          equipment.length > 0 ? equipment : [availableEquipment[0] ?? EQUIPMENT_FILTERS[0]],
        bodyParts:
          bodyParts.length > 0 ? bodyParts : [availableBodyParts[0] ?? BODY_PART_FILTERS[0]],
        primaryMuscles: cleanPrimary.length > 0 ? cleanPrimary : ["Target Muscle"],
        secondaryMuscles: cleanSecondary,
        movementPattern: movementPattern.trim() || "Custom Pattern",
        difficulty: difficulty || "Intermediate",
        demandTier,
        sports: sports.length > 0 ? sports : [availableSports[0] ?? TRAINING_SPORTS[0]],
        ageGroups: ageGroups.length > 0 ? ageGroups : [...availableAgeGroups],
        purpose: purpose.trim() || `${name.trim()} — strength and movement quality exercise.`,
        steps:
          cleanSteps.length > 0
            ? cleanSteps
            : ["Establish clean posture and full-range control on every rep."],
        pairings: [],
        image: "/images/exercises/hack-squat.jpg",
        ...(cleanTags.length > 0 ? { tags: cleanTags } : {}),
        ...(prescriptionNote.trim() ? { prescriptionNote: prescriptionNote.trim() } : {}),
        ...(customSets.trim() ? { customSets: customSets.trim() } : {}),
        ...(customReps.trim() ? { customReps: customReps.trim() } : {}),
        ...(customRpe.trim() ? { customRpe: customRpe.trim() } : {}),
        ...(customProgressionRule.trim()
          ? { customProgressionRule: customProgressionRule.trim() }
          : {}),
        ...(cleanPathway.length > 0 ? { customProgressionPathway: cleanPathway } : {}),
      };
      await onCreateExercise(newEntry);
      onClose();
      return;
    }

    if (!exercise) return;
    const payload: ExerciseOverride = {
      name: name.trim() || exercise.name,
      category,
      difficulty,
      movementPattern: movementPattern.trim() || exercise.movementPattern,
      purpose: purpose.trim() || exercise.purpose,
      steps: cleanSteps.length > 0 ? cleanSteps : exercise.steps,
      primaryMuscles: cleanPrimary.length > 0 ? cleanPrimary : exercise.primaryMuscles,
      secondaryMuscles: cleanSecondary,
      equipment,
      bodyParts,
      sports,
      ageGroups,
      tags: cleanTags,
      prescriptionNote: prescriptionNote.trim(),
      customSets: customSets.trim(),
      customReps: customReps.trim(),
      customRpe: customRpe.trim(),
      customProgressionRule: customProgressionRule.trim(),
      customProgressionPathway: cleanPathway,
    };

    await onSaveOverride(exercise.id, payload);
    onClose();
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto bg-surface p-5 sm:p-7">
        {(isCreateMode || exercise) && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <DialogHeader className="pr-8 text-left">
              <p className="eyebrow text-brand-amber">Admin Exercise Editor</p>
              <DialogTitle className="text-display mt-1 text-2xl text-foreground">
                {isCreateMode ? "Add New Exercise" : `Edit Exercise — ${exercise?.name ?? ""}`}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Apply or remove filters (age, sport, gear, muscle, level), edit instructions, or add
                new filter options. Saved changes apply live across the catalog.
              </DialogDescription>
            </DialogHeader>

            {/* Core Identity & Category */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="admin-ex-name">Exercise Name</Label>
                <Input
                  id="admin-ex-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Landmine Rotational Press"
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Movement Pattern Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Experience Level</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableLevels.map((lvl) => (
                      <SelectItem key={lvl} value={lvl}>
                        {lvl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {isCreateMode && (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Training Demand Profile (for Smart Prescriptions)</Label>
                  <Select value={demandTier} onValueChange={(v) => setDemandTier(v as DemandTier)}>
                    <SelectTrigger className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high_cns">Primary Compound / High CNS</SelectItem>
                      <SelectItem value="compound">Standard Compound Lift</SelectItem>
                      <SelectItem value="accessory">Targeted Isolation / Accessory</SelectItem>
                      <SelectItem value="power_plyo">Power / Plyometric</SelectItem>
                      <SelectItem value="saq_conditioning">SAQ / Conditioning</SelectItem>
                      <SelectItem value="mobility_prehab">Mobility / Prehab</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="admin-ex-pattern">Movement Pattern Cue</Label>
                <Input
                  id="admin-ex-pattern"
                  value={movementPattern}
                  onChange={(e) => setMovementPattern(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-ex-tags">Custom Tags (comma-separated)</Label>
                <Input
                  id="admin-ex-tags"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="e.g., Knee-friendly, Unilateral"
                  className="bg-background"
                />
              </div>
            </div>

            {/* Filter Tag Toggles + Inline Add Custom Filter */}
            <div className="space-y-4 rounded-xl border border-border/80 bg-background/50 p-4">
              <FilterChipToggleGroup
                label="Muscle Group Filters"
                options={availableBodyParts}
                selected={bodyParts}
                onToggle={(val) => toggleArrayValue(bodyParts, val, setBodyParts)}
                {...(onAddFilterOption
                  ? {
                      onAddOption: async (newVal) => {
                        await onAddFilterOption("bodyParts", newVal);
                        if (!bodyParts.includes(newVal)) setBodyParts((p) => [...p, newVal]);
                      },
                    }
                  : {})}
              />
              <FilterChipToggleGroup
                label="Equipment / Gear Filters"
                options={availableEquipment}
                selected={equipment}
                onToggle={(val) => toggleArrayValue(equipment, val, setEquipment)}
                {...(onAddFilterOption
                  ? {
                      onAddOption: async (newVal) => {
                        await onAddFilterOption("equipment", newVal);
                        if (!equipment.includes(newVal)) setEquipment((p) => [...p, newVal]);
                      },
                    }
                  : {})}
              />
              <FilterChipToggleGroup
                label="Sport Filters"
                options={availableSports}
                selected={sports}
                onToggle={(val) => toggleArrayValue(sports, val, setSports)}
                {...(onAddFilterOption
                  ? {
                      onAddOption: async (newVal) => {
                        await onAddFilterOption("sports", newVal);
                        if (!sports.includes(newVal)) setSports((p) => [...p, newVal]);
                      },
                    }
                  : {})}
              />
              <FilterChipToggleGroup
                label="Age Group Filters"
                options={availableAgeGroups}
                selected={ageGroups}
                onToggle={(val) => toggleArrayValue(ageGroups, val, setAgeGroups)}
                {...(onAddFilterOption
                  ? {
                      onAddOption: async (newVal) => {
                        await onAddFilterOption("ageGroups", newVal);
                        if (!ageGroups.includes(newVal)) setAgeGroups((p) => [...p, newVal]);
                      },
                    }
                  : {})}
              />
            </div>

            {/* Content & Coaching Cues */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-ex-purpose">Purpose</Label>
                <Textarea
                  id="admin-ex-purpose"
                  rows={2}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Key biomechanical benefit and target stimulus..."
                  required={isCreateMode}
                  className="bg-background text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-ex-steps">Execution Cues (one step per line)</Label>
                <Textarea
                  id="admin-ex-steps"
                  rows={4}
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  className="bg-background text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-ex-primary">Primary Muscles (comma-separated)</Label>
                  <Input
                    id="admin-ex-primary"
                    value={primaryMusclesText}
                    onChange={(e) => setPrimaryMusclesText(e.target.value)}
                    className="bg-background text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-ex-secondary">Secondary Muscles (comma-separated)</Label>
                  <Input
                    id="admin-ex-secondary"
                    value={secondaryMusclesText}
                    onChange={(e) => setSecondaryMusclesText(e.target.value)}
                    className="bg-background text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-ex-rx-note">
                  Custom Prescription / Coaching Note (optional)
                </Label>
                <Input
                  id="admin-ex-rx-note"
                  value={prescriptionNote}
                  onChange={(e) => setPrescriptionNote(e.target.value)}
                  placeholder="Optional custom tempo, rest, or coaching note..."
                  className="bg-background text-sm"
                />
              </div>

              <div className="space-y-3 rounded-xl border border-border/80 bg-background/50 p-4">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                  Optional Sets, Reps, RPE &amp; Gradual Progression (Left blank unless entered)
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-ex-sets" className="text-xs">
                      Sets (optional)
                    </Label>
                    <Input
                      id="admin-ex-sets"
                      value={customSets}
                      onChange={(e) => setCustomSets(e.target.value)}
                      placeholder="e.g., 3"
                      className="bg-surface text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-ex-reps" className="text-xs">
                      Rep Range (optional)
                    </Label>
                    <Input
                      id="admin-ex-reps"
                      value={customReps}
                      onChange={(e) => setCustomReps(e.target.value)}
                      placeholder="e.g., 6–10 reps"
                      className="bg-surface text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-ex-rpe" className="text-xs">
                      RPE Target (optional)
                    </Label>
                    <Input
                      id="admin-ex-rpe"
                      value={customRpe}
                      onChange={(e) => setCustomRpe(e.target.value)}
                      placeholder="e.g., RPE 7–8"
                      className="bg-surface text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-ex-prog-rule" className="text-xs">
                    Gradual Progression Rule (optional)
                  </Label>
                  <Textarea
                    id="admin-ex-prog-rule"
                    rows={2}
                    value={customProgressionRule}
                    onChange={(e) => setCustomProgressionRule(e.target.value)}
                    placeholder="Override the progression guidance shown inside See more..."
                    className="bg-surface text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-ex-prog-steps" className="text-xs">
                    Gradual Progression Steps (one step per line, optional)
                  </Label>
                  <Textarea
                    id="admin-ex-prog-steps"
                    rows={3}
                    value={customProgressionPathwayText}
                    onChange={(e) => setCustomProgressionPathwayText(e.target.value)}
                    placeholder={
                      "Bodyweight Split Squat\nDumbbell Split Squat\nBulgarian Split Squat"
                    }
                    className="bg-surface text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Visual Uploader in Edit Mode */}
            {!isCreateMode && exercise && (onSaveImage || customImageUrl) && (
              <div className="rounded-xl border border-border/80 bg-background/50 p-4">
                <p className="mb-2 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                  Exercise Demonstration Image
                </p>
                <ExerciseVisual
                  exerciseId={exercise.id}
                  name={name || exercise.name}
                  customImageUrl={customImageUrl}
                  isAdmin
                  saving={imageBusy}
                  {...(onSaveImage ? { onSaveImage } : {})}
                  {...(onRemoveImage ? { onRemoveImage } : {})}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {!isCreateMode && exercise && hasOverride && onResetOverride && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={saving}
                    onClick={async () => {
                      await onResetOverride(exercise.id);
                      onClose();
                    }}
                    className="gap-1.5 text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Reset Override
                  </Button>
                )}

                {!isCreateMode &&
                  exercise &&
                  onDeleteExercise &&
                  (confirmDelete ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={saving}
                      onClick={async () => {
                        await onDeleteExercise(exercise.id);
                        onClose();
                      }}
                      className="gap-1.5"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Confirm Remove Exercise
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={saving}
                      onClick={() => setConfirmDelete(true)}
                      className="gap-1.5 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Remove Exercise
                    </Button>
                  ))}
              </div>

              <div className="flex items-center gap-2.5">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" variant="hero" disabled={saving} className="gap-1.5">
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : isCreateMode ? (
                    <Plus className="size-4" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  {isCreateMode ? "Create Exercise" : "Save Exercise Changes"}
                </Button>
              </div>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function FilterChipToggleGroup({
  label,
  options,
  selected,
  onToggle,
  onAddOption,
}: {
  label: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
  onAddOption?: (newValue: string) => Promise<void> | void;
}) {
  const [draftOption, setDraftOption] = useState("");
  const [adding, setAdding] = useState(false);

  async function handleAdd() {
    const clean = draftOption.trim();
    if (!clean || !onAddOption) return;
    setAdding(true);
    try {
      await onAddOption(clean);
      setDraftOption("");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
          {label} ({selected.length} active)
        </p>
        {onAddOption && (
          <div className="flex items-center gap-1">
            <Input
              value={draftOption}
              onChange={(e) => setDraftOption(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleAdd();
                }
              }}
              placeholder="Add option..."
              className="h-7 w-36 bg-surface text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={adding || !draftOption.trim()}
              onClick={() => void handleAdd()}
              className="h-7 px-2 text-xs"
            >
              + Add
            </Button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(opt)}
              className={cn(
                "inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors",
                active
                  ? "border-[#F97316] bg-[#F97316]/15 text-foreground"
                  : "border-border/80 bg-surface text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? (
                <CheckSquare className="size-3.5 text-[#F97316]" aria-hidden="true" />
              ) : (
                <Square className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
