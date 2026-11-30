import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenText,
  ChevronDown,
  HeartPulse,
  PlayCircle,
  UploadCloud,
  Utensils,
} from "lucide-react";
import { useState } from "react";

import { AthleticImage } from "@/components/site/athletic-image";
import { ForceCurveAccent, StrideVectorDivider } from "@/components/site/biomechanical-curves";
import { PageWithOutline, type OutlineSection } from "@/components/site/page-outline";
import { FaqSection } from "@/components/site/social-proof-faq";
import { WorkingOnCard } from "@/components/site/working-on-card";
import { Button } from "@/components/ui/button";
import { useSiteConfig } from "@/hooks/use-site-config";
import { SITE_MEDIA } from "@/lib/media";

const HOME_OUTLINE: OutlineSection[] = [
  { id: "hero", label: "Overview" },
  { id: "platform", label: "Five Hubs" },
  { id: "working-on", label: "Current Focus" },
  { id: "ai-video", label: "AI Video" },
  { id: "faq", label: "Quick Answers" },
  { id: "get-started", label: "Get Started" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Auctus Performance — Sports Science, Nutrition & Athletic Coaching" },
      {
        name: "description",
        content:
          "Understand the science behind athletics and health—without wasting time. Training progressions, verified nutrition data, latest science, and AI video analysis.",
      },
      { property: "og:title", content: "Auctus Performance" },
      {
        property: "og:description",
        content: "Understand the science behind athletics and health—without wasting time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const PRIMARY_HUBS = [
  {
    index: "01",
    icon: PlayCircle,
    title: "Training",
    body: "125 curated exercises, muscle filters & workout builder.",
    to: "/training" as const,
    cta: "Open Training",
    gradientClass:
      "border-amber-400/40 bg-gradient-to-br from-[#9A3412] via-[#C2410C]/90 to-[#E11D48]/85 shadow-amber-950/20",
  },
  {
    index: "02",
    icon: HeartPulse,
    title: "Recovery",
    body: "Sleep, tendon load & readiness protocols.",
    to: "/articles" as const,
    cta: "Read Recovery",
    gradientClass:
      "border-violet-400/40 bg-gradient-to-br from-[#312E81] via-[#4F46E5]/90 to-[#7C3AED]/85 shadow-indigo-950/20",
  },
];

const SECONDARY_HUBS = [
  {
    index: "03",
    icon: Utensils,
    title: "Nutrition",
    body: "26 essential nutrients & priority tiers.",
    to: "/nutrition" as const,
    cta: "Open Nutrition",
    gradientClass:
      "border-teal-400/40 bg-gradient-to-br from-[#064E3B] via-[#059669]/90 to-[#0D9488]/85 shadow-emerald-950/20",
  },
  {
    index: "04",
    icon: BookOpenText,
    title: "Latest Science",
    body: "Sports research with filters & reader ratings.",
    to: "/articles" as const,
    cta: "Browse Science",
    gradientClass:
      "border-rose-400/40 bg-gradient-to-br from-[#831843] via-[#BE185D]/90 to-[#E11D48]/85 shadow-rose-950/20",
  },
  {
    index: "05",
    icon: UploadCloud,
    title: "AI Video",
    body: "Upload a clip or URL for mechanical cues.",
    to: "/submit" as const,
    cta: "Try AI Video",
    gradientClass:
      "border-cyan-400/40 bg-gradient-to-br from-[#0E7490] via-[#0284C7]/90 to-[#2563EB]/85 shadow-cyan-950/20",
  },
];

function LandingPage() {
  const [sampleOpen, setSampleOpen] = useState(false);
  const { exercises, label } = useSiteConfig();

  const heroPrimaryLabel =
    label("home.heroCtaPrimary") === "Explore 139 Exercises" ||
    label("home.heroCtaPrimary") === "Explore 125 Exercises"
      ? `Explore ${exercises.length} Exercises`
      : label("home.heroCtaPrimary");

  return (
    <PageWithOutline title="Auctus Performance" sections={HOME_OUTLINE}>
      <div className="space-y-16 pb-12 sm:space-y-24">
        {/* Hero Section with Full-Bleed In-Gym Backdrop Behind Typography */}
        <section
          id="hero"
          className="scroll-mt-24 relative isolate overflow-hidden rounded-2xl border border-border/70 bg-surface sm:rounded-3xl"
        >
          <AthleticImage
            src={SITE_MEDIA.heroCourt.src}
            alt={SITE_MEDIA.heroCourt.alt}
            width={SITE_MEDIA.heroCourt.width}
            height={SITE_MEDIA.heroCourt.height}
            decoding="async"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-50 brightness-75"
          />
          <div className="absolute inset-0 -z-10 bg-fade-left" aria-hidden="true" />
          <div className="absolute inset-0 -z-10 bg-fade-up" aria-hidden="true" />
          <div className="absolute inset-0 -z-10 bg-tint opacity-80" aria-hidden="true" />

          <div className="relative px-6 py-12 sm:px-10 sm:py-16 lg:px-12 lg:py-20">
            <span
              className="block h-[3px] w-24 rounded-full bg-gradient-to-r from-[var(--brand-amber)] via-[var(--brand-coral)] via-[var(--brand-rose)] via-[var(--brand-violet)] to-[var(--brand-teal)]"
              aria-hidden="true"
            />
            <p className="eyebrow mt-5 inline-flex items-center gap-2 text-brand-amber">
              <span className="size-2 rounded-full bg-brand-amber" />
              Auctus Performance
            </p>
            <h1 className="text-display mt-3 max-w-4xl text-3xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {label("home.heroTitle")}
              <span className="text-sunset">{label("home.heroAccent")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/85 sm:text-lg">
              {label("home.heroSubtitle")}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild variant="hero" size="lg" className="min-h-11 gap-2">
                <Link to="/training">
                  {heroPrimaryLabel}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="glass" size="lg" className="min-h-11">
                <Link to="/submit">{label("home.heroCtaSecondary")}</Link>
              </Button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-6 border-t border-border/70 pt-6 font-mono text-xs text-foreground/80">
              <div>
                <span className="text-display text-gradient-accent block text-2xl font-bold tabular-nums">
                  {exercises.length}
                </span>
                <span>Curated Exercises</span>
              </div>
              <div className="h-8 w-px bg-border/60" aria-hidden="true" />
              <div>
                <span className="text-display text-gradient-accent block text-2xl font-bold tabular-nums">
                  26
                </span>
                <span>Essential Nutrients</span>
              </div>
              <div className="h-8 w-px bg-border/60" aria-hidden="true" />
              <div>
                <span className="text-display text-gradient-accent block text-2xl font-bold tabular-nums">
                  100%
                </span>
                <span>Evidence-Based</span>
              </div>
            </div>
          </div>
        </section>

        {/* Five Platform Hubs (Gradient Cards) */}
        <section id="platform" className="scroll-mt-24">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-brand-amber">
                The Ecosystem
              </span>
              <h2 className="text-display mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Five Specialized <span className="text-sunset">Athletic Hubs</span>
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Everything athletes and coaches need in one scannable platform.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PRIMARY_HUBS.map((hub) => {
              const Icon = hub.icon;
              return (
                <div
                  key={hub.index}
                  className={`relative overflow-hidden rounded-2xl border p-6 text-white shadow-lg transition-transform hover:-translate-y-0.5 ${hub.gradientClass}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tracking-widest text-white/70">
                      {hub.index}
                    </span>
                    <span className="rounded-full bg-black/20 p-2 backdrop-blur-sm">
                      <Icon className="size-5 text-white" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-white">
                    {hub.index === "01" ? label("nav.training") : hub.title}
                  </h3>
                  <p className="mt-2 text-sm text-white/90">
                    {hub.index === "01"
                      ? `${exercises.length} curated exercises, muscle filters & workout builder.`
                      : hub.body}
                  </p>
                  <div className="mt-5">
                    <Button
                      asChild
                      size="sm"
                      className="border border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                    >
                      <Link to={hub.to}>
                        {hub.cta}
                        <ArrowRight className="ml-1.5 size-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {SECONDARY_HUBS.map((hub) => {
              const Icon = hub.icon;
              return (
                <div
                  key={hub.index}
                  className={`relative overflow-hidden rounded-2xl border p-5 text-white shadow-md transition-transform hover:-translate-y-0.5 ${hub.gradientClass}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tracking-widest text-white/70">
                      {hub.index}
                    </span>
                    <span className="rounded-full bg-black/20 p-1.5 backdrop-blur-sm">
                      <Icon className="size-4 text-white" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold tracking-tight text-white">{hub.title}</h3>
                  <p className="mt-1 text-xs text-white/85">{hub.body}</p>
                  <div className="mt-4">
                    <Button
                      asChild
                      size="sm"
                      className="h-8 border border-white/20 bg-white/10 text-xs text-white backdrop-blur-sm hover:bg-white/20"
                    >
                      <Link to={hub.to}>
                        {hub.cta}
                        <ArrowRight className="ml-1 size-3" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Biomechanical Trajectory Panel */}
          <div className="mt-6 rounded-2xl border border-border/80 bg-surface/90 p-5 backdrop-blur-sm sm:p-7">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-brand-amber">
                  Interactive Biomechanics
                </span>
                <h3 className="text-display mt-0.5 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                  Kinetic Force Trajectory & Muscle Tension Profiles
                </h3>
              </div>
              <p className="text-xs text-muted-foreground sm:max-w-xs sm:text-right">
                Toggle curves to inspect Rate of Force Development, Force-Velocity, and Tendon
                Stretch-Shortening mechanics.
              </p>
            </div>
            <ForceCurveAccent className="mt-4 w-full" interactive />
          </div>
        </section>

        <StrideVectorDivider />

        {/* What Are You Working On Smart Router */}
        <section id="working-on" className="scroll-mt-24 space-y-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-brand-amber">
              Guided Routing
            </span>
            <p className="mt-1 text-xs text-muted-foreground">
              Tell us what you are training or working through—we match and open the most relevant
              hub automatically.
            </p>
          </div>
          <WorkingOnCard routeOnSubmit defaultOpen={false} />
        </section>

        {/* AI Video Analyzer Showcase */}
        <section
          id="ai-video"
          className="scroll-mt-24 relative isolate overflow-hidden rounded-3xl border border-border/80 bg-surface/65 p-6 sm:p-10"
        >
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-brand-amber">
                Video Biomechanics
              </span>
              <h2 className="text-display mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                AI Technique &amp; <span className="text-gradient-accent">Movement Cues</span>
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Upload a training clip (.mp4, .mov, .webm) or paste a public YouTube link. Our
                sports-science model breaks down:
              </p>
              <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  <strong className="text-foreground">What Went Well:</strong> Key mechanical
                  strengths &amp; joint paths.
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-amber-400" />
                  <strong className="text-foreground">Areas to Improve:</strong> Specific posture
                  leaks or timing breakdowns.
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-indigo-400" />
                  <strong className="text-foreground">Corrective Drills:</strong> Concrete cues with
                  exact sets and reps.
                </li>
              </ul>
              <div className="mt-6">
                <Button asChild variant="hero" size="sm" className="min-h-10">
                  <Link to="/submit">Upload Exercise Clip</Link>
                </Button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-border bg-background p-4 shadow-xl">
              <div className="mb-3 overflow-hidden rounded-xl border border-border/60">
                <AthleticImage
                  src={SITE_MEDIA.coachLab.src}
                  alt={SITE_MEDIA.coachLab.alt}
                  width={SITE_MEDIA.coachLab.width}
                  height={SITE_MEDIA.coachLab.height}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/8] w-full object-cover object-center"
                />
              </div>
              <div className="rounded-xl border border-border/60 bg-surface/50">
                <button
                  type="button"
                  aria-expanded={sampleOpen}
                  onClick={() => setSampleOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface/80"
                >
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-foreground">
                      Sample Breakdown: Barbell Back Squat
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-brand-amber">8/10</span>
                    <ChevronDown
                      className={`size-4 text-muted-foreground transition-transform duration-200 ${sampleOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
                {sampleOpen && (
                  <div className="space-y-2 border-t border-border/60 px-4 py-3 text-xs text-muted-foreground">
                    <p>
                      <strong className="text-foreground">Strengths:</strong> Vertical bar path with
                      solid heel contact and knee tracking.
                    </p>
                    <p>
                      <strong className="text-foreground">Fix:</strong> Minor thoracic rounding in
                      bottom reversal.
                    </p>
                    <p className="rounded-lg bg-surface p-2 font-mono text-[0.68rem] text-brand-amber">
                      Cue: &ldquo;Chest stays proud; spread the floor through mid-foot.&rdquo;
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="scroll-mt-24">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-wider text-brand-amber">
              Clarity &amp; Science
            </span>
            <h2 className="text-display mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Frequently Asked <span className="text-sunset">Questions</span>
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Straightforward answers about our athletic methodology and platform access.
            </p>
          </div>
          <div className="mt-6 max-w-3xl">
            <FaqSection />
          </div>
        </section>

        {/* Get Started CTA with Subtle Arena Backdrop */}
        <section
          id="get-started"
          className="scroll-mt-24 relative isolate overflow-hidden rounded-3xl border border-border bg-surface p-8 text-center sm:p-12"
        >
          <AthleticImage
            src={SITE_MEDIA.arenaCta.src}
            alt={SITE_MEDIA.arenaCta.alt}
            width={SITE_MEDIA.arenaCta.width}
            height={SITE_MEDIA.arenaCta.height}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-25 brightness-75"
          />
          <div className="absolute inset-0 -z-10 bg-tint opacity-90" aria-hidden="true" />
          <h2 className="text-display relative text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Ready to train with <span className="text-sunset">evidence instead of guesswork?</span>
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-foreground/85">
            Explore {exercises.length} curated exercises, review nutrition targets, and build custom
            athletic sessions with zero fluff.
          </p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild variant="hero" size="lg">
              <Link to="/training">Open Exercise Library</Link>
            </Button>
            <Button asChild variant="glass" size="lg">
              <Link to="/nutrition">View Nutrition Hub</Link>
            </Button>
          </div>
        </section>
      </div>
    </PageWithOutline>
  );
}
