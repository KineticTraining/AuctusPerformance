import { Activity, ChevronDown, Clock, Gauge, Pencil, ShieldAlert } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  resolveFilterGuidance,
  type FilterGuidanceEntry,
  type FilterGuidanceMap,
} from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function AgeIntensityCard({
  selectedAges,
  title = "Age Intensity Guide",
  compact = false,
  guidanceMap,
  isAdmin = false,
  onSaveGuidance,
}: {
  selectedAges: string[];
  title?: string | undefined;
  compact?: boolean | undefined;
  guidanceMap?: FilterGuidanceMap | undefined;
  isAdmin?: boolean | undefined;
  onSaveGuidance?:
    ((ageGroup: string, entry: FilterGuidanceEntry) => Promise<void> | void) | undefined;
}) {
  const cleanAges = selectedAges.filter((a) => a && a !== "All");
  const [expandedNotes, setExpandedNotes] = useState(!compact);
  const [editingAge, setEditingAge] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [draftTargetEffort, setDraftTargetEffort] = useState("");
  const [draftRelativeLoad, setDraftRelativeLoad] = useState("");
  const [draftRecoveryPacing, setDraftRecoveryPacing] = useState("");
  const [draftProgressionRule, setDraftProgressionRule] = useState("");
  const [draftCautionNote, setDraftCautionNote] = useState("");

  if (cleanAges.length === 0) return null;

  const guides = cleanAges.map((age) => resolveFilterGuidance(guidanceMap, age));
  const primary = guides[0]!;

  function handleStartEdit(age: string) {
    const current = resolveFilterGuidance(guidanceMap, age);
    setDraftTargetEffort(current.rpeTarget ?? "");
    setDraftRelativeLoad(current.relativeLoad ?? "");
    setDraftRecoveryPacing(current.recoveryPacing ?? "");
    setDraftProgressionRule(current.progressionRule ?? "");
    setDraftCautionNote(current.cautionNote ?? "");
    setEditingAge(age);
  }

  async function handleSaveEdit() {
    if (!editingAge || !onSaveGuidance) return;
    setIsSaving(true);
    try {
      await onSaveGuidance(editingAge, {
        targetEffort: draftTargetEffort,
        relativeLoad: draftRelativeLoad,
        recoveryPacing: draftRecoveryPacing,
        progressionRule: draftProgressionRule,
        cautionNote: draftCautionNote,
      });
      setEditingAge(null);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <section
        aria-label="Age-Based Exercise Intensity Guidance"
        className="rounded-xl border border-rose-400/35 bg-rose-500/[0.06] p-3.5 sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Gauge className="size-4 shrink-0 text-rose-300" aria-hidden="true" />
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-rose-300">
              {title}
            </span>
            <span className="text-xs font-semibold text-foreground">· {primary.shortLabel}</span>
            <span className="font-mono text-[0.65rem] text-muted-foreground">
              ({primary.badge})
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && onSaveGuidance && (
              <button
                type="button"
                onClick={() => handleStartEdit(primary.ageGroup)}
                className="inline-flex items-center gap-1 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-brand-amber hover:text-foreground"
              >
                <Pencil className="size-3" aria-hidden="true" />
                Edit Info
              </button>
            )}
            <button
              type="button"
              aria-expanded={expandedNotes}
              onClick={() => setExpandedNotes((prev) => !prev)}
              className="inline-flex items-center gap-1 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-rose-300 hover:text-foreground"
            >
              {expandedNotes ? "Less" : "Pacing & notes"}
              <ChevronDown
                className={cn("size-3.5 transition-transform", expandedNotes && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Primary Target Effort (Manual RPE / Reps) & Load strip */}
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-border/60 bg-background/60 px-3 py-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
                Target Effort (RPE / Reps)
              </p>
              {isAdmin && onSaveGuidance && !primary.rpeTarget && (
                <button
                  type="button"
                  onClick={() => handleStartEdit(primary.ageGroup)}
                  className="font-mono text-[0.6rem] text-brand-amber hover:underline"
                >
                  + Add manual RPE
                </button>
              )}
            </div>
            <p className="mt-0.5 text-xs font-medium text-foreground">
              {primary.rpeTarget.trim() ? (
                primary.rpeTarget
              ) : isAdmin ? (
                <span className="italic text-muted-foreground">
                  (Blank — click Edit to add manual RPE / rep range)
                </span>
              ) : (
                <span className="text-muted-foreground">Self-regulated / manual coach entry</span>
              )}
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-background/60 px-3 py-2">
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
              Relative Load
            </p>
            <p className="mt-0.5 text-xs font-medium text-foreground">{primary.relativeLoad}</p>
          </div>
        </div>

        {expandedNotes && (
          <div className="mt-2.5 space-y-2 border-t border-border/50 pt-2.5 text-xs">
            <div className="flex items-start gap-2 text-muted-foreground">
              <Clock className="mt-0.5 size-3.5 shrink-0 text-rose-300" aria-hidden="true" />
              <span>
                <strong className="font-medium text-foreground">Recovery:</strong>{" "}
                {primary.recoveryPacing}
              </span>
            </div>
            <div className="flex items-start gap-2 text-muted-foreground">
              <Activity className="mt-0.5 size-3.5 shrink-0 text-rose-300" aria-hidden="true" />
              <span>
                <strong className="font-medium text-foreground">Progression:</strong>{" "}
                {primary.progressionRule}
              </span>
            </div>
            <div className="flex items-start gap-2 text-muted-foreground">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{primary.cautionNote}</span>
            </div>

            {guides.length > 1 && (
              <div className="mt-2 space-y-1.5 border-t border-border/50 pt-2">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
                  Also Selected ({guides.length - 1})
                </p>
                {guides.slice(1).map((g) => (
                  <div
                    key={g.ageGroup}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5"
                  >
                    <div>
                      <span className="font-medium text-foreground">{g.shortLabel}:</span>{" "}
                      {g.rpeTarget.trim() ? (
                        <span className="text-rose-300">{g.rpeTarget} · </span>
                      ) : null}
                      <span className="text-muted-foreground">{g.relativeLoad}</span>
                    </div>
                    {isAdmin && onSaveGuidance && (
                      <button
                        type="button"
                        onClick={() => handleStartEdit(g.ageGroup)}
                        className="font-mono text-[0.6rem] text-brand-amber hover:underline"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ADMIN EDIT GUIDANCE DIALOG */}
      {isAdmin && onSaveGuidance && editingAge && (
        <Dialog open={Boolean(editingAge)} onOpenChange={(open) => !open && setEditingAge(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg">Edit Filter Guidance: {editingAge}</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Customize intensity, manual effort / rep ranges, load notes, and safety rules for
                this age group. Changes are saved to Supabase.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="guidance-rpe" className="text-xs">
                  Target Effort (RPE / Recommended Reps)
                </Label>
                <Input
                  id="guidance-rpe"
                  value={draftTargetEffort}
                  onChange={(e) => setDraftTargetEffort(e.target.value)}
                  placeholder="e.g., RPE 7–8 · 6–10 reps (or leave blank)"
                  className="text-xs"
                />
                <p className="font-mono text-[0.62rem] text-muted-foreground">
                  Leave blank to allow athletes to enter manual reps or self-regulate.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="guidance-load" className="text-xs">
                  Relative Load
                </Label>
                <Input
                  id="guidance-load"
                  value={draftRelativeLoad}
                  onChange={(e) => setDraftRelativeLoad(e.target.value)}
                  placeholder="e.g., Moderate-to-heavy resistance after progressive warm-ups"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="guidance-recovery" className="text-xs">
                  Recovery Pacing
                </Label>
                <Input
                  id="guidance-recovery"
                  value={draftRecoveryPacing}
                  onChange={(e) => setDraftRecoveryPacing(e.target.value)}
                  placeholder="e.g., 48–72h between heavy bouts"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="guidance-progression" className="text-xs">
                  Progression Rule
                </Label>
                <Textarea
                  id="guidance-progression"
                  value={draftProgressionRule}
                  onChange={(e) => setDraftProgressionRule(e.target.value)}
                  rows={2}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="guidance-caution" className="text-xs">
                  Caution Note
                </Label>
                <Textarea
                  id="guidance-caution"
                  value={draftCautionNote}
                  onChange={(e) => setDraftCautionNote(e.target.value)}
                  rows={2}
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setEditingAge(null)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="hero"
                size="sm"
                onClick={handleSaveEdit}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Guidance"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
