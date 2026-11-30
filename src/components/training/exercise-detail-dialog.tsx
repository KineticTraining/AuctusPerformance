import { Check, Lock, Pencil, Plus, Trash2 } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  computeExercisePrescription,
  findExerciseByPairingName,
  getExerciseProgression,
  type ExerciseEntry,
  type PrescriptionContext,
} from "@/lib/training";
import { ExerciseVisual } from "./exercise-visual";

export function ExerciseDetailDialog({
  exercise,
  prescriptionContext,
  inWorkoutIds,
  privateNote = "",
  onPrivateNoteChange,
  customImageUrl = null,
  isAdmin = false,
  imageBusy = false,
  onSaveImage,
  onRemoveImage,
  onEditExercise,
  onDeleteExercise,
  onClose,
  onAddExercise,
  onInspectExercise,
}: {
  exercise: ExerciseEntry | null;
  prescriptionContext: PrescriptionContext;
  inWorkoutIds: Set<string>;
  privateNote?: string;
  onPrivateNoteChange?: (exerciseId: string, note: string) => void;
  customImageUrl?: string | null;
  isAdmin?: boolean;
  imageBusy?: boolean;
  onSaveImage?: (exerciseId: string, imageDataUrl: string) => Promise<void> | void;
  onRemoveImage?: (exerciseId: string) => Promise<void> | void;
  onEditExercise?: (exercise: ExerciseEntry) => void;
  onDeleteExercise?: (exercise: ExerciseEntry) => void;
  onClose: () => void;
  onAddExercise: (exercise: ExerciseEntry) => void;
  onInspectExercise: (exercise: ExerciseEntry) => void;
}) {
  const prescription = exercise ? computeExercisePrescription(exercise, prescriptionContext) : null;
  const progression = exercise
    ? getExerciseProgression(exercise, {
        equipment: prescriptionContext.equipment,
        purpose: prescriptionContext.sport,
      })
    : null;
  const isAdded = exercise ? inWorkoutIds.has(exercise.id) : false;

  return (
    <Dialog open={Boolean(exercise)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="block max-h-[90vh] max-w-2xl overflow-y-auto bg-surface p-5 sm:p-7">
        {exercise && prescription && progression && (
          <>
            <DialogHeader className="pr-8 text-left">
              <div className="flex flex-wrap items-center gap-2">
                <p className="eyebrow text-brand-amber">
                  {exercise.category.split(":")[0]} · {exercise.difficulty}
                </p>
                <span className="rounded-md border border-brand-orange/40 bg-brand-orange/10 px-2 py-0.5 font-mono text-[0.65rem] font-semibold text-[#FB923C]">
                  {progression.jointActionLabel}
                </span>
              </div>
              <DialogTitle className="text-display mt-1.5 text-2xl text-foreground sm:text-3xl">
                {exercise.name}
              </DialogTitle>
              <DialogDescription className="pt-1 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                {exercise.primaryMuscles.join(", ")} · {exercise.equipment.join(" / ")}
              </DialogDescription>
            </DialogHeader>

            {/* 16:9 3D CGI Exercise Visual */}
            <div className="mt-4 aspect-video w-full overflow-hidden rounded-xl border border-border/80 bg-background/80">
              <img
                src={customImageUrl ?? exercise.image}
                alt={`${exercise.name} 3D anatomical exercise demonstration`}
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/60 px-4 py-3">
              <div className="font-mono text-xs text-foreground tabular-nums">
                {prescription.setsRepsDefault.sets !== null ||
                prescription.setsRepsDefault.reps !== "" ||
                prescription.setsRepsDefault.note !== "" ? (
                  <>
                    <span className="text-brand-amber">
                      {[
                        prescription.setsRepsDefault.sets !== null
                          ? `${prescription.setsRepsDefault.sets} sets`
                          : null,
                        prescription.setsRepsDefault.reps || null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    {prescription.setsRepsDefault.note
                      ? ` · ${prescription.setsRepsDefault.note}`
                      : ""}
                  </>
                ) : (
                  <span className="text-muted-foreground">
                    {exercise.movementPattern} · {exercise.difficulty}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isAdmin && onEditExercise && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEditExercise(exercise)}
                    className="min-h-10 gap-1.5 whitespace-nowrap"
                  >
                    <Pencil className="size-3.5 text-brand-amber" aria-hidden="true" />
                    Edit Filters &amp; Content
                  </Button>
                )}
                {isAdmin && onDeleteExercise && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteExercise(exercise)}
                    className="min-h-10 gap-1.5 whitespace-nowrap text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Remove
                  </Button>
                )}
                <Button
                  type="button"
                  variant={isAdded ? "glass" : "hero"}
                  size="sm"
                  onClick={() => onAddExercise(exercise)}
                  className="min-h-10 gap-1.5 whitespace-nowrap"
                >
                  {isAdded ? (
                    <>
                      <Check className="size-3.5" aria-hidden="true" />
                      Add Another
                    </>
                  ) : (
                    <>
                      <Plus className="size-3.5" aria-hidden="true" />
                      Add to Workout
                    </>
                  )}
                </Button>
              </div>
            </div>

            <Accordion
              type="multiple"
              defaultValue={["execution", "prescription"]}
              className="mt-4 divide-y divide-border/70 rounded-xl border border-border/80 bg-background/40 px-4 sm:px-5"
            >
              <AccordionItem value="execution" className="border-border/70">
                <AccordionTrigger className="py-4 text-left text-sm font-medium text-foreground hover:text-brand-amber hover:no-underline">
                  {isAdmin ? "Instructions & Custom Image Upload" : "Instructions"}
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pb-5">
                  {isAdmin && (
                    <ExerciseVisual
                      exerciseId={exercise.id}
                      name={exercise.name}
                      customImageUrl={customImageUrl}
                      isAdmin={isAdmin}
                      saving={imageBusy}
                      {...(onSaveImage ? { onSaveImage } : {})}
                      {...(onRemoveImage ? { onRemoveImage } : {})}
                    />
                  )}
                  <p className="text-sm font-light leading-relaxed text-foreground/90">
                    {exercise.purpose}
                  </p>
                  <ol className="space-y-2 border-t border-border/60 pt-3">
                    {exercise.steps.map((step, idx) => (
                      <li key={step} className="flex items-start gap-2.5 text-sm leading-relaxed">
                        <span className="mt-0.5 font-mono text-xs text-brand-amber tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span className="font-light text-foreground/90">{step}</span>
                      </li>
                    ))}
                  </ol>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="prescription" className="border-border/70">
                <AccordionTrigger className="py-4 text-left text-sm font-medium text-foreground hover:text-brand-amber hover:no-underline">
                  Smart Loading, Frequency &amp; Gradual Progression
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pb-5 text-sm">
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted-foreground">
                    {prescription.contextSummary}
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                        How to Load
                      </p>
                      <p className="mt-1 font-light leading-relaxed text-muted-foreground">
                        {prescription.howToLoad}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                        Frequency
                      </p>
                      <p className="mt-1 font-light leading-relaxed text-muted-foreground">
                        {prescription.howFrequently}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-brand-orange/35 bg-surface/80 p-3.5">
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                      Realistic, Gradual Progression
                    </p>
                    <p className="mt-1 text-xs font-light leading-relaxed text-foreground/90">
                      {progression.progressionRule}
                    </p>
                    {progression.pathway.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
                        {progression.pathway.map((step, i) => (
                          <span key={step} className="inline-flex items-center gap-1.5">
                            <span className="rounded-md border border-border bg-background/80 px-2 py-0.5 font-medium text-foreground">
                              {step}
                            </span>
                            {i < progression.pathway.length - 1 && (
                              <span className="font-mono text-[#FB923C]" aria-hidden="true">
                                →
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="pairings" className="border-border/70">
                <AccordionTrigger className="py-4 text-left text-sm font-medium text-foreground hover:text-brand-amber hover:no-underline">
                  Recommended Pairings ({prescription.recommendedPairings.length})
                </AccordionTrigger>
                <AccordionContent className="pb-5">
                  <div className="flex flex-wrap gap-2">
                    {prescription.recommendedPairings.map((pairName) => {
                      const matched = findExerciseByPairingName(pairName);
                      const pairAdded = matched ? inWorkoutIds.has(matched.id) : false;

                      return matched ? (
                        <div
                          key={pairName}
                          className="flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => onInspectExercise(matched)}
                            className="text-left text-foreground hover:text-brand-amber"
                          >
                            {matched.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddExercise(matched)}
                            aria-label={`Add paired exercise ${matched.name} to workout`}
                            className="ml-1.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-brand-amber hover:bg-brand-amber/15"
                          >
                            {pairAdded ? <Check className="size-3" /> : <Plus className="size-3" />}
                            {pairAdded ? "In plan" : "Add"}
                          </button>
                        </div>
                      ) : (
                        <span key={pairName} className="text-xs text-muted-foreground">
                          {pairName}
                        </span>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {onPrivateNoteChange && (
                <AccordionItem value="notes" className="border-b-0">
                  <AccordionTrigger className="py-4 text-left text-sm font-medium text-foreground hover:text-brand-amber hover:no-underline">
                    <span className="inline-flex items-center gap-2">
                      <Lock className="size-3.5 text-brand-amber" aria-hidden="true" />
                      Personal Note
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-5">
                    <Input
                      aria-label={`Personal note for ${exercise.name}`}
                      value={privateNote}
                      onChange={(e) => onPrivateNoteChange(exercise.id, e.target.value)}
                      maxLength={300}
                      placeholder="Weight PR, stance width, or feel note..."
                      className="h-10 bg-background text-sm"
                    />
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
