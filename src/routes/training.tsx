import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Info,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { WorkspaceTabs } from "@/components/site/workspace-tabs";
import { AdminExerciseEditorDialog } from "@/components/training/admin-exercise-editor-dialog";
import { AdminSiteEditorDialog } from "@/components/training/admin-site-editor-dialog";
import {
  AnatomicalBodyExplorer,
  MuscleBreakdownDrawer,
} from "@/components/training/anatomical-body-explorer";
import { ExerciseDetailDialog } from "@/components/training/exercise-detail-dialog";
import { MuscleHierarchyBrowser } from "@/components/training/muscle-hierarchy-browser";
import {
  WorkoutBuilderPanel,
  type SavedWorkoutSession,
  type WorkoutItem,
} from "@/components/training/workout-builder-panel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdmin } from "@/hooks/use-admin";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import {
  AUCTUS_STATE_EVENT,
  loadLocalExerciseNotes,
  loadPreviewTier,
  savePreviewTier,
  savePrivateExerciseNote,
  type PreviewTier,
} from "@/lib/athlete-notes";
import {
  EXERCISE_IMAGE_REMOVED_SENTINEL,
  EXERCISE_IMAGES_EVENT,
  getAdminRequestAuth,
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
import {
  buildEffectiveExercises,
  writeLocalSiteConfig,
  type CustomFilterOptions,
  type FilterGuidanceMap,
  type SiteAdminConfig,
} from "@/lib/site-config";
import {
  deleteCatalogExerciseFn,
  restoreCatalogExerciseFn,
  saveCustomFiltersFn,
  saveFilterGuidanceFn,
  saveUiLabelsFn,
  upsertCustomExerciseFn,
} from "@/lib/site-config.functions";
import {
  computeExercisePrescription,
  EQUIPMENT_FILTERS,
  filterAndSortExercises,
  getExerciseJointActionLabel,
  getMuscleAnatomy,
  matchesPurposeFilter,
  PURPOSE_CARE_GOAL_OPTIONS,
  PURPOSE_SPORT_OPTIONS,
  TRAINING_EXERCISES,
  type ExerciseEntry,
  type HierarchySelection,
  type PrescriptionContext,
} from "@/lib/training";
import { cn } from "@/lib/utils";

const ACTIVE_WORKOUT_STORAGE_KEY = "auctus_workout_builder_v1";
const SAVED_WORKOUTS_STORAGE_KEY = "auctus_saved_workouts_v1";
const INITIAL_VISIBLE_COUNT = 24;
const GRID_PAGE_SIZE = 4;

type TrainingSectionTab = "muscle-map" | "exercises";

const DEMO_EXERCISE_NAMES = [
  "Barbell Back Squat (High-Bar)",
  "Box Jump",
  "Nordic Hamstring Curl",
  "Side Plank",
] as const;

export const Route = createFileRoute("/training")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { tab?: TrainingSectionTab | undefined; muscle?: string | undefined } => ({
    tab:
      s["tab"] === "exercises" || s["tab"] === "recommendations"
        ? "exercises"
        : s["tab"] === "muscle-map"
          ? "muscle-map"
          : undefined,
    muscle: typeof s["muscle"] === "string" && s["muscle"] ? s["muscle"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Training & Anatomical Explorer — Auctus Performance" },
      {
        name: "description",
        content:
          "Explore 139 curated exercises on a realistic 3D anatomical muscle map with Equipment Level and Purpose filters, muscle breakdowns, and realistic progressions.",
      },
      { property: "og:title", content: "Training & Workout Builder — Auctus Performance" },
      {
        property: "og:description",
        content:
          "Filter exercises by muscle group, Equipment Level, and Purpose (sports, tendonitis, joint care, and performance goals).",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrainingPage,
});

function createUid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `wi-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function TrainingPage() {
  const searchParams = Route.useSearch();
  const { session } = useAuth();
  const { isAdmin } = useAdmin();
  const queryClient = useQueryClient();

  const {
    config: siteConfig,
    storageBackend,
    exercises: siteConfiguredExercises,
    filterOptions,
    labels,
    label,
  } = useSiteConfig();

  const imagesQuery = useQuery(customExerciseImagesQuery());
  const saveImageMutationFn = useServerFn(saveCustomExerciseImageFn);
  const removeImageMutationFn = useServerFn(removeCustomExerciseImageFn);
  const saveOverrideMutationFn = useServerFn(saveExerciseOverrideFn);
  const resetOverrideMutationFn = useServerFn(resetExerciseOverrideFn);
  const upsertExerciseMutationFn = useServerFn(upsertCustomExerciseFn);
  const deleteExerciseMutationFn = useServerFn(deleteCatalogExerciseFn);
  const restoreExerciseMutationFn = useServerFn(restoreCatalogExerciseFn);
  const saveCustomFiltersMutationFn = useServerFn(saveCustomFiltersFn);
  const saveFilterGuidanceMutationFn = useServerFn(saveFilterGuidanceFn);
  const saveUiLabelsMutationFn = useServerFn(saveUiLabelsFn);

  const [trainingTab, setTrainingTab] = useState<TrainingSectionTab>(
    searchParams.tab ?? "muscle-map",
  );
  const [search, setSearch] = useState("");
  const [bodyPart, setBodyPart] = useState(searchParams.muscle ?? "Quads");
  const [equipmentLevelFilter, setEquipmentLevelFilter] = useState("All");
  const [purposeFilter, setPurposeFilter] = useState("All");
  const [hierarchySelection, setHierarchySelection] = useState<HierarchySelection | null>(null);
  const [gridOffset, setGridOffset] = useState(0);

  const [visibleLimit, setVisibleLimit] = useState(INITIAL_VISIBLE_COUNT);
  const [filterInfoOpen, setFilterInfoOpen] = useState(false);

  const [builderOpen, setBuilderOpen] = useState(false);
  const [inspectedExercise, setInspectedExercise] = useState<ExerciseEntry | null>(null);
  const [editingExercise, setEditingExercise] = useState<ExerciseEntry | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [siteEditorOpen, setSiteEditorOpen] = useState(false);

  const [workoutTitle, setWorkoutTitle] = useState("Training Session");
  const [workoutItems, setWorkoutItems] = useState<WorkoutItem[]>([]);
  const [savedWorkouts, setSavedWorkouts] = useState<SavedWorkoutSession[]>([]);
  const [privateNotes, setPrivateNotes] = useState<Record<string, string>>({});
  const [localImageOverrides, setLocalImageOverrides] = useState<Record<string, string>>({});
  const [localExerciseOverrides, setLocalExerciseOverrides] = useState<ExerciseOverrideMap>({});
  const [imageBusy, setImageBusy] = useState(false);
  const [overrideBusy, setOverrideBusy] = useState(false);
  const [previewTier, setPreviewTier] = useState<PreviewTier>("free");
  const [hydrated, setHydrated] = useState(false);

  // Sync URL search params when arriving from Home Page router
  useEffect(() => {
    if (searchParams.tab) {
      setTrainingTab(searchParams.tab);
    }
    if (searchParams.muscle) {
      setBodyPart(searchParams.muscle);
    }
  }, [searchParams.tab, searchParams.muscle]);

  useEffect(() => {
    try {
      const rawActive = window.localStorage.getItem(ACTIVE_WORKOUT_STORAGE_KEY);
      if (rawActive) {
        const parsed = JSON.parse(rawActive) as {
          title?: string;
          items?: WorkoutItem[];
        };
        if (typeof parsed.title === "string") setWorkoutTitle(parsed.title);
        if (Array.isArray(parsed.items)) setWorkoutItems(parsed.items);
      }
      const rawSaved = window.localStorage.getItem(SAVED_WORKOUTS_STORAGE_KEY);
      if (rawSaved) {
        const parsedSaved = JSON.parse(rawSaved) as SavedWorkoutSession[];
        if (Array.isArray(parsedSaved)) setSavedWorkouts(parsedSaved);
      }
      const remoteNotes = session?.user?.user_metadata?.["auctus_exercise_notes"] as
        Record<string, string> | undefined;
      setPrivateNotes({
        ...(remoteNotes && typeof remoteNotes === "object" ? remoteNotes : {}),
        ...loadLocalExerciseNotes(),
      });
      setLocalImageOverrides(loadLocalCustomExerciseImages());
      setLocalExerciseOverrides(loadLocalExerciseOverrides());
      setPreviewTier(loadPreviewTier());
    } catch {
      // Ignore malformed localStorage entries
    } finally {
      setHydrated(true);
    }

    const syncTier = () => setPreviewTier(loadPreviewTier());
    const syncImages = () => setLocalImageOverrides(loadLocalCustomExerciseImages());
    const syncOverrides = () => setLocalExerciseOverrides(loadLocalExerciseOverrides());
    window.addEventListener(AUCTUS_STATE_EVENT, syncTier);
    window.addEventListener(EXERCISE_IMAGES_EVENT, syncImages);
    window.addEventListener(EXERCISE_OVERRIDES_EVENT, syncOverrides);
    return () => {
      window.removeEventListener(AUCTUS_STATE_EVENT, syncTier);
      window.removeEventListener(EXERCISE_IMAGES_EVENT, syncImages);
      window.removeEventListener(EXERCISE_OVERRIDES_EVENT, syncOverrides);
    };
  }, [session?.user?.id, session?.user?.user_metadata]);

  const customExerciseImages = useMemo(
    () => mergeExerciseImages(imagesQuery.data?.images ?? {}, localImageOverrides),
    [imagesQuery.data?.images, localImageOverrides],
  );

  const mergedOverrides = useMemo(
    () => mergeExerciseOverrides(siteConfig.overrides, localExerciseOverrides),
    [siteConfig.overrides, localExerciseOverrides],
  );

  const effectiveExercises = useMemo(() => {
    const mergedConfig: SiteAdminConfig = {
      ...siteConfig,
      overrides: mergedOverrides,
    };
    return siteConfiguredExercises.length > 0 || siteConfig.deletedExerciseIds.length > 0
      ? buildEffectiveExercises(TRAINING_EXERCISES, mergedConfig)
      : siteConfiguredExercises;
  }, [siteConfig, mergedOverrides, siteConfiguredExercises]);

  const exerciseLookup = useMemo(
    () => new Map(effectiveExercises.map((ex) => [ex.id, ex])),
    [effectiveExercises],
  );

  const equipmentFilterChoices = useMemo(() => {
    const base: string[] = [...EQUIPMENT_FILTERS];
    for (const custom of siteConfig.customFilters.equipment) {
      if (!base.includes(custom)) base.push(custom);
    }
    return base;
  }, [siteConfig.customFilters.equipment]);

  const customSportPurposeChoices = useMemo(
    () =>
      siteConfig.customFilters.sports.filter(
        (sp) =>
          !PURPOSE_SPORT_OPTIONS.includes(sp as (typeof PURPOSE_SPORT_OPTIONS)[number]) &&
          !PURPOSE_CARE_GOAL_OPTIONS.includes(sp as (typeof PURPOSE_CARE_GOAL_OPTIONS)[number]),
      ),
    [siteConfig.customFilters.sports],
  );

  const deletedBuiltInExercises = useMemo(
    () => TRAINING_EXERCISES.filter((ex) => siteConfig.deletedExerciseIds.includes(ex.id)),
    [siteConfig.deletedExerciseIds],
  );

  function syncSiteConfigClient(nextConfig: SiteAdminConfig, backend?: "supabase" | "local") {
    writeLocalSiteConfig(nextConfig);
    queryClient.setQueryData(["site-admin-config"], {
      config: nextConfig,
      storageBackend: backend ?? storageBackend,
    });
  }

  async function handleSaveCustomImage(exerciseId: string, imageDataUrl: string) {
    setImageBusy(true);
    try {
      const nextLocal = { ...loadLocalCustomExerciseImages(), [exerciseId]: imageDataUrl };
      writeLocalCustomExerciseImages(nextLocal);
      setLocalImageOverrides(nextLocal);

      const auth = await getAdminRequestAuth();
      const res = await saveImageMutationFn({
        data: {
          exerciseId,
          imageDataUrl,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      queryClient.setQueryData(["custom-exercise-images"], res);
      toast.success("Exercise image saved.");
    } catch (err) {
      toast.success("Exercise image saved to this browser.");
      console.warn("Could not persist exercise image to server store:", err);
    } finally {
      setImageBusy(false);
    }
  }

  async function handleRemoveCustomImage(exerciseId: string) {
    setImageBusy(true);
    try {
      const nextLocal = {
        ...loadLocalCustomExerciseImages(),
        [exerciseId]: EXERCISE_IMAGE_REMOVED_SENTINEL,
      };
      writeLocalCustomExerciseImages(nextLocal);
      setLocalImageOverrides(nextLocal);

      const auth = await getAdminRequestAuth();
      const res = await removeImageMutationFn({
        data: {
          exerciseId,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      queryClient.setQueryData(["custom-exercise-images"], res);
      toast.info("Exercise image removed.");
    } catch (err) {
      toast.info("Exercise image removed from this browser.");
      console.warn("Could not remove exercise image on server store:", err);
    } finally {
      setImageBusy(false);
    }
  }

  async function handleSaveExerciseOverride(exerciseId: string, override: ExerciseOverride) {
    setOverrideBusy(true);
    try {
      const nextLocal = { ...loadLocalExerciseOverrides(), [exerciseId]: override };
      writeLocalExerciseOverrides(nextLocal);
      setLocalExerciseOverrides(nextLocal);

      const auth = await getAdminRequestAuth();
      const res = await saveOverrideMutationFn({
        data: {
          exerciseId,
          override,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      queryClient.setQueryData(["exercise-overrides"], res);
      await queryClient.invalidateQueries({ queryKey: ["site-admin-config"] });
      toast.success("Exercise filters & details saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save exercise to server.");
    } finally {
      setOverrideBusy(false);
    }
  }

  async function handleResetExerciseOverride(exerciseId: string) {
    setOverrideBusy(true);
    try {
      const nextLocal = { ...loadLocalExerciseOverrides() };
      delete nextLocal[exerciseId];
      writeLocalExerciseOverrides(nextLocal);
      setLocalExerciseOverrides(nextLocal);

      const auth = await getAdminRequestAuth();
      const res = await resetOverrideMutationFn({
        data: {
          exerciseId,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      queryClient.setQueryData(["exercise-overrides"], res);
      await queryClient.invalidateQueries({ queryKey: ["site-admin-config"] });
      toast.info("Exercise restored to default.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not reset exercise override.");
    } finally {
      setOverrideBusy(false);
    }
  }

  async function handleCreateCustomExercise(entry: ExerciseEntry) {
    setOverrideBusy(true);
    try {
      const auth = await getAdminRequestAuth();
      const res = await upsertExerciseMutationFn({
        data: {
          exercise: entry,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      syncSiteConfigClient(res.config, res.storageBackend);
      toast.success(`Added "${entry.name}".`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add exercise.");
    } finally {
      setOverrideBusy(false);
    }
  }

  async function handleDeleteExercise(exerciseId: string) {
    setOverrideBusy(true);
    try {
      const auth = await getAdminRequestAuth();
      const res = await deleteExerciseMutationFn({
        data: {
          exerciseId,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      syncSiteConfigClient(res.config, res.storageBackend);
      if (inspectedExercise?.id === exerciseId) setInspectedExercise(null);
      if (editingExercise?.id === exerciseId) setEditingExercise(null);
      toast.info("Exercise removed from catalog.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove exercise.");
    } finally {
      setOverrideBusy(false);
    }
  }

  async function handleRestoreExercise(exerciseId: string) {
    setOverrideBusy(true);
    try {
      const auth = await getAdminRequestAuth();
      const res = await restoreExerciseMutationFn({
        data: {
          exerciseId,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      syncSiteConfigClient(res.config, res.storageBackend);
      toast.success("Exercise restored to catalog.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not restore exercise.");
    } finally {
      setOverrideBusy(false);
    }
  }

  async function handleSaveCustomFilters(nextFilters: CustomFilterOptions) {
    setOverrideBusy(true);
    try {
      const auth = await getAdminRequestAuth();
      const res = await saveCustomFiltersMutationFn({
        data: {
          customFilters: nextFilters,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      syncSiteConfigClient(res.config, res.storageBackend);
      toast.success("Filter options saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save filter options.");
    } finally {
      setOverrideBusy(false);
    }
  }

  async function handleAddFilterOption(bucket: keyof CustomFilterOptions, value: string) {
    const clean = value.trim();
    if (!clean) return;
    if (siteConfig.customFilters[bucket].includes(clean)) return;
    await handleSaveCustomFilters({
      ...siteConfig.customFilters,
      [bucket]: [...siteConfig.customFilters[bucket], clean],
    });
  }

  async function handleSaveUiLabels(nextLabels: Record<string, string>) {
    setOverrideBusy(true);
    try {
      const auth = await getAdminRequestAuth();
      const res = await saveUiLabelsMutationFn({
        data: {
          uiLabels: nextLabels,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      syncSiteConfigClient(res.config, res.storageBackend);
      toast.success("Site labels saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save site labels.");
    } finally {
      setOverrideBusy(false);
    }
  }

  async function handleSaveAllFilterGuidance(nextMap: FilterGuidanceMap) {
    setOverrideBusy(true);
    try {
      const auth = await getAdminRequestAuth();
      const res = await saveFilterGuidanceMutationFn({
        data: {
          filterGuidance: nextMap,
          ...(auth.adminToken ? { adminToken: auth.adminToken } : {}),
          ...(auth.accessToken ? { accessToken: auth.accessToken } : {}),
        },
      });
      syncSiteConfigClient(res.config, res.storageBackend);
      toast.success("Filter guidance saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save filter guidance.");
    } finally {
      setOverrideBusy(false);
    }
  }

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        ACTIVE_WORKOUT_STORAGE_KEY,
        JSON.stringify({ title: workoutTitle, items: workoutItems }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, workoutTitle, workoutItems]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(SAVED_WORKOUTS_STORAGE_KEY, JSON.stringify(savedWorkouts));
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, savedWorkouts]);

  useEffect(() => {
    setVisibleLimit(INITIAL_VISIBLE_COUNT);
    setGridOffset(0);
  }, [search, bodyPart, equipmentLevelFilter, purposeFilter, hierarchySelection]);

  const prescriptionContext: PrescriptionContext = useMemo(
    () => ({
      ageGroup: "All",
      experienceLevel: "All",
      sport: purposeFilter,
      equipment: equipmentLevelFilter,
    }),
    [purposeFilter, equipmentLevelFilter],
  );

  const filteredExercises = useMemo(() => {
    let list = filterAndSortExercises(effectiveExercises, {
      search,
      category: "All",
      bodyPart: hierarchySelection ? "All" : bodyPart,
      equipment: equipmentLevelFilter,
      ageGroup: "All",
      experienceLevel: "All",
      sport: "All",
      sortBy: "category",
    });
    if (purposeFilter !== "All") {
      list = list.filter((ex) => matchesPurposeFilter(ex, purposeFilter));
    }
    if (hierarchySelection) {
      list = list.filter((ex) => hierarchySelection.matchFn(ex));
    }
    return list;
  }, [
    effectiveExercises,
    search,
    bodyPart,
    equipmentLevelFilter,
    purposeFilter,
    hierarchySelection,
  ]);

  const safeGridOffset = gridOffset < filteredExercises.length ? gridOffset : 0;
  const gridExercises = useMemo(
    () => filteredExercises.slice(safeGridOffset, safeGridOffset + GRID_PAGE_SIZE),
    [filteredExercises, safeGridOffset],
  );

  const visibleExercises = useMemo(
    () => filteredExercises.slice(0, visibleLimit),
    [filteredExercises, visibleLimit],
  );

  const hasActiveFilters =
    search.trim() !== "" ||
    bodyPart !== "All" ||
    equipmentLevelFilter !== "All" ||
    purposeFilter !== "All" ||
    hierarchySelection !== null;
  const selectedAnatomy = getMuscleAnatomy(bodyPart);

  const inWorkoutIds = useMemo(
    () => new Set(workoutItems.map((item) => item.exerciseId)),
    [workoutItems],
  );

  function handleSelectAnatomicalMuscle(muscle: string) {
    setHierarchySelection(null);
    setBodyPart(muscle);
    setGridOffset(0);
  }

  function handleSelectHierarchyNode(selection: HierarchySelection) {
    setHierarchySelection(selection);
    setBodyPart(selection.bodyPartFilter ?? "All");
    setGridOffset(0);
  }

  function handleClearHierarchy() {
    setHierarchySelection(null);
    setGridOffset(0);
  }

  function resetAllFilters() {
    setSearch("");
    setBodyPart("All");
    setEquipmentLevelFilter("All");
    setPurposeFilter("All");
    setHierarchySelection(null);
    setGridOffset(0);
  }

  function handleAddExercise(exercise: ExerciseEntry) {
    const prescription = computeExercisePrescription(exercise, prescriptionContext);
    const newItem: WorkoutItem = {
      uid: createUid(),
      exerciseId: exercise.id,
      name: exercise.name,
      category: exercise.category,
      sets: prescription.setsRepsDefault.sets ?? 3,
      reps: prescription.setsRepsDefault.reps,
      notes: prescription.setsRepsDefault.note,
    };
    setWorkoutItems((prev) => [...prev, newItem]);
    toast.success(`Added "${exercise.name}".`);
  }

  function handleLoadDemoWorkout() {
    const demoSport = "Basketball";
    const demoLevel = "Intermediate";
    const demoAge = "Young Adult (18–29)";
    setPurposeFilter(demoSport);
    setEquipmentLevelFilter("All");

    const demoCtx: PrescriptionContext = {
      sport: demoSport,
      experienceLevel: demoLevel,
      ageGroup: demoAge,
      equipment: "All",
    };

    const demoEntries = DEMO_EXERCISE_NAMES.map((name) =>
      effectiveExercises.find((ex) => ex.name === name),
    ).filter((ex): ex is ExerciseEntry => Boolean(ex));

    if (demoEntries.length === 0) return;

    const demoItems: WorkoutItem[] = demoEntries.map((ex) => {
      const rx = computeExercisePrescription(ex, demoCtx);
      return {
        uid: createUid(),
        exerciseId: ex.id,
        name: ex.name,
        category: ex.category,
        sets: rx.setsRepsDefault.sets ?? 3,
        reps: rx.setsRepsDefault.reps,
        notes: rx.setsRepsDefault.note,
      };
    });

    setWorkoutTitle("Demo: Court Power Session");
    setWorkoutItems(demoItems);
    setBuilderOpen(true);
    toast.success("Demo session loaded for Basketball.");
  }

  function handleUpdateItem(
    uid: string,
    patch: Partial<Pick<WorkoutItem, "sets" | "reps" | "notes">>,
  ) {
    setWorkoutItems((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, ...patch } : item)),
    );
  }

  function handleMoveItem(uid: string, direction: "up" | "down") {
    setWorkoutItems((prev) => {
      const idx = prev.findIndex((item) => item.uid === uid);
      if (idx === -1) return prev;
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      if (!moved) return prev;
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  }

  function handleRemoveItem(uid: string) {
    setWorkoutItems((prev) => prev.filter((item) => item.uid !== uid));
  }

  function handleClearWorkout() {
    setWorkoutItems([]);
    toast.info("Workout cleared.");
  }

  function handleSaveWorkout() {
    if (workoutItems.length === 0) return;
    const title = workoutTitle.trim() || "Training Session";
    const sessionRecord: SavedWorkoutSession = {
      id: createUid(),
      title,
      savedAt: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      items: workoutItems,
    };
    setSavedWorkouts((prev) => [sessionRecord, ...prev].slice(0, 12));
    toast.success(`Saved "${title}".`);
  }

  function handleLoadSavedWorkout(saved: SavedWorkoutSession) {
    setWorkoutTitle(saved.title);
    setWorkoutItems(saved.items.map((item) => ({ ...item, uid: createUid() })));
    toast.success(`Loaded "${saved.title}".`);
  }

  function handleDeleteSavedWorkout(id: string) {
    setSavedWorkouts((prev) => prev.filter((s) => s.id !== id));
    toast.info("Removed saved workout.");
  }

  function handlePrivateNoteChange(exerciseId: string, note: string) {
    setPrivateNotes((prev) => {
      const next = { ...prev };
      if (note.trim()) {
        next[exerciseId] = note;
      } else {
        delete next[exerciseId];
      }
      return next;
    });
    void savePrivateExerciseNote(exerciseId, note, Boolean(session));
  }

  function handleTogglePreviewTier() {
    const next: PreviewTier = previewTier === "pro_preview" ? "free" : "pro_preview";
    setPreviewTier(next);
    savePreviewTier(next);
    toast.success(next === "pro_preview" ? "Pro Preview active." : "Switched to Free tier.");
  }

  function handleInspectById(exerciseId: string) {
    const found = exerciseLookup.get(exerciseId);
    if (found) setInspectedExercise(found);
  }

  const activeFilterChips: Array<{
    key: string;
    label: string;
    chipClass: string;
    onClear: () => void;
  }> = [
    ...(bodyPart !== "All"
      ? [
          {
            key: "muscle",
            label: bodyPart,
            chipClass: "border-[#F97316]/60 bg-[#F97316]/15 text-[#FB923C]",
            onClear: () => {
              setBodyPart("All");
              setHierarchySelection(null);
            },
          },
        ]
      : []),
    ...(equipmentLevelFilter !== "All"
      ? [
          {
            key: "eq",
            label: equipmentLevelFilter,
            chipClass: "border-emerald-400/50 bg-emerald-500/10 text-emerald-300",
            onClear: () => setEquipmentLevelFilter("All"),
          },
        ]
      : []),
    ...(purposeFilter !== "All"
      ? [
          {
            key: "purpose",
            label: purposeFilter,
            chipClass: "border-sky-400/50 bg-sky-500/10 text-sky-300",
            onClear: () => setPurposeFilter("All"),
          },
        ]
      : []),
  ];

  const filterPopupGuidance = siteConfig.filterGuidance?.["filterPopup"];
  const filterInfoCopy = {
    equipment:
      filterPopupGuidance?.relativeLoad?.trim() ||
      "Select available gear (Barbell, DB/KB, Machines & Cables, or Bodyweight) to keep exercises practical for your setting.",
    purpose:
      filterPopupGuidance?.recoveryPacing?.trim() ||
      "Choose a sport (Basketball, Soccer, Track, Swimming, etc.) or exercise-driven care goal (Tendonitis, Joint Pain/Mobility, Strength, Speed, Stability).",
    howToCombine:
      filterPopupGuidance?.progressionRule?.trim() ||
      "Pair any muscle selection on the 3D Muscle Map with Equipment Level and Purpose to narrow down to the exact movements that fit your session.",
    tendonCareNote:
      filterPopupGuidance?.cautionNote?.trim() ||
      "Selecting Tendonitis & Tendon Care or Joint Pain / Aches & Mobility prioritizes controlled eccentrics, isometrics, and gentle joint loading.",
    adminExtra: filterPopupGuidance?.targetEffort?.trim() || "",
  };

  return (
    <div className="mx-auto w-full max-w-[106rem] px-3 pt-4 pb-14 sm:px-5 lg:px-6">
      {/* MAIN TRAINING TABS: MUSCLE MAP | EXERCISES | AI VIDEO + COMPACT SESSION & ADMIN TOOLS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <WorkspaceTabs active={trainingTab} onSelectTrainingTab={setTrainingTab} labels={labels} />

        <div className="mb-4 flex flex-wrap items-center gap-2 sm:mb-6">
          {isAdmin && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCreateDialogOpen(true)}
                className="min-h-10 gap-1.5 whitespace-nowrap border-brand-amber/40 text-brand-amber hover:border-brand-amber"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add Exercise
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSiteEditorOpen(true)}
                className="min-h-10 gap-1.5 whitespace-nowrap"
              >
                <SlidersHorizontal className="size-3.5 text-brand-amber" aria-hidden="true" />
                Filters &amp; Labels
              </Button>
              {deletedBuiltInExercises.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="min-h-10 gap-1 whitespace-nowrap text-xs text-muted-foreground"
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      Restore ({deletedBuiltInExercises.length})
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="max-h-72 w-64 overflow-y-auto">
                    <DropdownMenuLabel className="text-xs">
                      Removed Built-In Exercises
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {deletedBuiltInExercises.map((removed) => (
                      <DropdownMenuItem
                        key={removed.id}
                        onSelect={() => void handleRestoreExercise(removed.id)}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate">{removed.name}</span>
                        <span className="font-mono text-[0.65rem] text-[#FB923C]">Restore</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </>
          )}

          <Button
            type="button"
            variant="glass"
            size="sm"
            onClick={handleLoadDemoWorkout}
            className="min-h-10 gap-1.5 whitespace-nowrap"
          >
            <Play className="size-3.5 text-brand-amber" aria-hidden="true" />
            {label("training.tryDemo")}
          </Button>
          <Button
            type="button"
            variant={builderOpen ? "hero" : "outline"}
            size="sm"
            onClick={() => setBuilderOpen((prev) => !prev)}
            className="min-h-10 gap-1.5 whitespace-nowrap tabular-nums"
          >
            <Dumbbell className="size-3.5" aria-hidden="true" />
            {label("training.session")} ({workoutItems.length})
          </Button>
        </div>
      </div>

      {/* COMPACT STATUS BAR */}
      <header
        id="training-overview"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3"
      >
        <p className="text-xs text-muted-foreground">
          {trainingTab === "muscle-map"
            ? "Select any muscle on the 3D figure or Muscle Hierarchy below, then refine by Equipment Level and Purpose."
            : "Browse the full exercise library filtered by Equipment Level and Purpose."}
        </p>

        <p className="font-mono text-xs text-muted-foreground tabular-nums">
          <span className="font-semibold text-foreground">{filteredExercises.length}</span> /{" "}
          {effectiveExercises.length} matched
        </p>
      </header>

      {/* EXPANDABLE WORKOUT BUILDER DRAWER */}
      {builderOpen && (
        <div className="mt-4">
          <WorkoutBuilderPanel
            workoutTitle={workoutTitle}
            onWorkoutTitleChange={setWorkoutTitle}
            items={workoutItems}
            savedWorkouts={savedWorkouts}
            privateNotes={privateNotes}
            previewTier={previewTier}
            onTogglePreviewTier={handleTogglePreviewTier}
            onPrivateNoteChange={handlePrivateNoteChange}
            onLoadDemoWorkout={handleLoadDemoWorkout}
            onUpdateItem={handleUpdateItem}
            onMoveItem={handleMoveItem}
            onRemoveItem={handleRemoveItem}
            onClearWorkout={handleClearWorkout}
            onSaveWorkout={handleSaveWorkout}
            onLoadSavedWorkout={handleLoadSavedWorkout}
            onDeleteSavedWorkout={handleDeleteSavedWorkout}
            onInspectExercise={handleInspectById}
            exerciseLookup={exerciseLookup}
          />
        </div>
      )}

      {/* SHARED TWO-FILTER BAR: EQUIPMENT LEVEL & PURPOSE + FILTER INFO POP-UP */}
      <section
        id="training-filters"
        aria-label="Simplified exercise filters"
        className="mt-4 rounded-2xl border border-border bg-surface p-3.5 sm:p-4"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(180px,0.75fr)_auto] md:items-end">
          <div className="min-w-0">
            <Label
              htmlFor="filter-equipment-level"
              className="mb-1.5 block font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]"
            >
              Equipment Level
            </Label>
            <Select value={equipmentLevelFilter} onValueChange={setEquipmentLevelFilter}>
              <SelectTrigger
                id="filter-equipment-level"
                aria-label="Equipment Level"
                className="h-10 bg-background text-xs sm:text-sm"
              >
                <SelectValue placeholder="All Equipment Levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Equipment Levels</SelectItem>
                <SelectSeparator />
                {equipmentFilterChoices.map((eq) => (
                  <SelectItem key={eq} value={eq}>
                    {eq}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0">
            <Label
              htmlFor="filter-purpose"
              className="mb-1.5 block font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]"
            >
              Purpose (Sport, Tendon / Joint Care &amp; Goals)
            </Label>
            <Select value={purposeFilter} onValueChange={setPurposeFilter}>
              <SelectTrigger
                id="filter-purpose"
                aria-label="Purpose"
                className="h-10 bg-background text-xs sm:text-sm"
              >
                <SelectValue placeholder="All Purposes & Sports" />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                <SelectItem value="All">All Purposes &amp; Sports</SelectItem>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                    Pains, Tendonitis &amp; Goals
                  </SelectLabel>
                  {PURPOSE_CARE_GOAL_OPTIONS.map((goal) => (
                    <SelectItem key={goal} value={goal}>
                      {goal}
                    </SelectItem>
                  ))}
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                    Sports
                  </SelectLabel>
                  {PURPOSE_SPORT_OPTIONS.map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sport}
                    </SelectItem>
                  ))}
                  {customSportPurposeChoices.map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sport}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-0">
            <Label
              htmlFor="exercise-search"
              className="mb-1.5 block font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground"
            >
              Quick Search
            </Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="exercise-search"
                aria-label="Search exercises"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={label("training.searchPlaceholder")}
                className="h-10 bg-background pl-8 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFilterInfoOpen(true)}
              aria-label="Open Filter Info guide"
              className="h-10 gap-1.5 px-3 text-xs whitespace-nowrap"
            >
              <Info className="size-3.5 text-[#FB923C]" aria-hidden="true" />
              Filter Info
            </Button>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetAllFilters}
                className="h-10 gap-1.5 px-3 text-xs whitespace-nowrap"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {activeFilterChips.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2.5">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className={cn(
                  "inline-flex min-h-7 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[0.65rem] whitespace-nowrap transition-opacity hover:opacity-85",
                  chip.chipClass,
                )}
              >
                <span>{chip.label}</span>
                <X className="size-3" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* FILTER INFO POP-UP DIALOG (ADMIN EDITABLE) */}
      <Dialog open={filterInfoOpen} onOpenChange={setFilterInfoOpen}>
        <DialogContent className="max-w-lg bg-surface p-5 sm:p-6">
          <DialogHeader className="pr-8 text-left">
            <p className="eyebrow text-[#FB923C]">Two-Filter Guide</p>
            <DialogTitle className="text-display mt-1 text-2xl text-foreground">
              How Equipment Level &amp; Purpose Work
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Filter exercises quickly without guesswork or forced rep schemes.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-3 space-y-3 text-xs leading-relaxed">
            <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                1. Equipment Level
              </p>
              <p className="mt-1 text-foreground/90">{filterInfoCopy.equipment}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                2. Purpose (Sports, Tendonitis &amp; Goals)
              </p>
              <p className="mt-1 text-foreground/90">{filterInfoCopy.purpose}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                Combining With the Muscle Map
              </p>
              <p className="mt-1 text-foreground/90">{filterInfoCopy.howToCombine}</p>
            </div>
            <div className="rounded-xl border border-brand-orange/35 bg-brand-orange/[0.06] p-3.5">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#FB923C]">
                Tendonitis &amp; Joint Care Note
              </p>
              <p className="mt-1 text-foreground/90">{filterInfoCopy.tendonCareNote}</p>
            </div>
            {filterInfoCopy.adminExtra && (
              <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                  Coach Note
                </p>
                <p className="mt-1 text-foreground/90">{filterInfoCopy.adminExtra}</p>
              </div>
            )}
          </div>

          {isAdmin && (
            <div className="mt-4 flex justify-end border-t border-border/60 pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilterInfoOpen(false);
                  setSiteEditorOpen(true);
                }}
                className="gap-1.5 text-xs"
              >
                <Pencil className="size-3.5 text-brand-amber" aria-hidden="true" />
                Edit Filter Info Pop-Up
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* TAB 1: MUSCLE MAP */}
      {trainingTab === "muscle-map" ? (
        <div className="mt-4 space-y-5">
          {/* 2-COLUMN WORKSPACE: LEFT = 3D MUSCLE MAP | RIGHT = INSTANT MUSCLE BREAKDOWN ABOVE 2x2 EXERCISE GRID */}
          <div className="grid gap-5 lg:grid-cols-[minmax(330px,0.88fr)_minmax(0,1.12fr)] lg:items-start">
            <div className="min-w-0 lg:sticky lg:top-20">
              <AnatomicalBodyExplorer
                selectedMuscle={bodyPart}
                onSelectMuscle={handleSelectAnatomicalMuscle}
                matchingCount={filteredExercises.length}
                totalCount={effectiveExercises.length}
                showBreakdown={false}
              />
            </div>

            {/* RIGHT SIDE PANEL: MUSCLE BREAKDOWN DIRECTLY ABOVE 2x2 16:9 GRID (4 EXERCISES AT A TIME) */}
            <aside
              id="training-library"
              aria-label="Muscle breakdown and exercise selection"
              className="min-w-0 space-y-4"
            >
              <MuscleBreakdownDrawer
                key={selectedAnatomy?.id ?? "all"}
                selectedAnatomy={selectedAnatomy}
                matchingCount={filteredExercises.length}
                totalCount={effectiveExercises.length}
                eyebrowLabel="Muscle Breakdown"
              />

              <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                  <div className="min-w-0">
                    <p className="eyebrow text-[#FB923C]">
                      {hierarchySelection
                        ? "Hierarchy Selection"
                        : label("training.recommendedEyebrow")}
                    </p>
                    <h2 className="text-display mt-0.5 truncate text-lg text-foreground sm:text-xl">
                      {hierarchySelection
                        ? [
                            hierarchySelection.groupLabel,
                            hierarchySelection.muscleLabel,
                            hierarchySelection.actionLabel,
                            hierarchySelection.role,
                          ]
                            .filter(Boolean)
                            .join(" → ")
                        : selectedAnatomy
                          ? selectedAnatomy.label
                          : bodyPart !== "All"
                            ? bodyPart
                            : "All Exercises"}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {filteredExercises.length} matched
                    </span>
                    {(bodyPart !== "All" || hierarchySelection !== null) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setBodyPart("All");
                          setHierarchySelection(null);
                          setGridOffset(0);
                        }}
                        className="h-8 px-2 text-xs text-[#FB923C]"
                      >
                        All
                      </Button>
                    )}
                  </div>
                </div>

                {filteredExercises.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm font-medium text-foreground">
                      No matching exercises for this combination.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={resetAllFilters}
                      className="mt-3 h-9"
                    >
                      Reset Filters
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* 2x2 16:9 EXERCISE GRID (4 AT A TIME) */}
                    <div
                      data-testid="exercise-2x2-grid"
                      className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                    >
                      {gridExercises.map((exercise) => {
                        const cardImage = customExerciseImages[exercise.id] ?? exercise.image;
                        const jointAction = getExerciseJointActionLabel(exercise);
                        const isAdded = inWorkoutIds.has(exercise.id);
                        const rx = computeExercisePrescription(exercise, prescriptionContext);
                        const hasAdminTargets =
                          rx.setsRepsDefault.sets !== null ||
                          rx.setsRepsDefault.reps !== "" ||
                          rx.setsRepsDefault.note !== "";

                        return (
                          <article
                            key={exercise.id}
                            className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-background/60 transition-colors hover:border-[#F97316]/60"
                          >
                            <div>
                              <div className="relative aspect-video w-full overflow-hidden border-b border-border/60 bg-black/40">
                                {cardImage ? (
                                  <img
                                    src={cardImage}
                                    alt={exercise.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-surface text-xs text-muted-foreground">
                                    {exercise.category}
                                  </div>
                                )}

                                {isAdmin && (
                                  <div className="absolute top-2 right-2 flex items-center gap-1 rounded-lg bg-black/75 p-1 backdrop-blur-sm">
                                    <button
                                      type="button"
                                      aria-label={`Edit ${exercise.name}`}
                                      onClick={() => setEditingExercise(exercise)}
                                      className="rounded p-1 text-brand-amber hover:bg-white/10"
                                    >
                                      <Pencil className="size-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Remove ${exercise.name}`}
                                      onClick={() => void handleDeleteExercise(exercise.id)}
                                      className="rounded p-1 text-white/80 hover:bg-white/10 hover:text-destructive"
                                    >
                                      <Trash2 className="size-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              <div className="p-3.5">
                                <p className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[#FB923C]">
                                  {jointAction}
                                </p>
                                <h3 className="text-display mt-1 line-clamp-2 text-base leading-snug text-foreground">
                                  {exercise.name}
                                </h3>
                                {hasAdminTargets && (
                                  <p className="mt-1 font-mono text-[0.68rem] text-muted-foreground tabular-nums">
                                    {[
                                      rx.setsRepsDefault.sets !== null
                                        ? `${rx.setsRepsDefault.sets} sets`
                                        : null,
                                      rx.setsRepsDefault.reps || null,
                                      rx.setsRepsDefault.note || null,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-border/60 px-3.5 py-2.5">
                              <button
                                type="button"
                                onClick={() => setInspectedExercise(exercise)}
                                className="font-mono text-xs font-medium text-[#FB923C] transition-colors hover:text-foreground hover:underline underline-offset-4"
                              >
                                {label("training.seeMore")}
                              </button>

                              <Button
                                type="button"
                                variant={isAdded ? "glass" : "outline"}
                                size="sm"
                                onClick={() => handleAddExercise(exercise)}
                                aria-label={
                                  isAdded
                                    ? `${exercise.name} added to session`
                                    : `Add ${exercise.name} to session`
                                }
                                className="h-7 gap-1 px-2.5 text-[0.7rem]"
                              >
                                {isAdded ? (
                                  <>
                                    <Check className="size-3" aria-hidden="true" />
                                    Added
                                  </>
                                ) : (
                                  <>
                                    <Plus className="size-3" aria-hidden="true" />
                                    Add
                                  </>
                                )}
                              </Button>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* "SEE MORE EXERCISES" CYCLING BAR */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        Showing {safeGridOffset + 1}–
                        {Math.min(safeGridOffset + GRID_PAGE_SIZE, filteredExercises.length)} of{" "}
                        {filteredExercises.length}
                      </span>

                      {filteredExercises.length > GRID_PAGE_SIZE && (
                        <div className="flex items-center gap-2">
                          {safeGridOffset > 0 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setGridOffset((prev) => Math.max(0, prev - GRID_PAGE_SIZE))
                              }
                              className="h-9 gap-1 px-2.5 text-xs"
                            >
                              <ChevronLeft className="size-3.5" aria-hidden="true" />
                              Previous
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setGridOffset((prev) =>
                                prev + GRID_PAGE_SIZE >= filteredExercises.length
                                  ? 0
                                  : prev + GRID_PAGE_SIZE,
                              )
                            }
                            className="h-9 gap-1.5 border-[#F97316]/50 px-3.5 text-xs font-semibold text-[#FB923C] hover:border-[#F97316] hover:bg-[#F97316]/10"
                          >
                            <span>
                              {safeGridOffset + GRID_PAGE_SIZE >= filteredExercises.length
                                ? "Back to first 4"
                                : "See more exercises"}
                            </span>
                            <ChevronRight className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </aside>
          </div>

          {/* EXPANDABLE 8-GROUP MUSCLE HIERARCHY */}
          <MuscleHierarchyBrowser
            exercises={effectiveExercises}
            activeSelection={hierarchySelection}
            onSelectNode={handleSelectHierarchyNode}
            onClearSelection={handleClearHierarchy}
          />
        </div>
      ) : (
        /* TAB 2: EXERCISES LIBRARY */
        <section aria-label="Exercise Library" className="mt-4 space-y-4">
          {filteredExercises.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface py-12 text-center">
              <p className="text-sm font-medium text-foreground">
                No matching exercises for your selected Equipment Level and Purpose.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetAllFilters}
                className="mt-3 h-9"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleExercises.map((exercise) => {
                  const cardImage = customExerciseImages[exercise.id] ?? exercise.image;
                  const jointAction = getExerciseJointActionLabel(exercise);
                  const isAdded = inWorkoutIds.has(exercise.id);
                  const rx = computeExercisePrescription(exercise, prescriptionContext);
                  const hasAdminTargets =
                    rx.setsRepsDefault.sets !== null ||
                    rx.setsRepsDefault.reps !== "" ||
                    rx.setsRepsDefault.note !== "";

                  return (
                    <article
                      key={exercise.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-surface transition-colors hover:border-[#F97316]/55"
                    >
                      <div>
                        <div className="relative aspect-video w-full overflow-hidden border-b border-border/60 bg-black/40">
                          {cardImage ? (
                            <img
                              src={cardImage}
                              alt={exercise.name}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-background text-xs text-muted-foreground">
                              {exercise.category}
                            </div>
                          )}

                          {isAdmin && (
                            <div className="absolute top-2 right-2 flex items-center gap-1 rounded-lg bg-black/75 p-1 backdrop-blur-sm">
                              <button
                                type="button"
                                aria-label={`Edit ${exercise.name}`}
                                onClick={() => setEditingExercise(exercise)}
                                className="rounded p-1 text-brand-amber hover:bg-white/10"
                              >
                                <Pencil className="size-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove ${exercise.name}`}
                                onClick={() => void handleDeleteExercise(exercise.id)}
                                className="rounded p-1 text-white/80 hover:bg-white/10 hover:text-destructive"
                              >
                                <Trash2 className="size-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="p-4">
                          <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#FB923C]">
                            {jointAction} · {exercise.difficulty}
                          </p>
                          <h3 className="text-display mt-1 text-lg text-foreground">
                            {exercise.name}
                          </h3>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {exercise.primaryMuscles.join(", ")} · {exercise.equipment.join(", ")}
                          </p>
                          <p className="mt-2 line-clamp-2 text-xs font-light leading-relaxed text-foreground/85">
                            {exercise.purpose}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-border/60 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectedExercise(exercise)}
                            className="font-mono text-xs font-medium text-[#FB923C] hover:underline underline-offset-4"
                          >
                            {label("training.seeMore")}
                          </button>
                          {hasAdminTargets && (
                            <span className="font-mono text-[0.65rem] text-muted-foreground tabular-nums">
                              ·{" "}
                              {[
                                rx.setsRepsDefault.sets !== null
                                  ? `${rx.setsRepsDefault.sets} sets`
                                  : null,
                                rx.setsRepsDefault.reps || null,
                                rx.setsRepsDefault.note || null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant={isAdded ? "glass" : "outline"}
                          size="sm"
                          onClick={() => handleAddExercise(exercise)}
                          className="h-8 gap-1 px-2.5 text-xs"
                        >
                          {isAdded ? (
                            <>
                              <Check className="size-3.5" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="size-3.5" aria-hidden="true" />
                              Add
                            </>
                          )}
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filteredExercises.length > visibleExercises.length && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3">
                  <p className="font-mono text-xs text-muted-foreground tabular-nums">
                    Showing {visibleExercises.length} of {filteredExercises.length}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setVisibleLimit((prev) => prev + 24)}
                      className="h-9 whitespace-nowrap"
                    >
                      Show 24 more
                    </Button>
                    <Button
                      type="button"
                      variant="glass"
                      size="sm"
                      onClick={() => setVisibleLimit(filteredExercises.length)}
                      className="h-9 whitespace-nowrap"
                    >
                      Show all ({filteredExercises.length})
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* POP-OUT DETAIL DIALOG */}
      <ExerciseDetailDialog
        exercise={inspectedExercise}
        prescriptionContext={prescriptionContext}
        inWorkoutIds={inWorkoutIds}
        privateNote={inspectedExercise ? (privateNotes[inspectedExercise.id] ?? "") : ""}
        onPrivateNoteChange={handlePrivateNoteChange}
        customImageUrl={
          inspectedExercise ? (customExerciseImages[inspectedExercise.id] ?? null) : null
        }
        isAdmin={isAdmin}
        imageBusy={imageBusy}
        onSaveImage={handleSaveCustomImage}
        onRemoveImage={handleRemoveCustomImage}
        onEditExercise={(ex) => {
          setInspectedExercise(null);
          setEditingExercise(ex);
        }}
        onDeleteExercise={(ex) => void handleDeleteExercise(ex.id)}
        onClose={() => setInspectedExercise(null)}
        onAddExercise={handleAddExercise}
        onInspectExercise={(next) => setInspectedExercise(next)}
      />

      {/* ADMIN EXERCISE EDITOR DIALOG (ADD / EDIT FILTERS & CONTENT / REMOVE) */}
      <AdminExerciseEditorDialog
        open={createDialogOpen || Boolean(editingExercise)}
        mode={createDialogOpen ? "create" : "edit"}
        exercise={editingExercise}
        hasOverride={Boolean(editingExercise && mergedOverrides[editingExercise.id])}
        saving={overrideBusy}
        customImageUrl={editingExercise ? (customExerciseImages[editingExercise.id] ?? null) : null}
        imageBusy={imageBusy}
        availableCategories={filterOptions.categories}
        availableLevels={filterOptions.levels}
        availableBodyParts={filterOptions.bodyParts}
        availableEquipment={filterOptions.equipment}
        availableSports={filterOptions.sports}
        availableAgeGroups={filterOptions.ageGroups}
        onSaveOverride={handleSaveExerciseOverride}
        onCreateExercise={handleCreateCustomExercise}
        onDeleteExercise={handleDeleteExercise}
        onAddFilterOption={handleAddFilterOption}
        onResetOverride={handleResetExerciseOverride}
        onSaveImage={handleSaveCustomImage}
        onRemoveImage={handleRemoveCustomImage}
        onClose={() => {
          setCreateDialogOpen(false);
          setEditingExercise(null);
        }}
      />

      {/* ADMIN SITE CONTROLS (ADD/REMOVE CUSTOM FILTERS, GUIDANCE & EDIT UI LABELS) */}
      <AdminSiteEditorDialog
        open={siteEditorOpen}
        onClose={() => setSiteEditorOpen(false)}
        customFilters={siteConfig.customFilters}
        uiLabels={siteConfig.uiLabels}
        filterGuidance={siteConfig.filterGuidance}
        storageBackend={storageBackend}
        saving={overrideBusy}
        onSaveCustomFilters={handleSaveCustomFilters}
        onSaveUiLabels={handleSaveUiLabels}
        onSaveFilterGuidance={handleSaveAllFilterGuidance}
      />
    </div>
  );
}
