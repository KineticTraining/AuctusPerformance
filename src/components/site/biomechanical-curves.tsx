import { useId, useState } from "react";

export type BiomechCurveType = "rfd" | "force-velocity" | "ssc-elastic";

interface CurveProfile {
  id: BiomechCurveType;
  name: string;
  tag: string;
  colorGrad: string[];
  path: string;
  areaPath: string;
  baseline: string;
  nodes: Array<{ x: number; y: number; label: string; detail: string; color: string }>;
}

const PROFILES: Record<BiomechCurveType, CurveProfile> = {
  rfd: {
    id: "rfd",
    name: "Rate of Force Development",
    tag: "0–150ms Impulse",
    colorGrad: ["var(--brand-amber)", "var(--brand-coral)", "var(--brand-rose)"],
    // Steep early slope for explosive RFD
    path: "M16 118 C52 118, 68 62, 108 42 C148 24, 192 38, 240 28 C288 18, 340 24, 404 22",
    areaPath:
      "M16 118 C52 118, 68 62, 108 42 C148 24, 192 38, 240 28 C288 18, 340 24, 404 22 L404 118 Z",
    baseline: "M16 118 C80 114, 140 102, 210 90 C280 78, 340 68, 404 58",
    nodes: [
      {
        x: 108,
        y: 42,
        label: "Peak RFD (ΔF/Δt)",
        detail: "Rapid initial neuromuscular firing",
        color: "var(--brand-amber)",
      },
      {
        x: 240,
        y: 28,
        label: "Max Force Production",
        detail: "Full motor unit recruitment",
        color: "var(--brand-coral)",
      },
      {
        x: 404,
        y: 22,
        label: "Peak Velocity Release",
        detail: "Terminal acceleration phase",
        color: "var(--brand-rose)",
      },
    ],
  },
  "force-velocity": {
    id: "force-velocity",
    name: "Force-Velocity Power",
    tag: "Max Mechanical Power",
    colorGrad: ["var(--brand-coral)", "var(--brand-magenta)", "var(--brand-violet)"],
    // Classic hyperbolic-like optimal power curve
    path: "M16 28 C70 32, 120 54, 175 70 C230 86, 290 104, 348 112 C376 116, 395 118, 404 118",
    areaPath:
      "M16 28 C70 32, 120 54, 175 70 C230 86, 290 104, 348 112 C376 116, 395 118, 404 118 L16 118 Z",
    baseline: "M16 45 C90 52, 170 75, 250 92 C320 106, 370 115, 404 118",
    nodes: [
      {
        x: 16,
        y: 28,
        label: "Isometric F0",
        detail: "Theoretical max force capacity",
        color: "var(--brand-coral)",
      },
      {
        x: 175,
        y: 70,
        label: "Optimal Power (Pmax)",
        detail: "Peak force × velocity product",
        color: "var(--brand-magenta)",
      },
      {
        x: 404,
        y: 118,
        label: "Max Velocity (V0)",
        detail: "Unloaded contraction speed",
        color: "var(--brand-violet)",
      },
    ],
  },
  "ssc-elastic": {
    id: "ssc-elastic",
    name: "Tendon Stretch-Shortening",
    tag: "Elastic Energy Recoil",
    colorGrad: ["var(--brand-teal)", "var(--brand-emerald)", "var(--brand-violet)"],
    // Stretch-shortening cycle: eccentric dip -> amortization valley -> explosive elastic rebound
    path: "M16 80 C60 84, 85 112, 130 114 C155 115, 175 106, 205 60 C235 20, 275 18, 320 32 C365 48, 385 70, 404 74",
    areaPath:
      "M16 80 C60 84, 85 112, 130 114 C155 115, 175 106, 205 60 C235 20, 275 18, 320 32 C365 48, 385 70, 404 74 L404 118 L16 118 Z",
    baseline: "M16 85 C90 88, 160 86, 230 82 C300 78, 360 76, 404 74",
    nodes: [
      {
        x: 130,
        y: 114,
        label: "Amortization Dip",
        detail: "Passive tendon strain energy storage",
        color: "var(--brand-teal)",
      },
      {
        x: 205,
        y: 60,
        label: "Elastic Recoil Kick",
        detail: "Fascial kinetic rebound release",
        color: "var(--brand-emerald)",
      },
      {
        x: 320,
        y: 32,
        label: "Flight Phase Apex",
        detail: "Terminal concentric propulsion",
        color: "var(--brand-violet)",
      },
    ],
  },
};

/**
 * InteractiveForceCurve: Dynamic sports-science kinetic trajectory with selectable
 * biomechanical curves (RFD, Force-Velocity, Stretch-Shortening Cycle), hoverable
 * metric nodes, and vibrant multi-stop athletic gradients.
 */
export function ForceCurveAccent({
  className = "w-full max-w-md",
  interactive = true,
}: {
  className?: string;
  interactive?: boolean;
}) {
  const [activeProfile, setActiveProfile] = useState<BiomechCurveType>("rfd");
  const [activeNode, setActiveNode] = useState<number | null>(null);

  const uid = useId().replace(/:/g, "");
  const strokeGrad = `force-grad-${uid}`;
  const fillGrad = `force-fill-${uid}`;

  const current = PROFILES[activeProfile];

  return (
    <div className={`space-y-3 ${className}`}>
      {interactive && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
          <div className="flex items-center gap-1.5">
            {(["rfd", "force-velocity", "ssc-elastic"] as BiomechCurveType[]).map((type) => {
              const p = PROFILES[type];
              const isSelected = activeProfile === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setActiveProfile(type);
                    setActiveNode(null);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-accent/80 text-foreground ring-1 ring-border shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-surface-raised"
                  }`}
                >
                  {type === "rfd"
                    ? "RFD Curve"
                    : type === "force-velocity"
                      ? "F-V Profile"
                      : "SSC Recoil"}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">{current.tag}</span>
        </div>
      )}

      <div className="relative">
        <svg
          viewBox="0 0 420 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={strokeGrad}
              x1="16"
              y1="118"
              x2="404"
              y2="22"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={current.colorGrad[0]} />
              <stop offset="50%" stopColor={current.colorGrad[1]} />
              <stop offset="100%" stopColor={current.colorGrad[2]} />
            </linearGradient>
            <linearGradient
              id={fillGrad}
              x1="0"
              y1="20"
              x2="0"
              y2="122"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={current.colorGrad[1]} stopOpacity="0.18" />
              <stop offset="100%" stopColor={current.colorGrad[0]} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Calibrated axis hairlines */}
          <line
            x1="16"
            y1="118"
            x2="404"
            y2="118"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <line
            x1="16"
            y1="20"
            x2="16"
            y2="118"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <line
            x1="16"
            y1="69"
            x2="404"
            y2="69"
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeDasharray="3 5"
            strokeWidth="1"
          />

          {/* Area fill beneath force trajectory */}
          <path
            d={current.areaPath}
            fill={`url(#${fillGrad})`}
            className="transition-all duration-500 ease-out"
          />

          {/* Secondary baseline envelope */}
          <path
            d={current.baseline}
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeDasharray="4 4"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />

          {/* Primary dynamic trajectory curve */}
          <path
            d={current.path}
            stroke={`url(#${strokeGrad})`}
            strokeWidth="2.4"
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />

          {/* Interactive inflection nodes */}
          {current.nodes.map((node, idx) => {
            const isHovered = activeNode === idx;
            return (
              <g
                key={`${current.id}-${node.label}`}
                className="cursor-pointer"
                onMouseEnter={() => setActiveNode(idx)}
                onMouseLeave={() => setActiveNode(null)}
                onClick={() => setActiveNode(activeNode === idx ? null : idx)}
              >
                {/* Hit area */}
                <circle cx={node.x} cy={node.y} r="14" fill="transparent" />
                {/* Outer ripple when hovered */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isHovered ? "7" : "4.5"}
                  fill={node.color}
                  fillOpacity={isHovered ? "0.35" : "0.15"}
                  className="transition-all duration-200"
                />
                {/* Center dot */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="3.2"
                  fill={node.color}
                  className="transition-all duration-200"
                />
              </g>
            );
          })}
        </svg>

        {/* Dynamic tooltip on node hover */}
        {activeNode !== null && current.nodes[activeNode] && (
          <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md border border-border/70 bg-popover/95 px-2.5 py-1 text-center shadow-lg backdrop-blur-sm transition-all">
            <p className="font-mono text-xs font-semibold text-foreground">
              {current.nodes[activeNode].label}
            </p>
            <p className="text-[10px] text-muted-foreground">{current.nodes[activeNode].detail}</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground/80">
        <span>Time (ms) / Velocity (m/s)</span>
        <span>Force Output (N) / Power (W)</span>
      </div>
    </div>
  );
}

/**
 * StrideVectorDivider: Multi-stop athletic spectrum divider with interactive hover ripple
 * and biomechanical gait oscillation waveform.
 */
export function StrideVectorDivider({ className = "w-full" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const grad = `stride-grad-${uid}`;
  const [pulsePosition, setPulsePosition] = useState<number | null>(null);

  return (
    <div
      className={`group relative overflow-hidden py-2 ${className}`}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        setPulsePosition(pct * 640);
      }}
      onMouseLeave={() => setPulsePosition(null)}
    >
      <svg
        viewBox="0 0 640 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={grad} x1="0" y1="16" x2="640" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-amber)" stopOpacity="0.45" />
            <stop offset="25%" stopColor="var(--brand-coral)" stopOpacity="0.7" />
            <stop offset="50%" stopColor="var(--brand-rose)" stopOpacity="0.8" />
            <stop offset="75%" stopColor="var(--brand-violet)" stopOpacity="0.75" />
            <stop offset="100%" stopColor="var(--brand-teal)" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Baseline hairline */}
        <line
          x1="0"
          y1="16"
          x2="640"
          y2="16"
          stroke="currentColor"
          strokeOpacity="0.08"
          strokeWidth="1"
        />

        {/* Dynamic stride force oscillation */}
        <path
          d="M0 16 H180 C210 16, 224 6, 248 6 C272 6, 286 26, 310 26 C334 26, 348 16, 378 16 H640"
          stroke={`url(#${grad})`}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Secondary echo pulse */}
        <path
          d="M210 16 C225 9, 235 9, 248 9 C265 9, 275 23, 290 23 C305 23, 315 16, 335 16"
          stroke="var(--brand-teal)"
          strokeOpacity="0.3"
          strokeDasharray="2 4"
          strokeWidth="1"
        />

        {/* Interactive tracking marker */}
        {pulsePosition !== null && (
          <g>
            <circle
              cx={pulsePosition}
              cy="16"
              r="5"
              fill="var(--brand-amber)"
              fillOpacity="0.85"
              className="animate-pulse"
            />
            <circle
              cx={pulsePosition}
              cy="16"
              r="10"
              stroke="var(--brand-coral)"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
