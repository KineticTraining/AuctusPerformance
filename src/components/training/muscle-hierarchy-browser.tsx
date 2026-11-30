import { ChevronDown, ChevronRight, Layers, RotateCcw } from "lucide-react";
import { useState } from "react";

import {
  FUNCTIONAL_ROLE_DESCRIPTIONS,
  MUSCLE_HIERARCHY_GROUPS,
  type FunctionalRoleTag,
  type HierarchyJointActionNode,
  type HierarchyMuscleGroupNode,
  type HierarchySelection,
  type HierarchySpecificMuscleNode,
} from "@/lib/training/muscle-hierarchy";
import { matchesMuscleGroupFilter, type ExerciseEntry } from "@/lib/training/types";
import { cn } from "@/lib/utils";

export function MuscleHierarchyBrowser({
  exercises,
  activeSelection,
  onSelectNode,
  onClearSelection,
}: {
  exercises: ExerciseEntry[];
  activeSelection: HierarchySelection | null;
  onSelectNode: (selection: HierarchySelection) => void;
  onClearSelection: () => void;
}) {
  const [expandedGroupIds, setExpandedGroupIds] = useState<string[]>([]);
  const [expandedMuscleIds, setExpandedMuscleIds] = useState<string[]>([]);
  const [expandedActionIds, setExpandedActionIds] = useState<string[]>([]);

  function toggleExpanded(id: string, setter: React.Dispatch<React.SetStateAction<string[]>>) {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  function selectGroup(group: HierarchyMuscleGroupNode) {
    if (!expandedGroupIds.includes(group.id)) {
      setExpandedGroupIds((prev) => [...prev, group.id]);
    }
    onSelectNode({
      level: "group",
      groupId: group.id,
      groupLabel: group.label,
      bodyPartFilter: group.bodyPartFilter,
      matchFn: (ex) => matchesMuscleGroupFilter(ex, group.bodyPartFilter),
    });
  }

  function selectMuscle(group: HierarchyMuscleGroupNode, muscle: HierarchySpecificMuscleNode) {
    if (!expandedMuscleIds.includes(muscle.id)) {
      setExpandedMuscleIds((prev) => [...prev, muscle.id]);
    }
    onSelectNode({
      level: "muscle",
      groupId: group.id,
      groupLabel: group.label,
      muscleId: muscle.id,
      muscleLabel: muscle.label,
      bodyPartFilter: muscle.bodyPartFilter,
      matchFn: (ex) => matchesMuscleGroupFilter(ex, muscle.bodyPartFilter),
    });
  }

  function selectAction(
    group: HierarchyMuscleGroupNode,
    muscle: HierarchySpecificMuscleNode,
    action: HierarchyJointActionNode,
  ) {
    if (!expandedActionIds.includes(action.id)) {
      setExpandedActionIds((prev) => [...prev, action.id]);
    }
    onSelectNode({
      level: "action",
      groupId: group.id,
      groupLabel: group.label,
      muscleId: muscle.id,
      muscleLabel: muscle.label,
      bodyPartFilter: muscle.bodyPartFilter,
      actionId: action.id,
      actionLabel: action.label,
      matchFn: action.matchFn,
    });
  }

  function selectRole(
    group: HierarchyMuscleGroupNode,
    muscle: HierarchySpecificMuscleNode,
    action: HierarchyJointActionNode,
    role: FunctionalRoleTag,
  ) {
    onSelectNode({
      level: "role",
      groupId: group.id,
      groupLabel: group.label,
      muscleId: muscle.id,
      muscleLabel: muscle.label,
      bodyPartFilter: muscle.bodyPartFilter,
      actionId: action.id,
      actionLabel: action.label,
      role,
      matchFn: (ex) => {
        const matchesNode =
          action.matchFn(ex) || matchesMuscleGroupFilter(ex, muscle.bodyPartFilter);
        if (!matchesNode) return false;
        const p = `${ex.purpose} ${ex.movementPattern} ${ex.category}`.toLowerCase();
        if (role === "Push")
          return p.includes("push") || p.includes("press") || p.includes("extension");
        if (role === "Pull")
          return p.includes("pull") || p.includes("row") || p.includes("flexion");
        if (role === "Stability")
          return p.includes("stabil") || ex.demandTier === "mobility_prehab";
        if (role === "Helps with lifting")
          return ex.demandTier === "high_cns" || ex.demandTier === "compound";
        if (role === "Sprinting")
          return ex.demandTier === "saq_conditioning" || p.includes("sprint");
        if (role === "Jumping") return ex.demandTier === "power_plyo" || p.includes("jump");
        return action.matchFn(ex);
      },
    });
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
        <div>
          <p className="eyebrow inline-flex items-center gap-1.5 text-[#FB923C]">
            <Layers className="size-3.5" aria-hidden="true" />
            Expandable Muscle Hierarchy
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Open any level: Muscle Group → Specific Muscle → Joint Action &amp; Bias → Functional
            Role
          </p>
        </div>

        {activeSelection && (
          <button
            type="button"
            onClick={onClearSelection}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-border bg-background/70 px-2.5 py-1 font-mono text-[0.68rem] text-muted-foreground transition-colors hover:border-[#F97316]/60 hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Clear Selection
          </button>
        )}
      </div>

      {/* LEVEL 1: MUSCLE GROUPS */}
      <div className="mt-3 space-y-2">
        {MUSCLE_HIERARCHY_GROUPS.map((group) => {
          const groupExpanded = expandedGroupIds.includes(group.id);
          const groupSelected =
            activeSelection?.level === "group" && activeSelection.groupId === group.id;
          const groupCount = exercises.filter((ex) =>
            matchesMuscleGroupFilter(ex, group.bodyPartFilter),
          ).length;

          return (
            <div
              key={group.id}
              className="min-w-0 overflow-hidden rounded-xl border border-border/70 bg-background/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                <button
                  type="button"
                  aria-expanded={groupExpanded}
                  onClick={() => toggleExpanded(group.id, setExpandedGroupIds)}
                  className="inline-flex min-h-8 min-w-0 flex-1 items-center gap-2 text-left text-sm font-semibold text-foreground hover:text-[#FB923C]"
                >
                  {groupExpanded ? (
                    <ChevronDown className="size-4 shrink-0 text-[#FB923C]" aria-hidden="true" />
                  ) : (
                    <ChevronRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 break-words">{group.label}</span>
                  <span className="shrink-0 font-mono text-[0.68rem] font-normal text-muted-foreground tabular-nums">
                    ({group.specificMuscles.length}{" "}
                    {group.specificMuscles.length === 1 ? "muscle" : "muscles"} · {groupCount})
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={groupSelected}
                  onClick={() => selectGroup(group)}
                  className={cn(
                    "min-h-7 max-w-full rounded-md border px-2.5 py-1 text-left font-mono text-[0.68rem] transition-colors",
                    groupSelected
                      ? "border-[#F97316] bg-[#F97316] text-white"
                      : "border-border bg-surface text-muted-foreground hover:border-[#F97316]/60 hover:text-foreground",
                  )}
                >
                  Filter {group.label}
                </button>
              </div>

              {/* LEVEL 2: SPECIFIC MUSCLES */}
              {groupExpanded && (
                <div className="space-y-2 border-t border-border/60 bg-background/30 px-3 py-2.5 pl-6 sm:pl-8">
                  {group.specificMuscles.map((muscle) => {
                    const muscleExpanded = expandedMuscleIds.includes(muscle.id);
                    const muscleSelected =
                      activeSelection?.level === "muscle" && activeSelection.muscleId === muscle.id;
                    const muscleCount = exercises.filter((ex) =>
                      matchesMuscleGroupFilter(ex, muscle.bodyPartFilter),
                    ).length;

                    return (
                      <div
                        key={muscle.id}
                        className="rounded-lg border border-border/60 bg-surface/70"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                          <button
                            type="button"
                            aria-expanded={muscleExpanded}
                            onClick={() => toggleExpanded(muscle.id, setExpandedMuscleIds)}
                            className="inline-flex min-h-8 items-center gap-2 text-left text-xs font-semibold text-foreground hover:text-[#FB923C] sm:text-sm"
                          >
                            {muscleExpanded ? (
                              <ChevronDown
                                className="size-3.5 shrink-0 text-[#FB923C]"
                                aria-hidden="true"
                              />
                            ) : (
                              <ChevronRight
                                className="size-3.5 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                            )}
                            <span>{muscle.label}</span>
                            <span className="font-mono text-[0.65rem] font-normal text-muted-foreground tabular-nums">
                              ({muscleCount})
                            </span>
                          </button>

                          <button
                            type="button"
                            aria-pressed={muscleSelected}
                            onClick={() => selectMuscle(group, muscle)}
                            className={cn(
                              "min-h-7 rounded-md border px-2 py-0.5 font-mono text-[0.65rem] transition-colors",
                              muscleSelected
                                ? "border-[#F97316] bg-[#F97316] text-white"
                                : "border-border bg-background/70 text-muted-foreground hover:border-[#F97316]/60 hover:text-foreground",
                            )}
                          >
                            Match {muscle.bodyPartFilter}
                          </button>
                        </div>

                        {/* LEVEL 3: JOINT ACTIONS & REGIONAL BIAS */}
                        {muscleExpanded && (
                          <div className="space-y-2 border-t border-border/50 px-3 py-2.5 pl-6">
                            {muscle.jointActions.map((action) => {
                              const actionExpanded = expandedActionIds.includes(action.id);
                              const actionSelected =
                                activeSelection?.level === "action" &&
                                activeSelection.actionId === action.id;
                              const actionCount = exercises.filter(action.matchFn).length;

                              return (
                                <div
                                  key={action.id}
                                  className="rounded-lg border border-border/60 bg-background/60 p-2.5"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <button
                                      type="button"
                                      aria-expanded={actionExpanded}
                                      onClick={() =>
                                        toggleExpanded(action.id, setExpandedActionIds)
                                      }
                                      className="flex min-w-0 flex-1 items-start gap-2 text-left"
                                    >
                                      {actionExpanded ? (
                                        <ChevronDown
                                          className="mt-0.5 size-3.5 shrink-0 text-[#FB923C]"
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <ChevronRight
                                          className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                                          aria-hidden="true"
                                        />
                                      )}
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-foreground">
                                          {action.label}
                                        </p>
                                        <p className="mt-0.5 text-[0.7rem] text-[#FB923C]">
                                          {action.regionalBias}
                                        </p>
                                      </div>
                                    </button>

                                    <button
                                      type="button"
                                      aria-pressed={actionSelected}
                                      onClick={() => selectAction(group, muscle, action)}
                                      className={cn(
                                        "min-h-7 shrink-0 rounded-md border px-2 py-0.5 font-mono text-[0.65rem] tabular-nums transition-colors",
                                        actionSelected
                                          ? "border-[#F97316] bg-[#F97316] text-white"
                                          : "border-border bg-surface text-muted-foreground hover:border-[#F97316]/60 hover:text-foreground",
                                      )}
                                    >
                                      Show {actionCount}
                                    </button>
                                  </div>

                                  {/* LEVEL 4: SHORT FUNCTIONAL ROLE */}
                                  {actionExpanded && (
                                    <div className="mt-2.5 border-t border-border/50 pt-2 pl-5">
                                      <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground">
                                        Functional Roles
                                      </p>
                                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                                        {action.functionalRoles.map((role) => {
                                          const roleSelected =
                                            activeSelection?.level === "role" &&
                                            activeSelection.actionId === action.id &&
                                            activeSelection.role === role;
                                          return (
                                            <button
                                              key={role}
                                              type="button"
                                              aria-pressed={roleSelected}
                                              title={FUNCTIONAL_ROLE_DESCRIPTIONS[role]}
                                              onClick={() =>
                                                selectRole(group, muscle, action, role)
                                              }
                                              className={cn(
                                                "min-h-7 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                                                roleSelected
                                                  ? "border-[#F97316] bg-[#F97316] text-white"
                                                  : "border-border/80 bg-surface text-foreground/90 hover:border-[#F97316]/60",
                                              )}
                                            >
                                              {role}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
