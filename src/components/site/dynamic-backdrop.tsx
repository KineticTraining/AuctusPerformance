import { useEffect, useRef, useState } from "react";

interface ClickImpulse {
  id: number;
  x: number;
  y: number;
  color: string;
}

/**
 * DynamicBackdrop provides an evidence-based sports science atmosphere that responds
 * smoothly to scroll depth, scroll velocity, and user clicks/taps.
 *
 * Utilizes the expanded vibrant athletic palette:
 * - Amber & Coral (Speed / High-Velocity Acceleration)
 * - Rose & Magenta (Force Production / Hypertrophy)
 * - Teal & Emerald (Cellular Recovery / Metabolic Health)
 * - Violet & Indigo (Neuromuscular Precision / Depth)
 *
 * Respects prefers-reduced-motion with an elegant, static multi-stop fallback.
 */
export function DynamicBackdrop() {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [mounted, setMounted] = useState(true);

  // References for animation frame tracking
  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const velocityRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const targetMouseRef = useRef({ x: 0.5, y: 0.3 });
  const currentMouseRef = useRef({ x: 0.5, y: 0.3 });

  // DOM node references for GPU-composited transforms without React re-renders
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const orb3Ref = useRef<HTMLDivElement>(null);
  const orb4Ref = useRef<HTMLDivElement>(null);
  const mouseGlowRef = useRef<HTMLDivElement>(null);
  const svgParallaxRef = useRef<SVGSVGElement>(null);

  // Click impulses
  const [impulses, setImpulses] = useState<ClickImpulse[]>([]);
  const impulseCounterRef = useRef(0);

  useEffect(() => {
    setMounted(true);
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const onMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", onMotionChange);
    } else {
      mediaQuery.addListener(onMotionChange);
    }

    if (mediaQuery.matches) {
      return () => {
        if (mediaQuery.removeEventListener) {
          mediaQuery.removeEventListener("change", onMotionChange);
        } else {
          mediaQuery.removeListener(onMotionChange);
        }
      };
    }

    // Passive scroll listener
    const onScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
      targetScrollRef.current = progress;

      const deltaY = scrollY - lastScrollYRef.current;
      velocityRef.current = Math.min(30, Math.max(-30, deltaY));
      lastScrollYRef.current = scrollY;
    };

    // Passive mouse move listener
    const onMouseMove = (e: MouseEvent) => {
      targetMouseRef.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };

    // Click / tap impulse wave
    const onPointerDown = (e: PointerEvent) => {
      // Don't trigger on text selections or inside input elements if typing
      const target = e.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;

      const colors = [
        "var(--brand-amber)",
        "var(--brand-coral)",
        "var(--brand-rose)",
        "var(--brand-teal)",
        "var(--brand-violet)",
      ];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const nextId = ++impulseCounterRef.current;
      setImpulses((prev) => [
        ...prev.slice(-2),
        { id: nextId, x: e.clientX, y: e.clientY, color: randomColor },
      ]);

      window.setTimeout(() => {
        setImpulses((prev) => prev.filter((item) => item.id !== nextId));
      }, 950);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    onScroll();

    let animationFrameId: number;

    const tick = () => {
      // Smooth lerp for scroll progress (inertia)
      const spDiff = targetScrollRef.current - currentScrollRef.current;
      currentScrollRef.current += spDiff * 0.08;

      // Smooth decay for velocity
      velocityRef.current *= 0.88;

      // Smooth lerp for mouse coords
      const mxDiff = targetMouseRef.current.x - currentMouseRef.current.x;
      const myDiff = targetMouseRef.current.y - currentMouseRef.current.y;
      currentMouseRef.current.x += mxDiff * 0.06;
      currentMouseRef.current.y += myDiff * 0.06;

      const sp = currentScrollRef.current;
      const vel = velocityRef.current;
      const mx = currentMouseRef.current.x;
      const my = currentMouseRef.current.y;

      // Orb 1: Primary Acceleration Orb (Amber / Coral) -> Shifts across top & mid
      if (orb1Ref.current) {
        const xPercent = 20 + sp * 35 + mx * 8;
        const yPercent = 10 + sp * 40 + my * 6;
        const scale = 1 + Math.min(0.25, Math.abs(vel) * 0.015);
        // Fade slightly when deep into lower science/footer sections
        const opacity = sp < 0.4 ? 0.22 : Math.max(0.08, 0.22 - (sp - 0.4) * 0.3);
        orb1Ref.current.style.transform = `translate3d(${xPercent}vw, ${yPercent}vh, 0) scale(${scale})`;
        orb1Ref.current.style.opacity = `${opacity}`;
      }

      // Orb 2: Force / Hypertrophy Core (Rose / Magenta) -> Becomes prominent in training section
      if (orb2Ref.current) {
        const xPercent = 65 - sp * 30 - mx * 10;
        const yPercent = 25 + sp * 50 - my * 8;
        const scale = 0.9 + sp * 0.3;
        // Peak opacity around sp=0.35 - 0.65
        const midDist = Math.abs(sp - 0.45);
        const opacity = Math.max(0.06, 0.24 - midDist * 0.35);
        orb2Ref.current.style.transform = `translate3d(${xPercent}vw, ${yPercent}vh, 0) scale(${scale})`;
        orb2Ref.current.style.opacity = `${opacity}`;
      }

      // Orb 3: Vitality / Recovery Core (Kinetic Teal / Emerald) -> Glows in science & nutrition sections
      if (orb3Ref.current) {
        const xPercent = 15 + sp * 55 + mx * 12;
        const yPercent = 45 + sp * 30 + my * 10;
        const scale = 0.85 + Math.max(0, (sp - 0.4) * 0.4);
        // Rises in late-mid scroll (nutrition & science hub)
        const tealWeight = sp > 0.45 ? Math.min(0.24, 0.08 + (sp - 0.45) * 0.4) : 0.06;
        orb3Ref.current.style.transform = `translate3d(${xPercent}vw, ${yPercent}vh, 0) scale(${scale})`;
        orb3Ref.current.style.opacity = `${tealWeight}`;
      }

      // Orb 4: Neuromuscular Precision Core (Deep Violet / Twilight Indigo) -> Grounding footer & depth
      if (orb4Ref.current) {
        const xPercent = 50 - sp * 20;
        const yPercent = 60 + sp * 25;
        const opacity = Math.min(0.22, 0.1 + sp * 0.15);
        orb4Ref.current.style.transform = `translate3d(${xPercent}vw, ${yPercent}vh, 0)`;
        orb4Ref.current.style.opacity = `${opacity}`;
      }

      // Mouse interactive follower glow
      if (mouseGlowRef.current) {
        const xPx = mx * window.innerWidth;
        const yPx = my * window.innerHeight;
        mouseGlowRef.current.style.transform = `translate3d(${xPx}px, ${yPx}px, 0) translate(-50%, -50%)`;
      }

      // Subtle SVG biomechanical line parallax
      if (svgParallaxRef.current) {
        const translateY = (sp - 0.5) * 60;
        const rotate = (sp - 0.5) * 4;
        svgParallaxRef.current.style.transform = `translate3d(0, ${translateY}px, 0) rotate(${rotate}deg)`;
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("pointerdown", onPointerDown);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", onMotionChange);
      } else {
        mediaQuery.removeListener(onMotionChange);
      }
    };
  }, []);

  if (!mounted) {
    return null;
  }

  // Static fallback when prefers-reduced-motion is enabled
  if (reducedMotion) {
    return (
      <div
        data-testid="static-backdrop"
        data-reduced-motion="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 15%, color-mix(in oklab, var(--brand-amber) 16%, transparent), transparent 50%), " +
              "radial-gradient(circle at 80% 40%, color-mix(in oklab, var(--brand-coral) 14%, transparent), transparent 55%), " +
              "radial-gradient(circle at 35% 75%, color-mix(in oklab, var(--brand-teal) 14%, transparent), transparent 60%), " +
              "radial-gradient(circle at 70% 90%, color-mix(in oklab, var(--brand-violet) 18%, transparent), transparent 55%)",
          }}
        />
        {/* Subtle geometric calibration grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0/2%)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/2%)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      </div>
    );
  }

  return (
    <div
      data-testid="dynamic-backdrop"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Dynamic Mesh Orb 1: Amber & High-Velocity Orange */}
      <div
        ref={orb1Ref}
        className="absolute -top-32 -left-32 h-[550px] w-[550px] rounded-full blur-[130px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-amber) 0%, var(--brand-orange) 55%, transparent 75%)",
          opacity: 0.22,
        }}
      />

      {/* Dynamic Mesh Orb 2: Electric Coral, Warm Rose & Athletic Magenta */}
      <div
        ref={orb2Ref}
        className="absolute top-1/4 -right-32 h-[580px] w-[580px] rounded-full blur-[140px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-coral) 0%, var(--brand-rose) 45%, var(--brand-magenta) 80%, transparent 100%)",
          opacity: 0.18,
        }}
      />

      {/* Dynamic Mesh Orb 3: Kinetic Teal & Vitality Emerald */}
      <div
        ref={orb3Ref}
        className="absolute top-1/2 -left-24 h-[520px] w-[520px] rounded-full blur-[130px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-teal) 0%, var(--brand-emerald) 60%, transparent 85%)",
          opacity: 0.12,
        }}
      />

      {/* Dynamic Mesh Orb 4: Deep Electric Violet & Twilight Indigo */}
      <div
        ref={orb4Ref}
        className="absolute bottom-10 right-1/4 h-[600px] w-[600px] rounded-full blur-[150px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--brand-violet) 0%, var(--brand-indigo) 65%, transparent 85%)",
          opacity: 0.16,
        }}
      />

      {/* Mouse Follower Glow (Ambient Athletic Energy) */}
      <div
        ref={mouseGlowRef}
        className="absolute top-0 left-0 h-80 w-80 rounded-full blur-[90px] will-change-transform transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--brand-coral) 40%, var(--brand-amber)) 0%, transparent 70%)",
          opacity: 0.14,
        }}
      />

      {/* Subtle Biomechanical Grid Lines and Kinetic Force Rays */}
      <svg
        ref={svgParallaxRef}
        className="absolute inset-0 h-full w-full opacity-[0.06] transition-transform duration-300 will-change-transform"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="bg-vector-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--brand-amber)" />
            <stop offset="35%" stopColor="var(--brand-coral)" />
            <stop offset="70%" stopColor="var(--brand-teal)" />
            <stop offset="100%" stopColor="var(--brand-violet)" />
          </linearGradient>
        </defs>

        {/* Diagonal trajectory force angles */}
        <line
          x1="-10%"
          y1="20%"
          x2="110%"
          y2="45%"
          stroke="url(#bg-vector-grad)"
          strokeWidth="1.2"
          strokeDasharray="6 12"
        />
        <line
          x1="-10%"
          y1="55%"
          x2="110%"
          y2="80%"
          stroke="url(#bg-vector-grad)"
          strokeWidth="1.2"
          strokeDasharray="4 16"
        />
        <line
          x1="20%"
          y1="-10%"
          x2="70%"
          y2="110%"
          stroke="url(#bg-vector-grad)"
          strokeWidth="0.8"
          strokeDasharray="3 14"
        />

        {/* Isometric velocity arcs */}
        <circle
          cx="85%"
          cy="30%"
          r="220"
          stroke="url(#bg-vector-grad)"
          strokeWidth="1"
          fill="none"
          strokeDasharray="8 16"
        />
        <circle
          cx="15%"
          cy="75%"
          r="300"
          stroke="url(#bg-vector-grad)"
          strokeWidth="1"
          fill="none"
          strokeDasharray="10 20"
        />
      </svg>

      {/* Subtle coordinate dot-matrix grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0/2%)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/2%)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* Interactive Click/Tap Concentric Impulse Wave */}
      {impulses.map((impulse) => (
        <span
          key={impulse.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full animate-ping"
          style={{
            left: impulse.x,
            top: impulse.y,
            width: "120px",
            height: "120px",
            border: `2px solid ${impulse.color}`,
            boxShadow: `0 0 24px color-mix(in oklab, ${impulse.color} 50%, transparent)`,
            opacity: 0.65,
            animationDuration: "900ms",
            animationTimingFunction: "cubic-bezier(0.1, 0.8, 0.2, 1)",
          }}
        />
      ))}
    </div>
  );
}
