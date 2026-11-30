import { ChevronDown, RotateCcw } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import anatomyBackImg from "@/assets/images/anatomy_back_studio_1795682546620.jpg";
import anatomyFrontImg from "@/assets/images/anatomy_front_studio_1795682547117.jpg";
import anatomySideImg from "@/assets/images/anatomy_side_studio_1795682545719.jpg";
import {
  ANATOMICAL_MUSCLE_ORDER,
  getMuscleAnatomy,
  MUSCLE_ANATOMY_MAP,
  type BodyViewAngle,
} from "@/lib/training/muscle-anatomy";
import type { BodyPartFilter } from "@/lib/training/types";
import { cn } from "@/lib/utils";

import type { MuscleAnatomyDetail } from "@/lib/training/muscle-anatomy";

export interface AnatomicalBodyExplorerProps {
  selectedMuscle: string;
  onSelectMuscle: (muscle: string) => void;
  matchingCount: number;
  totalCount: number;
  defaultBreakdownOpen?: boolean;
  showBreakdown?: boolean;
  breakdownEyebrow?: string;
  onJumpToExercises?: () => void;
}

const VIEW_TABS: Array<{ id: BodyViewAngle; label: string }> = [
  { id: "front", label: "Front" },
  { id: "side", label: "Side" },
  { id: "back", label: "Back" },
];

const VIEW_IMAGES: Record<BodyViewAngle, { src: string; alt: string }> = {
  front: {
    src: anatomyFrontImg,
    alt: "3D anatomical human muscular figure front view",
  },
  side: {
    src: anatomySideImg,
    alt: "3D anatomical human muscular figure side profile view",
  },
  back: {
    src: anatomyBackImg,
    alt: "3D anatomical human muscular figure back view",
  },
};

interface MuscleShapeDef {
  id: BodyPartFilter;
  paths: string[];
}

const VIEW_MUSCLE_SHAPES: Record<BodyViewAngle, MuscleShapeDef[]> = {
  front: [
    {
      id: "Back",
      paths: ["M136 68 L112 80 L116 87 L138 80 Z", "M164 68 L188 80 L184 87 L162 80 Z"],
    },
    {
      id: "Shoulders",
      paths: [
        "M114 82 C102 84 96 98 98 114 L109 112 C112 100 116 90 118 82 Z",
        "M186 82 C198 84 204 98 202 114 L191 112 C188 100 184 90 182 82 Z",
      ],
    },
    {
      id: "Chest",
      paths: [
        "M118 84 Q134 80 149 87 L149 118 Q130 123 117 113 C115 103 115 92 118 84 Z",
        "M182 84 Q166 80 151 87 L151 118 Q170 123 183 113 C185 103 185 92 182 84 Z",
      ],
    },
    {
      id: "Biceps",
      paths: [
        "M98 114 C92 128 90 144 93 156 L105 157 C110 144 113 128 111 112 Z",
        "M202 114 C208 128 210 144 207 156 L195 157 C190 144 187 128 189 112 Z",
      ],
    },
    {
      id: "Forearms / Grip",
      paths: [
        "M92 157 C86 170 82 184 82 197 L89 199 C94 185 100 171 104 157 Z",
        "M208 157 C214 170 218 184 218 197 L211 199 C206 185 200 171 196 157 Z",
      ],
    },
    {
      id: "Core",
      paths: [
        "M134 119 Q150 122 166 119 L164 178 L150 183 L136 178 Z",
        "M120 116 L134 120 L136 177 L122 173 C119 154 119 135 120 116 Z",
        "M180 116 L166 120 L164 177 L178 173 C181 154 181 135 180 116 Z",
      ],
    },
    {
      id: "Quads",
      paths: [
        "M114 218 C110 242 113 268 120 292 L140 292 L141 218 Z",
        "M186 218 C190 242 187 268 180 292 L160 292 L159 218 Z",
      ],
    },
    {
      id: "Hip Adductors",
      paths: ["M141 218 L149 218 L147 268 L141 268 Z", "M159 218 L151 218 L153 268 L159 268 Z"],
    },
    {
      id: "Tibialis / Shins",
      paths: ["M118 306 L126 306 L127 364 L120 364 Z", "M182 306 L174 306 L173 364 L180 364 Z"],
    },
    {
      id: "Calves",
      paths: [
        "M127 306 L138 306 C141 324 139 346 135 367 L127 367 Z",
        "M173 306 L162 306 C159 324 161 346 165 367 L173 367 Z",
      ],
    },
  ],
  side: [
    {
      id: "Back",
      paths: ["M140 72 C128 80 122 95 122 116 C122 136 127 154 132 170 L144 170 L142 116 Z"],
    },
    {
      id: "Chest",
      paths: ["M159 85 L173 95 C179 106 178 118 171 126 L157 126 Z"],
    },
    {
      id: "Core",
      paths: ["M142 126 L172 126 C176 144 174 162 171 174 L142 173 Z"],
    },
    {
      id: "Glutes",
      paths: ["M131 171 C122 184 122 206 131 222 L152 222 L150 174 Z"],
    },
    {
      id: "Quads",
      paths: ["M150 220 L171 220 C174 246 169 272 160 293 L147 293 C149 266 150 242 150 220 Z"],
    },
    {
      id: "Hamstrings",
      paths: ["M132 222 C130 246 132 272 139 293 L147 293 C149 266 149 242 150 222 Z"],
    },
    {
      id: "Tibialis / Shins",
      paths: ["M148 306 L158 306 L156 366 L147 366 Z"],
    },
    {
      id: "Calves",
      paths: ["M136 306 C127 322 128 345 137 368 L147 368 L148 306 Z"],
    },
    {
      id: "Shoulders",
      paths: ["M148 80 C135 83 130 97 132 114 L147 121 L162 114 C165 97 159 83 148 80 Z"],
    },
    {
      id: "Triceps",
      paths: ["M131 114 C128 131 130 148 136 162 L147 161 L146 119 Z"],
    },
    {
      id: "Biceps",
      paths: ["M147 119 L148 161 L159 160 C162 146 162 130 159 114 Z"],
    },
    {
      id: "Forearms / Grip",
      paths: ["M136 162 C138 176 144 191 152 204 L165 203 C164 188 161 174 158 160 Z"],
    },
  ],
  back: [
    {
      id: "Back",
      paths: [
        "M136 67 L112 79 L111 108 C113 132 122 154 130 172 L150 175 L170 172 C178 154 187 132 189 108 L188 79 L164 67 L150 72 Z",
      ],
    },
    {
      id: "Shoulders",
      paths: [
        "M112 79 C100 83 94 96 95 112 L107 109 C110 98 113 88 112 79 Z",
        "M188 79 C200 83 206 96 205 112 L193 109 C190 98 187 88 188 79 Z",
      ],
    },
    {
      id: "Triceps",
      paths: [
        "M94 112 C86 126 82 142 80 154 L91 157 C98 144 104 128 106 109 Z",
        "M206 112 C214 126 218 142 220 154 L209 157 C202 144 196 128 194 109 Z",
      ],
    },
    {
      id: "Forearms / Grip",
      paths: [
        "M79 154 C72 169 66 184 63 198 L72 201 C78 187 86 172 91 157 Z",
        "M221 154 C228 169 234 184 237 198 L228 201 C222 187 214 172 209 157 Z",
      ],
    },
    {
      id: "Glutes",
      paths: [
        "M124 173 C114 185 112 208 117 224 Q134 229 149 221 L149 175 Z",
        "M176 173 C186 185 188 208 183 224 Q166 229 151 221 L151 175 Z",
      ],
    },
    {
      id: "Hamstrings",
      paths: [
        "M116 223 C113 246 115 270 121 290 L142 290 C146 268 147 244 147 221 Z",
        "M184 223 C187 246 185 270 179 290 L158 290 C154 268 153 244 153 221 Z",
      ],
    },
    {
      id: "Calves",
      paths: [
        "M118 304 C111 322 113 345 121 369 L136 369 C141 346 143 324 139 304 Z",
        "M182 304 C189 322 187 345 179 369 L164 369 C159 346 157 324 161 304 Z",
      ],
    },
  ],
};

export function AnatomicalBodyExplorer({
  selectedMuscle,
  onSelectMuscle,
  matchingCount,
  totalCount,
  defaultBreakdownOpen = false,
  showBreakdown = true,
  breakdownEyebrow = "Muscle Breakdown",
}: AnatomicalBodyExplorerProps) {
  const [viewAngle, setViewAngle] = useState<BodyViewAngle>("front");
  const [hoveredMuscle, setHoveredMuscle] = useState<BodyPartFilter | null>(null);
  const [breakdownOpen, setBreakdownOpen] = useState(defaultBreakdownOpen);
  const [failedViews, setFailedViews] = useState<Record<BodyViewAngle, boolean>>({
    front: false,
    side: false,
    back: false,
  });

  const enterTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  function clearHoverTimers() {
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }

  function handlePointerEnterMuscle(e: ReactPointerEvent<SVGGElement>, muscleId: BodyPartFilter) {
    if (e.pointerType !== "mouse") return;
    clearHoverTimers();
    if (hoveredMuscle === muscleId) return;
    enterTimerRef.current = window.setTimeout(() => {
      setHoveredMuscle(muscleId);
    }, 32);
  }

  function handlePointerLeaveMuscle(e: ReactPointerEvent<SVGGElement>, muscleId: BodyPartFilter) {
    if (e.pointerType !== "mouse") return;
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
    }
    leaveTimerRef.current = window.setTimeout(() => {
      setHoveredMuscle((curr) => (curr === muscleId ? null : curr));
    }, 75);
  }

  function handleSelectFromBody(muscleId: BodyPartFilter) {
    clearHoverTimers();
    setHoveredMuscle(null);
    onSelectMuscle(muscleId);
  }

  function handleSelectFromQuickBar(muscleId: BodyPartFilter) {
    clearHoverTimers();
    setHoveredMuscle(null);
    onSelectMuscle(muscleId);
    const info = MUSCLE_ANATOMY_MAP[muscleId];
    if (info && !info.visibleViews.includes(viewAngle)) {
      setViewAngle(info.defaultView);
    }
  }

  function handleViewSwitch(nextView: BodyViewAngle) {
    clearHoverTimers();
    setHoveredMuscle(null);
    setViewAngle(nextView);
  }

  function handleMuscleKeyDown(e: KeyboardEvent<SVGGElement>, muscleId: BodyPartFilter) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelectFromBody(muscleId);
    }
  }

  const selectedAnatomy = getMuscleAnatomy(selectedMuscle);
  const hoveredAnatomy = hoveredMuscle ? getMuscleAnatomy(hoveredMuscle) : null;
  // Selected muscle has visual/text priority unless actively hovering another muscle cleanly
  const activeCalloutAnatomy = hoveredAnatomy ?? selectedAnatomy;
  const shapes = VIEW_MUSCLE_SHAPES[viewAngle];
  const currentMedia = VIEW_IMAGES[viewAngle];
  const showFallbackSilhouette = failedViews[viewAngle];

  return (
    <section
      id="training-anatomy"
      aria-label="Interactive Anatomical Muscle Explorer"
      className="flex min-w-0 flex-col gap-4"
    >
      {/* 3D STUDIO ANATOMICAL EXPLORER CARD */}
      <div className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-3 sm:p-4">
        {/* Top Controls: View Switcher (Front / Side / Back) + All Muscles Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Anatomical figure view angle"
            className="inline-flex items-center rounded-xl border border-border bg-background/80 p-1"
          >
            {VIEW_TABS.map((tab) => {
              const active = viewAngle === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-label={`${tab.label} view`}
                  aria-pressed={active}
                  onClick={() => handleViewSwitch(tab.id)}
                  className={cn(
                    "min-h-9 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5",
                    active
                      ? "bg-[#F97316] text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {selectedMuscle !== "All" ? (
            <button
              type="button"
              onClick={() => {
                clearHoverTimers();
                setHoveredMuscle(null);
                onSelectMuscle("All");
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border bg-background/70 px-2.5 py-1.5 text-xs font-medium text-muted-foreground whitespace-nowrap transition-colors hover:border-[#F97316]/60 hover:text-foreground sm:px-3"
            >
              <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
              All Muscles ({totalCount})
            </button>
          ) : (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              Showing all {totalCount}
            </span>
          )}
        </div>

        {/* Light Studio 3D Stage — locked geometry so hover NEVER shifts layout */}
        <div
          onPointerLeave={() => {
            clearHoverTimers();
            setHoveredMuscle(null);
          }}
          className="relative mt-3 flex flex-col items-center overflow-hidden rounded-xl border border-slate-200 bg-[#E9ECEF] px-3 pt-3 pb-2"
        >
          {/* Fixed-height Callout Bar */}
          <div className="mb-1.5 flex min-h-[3.25rem] w-full items-center justify-between gap-3 px-1">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-slate-500">
                {hoveredMuscle
                  ? "Previewing Target"
                  : selectedAnatomy
                    ? "Highlighted Target"
                    : "Select Any Muscle Group"}
              </p>
              <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                {activeCalloutAnatomy
                  ? `${activeCalloutAnatomy.label} — ${activeCalloutAnatomy.headCountLabel}`
                  : "Full Body Library (Click a muscle)"}
              </p>
            </div>
            <span className="shrink-0 font-mono text-xs font-semibold text-[#EA580C] tabular-nums">
              {matchingCount} {matchingCount === 1 ? "exercise" : "exercises"}
            </span>
          </div>

          {/* 3D Realistic Anatomical Figure + Pixel-Aligned Interactive SVG Overlay */}
          <div className="relative aspect-[3/4] w-full max-w-[390px] select-none overflow-hidden rounded-lg">
            {!showFallbackSilhouette && (
              <img
                key={viewAngle}
                src={currentMedia.src}
                alt={currentMedia.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() =>
                  setFailedViews((prev) => ({
                    ...prev,
                    [viewAngle]: true,
                  }))
                }
                className="pointer-events-none absolute inset-0 h-full w-full object-contain object-center"
              />
            )}

            <svg
              viewBox="0 0 300 400"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label={`Interactive 3D anatomical ${viewAngle} body diagram`}
              className="relative z-10 h-full w-full"
            >
              <defs>
                <linearGradient id="auctus-3d-orange-selected" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FF7A18" stopOpacity="0.88" />
                  <stop offset="55%" stopColor="#F97316" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#EA580C" stopOpacity="0.88" />
                </linearGradient>
                <linearGradient id="auctus-3d-orange-hover" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#FB923C" stopOpacity="0.78" />
                </linearGradient>
              </defs>

              {/* Fallback silhouette only if studio image fails to load */}
              {showFallbackSilhouette && (
                <g fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1" pointerEvents="none">
                  <ellipse cx="150" cy="42" rx="18" ry="23" />
                  <path d="M114 82 L186 82 L179 175 L121 175 Z" />
                  <path d="M116 175 L146 175 L142 365 L120 365 Z" />
                  <path d="M154 175 L184 175 L180 365 L158 365 Z" />
                </g>
              )}

              {/* VISUAL HIGHLIGHT LAYER (pointer-events="none" prevents flicker) */}
              <g pointerEvents="none" style={{ mixBlendMode: "multiply" }}>
                {shapes.map((shape) => {
                  const isSelected = selectedMuscle === shape.id;
                  const isHovered = hoveredMuscle === shape.id;
                  if (!isSelected && !isHovered && !showFallbackSilhouette) return null;

                  const fill = isSelected
                    ? "url(#auctus-3d-orange-selected)"
                    : isHovered
                      ? "url(#auctus-3d-orange-hover)"
                      : "#CBD5E1";

                  return (
                    <g key={`vis-${viewAngle}-${shape.id}`}>
                      {shape.paths.map((d, idx) => (
                        <path
                          key={idx}
                          d={d}
                          fill={fill}
                          stroke={isSelected ? "#C2410C" : isHovered ? "#EA580C" : "#94A3B8"}
                          strokeWidth={isSelected ? 1.5 : 1}
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>
                  );
                })}
              </g>

              {/* Luminous rim pass for selected/hovered clarity */}
              <g pointerEvents="none">
                {shapes.map((shape) => {
                  const isSelected = selectedMuscle === shape.id;
                  const isHovered = hoveredMuscle === shape.id;
                  if (!isSelected && !isHovered) return null;
                  return (
                    <g key={`rim-${viewAngle}-${shape.id}`}>
                      {shape.paths.map((d, idx) => (
                        <path
                          key={idx}
                          d={d}
                          fill={isSelected ? "#F97316" : "#FB923C"}
                          fillOpacity={isSelected ? 0.22 : 0.14}
                          stroke={isSelected ? "#EA580C" : "#FB923C"}
                          strokeWidth={isSelected ? 1.75 : 1.15}
                          strokeLinejoin="round"
                        />
                      ))}
                    </g>
                  );
                })}
              </g>

              {/* CLEAN DEDICATED HIT-TESTING LAYER */}
              <g data-view={viewAngle}>
                {shapes.map((shape) => {
                  const info = MUSCLE_ANATOMY_MAP[shape.id];
                  const isSelected = selectedMuscle === shape.id;
                  const [primaryPath, ...twinPaths] = shape.paths;
                  if (!primaryPath) return null;
                  return (
                    <g key={`hit-${viewAngle}-${shape.id}`}>
                      <g
                        role="button"
                        tabIndex={0}
                        aria-label={`Select ${info?.label ?? shape.id}`}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectFromBody(shape.id)}
                        onKeyDown={(e) => handleMuscleKeyDown(e, shape.id)}
                        onPointerEnter={(e) => handlePointerEnterMuscle(e, shape.id)}
                        onPointerLeave={(e) => handlePointerLeaveMuscle(e, shape.id)}
                        onFocus={() => setHoveredMuscle(shape.id)}
                        onBlur={() => setHoveredMuscle((curr) => (curr === shape.id ? null : curr))}
                        className="cursor-pointer outline-none"
                      >
                        <path d={primaryPath} fill="transparent" pointerEvents="all" />
                      </g>
                      {twinPaths.map((d, idx) => (
                        <path
                          key={idx}
                          d={d}
                          aria-hidden="true"
                          fill="transparent"
                          pointerEvents="all"
                          className="cursor-pointer"
                          onClick={() => handleSelectFromBody(shape.id)}
                          onPointerEnter={(e) => handlePointerEnterMuscle(e, shape.id)}
                          onPointerLeave={(e) => handlePointerLeaveMuscle(e, shape.id)}
                        />
                      ))}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>

        {/* Interactive Muscle Quick Selector */}
        <div className="mt-3">
          <p className="mb-1.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
            Select Muscle Group
          </p>
          <div className="flex flex-wrap gap-1.5">
            {ANATOMICAL_MUSCLE_ORDER.map((muscleId) => {
              const info = MUSCLE_ANATOMY_MAP[muscleId];
              const isSelected = selectedMuscle === muscleId;
              return (
                <button
                  key={muscleId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectFromQuickBar(muscleId)}
                  className={cn(
                    "min-h-8 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
                    isSelected
                      ? "border-[#F97316] bg-[#F97316] text-white"
                      : "border-border bg-background/70 text-muted-foreground hover:border-[#F97316]/60 hover:text-foreground",
                  )}
                >
                  {info?.shortLabel ?? muscleId}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {showBreakdown && (
        <MuscleBreakdownDrawer
          key={selectedAnatomy?.id ?? "all"}
          selectedAnatomy={selectedAnatomy}
          matchingCount={matchingCount}
          totalCount={totalCount}
          open={breakdownOpen}
          onToggle={() => setBreakdownOpen((prev) => !prev)}
          eyebrowLabel={breakdownEyebrow}
        />
      )}
    </section>
  );
}

export function MuscleBreakdownDrawer({
  selectedAnatomy,
  matchingCount,
  totalCount,
  eyebrowLabel = "Muscle Breakdown",
}: {
  selectedAnatomy: MuscleAnatomyDetail | null;
  matchingCount: number;
  totalCount: number;
  open?: boolean;
  onToggle?: () => void;
  eyebrowLabel?: string;
}) {
  const [showFullDetails, setShowFullDetails] = useState(false);

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
        <div className="min-w-0">
          <p className="eyebrow text-[#FB923C]">{eyebrowLabel}</p>
          <h2 className="text-display mt-0.5 text-xl text-foreground sm:text-2xl">
            {selectedAnatomy ? selectedAnatomy.label : `All ${totalCount} Exercises`}
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {matchingCount} matched
        </span>
      </div>

      {selectedAnatomy ? (
        <div className="mt-3 space-y-2.5">
          {/* JOINT ACTIONS FIRST */}
          <div className="rounded-xl border border-brand-orange/40 bg-brand-orange/[0.08] p-3">
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
              Primary Joint Actions
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {selectedAnatomy.primaryJointActions.map((action) => (
                <span
                  key={action}
                  className="rounded-md border border-brand-orange/40 bg-background/85 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm"
                >
                  {action}
                </span>
              ))}
            </div>
          </div>

          {/* CONCISE HEADS & FUNCTIONAL ROLE */}
          <div className="space-y-1 text-xs text-muted-foreground">
            <p className="leading-relaxed">
              <span className="font-mono uppercase tracking-[0.1em] text-foreground/80">
                {selectedAnatomy.headCountLabel}:
              </span>{" "}
              {selectedAnatomy.sections.map((s) => s.name).join(" · ")}
            </p>
            <p className="leading-relaxed">
              <span className="font-mono uppercase tracking-[0.1em] text-foreground/80">Role:</span>{" "}
              <span className="text-foreground/90">{selectedAnatomy.shortFunctionalRole}</span>
            </p>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <button
              type="button"
              aria-expanded={showFullDetails}
              aria-label="Toggle full biomechanical breakdown"
              onClick={() => setShowFullDetails((prev) => !prev)}
              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#FB923C] hover:underline underline-offset-4"
            >
              {showFullDetails ? "Hide details ↑" : "See more →"}
            </button>
            <span className="font-mono text-[0.65rem] text-muted-foreground">
              {selectedAnatomy.anatomicalName}
            </span>
          </div>

          {showFullDetails && (
            <div className="mt-3 space-y-3.5 border-t border-border/60 pt-3">
              <p className="text-xs font-light leading-relaxed text-foreground/90">
                {selectedAnatomy.summary}
              </p>

              <div>
                <h3 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#FB923C]">
                  Sections &amp; Heads ({selectedAnatomy.sections.length})
                </h3>
                <ul className="mt-2 divide-y divide-border/60 border-y border-border/60">
                  {selectedAnatomy.sections.map((section, idx) => (
                    <li key={section.name} className="py-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xs text-[#F97316] tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span className="text-sm font-medium text-foreground">{section.name}</span>
                      </div>
                      <p className="mt-0.5 pl-6 text-xs font-light leading-relaxed text-muted-foreground">
                        {section.role}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#FB923C]">
                  Movement Emphasis &amp; Biomechanics
                </h3>
                <ul className="mt-2 space-y-2">
                  {selectedAnatomy.keyMovements.map((movement) => (
                    <li
                      key={movement.action}
                      className="rounded-xl border border-border/70 bg-background/50 px-3 py-2"
                    >
                      <p className="text-sm font-medium text-foreground">{movement.action}</p>
                      <p className="mt-0.5 text-xs font-light leading-relaxed text-muted-foreground">
                        {movement.emphasisNote}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-3 text-xs font-light leading-relaxed text-muted-foreground">
          Click any muscle on the 3D anatomical figure to view primary joint actions, heads, and
          matching exercises.
        </p>
      )}
    </div>
  );
}
