import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckSquare,
  ExternalLink,
  KeyRound,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
  Unlock,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageWithOutline, type OutlineSection } from "@/components/site/page-outline";
import { AdminExerciseEditorDialog } from "@/components/training/admin-exercise-editor-dialog";
import { AdminSiteEditorPanel } from "@/components/training/admin-site-editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSiteConfig } from "@/hooks/use-site-config";
import {
  adminStatusQuery,
  claimAdminKeyFn,
  deleteCmsArticle,
  deleteCmsNewsletter,
  deleteCmsNutrition,
  listAdminContent,
  unlockAdminSession,
  upsertCmsArticle,
  upsertCmsNewsletter,
  upsertCmsNutrition,
  validateAdminToken,
} from "@/lib/cms.functions";
import {
  EXERCISE_IMAGE_REMOVED_SENTINEL,
  EXERCISE_IMAGES_EVENT,
  loadLocalCustomExerciseImages,
  mergeExerciseImages,
  writeLocalCustomExerciseImages,
} from "@/lib/exercise-images";
import {
  customExerciseImagesQuery,
  removeCustomExerciseImageFn,
  saveCustomExerciseImageFn,
} from "@/lib/exercise-images.functions";
import {
  EXERCISE_OVERRIDES_EVENT,
  loadLocalExerciseOverrides,
  mergeExerciseOverrides,
  writeLocalExerciseOverrides,
  type ExerciseOverride,
  type ExerciseOverrideMap,
} from "@/lib/exercise-overrides";
import {
  resetExerciseOverrideFn,
  saveExerciseOverrideFn,
} from "@/lib/exercise-overrides.functions";
import type {
  ArticleSeedRow,
  ArticleSource,
  NewsletterIssue,
  NutrientEntry,
} from "@/lib/mock-seed";
import {
  buildEffectiveExercises,
  writeLocalSiteConfig,
  type CustomFilterOptions,
  type SiteAdminConfig,
} from "@/lib/site-config";
import {
  deleteCatalogExerciseFn,
  restoreCatalogExerciseFn,
  saveCustomFiltersFn,
  saveUiLabelsFn,
  upsertCustomExerciseFn,
} from "@/lib/site-config.functions";
import {
  AGE_GROUPS,
  ARTICLE_CATEGORIES,
  EXPERIENCE_LEVELS,
  FILTER_SPORTS,
  NUTRITION_GROUPS,
  type AgeGroup,
  type ExperienceLevel,
  type NutritionGroup,
} from "@/lib/sports";
import { TRAINING_EXERCISES, type ExerciseEntry } from "@/lib/training";
import { cn } from "@/lib/utils";

const ADMIN_TOKEN_STORAGE_KEY = "auctus_admin_session_token";

type AdminTab = "articles" | "newsletters" | "nutrition" | "exercises" | "site";

const ADMIN_OUTLINE: OutlineSection[] = [
  { id: "admin-overview", label: "Studio Overview" },
  { id: "admin-workspace", label: "CMS Workspace" },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export function AdminStudio() {
  const queryClient = useQueryClient();
  const statusQuery = useSuspenseQuery(adminStatusQuery());

  const validateTokenFn = useServerFn(validateAdminToken);
  const claimKeyFn = useServerFn(claimAdminKeyFn);
  const unlockFn = useServerFn(unlockAdminSession);
  const fetchContentFn = useServerFn(listAdminContent);
  const upsertArticleFn = useServerFn(upsertCmsArticle);
  const deleteArticleFn = useServerFn(deleteCmsArticle);
  const upsertNewsletterFn = useServerFn(upsertCmsNewsletter);
  const deleteNewsletterFn = useServerFn(deleteCmsNewsletter);
  const upsertNutritionFn = useServerFn(upsertCmsNutrition);
  const deleteNutritionFn = useServerFn(deleteCmsNutrition);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [checkingToken, setCheckingToken] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState("");
  const [confirmPasskey, setConfirmPasskey] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("articles");
  const { config: siteConfig, storageBackend, exercises: siteExercises } = useSiteConfig();
  const [articles, setArticles] = useState<ArticleSeedRow[]>([]);
  const [newsletters, setNewsletters] = useState<NewsletterIssue[]>([]);
  const [nutrition, setNutrition] = useState<NutrientEntry[]>([]);
  const [loadingContent, setLoadingContent] = useState(false);

  // Restore saved token if still valid on server
  useEffect(() => {
    let mounted = true;
    async function restore() {
      if (typeof window === "undefined") {
        setCheckingToken(false);
        return;
      }
      const saved = window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
      if (!saved) {
        setCheckingToken(false);
        return;
      }
      try {
        const res = await validateTokenFn({ data: { adminToken: saved } });
        if (!mounted) return;
        if (res.valid) {
          setAdminToken(saved);
        } else {
          window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
        }
      } catch {
        window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
      } finally {
        if (mounted) setCheckingToken(false);
      }
    }
    restore();
    return () => {
      mounted = false;
    };
  }, [validateTokenFn]);

  async function refreshCmsContent(token: string) {
    setLoadingContent(true);
    try {
      const data = await fetchContentFn({ data: { adminToken: token } });
      setArticles(data.articles);
      setNewsletters(data.newsletters);
      setNutrition(data.nutrition);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to load CMS content.");
      setAdminToken(null);
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
      }
    } finally {
      setLoadingContent(false);
    }
  }

  useEffect(() => {
    if (adminToken) {
      refreshCmsContent(adminToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToken]);

  async function handleUnlockOrClaim(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const needsSetup = !statusQuery.data.envConfigured && !statusQuery.data.keyClaimed;

    if (needsSetup) {
      if (passkeyInput.length < 8) {
        setAuthError("Create an Admin Key of at least 8 characters.");
        return;
      }
      if (passkeyInput !== confirmPasskey) {
        setAuthError("Keys do not match.");
        return;
      }
      setAuthBusy(true);
      try {
        const res = await claimKeyFn({ data: { passkey: passkeyInput } });
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, res.token);
        }
        setAdminToken(res.token);
        setPasskeyInput("");
        setConfirmPasskey("");
        queryClient.invalidateQueries({ queryKey: ["admin-config-status"] });
        toast.success("Admin Key initialized and Admin Studio unlocked.");
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Could not initialize Admin Key.");
      } finally {
        setAuthBusy(false);
      }
      return;
    }

    if (!passkeyInput.trim()) {
      setAuthError("Enter your Admin Access Key.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await unlockFn({ data: { passkey: passkeyInput } });
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, res.token);
      }
      setAdminToken(res.token);
      setPasskeyInput("");
      toast.success("Admin Mode unlocked.");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid Admin Access Key.");
    } finally {
      setAuthBusy(false);
    }
  }

  function handleLock() {
    setAdminToken(null);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    }
    toast.info("Admin Studio locked.");
  }

  function invalidatePublicContent() {
    queryClient.invalidateQueries({ queryKey: ["articles"] });
    queryClient.invalidateQueries({ queryKey: ["article"] });
    queryClient.invalidateQueries({ queryKey: ["newsletters"] });
    queryClient.invalidateQueries({ queryKey: ["nutrition-library"] });
  }

  if (checkingToken) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-5">
        <Loader2 className="size-7 animate-spin text-brand-amber" />
      </div>
    );
  }

  if (!adminToken) {
    const needsSetup = !statusQuery.data.envConfigured && !statusQuery.data.keyClaimed;
    return (
      <div className="mx-auto max-w-xl px-5 py-16 md:py-24">
        <div className="rounded-2xl border border-border bg-surface p-7 sm:p-9">
          <span className="block h-[3px] w-14 bg-tricolor" aria-hidden="true" />
          <div className="mt-6 flex items-center gap-2.5 text-brand-amber">
            <KeyRound className="size-5" aria-hidden="true" />
            <p className="eyebrow text-brand-amber">
              {needsSetup ? "First-Run Admin Key Setup" : "Private Admin Access"}
            </p>
          </div>
          <h1 className="text-display mt-3 text-3xl sm:text-4xl">
            {needsSetup ? "Initialize Admin Key" : "Unlock Admin Studio"}
          </h1>
          <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground">
            {needsSetup
              ? "No ADMIN_ACCESS_KEY environment variable is set yet. Create a private Admin Key (hashed securely on the server) to manage News Articles, Data Conclusions, Newsletters, and the Free Nutrition Library."
              : "Enter your private Admin Access Key to publish or update Latest Science articles, My Data Conclusions, Newsletter Dispatches, and Nutrition Guide entries."}
          </p>

          <form onSubmit={handleUnlockOrClaim} className="mt-7 space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="admin-passkey">
                {needsSetup ? "Create private Admin Key (min 8 chars)" : "Admin Access Key"}
              </Label>
              <Input
                id="admin-passkey"
                type="password"
                autoComplete="off"
                value={passkeyInput}
                onChange={(e) => setPasskeyInput(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>

            {needsSetup && (
              <div className="space-y-2">
                <Label htmlFor="admin-passkey-confirm">Confirm Admin Key</Label>
                <Input
                  id="admin-passkey-confirm"
                  type="password"
                  autoComplete="off"
                  value={confirmPasskey}
                  onChange={(e) => setConfirmPasskey(e.target.value)}
                  placeholder="Re-enter private key"
                />
              </div>
            )}

            {authError && <p className="text-sm text-destructive">{authError}</p>}

            <Button type="submit" variant="hero" size="xl" className="w-full" disabled={authBusy}>
              {authBusy ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Unlock aria-hidden="true" />
              )}
              {needsSetup ? "Save Key & Unlock Admin Mode" : "Unlock Admin Studio"}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <PageWithOutline sections={ADMIN_OUTLINE} title="Admin Studio">
      <div
        id="admin-overview"
        className="scroll-mt-24 flex flex-col gap-5 border-b border-border/70 pb-8 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <span className="block h-[3px] w-16 bg-tricolor" aria-hidden="true" />
          <p className="eyebrow mt-5 text-brand-amber">Admin Mode Active · Authenticated CMS</p>
          <h1 className="text-display mt-2 text-4xl sm:text-5xl">
            Auctus Performance Admin Studio
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Publish research posts, data conclusions, newsletters, and nutrition protocols live to
            the site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/training">
              View Training Library <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/articles">
              View Latest Science <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/nutrition">
              View Nutrition Hub <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
          <Button type="button" variant="glass" size="sm" onClick={handleLock} className="gap-1.5">
            <Lock className="size-3.5" aria-hidden="true" /> Lock Admin Mode
          </Button>
        </div>
      </div>

      <section id="admin-workspace" className="scroll-mt-24">
        <div className="mt-8 flex flex-wrap gap-2">
          {(
            [
              ["articles", `Articles & Data Conclusions (${articles.length})`],
              ["newsletters", `Newsletters (${newsletters.length})`],
              ["nutrition", `Nutrient Guide (${nutrition.length})`],
              ["exercises", `Exercises (${siteExercises.length})`],
              ["site", "Site Labels & Filters"],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                "min-h-11 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors",
                activeTab === tab
                  ? "border-brand-amber bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {loadingContent && activeTab !== "exercises" && activeTab !== "site" ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="size-7 animate-spin text-brand-amber" />
          </div>
        ) : activeTab === "articles" ? (
          <ArticlesEditor
            adminToken={adminToken}
            articles={articles}
            onSave={async (payload) => {
              await upsertArticleFn({ data: payload });
              await refreshCmsContent(adminToken);
              invalidatePublicContent();
            }}
            onDelete={async (slug) => {
              await deleteArticleFn({ data: { adminToken, slug } });
              await refreshCmsContent(adminToken);
              invalidatePublicContent();
            }}
          />
        ) : activeTab === "newsletters" ? (
          <NewslettersEditor
            adminToken={adminToken}
            newsletters={newsletters}
            onSave={async (payload) => {
              await upsertNewsletterFn({ data: payload });
              await refreshCmsContent(adminToken);
              invalidatePublicContent();
            }}
            onDelete={async (id) => {
              await deleteNewsletterFn({ data: { adminToken, id } });
              await refreshCmsContent(adminToken);
              invalidatePublicContent();
            }}
          />
        ) : activeTab === "nutrition" ? (
          <NutritionEditor
            adminToken={adminToken}
            entries={nutrition}
            onSave={async (payload) => {
              await upsertNutritionFn({ data: payload });
              await refreshCmsContent(adminToken);
              invalidatePublicContent();
            }}
            onDelete={async (id) => {
              await deleteNutritionFn({ data: { adminToken, id } });
              await refreshCmsContent(adminToken);
              invalidatePublicContent();
            }}
          />
        ) : activeTab === "exercises" ? (
          <ExercisesAdminEditor adminToken={adminToken} />
        ) : (
          <SiteLabelsAndFiltersAdminTab
            adminToken={adminToken}
            siteConfig={siteConfig}
            storageBackend={storageBackend}
          />
        )}
      </section>
    </PageWithOutline>
  );
}

function ArticlesEditor({
  adminToken,
  articles,
  onSave,
  onDelete,
}: {
  adminToken: string;
  articles: ArticleSeedRow[];
  onSave: (data: {
    adminToken: string;
    originalSlug?: string;
    slug: string;
    title: string;
    excerpt: string;
    body: string;
    category: (typeof ARTICLE_CATEGORIES)[number];
    author: string;
    author_role: string;
    read_minutes: number;
    featured: boolean;
    published_at: string;
    sports: string[];
    age_groups: AgeGroup[];
    experience_levels: ExperienceLevel[];
    sources: ArticleSource[];
    data_conclusion: string;
  }) => Promise<void>;
  onDelete: (slug: string) => Promise<void>;
}) {
  const [editingOriginalSlug, setEditingOriginalSlug] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<(typeof ARTICLE_CATEGORIES)[number]>("Training");
  const [author, setAuthor] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [readMinutes, setReadMinutes] = useState(5);
  const [publishedAt, setPublishedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [featured, setFeatured] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [dataConclusion, setDataConclusion] = useState("");
  const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([...AGE_GROUPS]);
  const [experienceLevels, setExperienceLevels] = useState<ExperienceLevel[]>([
    ...EXPERIENCE_LEVELS,
  ]);
  const [sports, setSports] = useState<string[]>(["Track & Field", "Basketball"]);
  const [sources, setSources] = useState<ArticleSource[]>([
    { label: "PubMed Reference Study", url: "https://pubmed.ncbi.nlm.nih.gov/" },
  ]);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingOriginalSlug(undefined);
    setTitle("");
    setSlug("");
    setCategory("Training");
    setAuthor("");
    setAuthorRole("");
    setReadMinutes(5);
    setPublishedAt(new Date().toISOString().slice(0, 10));
    setFeatured(false);
    setExcerpt("");
    setBody("");
    setDataConclusion("");
    setAgeGroups([...AGE_GROUPS]);
    setExperienceLevels([...EXPERIENCE_LEVELS]);
    setSports(["Track & Field", "Basketball"]);
    setSources([{ label: "PubMed Reference Study", url: "https://pubmed.ncbi.nlm.nih.gov/" }]);
  }

  function loadForEdit(a: ArticleSeedRow) {
    setEditingOriginalSlug(a.slug);
    setTitle(a.title);
    setSlug(a.slug);
    setCategory(
      (ARTICLE_CATEGORIES.find((c) => c === a.category) ??
        "Training") as (typeof ARTICLE_CATEGORIES)[number],
    );
    setAuthor(a.author);
    setAuthorRole(a.author_role);
    setReadMinutes(a.read_minutes);
    setPublishedAt(a.published_at);
    setFeatured(a.featured);
    setExcerpt(a.excerpt);
    setBody(a.body);
    setDataConclusion(a.data_conclusion);
    setAgeGroups(
      a.age_groups.filter((ag): ag is AgeGroup => (AGE_GROUPS as readonly string[]).includes(ag)),
    );
    setExperienceLevels(
      a.experience_levels.filter((lv): lv is ExperienceLevel =>
        (EXPERIENCE_LEVELS as readonly string[]).includes(lv),
      ),
    );
    setSports(a.sports.length > 0 ? a.sports : ["Track & Field"]);
    setSources(a.sources.length > 0 ? a.sources : []);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const finalSlug = (slug || slugify(title)).trim();
    if (!finalSlug) {
      toast.error("Provide an article title or URL slug.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        adminToken,
        ...(editingOriginalSlug ? { originalSlug: editingOriginalSlug } : {}),
        slug: finalSlug,
        title,
        excerpt,
        body,
        category,
        author,
        author_role: authorRole,
        read_minutes: Number(readMinutes) || 5,
        featured,
        published_at: publishedAt,
        sports: sports.length > 0 ? sports : ["Track & Field"],
        age_groups: ageGroups.length > 0 ? ageGroups : [...AGE_GROUPS],
        experience_levels: experienceLevels.length > 0 ? experienceLevels : [...EXPERIENCE_LEVELS],
        sources: sources.filter((s) => s.label.trim() && s.url.trim()),
        data_conclusion: dataConclusion,
      });
      toast.success(editingOriginalSlug ? "Article updated live." : "Article published live.");
      resetForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save article.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1.35fr]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Published Articles</p>
          <Button type="button" variant="outline" size="sm" onClick={resetForm} className="gap-1.5">
            <Plus className="size-3.5" /> New Article
          </Button>
        </div>

        <div className="space-y-3">
          {articles.map((a) => (
            <div
              key={a.slug}
              className={cn(
                "rounded-2xl border bg-surface p-4 transition-colors",
                editingOriginalSlug === a.slug ? "border-brand-amber" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                    {a.category} {a.featured ? "· Lead Story" : ""}
                  </p>
                  <h3 className="mt-1 break-words text-base font-medium text-foreground">
                    {a.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {a.published_at} · {a.author}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button type="button" variant="ghost" size="sm" onClick={() => loadForEdit(a)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${a.title}`}
                    onClick={async () => {
                      await onDelete(a.slug);
                      if (editingOriginalSlug === a.slug) resetForm();
                      toast.success("Article deleted.");
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-display text-2xl">
            {editingOriginalSlug ? "Edit Research Article" : "Publish New Article"}
          </h2>
          {editingOriginalSlug && (
            <Link
              to="/articles/$slug"
              params={{ slug: editingOriginalSlug }}
              className="text-xs text-brand-amber underline underline-offset-4"
            >
              View post →
            </Link>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="art-title">Title</Label>
            <Input
              id="art-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!editingOriginalSlug) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g., Isometric Tendon Loading Before Evening Track Work"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="art-slug">URL Slug</Label>
            <Input
              id="art-slug"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="isometric-tendon-loading"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={category}
              onValueChange={(v) => setCategory(v as (typeof ARTICLE_CATEGORIES)[number])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ARTICLE_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="art-author">Author</Label>
            <Input
              id="art-author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author or research team"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="art-role">Author Role</Label>
            <Input
              id="art-role"
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              placeholder="Credentials or role"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="art-date">Published Date</Label>
            <Input
              id="art-date"
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="art-read">Read Time (minutes)</Label>
            <Input
              id="art-read"
              type="number"
              min={1}
              max={60}
              value={readMinutes}
              onChange={(e) => setReadMinutes(Number(e.target.value))}
            />
          </div>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="size-4 accent-brand-amber"
          />
          Feature as Lead Story on Latest Science
        </label>

        <div className="space-y-2">
          <Label htmlFor="art-excerpt">Lead Excerpt</Label>
          <Textarea
            id="art-excerpt"
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Concise summary appearing on cards and SEO metadata..."
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="art-body">Article Body (supports ## Headings and - bullet lists)</Label>
          <Textarea
            id="art-body"
            rows={7}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write evidence-based field analysis here..."
            required
          />
        </div>

        <div className="space-y-2 rounded-xl border border-brand-amber/40 bg-background/60 p-4">
          <Label htmlFor="art-conclusion" className="text-brand-amber">
            Coach&apos;s Conclusion / My Data Takeaway
          </Label>
          <Textarea
            id="art-conclusion"
            rows={3}
            value={dataConclusion}
            onChange={(e) => setDataConclusion(e.target.value)}
            placeholder="Summarize your own coach data verdict or applied field conclusion displayed at the end of this post..."
            required
          />
        </div>

        <TagToggleGroup
          label="Target Age Groups"
          options={AGE_GROUPS}
          selected={ageGroups}
          onChange={(next) => setAgeGroups(next as AgeGroup[])}
        />

        <TagToggleGroup
          label="Target Experience Levels"
          options={EXPERIENCE_LEVELS}
          selected={experienceLevels}
          onChange={(next) => setExperienceLevels(next as ExperienceLevel[])}
        />

        <TagToggleGroup
          label="Relevant Sports"
          options={FILTER_SPORTS}
          selected={sports}
          onChange={setSports}
        />

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <Label>Source Citations &amp; Links</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSources((s) => [...s, { label: "", url: "https://" }])}
              className="gap-1 text-xs"
            >
              <Plus className="size-3.5" /> Add source
            </Button>
          </div>
          {sources.map((src, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-[1.1fr_1fr_auto]">
              <Input
                value={src.label}
                onChange={(e) =>
                  setSources((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                  )
                }
                placeholder="Author, Journal (Year) — Title"
              />
              <Input
                value={src.url}
                onChange={(e) =>
                  setSources((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item)),
                  )
                }
                placeholder="https://pubmed.ncbi.nlm.nih.gov/..."
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove source"
                onClick={() => setSources((prev) => prev.filter((_, i) => i !== idx))}
              >
                <Trash2 className="size-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>

        <Button type="submit" variant="hero" size="xl" className="w-full" disabled={saving}>
          {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
          {editingOriginalSlug ? "Save Article Changes" : "Publish Research Article"}
        </Button>
      </form>
    </div>
  );
}

function NewslettersEditor({
  adminToken,
  newsletters,
  onSave,
  onDelete,
}: {
  adminToken: string;
  newsletters: NewsletterIssue[];
  onSave: (data: {
    adminToken: string;
    id?: string;
    issue_number: number;
    title: string;
    published_at: string;
    summary: string;
    highlights: string[];
    coach_note: string;
  }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [issueNumber, setIssueNumber] = useState((newsletters[0]?.issue_number ?? 0) + 1);
  const [title, setTitle] = useState("");
  const [publishedAt, setPublishedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [summary, setSummary] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [coachNote, setCoachNote] = useState("");
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(undefined);
    setIssueNumber((newsletters[0]?.issue_number ?? 0) + 1);
    setTitle("");
    setPublishedAt(new Date().toISOString().slice(0, 10));
    setSummary("");
    setHighlightsText("");
    setCoachNote("");
  }

  function loadForEdit(nl: NewsletterIssue) {
    setEditingId(nl.id);
    setIssueNumber(nl.issue_number);
    setTitle(nl.title);
    setPublishedAt(nl.published_at);
    setSummary(nl.summary);
    setHighlightsText(nl.highlights.join("\n"));
    setCoachNote(nl.coach_note);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const highlights = highlightsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (highlights.length === 0) {
      toast.error("Enter at least one newsletter highlight line.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        adminToken,
        ...(editingId ? { id: editingId } : {}),
        issue_number: Number(issueNumber) || 1,
        title,
        published_at: publishedAt,
        summary,
        highlights,
        coach_note: coachNote,
      });
      toast.success(editingId ? "Newsletter dispatch updated." : "Newsletter dispatch published.");
      resetForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save newsletter.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1.35fr]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Published Newsletters</p>
          <Button type="button" variant="outline" size="sm" onClick={resetForm} className="gap-1.5">
            <Plus className="size-3.5" /> New Dispatch
          </Button>
        </div>

        <div className="space-y-3">
          {newsletters.map((nl) => (
            <div
              key={nl.id}
              className={cn(
                "rounded-2xl border bg-surface p-4",
                editingId === nl.id ? "border-brand-amber" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                    Issue #{nl.issue_number} · {nl.published_at}
                  </p>
                  <h3 className="mt-1 break-words text-base font-medium text-foreground">
                    {nl.title}
                  </h3>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button type="button" variant="ghost" size="sm" onClick={() => loadForEdit(nl)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${nl.title}`}
                    onClick={async () => {
                      await onDelete(nl.id);
                      if (editingId === nl.id) resetForm();
                      toast.success("Newsletter deleted.");
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <h2 className="text-display text-2xl">
          {editingId ? "Edit Newsletter Dispatch" : "Publish Newsletter Dispatch"}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="nl-num">Issue Number</Label>
            <Input
              id="nl-num"
              type="number"
              min={1}
              value={issueNumber}
              onChange={(e) => setIssueNumber(Number(e.target.value))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nl-date">Publish Date</Label>
            <Input
              id="nl-date"
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="nl-title">Dispatch Headline</Label>
            <Input
              id="nl-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Auctus Performance Brief #1:..."
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="nl-summary">Summary</Label>
          <Textarea
            id="nl-summary"
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nl-highlights">Key Bullet Highlights (one per line)</Label>
          <Textarea
            id="nl-highlights"
            rows={4}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            placeholder="First actionable finding...&#10;Second protocol note..."
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nl-note">Coach&apos;s Note / Data Insight</Label>
          <Textarea
            id="nl-note"
            rows={3}
            value={coachNote}
            onChange={(e) => setCoachNote(e.target.value)}
            required
          />
        </div>

        <Button type="submit" variant="hero" size="xl" className="w-full" disabled={saving}>
          {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
          {editingId ? "Save Newsletter Changes" : "Publish Newsletter Issue"}
        </Button>
      </form>
    </div>
  );
}

function NutritionEditor({
  adminToken,
  entries,
  onSave,
  onDelete,
}: {
  adminToken: string;
  entries: NutrientEntry[];
  onSave: (data: {
    adminToken: string;
    id?: string;
    slug: string;
    name: string;
    group: NutritionGroup;
    subgroup?: string;
    performanceOneLiner: string;
    summarized: {
      whatItDoes: string;
      threeFoods: string;
      bodyNeeds: string;
      averageAmericanGets: string;
    };
    inDepth: {
      biochemicalFunction: string;
      whereLocatedInFood: string;
    };
    ageGroups: AgeGroup[];
  }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [group, setGroup] = useState<NutritionGroup>("Macronutrients");
  const [subgroup, setSubgroup] = useState("");
  const [performanceOneLiner, setPerformanceOneLiner] = useState("");
  const [whatItDoes, setWhatItDoes] = useState("");
  const [threeFoods, setThreeFoods] = useState("");
  const [bodyNeeds, setBodyNeeds] = useState("");
  const [averageAmericanGets, setAverageAmericanGets] = useState("");
  const [biochemicalFunction, setBiochemicalFunction] = useState("");
  const [whereLocatedInFood, setWhereLocatedInFood] = useState("");
  const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([...AGE_GROUPS]);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(undefined);
    setName("");
    setSlug("");
    setGroup("Macronutrients");
    setSubgroup("");
    setPerformanceOneLiner("");
    setWhatItDoes("");
    setThreeFoods("");
    setBodyNeeds("");
    setAverageAmericanGets("");
    setBiochemicalFunction("");
    setWhereLocatedInFood("");
    setAgeGroups([...AGE_GROUPS]);
  }

  function loadForEdit(n: NutrientEntry) {
    setEditingId(n.id);
    setName(n.name);
    setSlug(n.slug);
    setGroup(n.group);
    setSubgroup(n.subgroup ?? "");
    setPerformanceOneLiner(n.performanceOneLiner);
    setWhatItDoes(n.summarized.whatItDoes);
    setThreeFoods(n.summarized.threeFoods);
    setBodyNeeds(n.summarized.bodyNeeds);
    setAverageAmericanGets(n.summarized.averageAmericanGets);
    setBiochemicalFunction(n.inDepth.biochemicalFunction);
    setWhereLocatedInFood(n.inDepth.whereLocatedInFood);
    setAgeGroups(
      n.ageGroups.filter((ag): ag is AgeGroup => (AGE_GROUPS as readonly string[]).includes(ag)),
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const finalSlug = (slug || slugify(name)).trim();
    if (!finalSlug || !name.trim()) {
      toast.error("Provide a nutrient name and slug.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        adminToken,
        ...(editingId ? { id: editingId } : {}),
        slug: finalSlug,
        name: name.trim(),
        group,
        ...(subgroup.trim() ? { subgroup: subgroup.trim() } : {}),
        performanceOneLiner: performanceOneLiner.trim(),
        summarized: {
          whatItDoes: whatItDoes.trim(),
          threeFoods: threeFoods.trim(),
          bodyNeeds: bodyNeeds.trim(),
          averageAmericanGets: averageAmericanGets.trim(),
        },
        inDepth: {
          biochemicalFunction: biochemicalFunction.trim(),
          whereLocatedInFood: whereLocatedInFood.trim(),
        },
        ageGroups: ageGroups.length > 0 ? ageGroups : [...AGE_GROUPS],
      });
      toast.success(editingId ? "Nutrient guide updated." : "Nutrient added.");
      resetForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save nutrient.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1.35fr]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Nutrient Entries ({entries.length})</p>
          <Button type="button" variant="outline" size="sm" onClick={resetForm} className="gap-1.5">
            <Plus className="size-3.5" /> New Nutrient
          </Button>
        </div>

        <div className="max-h-[720px] space-y-3 overflow-y-auto pr-1">
          {entries.map((item) => (
            <div
              key={item.id}
              className={cn(
                "rounded-2xl border bg-surface p-4",
                editingId === item.id ? "border-brand-amber" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                    {item.group}
                    {item.subgroup ? ` · ${item.subgroup}` : ""}
                  </p>
                  <h3 className="mt-1 break-words text-base font-medium text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {item.performanceOneLiner}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button type="button" variant="ghost" size="sm" onClick={() => loadForEdit(item)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${item.name}`}
                    onClick={async () => {
                      await onDelete(item.id);
                      if (editingId === item.id) resetForm();
                      toast.success("Nutrient deleted.");
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <h2 className="text-display text-2xl">
          {editingId ? "Edit Nutrient Entry" : "Add Nutrient Entry"}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="nut-name">Nutrient Name</Label>
            <Input
              id="nut-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g., Magnesium"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nut-slug">Slug</Label>
            <Input
              id="nut-slug"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Group</Label>
            <Select value={group} onValueChange={(v) => setGroup(v as NutritionGroup)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NUTRITION_GROUPS.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="nut-subgroup">Subgroup Label (optional)</Label>
            <Input
              id="nut-subgroup"
              value={subgroup}
              onChange={(e) => setSubgroup(e.target.value)}
              placeholder="e.g., Fat-Soluble or Water-Soluble: B-Complex & Vitamin C"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="nut-oneliner">Performance 1-Liner</Label>
          <Input
            id="nut-oneliner"
            value={performanceOneLiner}
            onChange={(e) => setPerformanceOneLiner(e.target.value)}
            required
          />
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-background/50 p-4">
          <p className="eyebrow text-brand-amber">Summarized Explanation</p>
          <div className="space-y-2">
            <Label htmlFor="nut-what">What it does</Label>
            <Textarea
              id="nut-what"
              rows={2}
              value={whatItDoes}
              onChange={(e) => setWhatItDoes(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nut-foods">3 Foods</Label>
            <Input
              id="nut-foods"
              value={threeFoods}
              onChange={(e) => setThreeFoods(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nut-needs">Body Needs</Label>
            <Input
              id="nut-needs"
              value={bodyNeeds}
              onChange={(e) => setBodyNeeds(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nut-avg">Average American Gets</Label>
            <Input
              id="nut-avg"
              value={averageAmericanGets}
              onChange={(e) => setAverageAmericanGets(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-background/50 p-4">
          <p className="eyebrow text-brand-orange">In-Depth Explanation</p>
          <div className="space-y-2">
            <Label htmlFor="nut-biochem">Biochemical Function</Label>
            <Textarea
              id="nut-biochem"
              rows={5}
              value={biochemicalFunction}
              onChange={(e) => setBiochemicalFunction(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nut-where">Where It Is Located in Food</Label>
            <Textarea
              id="nut-where"
              rows={2}
              value={whereLocatedInFood}
              onChange={(e) => setWhereLocatedInFood(e.target.value)}
              required
            />
          </div>
        </div>

        <Button type="submit" variant="hero" size="xl" className="w-full" disabled={saving}>
          {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
          {editingId ? "Save Nutrient Changes" : "Publish Nutrient"}
        </Button>
      </form>
    </div>
  );
}

function TagToggleGroup({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() =>
                onChange(active ? selected.filter((item) => item !== opt) : [...selected, opt])
              }
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors",
                active
                  ? "border-brand-amber/60 bg-background text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? (
                <CheckSquare className="size-3.5 text-brand-amber" aria-hidden="true" />
              ) : (
                <Square className="size-3.5" aria-hidden="true" />
              )}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SiteLabelsAndFiltersAdminTab({
  adminToken,
  siteConfig,
  storageBackend,
}: {
  adminToken: string;
  siteConfig: SiteAdminConfig;
  storageBackend: "supabase" | "local";
}) {
  const queryClient = useQueryClient();
  const saveFiltersFn = useServerFn(saveCustomFiltersFn);
  const saveLabelsFn = useServerFn(saveUiLabelsFn);
  const [saving, setSaving] = useState(false);

  async function handleSaveCustomFilters(nextFilters: CustomFilterOptions) {
    setSaving(true);
    try {
      const res = await saveFiltersFn({
        data: { adminToken, customFilters: nextFilters },
      });
      writeLocalSiteConfig(res.config);
      queryClient.setQueryData(["site-admin-config"], res);
      toast.success("Custom filter options saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save custom filter options.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveUiLabels(nextLabels: Record<string, string>) {
    setSaving(true);
    try {
      const res = await saveLabelsFn({
        data: { adminToken, uiLabels: nextLabels },
      });
      writeLocalSiteConfig(res.config);
      queryClient.setQueryData(["site-admin-config"], res);
      toast.success("Site UI labels saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save site labels.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-7">
      <div className="mb-5 border-b border-border/60 pb-4">
        <p className="eyebrow text-brand-amber">Global Site Controls</p>
        <h2 className="text-display mt-1 text-2xl text-foreground">
          Custom Filters &amp; Editable UI Labels
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Add or remove custom filter options across Training and customize tab names, section
          headings, and button copy site-wide.
        </p>
      </div>
      <AdminSiteEditorPanel
        customFilters={siteConfig.customFilters}
        uiLabels={siteConfig.uiLabels}
        storageBackend={storageBackend}
        saving={saving}
        onSaveCustomFilters={handleSaveCustomFilters}
        onSaveUiLabels={handleSaveUiLabels}
      />
    </div>
  );
}

function ExercisesAdminEditor({ adminToken }: { adminToken: string }) {
  const queryClient = useQueryClient();
  const { config: siteConfig, filterOptions } = useSiteConfig();
  const imagesQuery = useQuery(customExerciseImagesQuery());

  const saveOverrideFn = useServerFn(saveExerciseOverrideFn);
  const resetOverrideFn = useServerFn(resetExerciseOverrideFn);
  const saveImageFn = useServerFn(saveCustomExerciseImageFn);
  const removeImageFn = useServerFn(removeCustomExerciseImageFn);
  const upsertExerciseFn = useServerFn(upsertCustomExerciseFn);
  const deleteExerciseFn = useServerFn(deleteCatalogExerciseFn);
  const restoreExerciseFn = useServerFn(restoreCatalogExerciseFn);
  const saveFiltersFn = useServerFn(saveCustomFiltersFn);

  const [localOverrides, setLocalOverrides] = useState<ExerciseOverrideMap>({});
  const [localImages, setLocalImages] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [modifiedOnly, setModifiedOnly] = useState(false);
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [savingExercise, setSavingExercise] = useState(false);
  const [savingImage, setSavingImage] = useState(false);

  useEffect(() => {
    setLocalOverrides(loadLocalExerciseOverrides());
    setLocalImages(loadLocalCustomExerciseImages());
    const syncLocal = () => {
      setLocalOverrides(loadLocalExerciseOverrides());
      setLocalImages(loadLocalCustomExerciseImages());
    };
    window.addEventListener(EXERCISE_OVERRIDES_EVENT, syncLocal);
    window.addEventListener(EXERCISE_IMAGES_EVENT, syncLocal);
    return () => {
      window.removeEventListener(EXERCISE_OVERRIDES_EVENT, syncLocal);
      window.removeEventListener(EXERCISE_IMAGES_EVENT, syncLocal);
    };
  }, []);

  const mergedOverrides = useMemo(
    () => mergeExerciseOverrides(siteConfig.overrides, localOverrides),
    [siteConfig.overrides, localOverrides],
  );

  const mergedImages = useMemo(
    () => mergeExerciseImages(imagesQuery.data?.images ?? {}, localImages),
    [imagesQuery.data?.images, localImages],
  );

  const exercises = useMemo(
    () =>
      buildEffectiveExercises(TRAINING_EXERCISES, {
        ...siteConfig,
        overrides: mergedOverrides,
      }),
    [siteConfig, mergedOverrides],
  );

  const deletedBuiltIn = useMemo(
    () => TRAINING_EXERCISES.filter((ex) => siteConfig.deletedExerciseIds.includes(ex.id)),
    [siteConfig.deletedExerciseIds],
  );

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (categoryFilter !== "All" && ex.category !== categoryFilter) return false;
      if (
        modifiedOnly &&
        !mergedOverrides[ex.id] &&
        !mergedImages[ex.id] &&
        !siteConfig.customExercises.some((c) => c.id === ex.id)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        ex.equipment.some((eq) => eq.toLowerCase().includes(q)) ||
        ex.sports.some((sp) => sp.toLowerCase().includes(q)) ||
        (ex.tags ?? []).some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [
    exercises,
    search,
    categoryFilter,
    modifiedOnly,
    mergedOverrides,
    mergedImages,
    siteConfig.customExercises,
  ]);

  const editingExercise: ExerciseEntry | null = useMemo(
    () => exercises.find((ex) => ex.id === editingExerciseId) ?? null,
    [exercises, editingExerciseId],
  );

  async function handleSaveOverride(exerciseId: string, override: ExerciseOverride) {
    setSavingExercise(true);
    try {
      const nextLocal = { ...loadLocalExerciseOverrides(), [exerciseId]: override };
      writeLocalExerciseOverrides(nextLocal);
      setLocalOverrides(nextLocal);
      await saveOverrideFn({
        data: {
          exerciseId,
          override,
          adminToken,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["exercise-overrides"] });
      await queryClient.invalidateQueries({ queryKey: ["site-admin-config"] });
      toast.success("Exercise filters and details updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save exercise changes.");
    } finally {
      setSavingExercise(false);
    }
  }

  async function handleResetOverride(exerciseId: string) {
    setSavingExercise(true);
    try {
      const nextLocal = { ...loadLocalExerciseOverrides() };
      delete nextLocal[exerciseId];
      writeLocalExerciseOverrides(nextLocal);
      setLocalOverrides(nextLocal);
      await resetOverrideFn({
        data: {
          exerciseId,
          adminToken,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["exercise-overrides"] });
      await queryClient.invalidateQueries({ queryKey: ["site-admin-config"] });
      toast.success("Exercise reset to default library values.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not reset exercise.");
    } finally {
      setSavingExercise(false);
    }
  }

  async function handleCreateExercise(entry: ExerciseEntry) {
    setSavingExercise(true);
    try {
      const res = await upsertExerciseFn({
        data: { exercise: entry, adminToken },
      });
      writeLocalSiteConfig(res.config);
      queryClient.setQueryData(["site-admin-config"], res);
      toast.success(`Added "${entry.name}".`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add exercise.");
    } finally {
      setSavingExercise(false);
    }
  }

  async function handleDeleteExercise(exerciseId: string) {
    setSavingExercise(true);
    try {
      const res = await deleteExerciseFn({
        data: { exerciseId, adminToken },
      });
      writeLocalSiteConfig(res.config);
      queryClient.setQueryData(["site-admin-config"], res);
      if (editingExerciseId === exerciseId) setEditingExerciseId(null);
      toast.info("Exercise removed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove exercise.");
    } finally {
      setSavingExercise(false);
    }
  }

  async function handleRestoreExercise(exerciseId: string) {
    setSavingExercise(true);
    try {
      const res = await restoreExerciseFn({
        data: { exerciseId, adminToken },
      });
      writeLocalSiteConfig(res.config);
      queryClient.setQueryData(["site-admin-config"], res);
      toast.success("Exercise restored.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not restore exercise.");
    } finally {
      setSavingExercise(false);
    }
  }

  async function handleAddFilterOption(bucket: keyof CustomFilterOptions, value: string) {
    const clean = value.trim();
    if (!clean || siteConfig.customFilters[bucket].includes(clean)) return;
    const nextFilters: CustomFilterOptions = {
      ...siteConfig.customFilters,
      [bucket]: [...siteConfig.customFilters[bucket], clean],
    };
    const res = await saveFiltersFn({
      data: { customFilters: nextFilters, adminToken },
    });
    writeLocalSiteConfig(res.config);
    queryClient.setQueryData(["site-admin-config"], res);
    toast.success(`Added filter option "${clean}".`);
  }

  async function handleSaveImage(exerciseId: string, imageDataUrl: string) {
    setSavingImage(true);
    try {
      const nextLocal = { ...loadLocalCustomExerciseImages(), [exerciseId]: imageDataUrl };
      writeLocalCustomExerciseImages(nextLocal);
      setLocalImages(nextLocal);
      await saveImageFn({
        data: {
          exerciseId,
          imageDataUrl,
          adminToken,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["custom-exercise-images"] });
      toast.success("Exercise demonstration image saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save exercise image.");
    } finally {
      setSavingImage(false);
    }
  }

  async function handleRemoveImage(exerciseId: string) {
    setSavingImage(true);
    try {
      const nextLocal = {
        ...loadLocalCustomExerciseImages(),
        [exerciseId]: EXERCISE_IMAGE_REMOVED_SENTINEL,
      };
      writeLocalCustomExerciseImages(nextLocal);
      setLocalImages(nextLocal);
      await removeImageFn({
        data: {
          exerciseId,
          adminToken,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["custom-exercise-images"] });
      toast.success("Exercise image removed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove exercise image.");
    } finally {
      setSavingImage(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-brand-amber">Training Library Catalog</p>
            <h2 className="text-display mt-1 text-2xl text-foreground">
              Add, Edit, Filter &amp; Remove Exercises ({exercises.length})
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Create new exercises, apply or remove age/sport/equipment/muscle/level filters, edit
              coaching cues, or remove built-in items.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={modifiedOnly}
                onChange={(e) => setModifiedOnly(e.target.checked)}
                className="size-4 accent-brand-amber"
              />
              Modified only ({Object.keys(mergedOverrides).length} edited)
            </label>
            <Button
              type="button"
              variant="hero"
              size="sm"
              onClick={() => setCreateOpen(true)}
              className="gap-1.5"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add New Exercise
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercise name, muscle, sport, equipment, or tag..."
              className="bg-background pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="All Movement Patterns" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Movement Patterns</SelectItem>
              {filterOptions.categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {deletedBuiltIn.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">
              Removed ({deletedBuiltIn.length}):
            </span>
            {deletedBuiltIn.map((removed) => (
              <button
                key={removed.id}
                type="button"
                disabled={savingExercise}
                onClick={() => void handleRestoreExercise(removed.id)}
                className="rounded-md border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground hover:border-[#F97316] hover:text-foreground"
              >
                Restore: {removed.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filteredExercises.map((ex) => {
          const isEdited = Boolean(mergedOverrides[ex.id]);
          const isCustom = siteConfig.customExercises.some((c) => c.id === ex.id);
          const hasImage = Boolean(mergedImages[ex.id]);
          return (
            <div
              key={ex.id}
              className={cn(
                "flex flex-col justify-between gap-3 rounded-2xl border bg-surface p-4 transition-colors",
                isEdited || isCustom ? "border-brand-amber/60" : "border-border",
              )}
            >
              <div className="min-w-0">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                  <span className="text-brand-amber">{ex.category}</span>
                  {" · "}
                  <span>{ex.difficulty}</span>
                  {isCustom && <span className="text-brand-amber"> · Custom</span>}
                  {isEdited && <span className="text-brand-orange"> · Edited</span>}
                  {hasImage && <span className="text-emerald-400"> · Image</span>}
                </p>
                <h3 className="mt-1 text-base font-medium text-foreground">{ex.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Muscles: {ex.primaryMuscles.join(", ")} · Equipment: {ex.equipment.join(", ")}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Sports: {ex.sports.length} · Age groups: {ex.ageGroups?.length ?? 4}
                  {ex.tags && ex.tags.length > 0 ? ` · Tags: ${ex.tags.join(", ")}` : ""}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border/50 pt-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={savingExercise}
                  onClick={() => void handleDeleteExercise(ex.id)}
                  className="min-h-9 gap-1.5 text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Remove
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingExerciseId(ex.id)}
                  className="min-h-9 gap-1.5 whitespace-nowrap"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit Filters &amp; Content
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <AdminExerciseEditorDialog
        open={createOpen || Boolean(editingExercise)}
        mode={createOpen ? "create" : "edit"}
        exercise={editingExercise}
        hasOverride={Boolean(editingExercise && mergedOverrides[editingExercise.id])}
        saving={savingExercise}
        customImageUrl={editingExercise ? (mergedImages[editingExercise.id] ?? null) : null}
        imageBusy={savingImage}
        availableCategories={filterOptions.categories}
        availableLevels={filterOptions.levels}
        availableBodyParts={filterOptions.bodyParts}
        availableEquipment={filterOptions.equipment}
        availableSports={filterOptions.sports}
        availableAgeGroups={filterOptions.ageGroups}
        onSaveOverride={handleSaveOverride}
        onCreateExercise={handleCreateExercise}
        onDeleteExercise={handleDeleteExercise}
        onAddFilterOption={handleAddFilterOption}
        onResetOverride={handleResetOverride}
        onSaveImage={handleSaveImage}
        onRemoveImage={handleRemoveImage}
        onClose={() => {
          setCreateOpen(false);
          setEditingExerciseId(null);
        }}
      />
    </div>
  );
}
