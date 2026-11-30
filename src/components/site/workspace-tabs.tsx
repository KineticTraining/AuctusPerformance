import { Link } from "@tanstack/react-router";
import { Compass, Dumbbell, UploadCloud } from "lucide-react";

import { useUiLabels } from "@/hooks/use-site-config";
import { cn } from "@/lib/utils";

export function WorkspaceTabs({
  active,
  onSelectTrainingTab,
  labels,
}: {
  active: "muscle-map" | "exercises" | "analysis" | "library";
  onSelectTrainingTab?: (tab: "muscle-map" | "exercises") => void;
  labels?: Record<string, string>;
}) {
  const { label } = useUiLabels(labels);
  const muscleMapLabel = label("tab.muscleMap");
  const exercisesLabel = label("tab.exercises");
  const aiVideoLabel = label("tab.aiVideo");

  return (
    <div
      role="tablist"
      aria-label="Training main tabs"
      className="mb-4 flex w-full flex-col gap-1 rounded-xl border border-border bg-surface p-1 sm:mb-6 sm:inline-flex sm:w-auto sm:flex-row sm:flex-wrap"
    >
      {onSelectTrainingTab ? (
        <button
          type="button"
          role="tab"
          aria-selected={active === "muscle-map"}
          onClick={() => onSelectTrainingTab("muscle-map")}
          className={cn(
            "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:justify-start sm:px-4 sm:text-sm",
            active === "muscle-map"
              ? "bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-coral)] text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Compass className="size-4 shrink-0" aria-hidden="true" />
          <span className="text-left leading-tight">{muscleMapLabel}</span>
        </button>
      ) : (
        <Link
          to="/training"
          search={{ tab: "muscle-map" }}
          role="tab"
          aria-selected={active === "muscle-map"}
          className={cn(
            "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:justify-start sm:px-4 sm:text-sm",
            active === "muscle-map"
              ? "bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-coral)] text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Compass className="size-4 shrink-0" aria-hidden="true" />
          <span className="text-left leading-tight">{muscleMapLabel}</span>
        </Link>
      )}

      {onSelectTrainingTab ? (
        <button
          type="button"
          role="tab"
          aria-selected={active === "exercises"}
          onClick={() => onSelectTrainingTab("exercises")}
          className={cn(
            "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:justify-start sm:px-4 sm:text-sm",
            active === "exercises"
              ? "bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-coral)] text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Dumbbell className="size-4 shrink-0" aria-hidden="true" />
          <span>{exercisesLabel}</span>
        </button>
      ) : (
        <Link
          to="/training"
          search={{ tab: "exercises" }}
          role="tab"
          aria-selected={active === "exercises"}
          className={cn(
            "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:justify-start sm:px-4 sm:text-sm",
            active === "exercises"
              ? "bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-coral)] text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Dumbbell className="size-4 shrink-0" aria-hidden="true" />
          <span>{exercisesLabel}</span>
        </Link>
      )}

      <Link
        to="/submit"
        role="tab"
        aria-selected={active === "analysis"}
        className={cn(
          "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:justify-start sm:px-4 sm:text-sm",
          active === "analysis"
            ? "bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-coral)] text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <UploadCloud className="size-4 shrink-0" aria-hidden="true" />
        <span>{aiVideoLabel}</span>
      </Link>
    </div>
  );
}
