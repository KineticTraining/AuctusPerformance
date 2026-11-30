import {
  Check,
  Gauge,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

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
import { Textarea } from "@/components/ui/textarea";
import {
  resolveFilterGuidance,
  type CustomFilterOptions,
  type FilterGuidanceEntry,
  type FilterGuidanceMap,
} from "@/lib/site-config";
import {
  BODY_PART_FILTERS,
  EQUIPMENT_FILTERS,
  EXERCISE_CATEGORIES,
  TRAINING_AGE_GROUPS,
  TRAINING_EXPERIENCE_LEVELS,
  TRAINING_SPORTS,
} from "@/lib/training/types";
import { DEFAULT_UI_LABELS, UI_LABEL_DEFINITIONS, type UiLabelKey } from "@/lib/ui-labels";
import { cn } from "@/lib/utils";

type SiteEditorTab = "filters" | "labels" | "guidance";

const FILTER_BUCKETS: Array<{
  key: keyof CustomFilterOptions;
  label: string;
  builtIn: readonly string[];
}> = [
  { key: "ageGroups", label: "Age Groups", builtIn: TRAINING_AGE_GROUPS },
  { key: "sports", label: "Sports", builtIn: TRAINING_SPORTS },
  { key: "equipment", label: "Equipment / Gear", builtIn: EQUIPMENT_FILTERS },
  { key: "bodyParts", label: "Muscles / Body Parts", builtIn: BODY_PART_FILTERS },
  { key: "levels", label: "Experience Levels", builtIn: TRAINING_EXPERIENCE_LEVELS },
  { key: "categories", label: "Movement Patterns", builtIn: EXERCISE_CATEGORIES },
];

export function AdminSiteEditorPanel({
  customFilters,
  uiLabels,
  filterGuidance = {},
  storageBackend = "local",
  saving = false,
  onSaveCustomFilters,
  onSaveUiLabels,
  onSaveFilterGuidance,
  onDone,
}: {
  customFilters: CustomFilterOptions;
  uiLabels: Record<string, string>;
  filterGuidance?: FilterGuidanceMap | undefined;
  storageBackend?: ("supabase" | "local") | undefined;
  saving?: boolean | undefined;
  onSaveCustomFilters: (next: CustomFilterOptions) => Promise<void>;
  onSaveUiLabels: (next: Record<string, string>) => Promise<void>;
  onSaveFilterGuidance?: ((next: FilterGuidanceMap) => Promise<void>) | undefined;
  onDone?: (() => void) | undefined;
}) {
  const [activeTab, setActiveTab] = useState<SiteEditorTab>("filters");
  const [draftFilters, setDraftFilters] = useState<CustomFilterOptions>(customFilters);
  const [newInputs, setNewInputs] = useState<Record<keyof CustomFilterOptions, string>>({
    ageGroups: "",
    sports: "",
    equipment: "",
    bodyParts: "",
    levels: "",
    categories: "",
  });
  const [draftLabels, setDraftLabels] = useState<Record<string, string>>(uiLabels);
  const [labelSearch, setLabelSearch] = useState("");

  const allAgeGroups = Array.from(new Set([...TRAINING_AGE_GROUPS, ...draftFilters.ageGroups]));
  const guidanceKeys = ["filterPopup", ...allAgeGroups];
  const [selectedGuidanceAge, setSelectedGuidanceAge] = useState<string>("filterPopup");
  const [draftGuidanceMap, setDraftGuidanceMap] = useState<FilterGuidanceMap>(filterGuidance);

  useEffect(() => {
    setDraftFilters(customFilters);
  }, [customFilters]);

  useEffect(() => {
    setDraftLabels(uiLabels);
  }, [uiLabels]);

  useEffect(() => {
    setDraftGuidanceMap(filterGuidance);
  }, [filterGuidance]);

  useEffect(() => {
    if (!selectedGuidanceAge && allAgeGroups.length > 0) {
      setSelectedGuidanceAge(allAgeGroups[0]!);
    }
  }, [allAgeGroups, selectedGuidanceAge]);

  async function handleAddFilterOption(bucket: keyof CustomFilterOptions) {
    const val = newInputs[bucket].trim();
    if (!val) return;
    const existingCustom = draftFilters[bucket];
    if (existingCustom.includes(val)) {
      setNewInputs((prev) => ({ ...prev, [bucket]: "" }));
      return;
    }
    const next: CustomFilterOptions = {
      ...draftFilters,
      [bucket]: [...existingCustom, val],
    };
    setDraftFilters(next);
    setNewInputs((prev) => ({ ...prev, [bucket]: "" }));
    await onSaveCustomFilters(next);
  }

  async function handleRemoveFilterOption(bucket: keyof CustomFilterOptions, val: string) {
    const next: CustomFilterOptions = {
      ...draftFilters,
      [bucket]: draftFilters[bucket].filter((item) => item !== val),
    };
    setDraftFilters(next);
    await onSaveCustomFilters(next);
  }

  async function handleSaveLabels() {
    await onSaveUiLabels(draftLabels);
    onDone?.();
  }

  async function handleResetAllLabels() {
    setDraftLabels({});
    await onSaveUiLabels({});
  }

  const currentGuidanceResolved = resolveFilterGuidance(draftGuidanceMap, selectedGuidanceAge);
  const currentGuidanceDraft = draftGuidanceMap[selectedGuidanceAge] ?? {};

  function updateCurrentGuidance(patch: Partial<FilterGuidanceEntry>) {
    setDraftGuidanceMap((prev) => ({
      ...prev,
      [selectedGuidanceAge]: {
        ...(prev[selectedGuidanceAge] ?? {}),
        ...patch,
      },
    }));
  }

  async function handleSaveAllGuidance() {
    if (!onSaveFilterGuidance) return;
    await onSaveFilterGuidance(draftGuidanceMap);
    onDone?.();
  }

  const filteredLabels = UI_LABEL_DEFINITIONS.filter((def) => {
    const q = labelSearch.trim().toLowerCase();
    if (!q) return true;
    const current = draftLabels[def.key] ?? def.defaultValue;
    return (
      def.label.toLowerCase().includes(q) ||
      def.section.toLowerCase().includes(q) ||
      def.defaultValue.toLowerCase().includes(q) ||
      current.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Admin site configuration sections"
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-background/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "filters"}
            onClick={() => setActiveTab("filters")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeTab === "filters"
                ? "bg-[#F97316] text-white"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            Filter Options
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "guidance"}
            onClick={() => setActiveTab("guidance")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeTab === "guidance"
                ? "bg-[#F97316] text-white"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Gauge className="size-3.5" aria-hidden="true" />
            Filter Info &amp; Guidance
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "labels"}
            onClick={() => setActiveTab("labels")}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeTab === "labels"
                ? "bg-[#F97316] text-white"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Tag className="size-3.5" aria-hidden="true" />
            UI Labels &amp; Copy
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">
          <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
          {storageBackend === "supabase" ? "Persisted in Supabase" : "Persisted to Server Store"}
        </span>
      </div>

      {activeTab === "filters" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {FILTER_BUCKETS.map((bucket) => {
            const customValues = draftFilters[bucket.key];
            return (
              <div
                key={bucket.key}
                className="rounded-xl border border-border/80 bg-background/50 p-3.5"
              >
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                  {bucket.label}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {bucket.builtIn.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-border/60 bg-surface px-2 py-0.5 text-[0.7rem] text-muted-foreground"
                    >
                      {item}
                    </span>
                  ))}
                  {customValues.map((item) => (
                    <button
                      key={item}
                      type="button"
                      disabled={saving}
                      onClick={() => void handleRemoveFilterOption(bucket.key, item)}
                      title="Click to remove custom option"
                      className="inline-flex items-center gap-1 rounded-md border border-[#F97316]/60 bg-[#F97316]/15 px-2 py-0.5 text-[0.7rem] font-medium text-foreground hover:border-destructive hover:text-destructive"
                    >
                      <span>{item}</span>
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <Input
                    value={newInputs[bucket.key]}
                    onChange={(e) =>
                      setNewInputs((prev) => ({ ...prev, [bucket.key]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleAddFilterOption(bucket.key);
                      }
                    }}
                    placeholder={`Add custom ${bucket.label.toLowerCase()}...`}
                    className="h-8 bg-surface text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={saving || !newInputs[bucket.key].trim()}
                    onClick={() => void handleAddFilterOption(bucket.key)}
                    className="h-8 shrink-0 gap-1 px-2.5 text-xs"
                  >
                    <Plus className="size-3" aria-hidden="true" />
                    Add
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "guidance" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
            <div>
              <p className="eyebrow text-[#FB923C]">Filter Guidance &amp; Intensity Rules</p>
              <p className="text-xs text-muted-foreground">
                Customize pop-up guidance, load rules, and effort ranges. Effort/RPE fields stay
                blank by default for manual entry.
              </p>
            </div>
            {onSaveFilterGuidance && (
              <Button
                type="button"
                variant="hero"
                size="sm"
                disabled={saving}
                onClick={() => void handleSaveAllGuidance()}
                className="gap-1.5 text-xs"
              >
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-3.5" aria-hidden="true" />
                )}
                Save All Guidance
              </Button>
            )}
          </div>

          {/* Guidance Profile Selector (Filter Info Pop-Up + Age Profiles) */}
          <div className="flex flex-wrap gap-1.5">
            {guidanceKeys.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedGuidanceAge(key)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  selectedGuidanceAge === key
                    ? "border-[#F97316] bg-[#F97316] text-white"
                    : "border-border bg-background/60 text-muted-foreground hover:text-foreground",
                )}
              >
                {key === "filterPopup" ? "Filter Info Pop-Up" : key}
              </button>
            ))}
          </div>

          {selectedGuidanceAge && (
            <div className="space-y-4 rounded-xl border border-border/80 bg-background/50 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#FB923C]">
                  Editing:{" "}
                  {selectedGuidanceAge === "filterPopup"
                    ? "Filter Info Pop-Up Dialog"
                    : selectedGuidanceAge}
                </span>
                <span className="font-mono text-[0.65rem] text-muted-foreground">
                  {selectedGuidanceAge === "filterPopup"
                    ? "Two-Filter Help Pop-Up"
                    : `Badge: ${currentGuidanceResolved.badge}`}
                </span>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="tab-guidance-effort" className="text-xs">
                    Target Effort (RPE / Recommended Reps)
                  </Label>
                  <Input
                    id="tab-guidance-effort"
                    value={currentGuidanceDraft.targetEffort ?? currentGuidanceResolved.rpeTarget}
                    onChange={(e) => updateCurrentGuidance({ targetEffort: e.target.value })}
                    placeholder="Leave blank for manual entry (e.g., RPE 7–8 · 6–10 reps)"
                    className="text-xs"
                  />
                  <p className="font-mono text-[0.62rem] text-muted-foreground">
                    No auto-generated RPE: left blank for manual coach/athlete entry unless
                    explicitly written here.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tab-guidance-load" className="text-xs">
                    {selectedGuidanceAge === "filterPopup"
                      ? "Equipment Level Explanation"
                      : "Relative Load"}
                  </Label>
                  <Input
                    id="tab-guidance-load"
                    value={
                      selectedGuidanceAge === "filterPopup"
                        ? (currentGuidanceDraft.relativeLoad ??
                          "Select available gear (Barbell, DB/KB, Machines & Cables, or Bodyweight) to keep exercises practical for your setting.")
                        : (currentGuidanceDraft.relativeLoad ??
                          currentGuidanceResolved.relativeLoad)
                    }
                    onChange={(e) => updateCurrentGuidance({ relativeLoad: e.target.value })}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tab-guidance-recovery" className="text-xs">
                    {selectedGuidanceAge === "filterPopup"
                      ? "Purpose Filter Explanation"
                      : "Recovery Pacing"}
                  </Label>
                  <Input
                    id="tab-guidance-recovery"
                    value={
                      selectedGuidanceAge === "filterPopup"
                        ? (currentGuidanceDraft.recoveryPacing ??
                          "Choose a sport (Basketball, Soccer, Track, Swimming, etc.) or exercise-driven care goal (Tendonitis, Joint Pain/Mobility, Strength, Speed, Stability).")
                        : (currentGuidanceDraft.recoveryPacing ??
                          currentGuidanceResolved.recoveryPacing)
                    }
                    onChange={(e) => updateCurrentGuidance({ recoveryPacing: e.target.value })}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tab-guidance-progression" className="text-xs">
                    {selectedGuidanceAge === "filterPopup"
                      ? "Progression Note in Filter Pop-Up"
                      : "Progression Rule"}
                  </Label>
                  <Textarea
                    id="tab-guidance-progression"
                    value={
                      selectedGuidanceAge === "filterPopup"
                        ? (currentGuidanceDraft.progressionRule ??
                          "Pair any muscle selection on the 3D Muscle Map with Equipment Level and Purpose to narrow down to the exact movements that fit your session.")
                        : (currentGuidanceDraft.progressionRule ??
                          currentGuidanceResolved.progressionRule)
                    }
                    onChange={(e) => updateCurrentGuidance({ progressionRule: e.target.value })}
                    rows={2}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tab-guidance-caution" className="text-xs">
                    {selectedGuidanceAge === "filterPopup"
                      ? "Tendonitis & Joint Care Note"
                      : "Caution Note"}
                  </Label>
                  <Textarea
                    id="tab-guidance-caution"
                    value={
                      selectedGuidanceAge === "filterPopup"
                        ? (currentGuidanceDraft.cautionNote ??
                          "Selecting Tendonitis & Tendon Care or Joint Pain / Aches & Mobility prioritizes controlled eccentrics, isometrics, and gentle joint loading.")
                        : (currentGuidanceDraft.cautionNote ?? currentGuidanceResolved.cautionNote)
                    }
                    onChange={(e) => updateCurrentGuidance({ cautionNote: e.target.value })}
                    rows={2}
                    className="text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "labels" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Input
              value={labelSearch}
              onChange={(e) => setLabelSearch(e.target.value)}
              placeholder="Filter labels (e.g., Muscle Map, Try Demo, Filters)..."
              className="max-w-sm bg-background text-xs"
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={() => void handleResetAllLabels()}
                className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset All Defaults
              </Button>
              <Button
                type="button"
                variant="hero"
                size="sm"
                disabled={saving}
                onClick={() => void handleSaveLabels()}
                className="gap-1.5 text-xs"
              >
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-3.5" aria-hidden="true" />
                )}
                Save Labels
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredLabels.map((def) => {
              const currentValue = draftLabels[def.key] ?? DEFAULT_UI_LABELS[def.key as UiLabelKey];
              const isCustomized = Boolean(
                draftLabels[def.key]?.trim() && draftLabels[def.key]?.trim() !== def.defaultValue,
              );
              return (
                <div
                  key={def.key}
                  className={cn(
                    "space-y-1.5 rounded-xl border bg-background/50 p-3",
                    isCustomized ? "border-[#F97316]/60" : "border-border/70",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor={`ui-label-${def.key}`} className="text-xs font-medium">
                      {def.label}
                    </Label>
                    {isCustomized && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraftLabels((prev) => {
                            const copy = { ...prev };
                            delete copy[def.key];
                            return copy;
                          })
                        }
                        className="font-mono text-[0.62rem] text-muted-foreground hover:text-foreground"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <Input
                    id={`ui-label-${def.key}`}
                    value={currentValue}
                    onChange={(e) =>
                      setDraftLabels((prev) => ({
                        ...prev,
                        [def.key]: e.target.value,
                      }))
                    }
                    className="h-8 bg-surface text-xs"
                  />
                  <p className="font-mono text-[0.6rem] text-muted-foreground">
                    {def.section} · Default: {def.defaultValue}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminSiteEditorDialog({
  open,
  onClose,
  customFilters,
  uiLabels,
  filterGuidance = {},
  storageBackend = "local",
  saving = false,
  onSaveCustomFilters,
  onSaveUiLabels,
  onSaveFilterGuidance,
}: {
  open: boolean;
  onClose: () => void;
  customFilters: CustomFilterOptions;
  uiLabels: Record<string, string>;
  filterGuidance?: FilterGuidanceMap | undefined;
  storageBackend?: ("supabase" | "local") | undefined;
  saving?: boolean | undefined;
  onSaveCustomFilters: (next: CustomFilterOptions) => Promise<void>;
  onSaveUiLabels: (next: Record<string, string>) => Promise<void>;
  onSaveFilterGuidance?: ((next: FilterGuidanceMap) => Promise<void>) | undefined;
}) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto bg-surface p-5 sm:p-7">
        <DialogHeader className="pr-8 text-left">
          <p className="eyebrow text-[#FB923C]">Admin Site Controls</p>
          <DialogTitle className="text-display mt-1 text-2xl text-foreground">
            Edit Filter Options, Guidance &amp; Site Labels
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Add custom filter values, customize filter pop-up guidance and effort notes, and edit
            visible tab names, section titles, and button labels.
          </DialogDescription>
        </DialogHeader>

        <AdminSiteEditorPanel
          customFilters={customFilters}
          uiLabels={uiLabels}
          filterGuidance={filterGuidance}
          storageBackend={storageBackend}
          saving={saving}
          onSaveCustomFilters={onSaveCustomFilters}
          onSaveUiLabels={onSaveUiLabels}
          onSaveFilterGuidance={onSaveFilterGuidance}
          onDone={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
