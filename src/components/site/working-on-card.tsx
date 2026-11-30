import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, ChevronRight, Compass, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  AUCTUS_STATE_EVENT,
  DEFAULT_WORKING_ON,
  FOCUS_AREAS,
  FOCUS_STATUSES,
  loadLocalWorkingOnFocus,
  saveWorkingOnFocus,
  type FocusArea,
  type FocusStatus,
  type WorkingOnFocus,
} from "@/lib/athlete-notes";
import { cn } from "@/lib/utils";

const AREA_PROMPTS: Record<FocusArea, string> = {
  Training: "e.g., Squat depth & quad strength, sprint speed, or custom recommendations",
  Nutrition: "e.g., 140g daily protein + pre-practice hydration & iron intake",
  Recovery: "e.g., 8h sleep anchor, tendon stiffness research, or hamstring return-to-play",
};

export interface WorkingOnDestination {
  to: "/training" | "/nutrition" | "/articles" | "/submit";
  search?: { tab?: "muscle-map" | "exercises" | undefined; muscle?: string | undefined };
  label: string;
  reason: string;
}

const MUSCLE_ROUTE_KEYWORDS: ReadonlyArray<{ muscle: string; keywords: string[] }> = [
  { muscle: "Quads", keywords: ["quad", "vastus", "squat", "leg extension", "knee", "vmo"] },
  { muscle: "Hamstrings", keywords: ["hamstring", "nordic", "rdl", "romanian", "posterior chain"] },
  { muscle: "Hip Adductors", keywords: ["adductor", "groin", "copenhagen", "inner thigh"] },
  { muscle: "Glutes", keywords: ["glute", "hip thrust", "hip drive", "deadlift", "abduct", "tfl"] },
  { muscle: "Calves", keywords: ["calf", "calves", "achilles", "soleus", "gastroc", "ankle"] },
  { muscle: "Tibialis / Shins", keywords: ["tibialis", "shin", "shin splint", "dorsiflexion"] },
  { muscle: "Chest", keywords: ["chest", "pec", "pectoral", "bench press", "push-up", "fly"] },
  { muscle: "Back", keywords: ["back", "lat", "lats", "row", "pull-up", "pullup", "trap", "scap"] },
  { muscle: "Shoulders", keywords: ["shoulder", "delt", "deltoid", "overhead press", "rotator"] },
  { muscle: "Biceps", keywords: ["bicep", "curl", "brachialis"] },
  { muscle: "Triceps", keywords: ["tricep", "dip", "pushdown", "lockout", "elbow extension"] },
  { muscle: "Forearms / Grip", keywords: ["forearm", "grip", "wrist", "carry", "farmer"] },
  { muscle: "Core", keywords: ["core", "ab ", "abs", "oblique", "plank", "rollout", "trunk"] },
];

export function resolveWorkingOnDestination(focus: WorkingOnFocus): WorkingOnDestination {
  const goal = focus.goal.toLowerCase();

  // 1. Video / biomechanics / form review requests route straight to AI Video Review (/submit)
  if (
    /\b(video|clip|film|youtube|biomechanic|form check|technique check|camera|analyze my)\b/.test(
      goal,
    )
  ) {
    return {
      to: "/submit",
      label: "AI Video Review",
      reason: "Matched form review & clip analysis to the AI Video biomechanics hub.",
    };
  }

  // 2. Specific muscle group targeting routes directly into the 3D Muscle Map with that muscle active
  for (const entry of MUSCLE_ROUTE_KEYWORDS) {
    if (entry.keywords.some((kw) => goal.includes(kw))) {
      return {
        to: "/training",
        search: { tab: "muscle-map", muscle: entry.muscle },
        label: `Muscle Map · ${entry.muscle}`,
        reason: `Opens the 3D anatomical map highlighted on ${entry.muscle} exercises.`,
      };
    }
  }

  // 3. Nutrition pillar or fueling/hydration keywords route to Nutrition Hub
  if (
    focus.area === "Nutrition" ||
    /\b(protein|carb|creatine|hydrat|electrolyte|vitamin|mineral|iron|magnesium|fuel|calorie|macro|diet|nutrient|supplement|food)\b/.test(
      goal,
    )
  ) {
    return {
      to: "/nutrition",
      label: "Nutrition Hub",
      reason: "Routes directly to verified nutrient targets, food sources, and priority tiers.",
    };
  }

  // 4. Recovery pillar or science/research/sleep keywords route to Latest Science & Recovery
  if (
    focus.area === "Recovery" ||
    /\b(sleep|recover|recovery|tendon|readiness|soreness|fatigue|article|science|research|study|rehab)\b/.test(
      goal,
    )
  ) {
    return {
      to: "/articles",
      label: "Latest Science & Recovery",
      reason: "Routes to research conclusions, tendon recovery briefs, and readiness reading.",
    };
  }

  // 5. Explicit anatomical exploration
  if (/\b(muscle map|anatomy|body diagram|visual)\b/.test(goal)) {
    return {
      to: "/training",
      search: { tab: "muscle-map", muscle: "Quads" },
      label: "3D Muscle Map",
      reason: "Opens the interactive 3D anatomical muscle explorer and exercise breakdowns.",
    };
  }

  // 6. Default Training goal / sprint / vertical / workout planning routes to Exercises Library
  return {
    to: "/training",
    search: { tab: "exercises" },
    label: "Exercise Library",
    reason: "Filters exercises cleanly by Equipment Level and Purpose.",
  };
}

export function WorkingOnCard({
  compact = false,
  defaultOpen = true,
  routeOnSubmit = false,
}: {
  compact?: boolean;
  defaultOpen?: boolean;
  routeOnSubmit?: boolean;
}) {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [focus, setFocus] = useState<WorkingOnFocus>(DEFAULT_WORKING_ON);
  const [hydrated, setHydrated] = useState(false);
  const [expanded, setExpanded] = useState(defaultOpen);
  const [autoRoute, setAutoRoute] = useState(routeOnSubmit);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const destination = useMemo(() => resolveWorkingOnDestination(focus), [focus]);

  useEffect(() => {
    const syncFromStorageAndAccount = () => {
      const local = loadLocalWorkingOnFocus();
      const remote = session?.user?.user_metadata?.["auctus_focus"] as
        Partial<WorkingOnFocus> | undefined;

      if (
        remote &&
        typeof remote.goal === "string" &&
        (!local.updatedAt || (remote.updatedAt && remote.updatedAt > local.updatedAt))
      ) {
        setFocus({
          area: FOCUS_AREAS.includes(remote.area as FocusArea)
            ? (remote.area as FocusArea)
            : "Training",
          status: FOCUS_STATUSES.includes(remote.status as FocusStatus)
            ? (remote.status as FocusStatus)
            : "Building Base",
          goal: remote.goal,
          updatedAt: typeof remote.updatedAt === "string" ? remote.updatedAt : "",
        });
      } else {
        setFocus(local);
      }
      setHydrated(true);
    };

    syncFromStorageAndAccount();
    window.addEventListener(AUCTUS_STATE_EVENT, syncFromStorageAndAccount);
    return () => window.removeEventListener(AUCTUS_STATE_EVENT, syncFromStorageAndAccount);
  }, [session?.user?.id, session?.user?.user_metadata]);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!focus.goal.trim()) {
      toast.error("Add a short goal or focus before continuing.");
      return;
    }
    setSaving(true);
    try {
      const result = await saveWorkingOnFocus(focus, Boolean(session));
      const updated = loadLocalWorkingOnFocus();
      setFocus(updated);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
      const dest = resolveWorkingOnDestination(updated);

      if (routeOnSubmit && autoRoute) {
        toast.success(`Focus saved · Opening ${dest.label}`);
        await navigate({
          to: dest.to,
          ...(dest.search ? { search: dest.search } : {}),
        });
      } else {
        toast.success(result.syncedRemote ? "Focus saved to account." : "Focus saved locally.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-label="What Are You Working On"
      className={cn(
        "rounded-2xl border border-border bg-surface",
        compact ? "px-5 py-4 sm:px-6" : "p-6 sm:p-8",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                className={cn(
                  "text-display text-foreground",
                  compact ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl",
                )}
              >
                What Are You Working On?
              </h2>
              {hydrated && (
                <span className="font-mono text-xs text-brand-amber">
                  {focus.area} · {focus.status}
                </span>
              )}
            </div>
            {!expanded && hydrated && focus.goal && (
              <p className="mt-1 truncate text-xs text-muted-foreground">{focus.goal}</p>
            )}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
            {expanded ? "Hide" : "Edit"}
            {expanded ? (
              <ChevronDown className="size-4 text-brand-amber" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-4 text-brand-amber" aria-hidden="true" />
            )}
          </span>
        </button>
      </div>

      {expanded && (
        <form
          onSubmit={handleSave}
          className="mt-5 space-y-4 border-t border-border/60 pt-5"
          noValidate
        >
          <div className="grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
            <div>
              <Label className="mb-1.5 block font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                Pillar
              </Label>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-background/70 p-1">
                {FOCUS_AREAS.map((area) => {
                  const selected = focus.area === area;
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setFocus((prev) => ({ ...prev, area }))}
                      className={cn(
                        "min-h-10 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm",
                        selected
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label
                htmlFor="working-on-status"
                className="mb-1.5 block font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground"
              >
                Phase
              </Label>
              <Select
                value={focus.status}
                onValueChange={(v) => setFocus((prev) => ({ ...prev, status: v as FocusStatus }))}
              >
                <SelectTrigger id="working-on-status" className="h-12 w-full bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FOCUS_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <Label
                htmlFor="working-on-goal"
                className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground"
              >
                Current Goal or Question
              </Label>
              <span className="font-mono text-[0.65rem] text-muted-foreground tabular-nums">
                {focus.goal.length}/400
              </span>
            </div>
            <Textarea
              id="working-on-goal"
              rows={2}
              maxLength={400}
              value={focus.goal}
              onChange={(e) => setFocus((prev) => ({ ...prev, goal: e.target.value }))}
              placeholder={AREA_PROMPTS[focus.area]}
              className="bg-background text-sm"
            />
          </div>

          {/* Live Smart Routing Preview */}
          <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-background/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                Best-Fit Destination · {destination.label}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{destination.reason}</p>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap"
            >
              <Link
                to={destination.to}
                {...(destination.search ? { search: destination.search } : {})}
              >
                Open {destination.label}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
                <Compass className="size-3.5 text-brand-orange" aria-hidden="true" />
                {session ? "Synced" : "Local"}
                {hydrated && focus.updatedAt
                  ? ` · ${new Date(focus.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
                  : ""}
              </span>

              {routeOnSubmit && (
                <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={autoRoute}
                    onChange={(e) => setAutoRoute(e.target.checked)}
                    className="size-4 accent-brand-amber"
                  />
                  Auto-route on submit
                </label>
              )}
            </div>

            <Button
              type="submit"
              variant={justSaved ? "glass" : "hero"}
              size="default"
              disabled={saving}
              className="min-h-10 shrink-0 gap-2 whitespace-nowrap"
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : justSaved ? (
                <>
                  <Check className="size-4 text-success" aria-hidden="true" />
                  Saved
                </>
              ) : routeOnSubmit && autoRoute ? (
                <>
                  Save &amp; Go to {destination.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              ) : (
                "Save Focus"
              )}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
