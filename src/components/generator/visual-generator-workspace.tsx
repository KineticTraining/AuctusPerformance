import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowDownToLine,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileCode,
  FileJson,
  Filter,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
  Layers,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { generateExerciseVisualFn } from "@/lib/generator.functions";
import {
  ARCHETYPE_EXERCISES,
  FUNDAMENTAL_EXERCISES,
  generateExerciseSvgDataUrl,
  generateExerciseSvgMarkup,
  parseExercisePasteText,
  type ExerciseVisualQueueItem,
} from "@/lib/generator/visual-svg-engine";
import { TRAINING_EXERCISES } from "@/lib/training";
import {
  BODY_PART_FILTERS,
  EQUIPMENT_FILTERS,
  EXERCISE_CATEGORIES,
  type ExerciseCategory,
} from "@/lib/training/types";

const STORAGE_KEY = "auctus_visual_generator_v2";

export function VisualGeneratorWorkspace() {
  const [queue, setQueue] = useState<ExerciseVisualQueueItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ExerciseVisualQueueItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Could not read stored visual generator queue", e);
    }
    // Default to the 12 core archetypes
    return ARCHETYPE_EXERCISES.map((ex, idx) => ({
      ...ex,
      id: `ex-gen-${Date.now()}-${idx}`,
      svgMarkup: generateExerciseSvgMarkup(ex),
      svgDataUrl: generateExerciseSvgDataUrl(ex),
      status: "svg_only" as const,
      updatedAt: new Date().toISOString(),
    }));
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<"all" | "svg_only" | "ai_ready" | "error">(
    "all",
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Input states
  const [inputTab, setInputTab] = useState<"bulk" | "single">("bulk");
  const [bulkText, setBulkText] = useState("");
  const [singleName, setSingleName] = useState("");
  const [singleCategory, setSingleCategory] = useState<ExerciseCategory>(
    "Lower Body: Squat & Knee-Dominant",
  );
  const [singlePattern, setSinglePattern] = useState("Knee-Dominant / Squat");
  const [singleMuscle, setSingleMuscle] = useState("Quads");
  const [singleEquipment, setSingleEquipment] = useState("Barbell & Free Weights");
  const [singleCue, setSingleCue] = useState(
    "Hips sit between heels; drive floor away through whole foot.",
  );

  // Inspector & Editor Modal
  const [editingItem, setEditingItem] = useState<ExerciseVisualQueueItem | null>(null);
  const [previewTab, setPreviewTab] = useState<"side_by_side" | "svg" | "ai">("side_by_side");

  // Batch Generation State
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
    name: string;
  } | null>(null);
  const cancelBatchRef = useRef<boolean>(false);

  // Export Modal
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Persist queue in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    } catch (e) {
      console.warn("Storage quota exceeded for visual generator", e);
    }
  }, [queue]);

  // Catalog fast lookup map
  const catalogMap = useMemo(() => {
    const map = new Map<string, ExerciseCategory | string>();
    for (const ex of TRAINING_EXERCISES) {
      map.set(ex.name.toLowerCase(), ex.category);
    }
    return map;
  }, []);

  // Filtered queue items
  const filteredQueue = useMemo(() => {
    return queue.filter((item) => {
      if (filterCategory !== "All" && item.category !== filterCategory) return false;
      if (filterStatus === "svg_only" && item.status !== "svg_only") return false;
      if (filterStatus === "ai_ready" && item.status !== "ai_ready") return false;
      if (filterStatus === "error" && item.status !== "error") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
          item.movementPattern.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [queue, filterCategory, filterStatus, searchQuery]);

  // Queue statistics
  const stats = useMemo(() => {
    const total = queue.length;
    const aiReady = queue.filter((i) => i.status === "ai_ready").length;
    const svgOnly = queue.filter(
      (i) => i.status === "svg_only" || (!i.aiImageDataUrl && !i.errorMessage),
    ).length;
    const errors = queue.filter((i) => i.status === "error").length;
    return { total, aiReady, svgOnly, errors };
  }, [queue]);

  // Add parsed items to queue
  function handleAddBulk() {
    if (!bulkText.trim()) {
      toast.error("Paste at least one exercise or load a preset");
      return;
    }
    const parsed = parseExercisePasteText(bulkText, catalogMap);
    if (parsed.length === 0) {
      toast.error("Could not parse exercise text. Use 'Exercise | Pattern | Muscle | Equipment'");
      return;
    }

    const newItems: ExerciseVisualQueueItem[] = parsed.map((item, idx) => {
      const svgMarkup = generateExerciseSvgMarkup(item);
      const svgDataUrl = generateExerciseSvgDataUrl(item);
      return {
        ...item,
        id: `ex-gen-${Date.now()}-${idx}`,
        svgMarkup,
        svgDataUrl,
        status: "svg_only",
        updatedAt: new Date().toISOString(),
      };
    });

    setQueue((prev) => [...prev, ...newItems]);
    setBulkText("");
    toast.success(`Added ${newItems.length} exercises to the generator queue`);
  }

  function handleAddSingle() {
    if (!singleName.trim()) {
      toast.error("Enter an exercise name");
      return;
    }
    const itemData = {
      name: singleName.trim(),
      category: singleCategory,
      movementPattern: singlePattern.trim() || singleCategory,
      primaryMuscles: [singleMuscle],
      equipment: [singleEquipment],
      cue: singleCue.trim(),
    };

    const svgMarkup = generateExerciseSvgMarkup(itemData);
    const svgDataUrl = generateExerciseSvgDataUrl(itemData);

    const newItem: ExerciseVisualQueueItem = {
      ...itemData,
      id: `ex-gen-${Date.now()}`,
      svgMarkup,
      svgDataUrl,
      status: "svg_only",
      updatedAt: new Date().toISOString(),
    };

    setQueue((prev) => [newItem, ...prev]);
    setSingleName("");
    toast.success(`Added "${newItem.name}" to queue`);
  }

  function handleLoadArchetypes() {
    const items: ExerciseVisualQueueItem[] = ARCHETYPE_EXERCISES.map((ex, idx) => ({
      ...ex,
      id: `ex-archetype-${Date.now()}-${idx}`,
      svgMarkup: generateExerciseSvgMarkup(ex),
      svgDataUrl: generateExerciseSvgDataUrl(ex),
      status: "svg_only",
      updatedAt: new Date().toISOString(),
    }));
    setQueue(items);
    setSelectedIds(new Set());
    toast.success("Loaded 12 Core Movement Archetypes with instant SVG guides");
  }

  function handleLoadFundamentals() {
    const items: ExerciseVisualQueueItem[] = FUNDAMENTAL_EXERCISES.map((ex, idx) => ({
      ...ex,
      id: `ex-fund-${Date.now()}-${idx}`,
      svgMarkup: generateExerciseSvgMarkup(ex),
      svgDataUrl: generateExerciseSvgDataUrl(ex),
      status: "svg_only",
      updatedAt: new Date().toISOString(),
    }));
    setQueue(items);
    setSelectedIds(new Set());
    toast.success("Loaded 24 Fundamental Lifts with instant SVG guides");
  }

  function handleImportAllAuctus() {
    const items: ExerciseVisualQueueItem[] = TRAINING_EXERCISES.map((ex, idx) => {
      const itemData = {
        name: ex.name,
        category: ex.category,
        movementPattern: ex.movementPattern || ex.category,
        primaryMuscles: ex.primaryMuscles.slice(0, 2),
        equipment: ex.equipment.slice(0, 2),
        cue: ex.purpose || "Maintain precise kinetic alignment and bar path.",
      };
      return {
        ...itemData,
        id: `ex-auctus-${ex.id}-${idx}`,
        svgMarkup: generateExerciseSvgMarkup(itemData),
        svgDataUrl: generateExerciseSvgDataUrl(itemData),
        status: "svg_only" as const,
        updatedAt: new Date().toISOString(),
      };
    });

    setQueue(items);
    setSelectedIds(new Set());
    toast.success(`Imported all ${items.length} Auctus Performance exercises into your workspace!`);
  }

  function handleClearQueue() {
    if (confirm("Clear all exercises from the generator queue?")) {
      setQueue([]);
      setSelectedIds(new Set());
      toast.info("Queue cleared");
    }
  }

  function handleDeleteItem(id: string) {
    setQueue((prev) => prev.filter((i) => i.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAllVisible() {
    if (selectedIds.size === filteredQueue.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredQueue.map((i) => i.id)));
    }
  }

  // Generate Gemini AI Visual for a single item
  async function generateAiForItem(item: ExerciseVisualQueueItem): Promise<boolean> {
    setQueue((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, status: "generating", errorMessage: undefined } : i,
      ),
    );

    try {
      const result = await generateExerciseVisualFn({
        data: {
          name: item.name,
          category: item.category,
          pattern: item.movementPattern,
          primaryMuscles: item.primaryMuscles,
          equipment: item.equipment,
          cue: item.cue,
          aspectRatio: "16:9",
        },
      });

      if (result.ok && result.imageDataUrl) {
        setQueue((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  aiImageDataUrl: result.imageDataUrl,
                  status: "ai_ready",
                  updatedAt: new Date().toISOString(),
                }
              : i,
          ),
        );
        if (editingItem?.id === item.id) {
          setEditingItem((curr) =>
            curr ? { ...curr, aiImageDataUrl: result.imageDataUrl, status: "ai_ready" } : null,
          );
        }
        return true;
      } else {
        const err = result.error || "Generation returned without image data";
        setQueue((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, status: "error", errorMessage: err } : i)),
        );
        if (editingItem?.id === item.id) {
          setEditingItem((curr) => (curr ? { ...curr, status: "error", errorMessage: err } : null));
        }
        return false;
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Network error calling Gemini image API";
      setQueue((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: "error", errorMessage: msg } : i)),
      );
      return false;
    }
  }

  // Controlled Batch Runner
  async function runBatch(itemsToProcess: ExerciseVisualQueueItem[]) {
    if (itemsToProcess.length === 0) {
      toast.info("No items selected to generate");
      return;
    }

    setIsBatchRunning(true);
    cancelBatchRef.current = false;

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < itemsToProcess.length; i++) {
      if (cancelBatchRef.current) {
        toast.info("Batch generation paused by user");
        break;
      }

      const item = itemsToProcess[i];
      if (!item) continue;

      setBatchProgress({
        current: i + 1,
        total: itemsToProcess.length,
        name: item.name,
      });

      const success = await generateAiForItem(item);
      if (success) successCount++;
      else failCount++;

      // Controlled throttle delay (1200ms) between sequential calls to prevent rate limit (429)
      if (i < itemsToProcess.length - 1 && !cancelBatchRef.current) {
        await new Promise((res) => setTimeout(res, 1200));
      }
    }

    setIsBatchRunning(false);
    setBatchProgress(null);
    toast.success(`Batch complete: ${successCount} generated, ${failCount} fallback/errors.`);
  }

  function handleBatchSize(count: number) {
    const candidates = queue.filter((i) => i.status !== "ai_ready");
    const slice = candidates.slice(0, count);
    if (slice.length === 0) {
      toast.info("All items in queue already have AI visuals generated!");
      return;
    }
    runBatch(slice);
  }

  function handleBatchSelected() {
    const selectedItems = queue.filter((i) => selectedIds.has(i.id));
    if (selectedItems.length === 0) {
      toast.error("Check one or more exercise boxes to generate selected");
      return;
    }
    runBatch(selectedItems);
  }

  function handleStopBatch() {
    cancelBatchRef.current = true;
    setIsBatchRunning(false);
    toast.info("Stopping batch after current request...");
  }

  // Update item in editor
  function handleSaveEditor(updated: ExerciseVisualQueueItem) {
    const freshSvg = generateExerciseSvgMarkup(updated);
    const freshDataUrl = generateExerciseSvgDataUrl(updated);
    const finalized = {
      ...updated,
      svgMarkup: freshSvg,
      svgDataUrl: freshDataUrl,
      updatedAt: new Date().toISOString(),
    };

    setQueue((prev) => prev.map((i) => (i.id === finalized.id ? finalized : i)));
    setEditingItem(finalized);
    toast.success("Updated exercise visual & kinematic SVG diagram");
  }

  // Download Standalone SVG file
  function downloadSvgFile(item: ExerciseVisualQueueItem) {
    const markup = item.svgMarkup || generateExerciseSvgMarkup(item);
    const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(item.name)}-auctus-guide.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${item.name} SVG`);
  }

  // Rasterize and Download PNG file (crisp high DPI)
  async function downloadPngFile(item: ExerciseVisualQueueItem) {
    try {
      const markup = item.svgMarkup || generateExerciseSvgMarkup(item);
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 680;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize canvas 2D context");

      const img = new Image();
      const svgBlob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });

      ctx.drawImage(img, 0, 0, 1080, 680);
      URL.revokeObjectURL(url);

      const pngData = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngData;
      a.download = `${slugify(item.name)}-auctus-guide.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(`Exported high-res PNG for ${item.name}`);
    } catch (e) {
      console.error(e);
      toast.error("Could not export PNG. Downloading SVG instead.");
      downloadSvgFile(item);
    }
  }

  function slugify(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  // Export Complete JSON Manifest
  function exportJsonManifest() {
    const manifest = {
      project: "Auctus Performance",
      tool: "Auctus Visual Generator (Internal Creator Tool)",
      exportedAt: new Date().toISOString(),
      totalExercises: queue.length,
      exercises: queue.map((i) => ({
        id: i.id,
        name: i.name,
        category: i.category,
        movementPattern: i.movementPattern,
        primaryMuscles: i.primaryMuscles,
        equipment: i.equipment,
        cue: i.cue,
        setsReps: i.setsReps || "",
        hasAiImage: Boolean(i.aiImageDataUrl),
        aiImageDataUrl: i.aiImageDataUrl || null,
        svgMarkup: i.svgMarkup || generateExerciseSvgMarkup(i),
        updatedAt: i.updatedAt,
      })),
    };

    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "auctus-visual-manifest.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Downloaded auctus-visual-manifest.json");
  }

  // Generate Drop-in TypeScript Map
  const dropInTsCode = useMemo(() => {
    const entries = queue.map((item) => {
      return `  "${item.name}": {
    category: "${item.category}",
    pattern: "${item.movementPattern}",
    cue: ${JSON.stringify(item.cue)},
    primaryMuscles: ${JSON.stringify(item.primaryMuscles)},
    equipment: ${JSON.stringify(item.equipment)},
    ${item.aiImageDataUrl ? `aiImage: ${JSON.stringify(item.aiImageDataUrl.slice(0, 80) + "...")},` : `aiImage: null,`}
    svgDataUrl: "${(item.svgDataUrl || generateExerciseSvgDataUrl(item)).slice(0, 100)}...",
  },`;
    });

    return `/**
 * Auctus Performance — Individualized Exercise Form Visuals Manifest
 * Generated by Auctus Visual Generator (Internal Creator Tool)
 * Exported: ${new Date().toISOString()}
 */

export interface AuctusExerciseVisualEntry {
  category: string;
  pattern: string;
  cue: string;
  primaryMuscles: string[];
  equipment: string[];
  aiImage?: string | null;
  svgDataUrl: string;
}

export const AUCTUS_EXERCISE_VISUALS: Record<string, AuctusExerciseVisualEntry> = {
${entries.join("\n")}
};
`;
  }, [queue]);

  async function copyToClipboard(text: string, type: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      toast.success(`Copied ${type} to clipboard!`);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <div className="min-h-screen bg-[#080b11] text-slate-100 antialiased selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Creator Header */}
      <header className="border-b border-slate-800/80 bg-[#0c1018]/95 px-4 py-3.5 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
                <Sparkles className="size-4" />
              </span>
              <div>
                <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                  Auctus Visual Generator
                </h1>
                <p className="text-[0.68rem] font-medium tracking-wide text-slate-400">
                  Internal Creator Tool · Strictly Personal Workspace
                </p>
              </div>
            </div>
            <span className="hidden rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[0.65rem] font-mono uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/20 sm:inline-block">
              Dual-Engine: SVG + Gemini 3.1
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 border-slate-700 bg-slate-800/80 text-xs text-slate-200 hover:bg-slate-700 hover:text-white"
            >
              <Link to="/training">
                <Layers className="mr-1.5 size-3.5 text-amber-400" />
                Library Preview ({TRAINING_EXERCISES.length})
                <ExternalLink className="ml-1 size-3 text-slate-400" />
              </Link>
            </Button>
            <Button
              onClick={() => setExportModalOpen(true)}
              size="sm"
              className="h-8 gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-xs font-medium text-slate-950 shadow hover:from-amber-400 hover:to-amber-500"
            >
              <ArrowDownToLine className="size-3.5" />
              Export Manifest
            </Button>
          </div>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {/* Workspace Overview & Metrics Banner */}
        <section
          aria-label="Queue Metrics"
          className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
        >
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm sm:p-4">
            <span className="text-[0.68rem] font-medium uppercase tracking-wider text-slate-400">
              Total in Queue
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {stats.total}
              </span>
              <span className="text-[0.68rem] text-slate-400">exercises</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm sm:p-4">
            <span className="text-[0.68rem] font-medium uppercase tracking-wider text-emerald-400">
              Instant SVG Ready
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-emerald-400 sm:text-3xl">
                {stats.svgOnly}
              </span>
              <span className="text-[0.68rem] text-slate-400">kinematics</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm sm:p-4">
            <span className="text-[0.68rem] font-medium uppercase tracking-wider text-amber-400">
              Gemini AI Illustrated
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-amber-400 sm:text-3xl">
                {stats.aiReady}
              </span>
              <span className="text-[0.68rem] text-slate-400">renders</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 backdrop-blur-sm sm:p-4">
            <span className="text-[0.68rem] font-medium uppercase tracking-wider text-indigo-400">
              Selected in Queue
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-indigo-400 sm:text-3xl">
                {selectedIds.size}
              </span>
              <span className="text-[0.68rem] text-slate-400">ready for batch</span>
            </div>
          </div>
        </section>

        {/* Input & Queue Controls Panel */}
        <section
          aria-label="Exercise Input and Presets"
          className="mb-8 rounded-2xl border border-slate-800/90 bg-gradient-to-b from-slate-900/90 to-[#0c1018] p-4 shadow-xl sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInputTab("bulk")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  inputTab === "bulk"
                    ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Bulk Exercise Paste
              </button>
              <button
                type="button"
                onClick={() => setInputTab("single")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  inputTab === "single"
                    ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Add Single Exercise
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.68rem] text-slate-500">Quick Load:</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLoadArchetypes}
                className="h-7 px-2 text-[0.68rem] text-slate-300 hover:bg-slate-800 hover:text-amber-300"
              >
                12 Archetypes
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLoadFundamentals}
                className="h-7 px-2 text-[0.68rem] text-slate-300 hover:bg-slate-800 hover:text-amber-300"
              >
                24 Fundamentals
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleImportAllAuctus}
                className="h-7 px-2 text-[0.68rem] text-amber-400 hover:bg-amber-500/10 hover:text-amber-300"
              >
                Import {TRAINING_EXERCISES.length} Auctus Library
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearQueue}
                className="h-7 px-2 text-[0.68rem] text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
              >
                Clear
              </Button>
            </div>
          </div>

          {/* Bulk Paste Area */}
          {inputTab === "bulk" ? (
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="bulk-paste" className="block text-xs font-medium text-slate-300">
                  Paste Exercises in Bulk
                </label>
                <p className="mt-0.5 text-[0.68rem] text-slate-400">
                  Accepts one per line, CSV, or formatted pipe:{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5 font-mono text-amber-300">
                    Exercise Name | Pattern | Target Muscle | Equipment | Biomechanical Cue
                  </code>
                </p>
                <textarea
                  id="bulk-paste"
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`Barbell Romanian Deadlift | Hip Hinge | Hamstrings | Barbell | Push hips back with flat spine
Incline Dumbbell Press | Horizontal Push | Chest | Dumbbells | 30 deg incline, elbows tucked 45 deg
Weighted Neutral Grip Pull-Up | Vertical Pull | Lats | Bodyweight | Depress scapulae first`}
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-[#090d14] p-3 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[0.68rem] text-slate-400">
                  Unspecified patterns and muscles are automatically categorized using Auctus
                  sports-science heuristics.
                </span>
                <Button
                  onClick={handleAddBulk}
                  size="sm"
                  className="bg-amber-500 font-medium text-slate-950 hover:bg-amber-400"
                >
                  <Plus className="mr-1.5 size-3.5" />
                  Parse &amp; Add to Queue
                </Button>
              </div>
            </div>
          ) : (
            /* Single Exercise Builder */
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="text-xs font-medium text-slate-300">Exercise Name</label>
                <input
                  type="text"
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  placeholder="e.g. Bulgarian Split Squat"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Category &amp; Pattern</label>
                <select
                  value={singleCategory}
                  onChange={(e) => setSingleCategory(e.target.value as ExerciseCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                >
                  {EXERCISE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Primary Target Muscle</label>
                <select
                  value={singleMuscle}
                  onChange={(e) => setSingleMuscle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                >
                  {BODY_PART_FILTERS.map((bp) => (
                    <option key={bp} value={bp}>
                      {bp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Equipment</label>
                <select
                  value={singleEquipment}
                  onChange={(e) => setSingleEquipment(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                >
                  {EQUIPMENT_FILTERS.map((eq) => (
                    <option key={eq} value={eq}>
                      {eq}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-300">
                  Biomechanical Cue / Form Notes
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={singleCue}
                    onChange={(e) => setSingleCue(e.target.value)}
                    placeholder="Short coaching cue for optimal form"
                    className="w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-2 text-xs text-slate-200 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                  />
                  <Button
                    onClick={handleAddSingle}
                    size="sm"
                    className="shrink-0 bg-amber-500 font-medium text-slate-950 hover:bg-amber-400"
                  >
                    <Plus className="mr-1.5 size-3.5" />
                    Add
                  </Button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Controlled Batch Generation Bar */}
        <section
          aria-label="Batch Generation Controller"
          className="mb-8 rounded-2xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-slate-900/90 to-slate-900/90 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-white">
                  Safe Batch Generation (Gemini 3.1)
                </h2>
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[0.62rem] font-mono text-amber-300">
                  Rate-Limit Protected
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Generate tailored sports-science illustrations in controlled batches with automated
                1.2s throttling to prevent 429 quota exhaustion. Instant SVG form diagrams stay
                active at all times.
              </p>
            </div>

            {/* Batch Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {isBatchRunning ? (
                <Button
                  onClick={handleStopBatch}
                  size="sm"
                  variant="destructive"
                  className="gap-1.5 font-medium"
                >
                  <Pause className="size-3.5" />
                  Stop Batch
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => handleBatchSize(1)}
                    size="sm"
                    variant="outline"
                    className="h-8 border-slate-700 bg-slate-800/90 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    Test 1
                  </Button>
                  <Button
                    onClick={() => handleBatchSize(4)}
                    size="sm"
                    variant="outline"
                    className="h-8 border-slate-700 bg-slate-800/90 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    Batch 4
                  </Button>
                  <Button
                    onClick={() => handleBatchSize(10)}
                    size="sm"
                    variant="outline"
                    className="h-8 border-slate-700 bg-slate-800/90 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    Batch 10
                  </Button>
                  <Button
                    onClick={handleBatchSelected}
                    disabled={selectedIds.size === 0}
                    size="sm"
                    className="h-8 gap-1.5 bg-amber-500 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
                  >
                    <Play className="size-3" />
                    Generate Selected ({selectedIds.size})
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Live Batch Progress Indicator */}
          {isBatchRunning && batchProgress && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-slate-950/80 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-amber-300 font-medium">
                  <Loader2 className="size-3.5 animate-spin text-amber-400" />
                  Processing {batchProgress.current} of {batchProgress.total}: &ldquo;
                  {batchProgress.name}&rdquo;...
                </span>
                <span className="font-mono text-slate-400">
                  {Math.round((batchProgress.current / batchProgress.total) * 100)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-300"
                  style={{ width: `${(batchProgress.current / batchProgress.total) * 100}%` }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Queue Filter & Search Bar */}
        <section
          aria-label="Queue Controls"
          className="mb-6 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search queue exercises or muscles..."
                className="w-full rounded-xl border border-slate-800 bg-[#090d14] py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="rounded-xl border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-300 focus:border-amber-500/60 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {EXERCISE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex items-center rounded-xl border border-slate-800 bg-[#090d14] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setFilterStatus("all")}
                className={`rounded-lg px-2.5 py-1 ${
                  filterStatus === "all"
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                All ({queue.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("svg_only")}
                className={`rounded-lg px-2.5 py-1 ${
                  filterStatus === "svg_only"
                    ? "bg-slate-800 text-emerald-400"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                SVG Only ({stats.svgOnly})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("ai_ready")}
                className={`rounded-lg px-2.5 py-1 ${
                  filterStatus === "ai_ready"
                    ? "bg-slate-800 text-amber-400"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                AI Ready ({stats.aiReady})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={selectAllVisible}
              className="h-8 border-slate-800 bg-[#090d14] text-xs text-slate-300 hover:bg-slate-800"
            >
              {selectedIds.size === filteredQueue.length && filteredQueue.length > 0
                ? "Deselect All"
                : `Select All (${filteredQueue.length})`}
            </Button>
          </div>
        </section>

        {/* Visual Cards Grid */}
        {filteredQueue.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center">
            <Layers className="mx-auto size-10 text-slate-600" />
            <h3 className="mt-3 text-sm font-semibold text-slate-300">No exercises found</h3>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search query, or click &ldquo;12 Archetypes&rdquo; or &ldquo;Import
              {TRAINING_EXERCISES.length} Auctus Library&rdquo; above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredQueue.map((item) => (
              <VisualExerciseCard
                key={item.id}
                item={item}
                isSelected={selectedIds.has(item.id)}
                onToggleSelect={() => toggleSelect(item.id)}
                onInspect={() => setEditingItem(item)}
                onGenerateAi={() => generateAiForItem(item)}
                onDownloadSvg={() => downloadSvgFile(item)}
                onDownloadPng={() => downloadPngFile(item)}
                onDelete={() => handleDeleteItem(item.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Detail Inspector & Editor Modal */}
      {editingItem && (
        <InspectorEditorModal
          item={editingItem}
          previewTab={previewTab}
          setPreviewTab={setPreviewTab}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveEditor}
          onGenerateAi={() => generateAiForItem(editingItem)}
          onDownloadSvg={() => downloadSvgFile(editingItem)}
          onDownloadPng={() => downloadPngFile(editingItem)}
          onCopySvg={() => {
            const markup = editingItem.svgMarkup || generateExerciseSvgMarkup(editingItem);
            copyToClipboard(markup, "SVG Markup");
          }}
        />
      )}

      {/* Export Hub Modal */}
      <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
        <DialogContent className="max-w-2xl border-slate-800 bg-[#0c1018] text-slate-100 sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-white">
              <ArrowDownToLine className="size-5 text-amber-400" />
              Export Visual Manifest for Auctus Performance
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <p className="text-xs text-slate-300">
              Export your individualized exercise visuals, standalone SVG kinematics diagrams, and
              Gemini AI image data URLs for direct integration into the Auctus Performance library.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <FileJson className="size-4" />
                  <span className="text-xs font-semibold">JSON Manifest</span>
                </div>
                <p className="mt-1 text-[0.68rem] text-slate-400">
                  Complete structured JSON with all {queue.length} exercises, standalone SVG
                  strings, and AI image data.
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={exportJsonManifest}
                    size="sm"
                    className="h-8 flex-1 bg-amber-500 text-xs font-medium text-slate-950 hover:bg-amber-400"
                  >
                    <Download className="mr-1.5 size-3.5" />
                    Download JSON
                  </Button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center gap-2 text-indigo-400">
                  <FileCode className="size-4" />
                  <span className="text-xs font-semibold">TypeScript Code</span>
                </div>
                <p className="mt-1 text-[0.68rem] text-slate-400">
                  Drop-in TypeScript constant map (
                  <code className="text-amber-300">AUCTUS_EXERCISE_VISUALS</code>) ready for
                  pasting.
                </p>
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={() => copyToClipboard(dropInTsCode, "TypeScript Snippet")}
                    size="sm"
                    variant="outline"
                    className="h-8 flex-1 border-slate-700 bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    {copiedType === "TypeScript Snippet" ? (
                      <>
                        <Check className="mr-1.5 size-3.5 text-emerald-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="mr-1.5 size-3.5" />
                        Copy TS Code
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Code Preview Box */}
            <div>
              <label className="text-[0.68rem] font-medium uppercase tracking-wider text-slate-400">
                TypeScript Snippet Preview
              </label>
              <pre className="mt-1.5 max-h-48 overflow-auto rounded-xl border border-slate-800 bg-[#090d14] p-3 font-mono text-[0.65rem] text-slate-300">
                {dropInTsCode}
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Single Exercise Card
function VisualExerciseCard({
  item,
  isSelected,
  onToggleSelect,
  onInspect,
  onGenerateAi,
  onDownloadSvg,
  onDownloadPng,
  onDelete,
}: {
  item: ExerciseVisualQueueItem;
  isSelected: boolean;
  onToggleSelect: () => void;
  onInspect: () => void;
  onGenerateAi: () => void;
  onDownloadSvg: () => void;
  onDownloadPng: () => void;
  onDelete: () => void;
}) {
  const [showAiVisual, setShowAiVisual] = useState(Boolean(item.aiImageDataUrl));
  const [aiImageFailed, setAiImageFailed] = useState(false);

  useEffect(() => {
    if (item.aiImageDataUrl) {
      setShowAiVisual(true);
      setAiImageFailed(false);
    }
  }, [item.aiImageDataUrl]);

  return (
    <article
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-slate-900/70 p-4 transition-all duration-200 ${
        isSelected
          ? "border-amber-500/80 ring-1 ring-amber-500/40"
          : "border-slate-800/80 hover:border-slate-700 hover:shadow-lg"
      }`}
    >
      <div>
        {/* Top Card Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelect}
              aria-label={`Select ${item.name}`}
              className="size-4 rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500/40"
            />
            <span className="rounded bg-slate-800/80 px-2 py-0.5 text-[0.65rem] font-mono font-medium text-slate-300">
              {item.primaryMuscles[0] || "Muscles"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {item.status === "ai_ready" ? (
              <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[0.62rem] font-medium text-amber-300 ring-1 ring-amber-500/30">
                <CheckCircle2 className="size-3 text-amber-400" />
                AI Visual
              </span>
            ) : item.status === "generating" ? (
              <span className="flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[0.62rem] font-medium text-indigo-300 ring-1 ring-indigo-500/30">
                <Loader2 className="size-3 animate-spin text-indigo-400" />
                Generating
              </span>
            ) : item.status === "error" ? (
              <span className="flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[0.62rem] font-medium text-rose-300 ring-1 ring-rose-500/30">
                <AlertCircle className="size-3 text-rose-400" />
                Fallback Active
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[0.62rem] font-medium text-emerald-300 ring-1 ring-emerald-500/30">
                <Check className="size-3 text-emerald-400" />
                SVG Ready
              </span>
            )}
          </div>
        </div>

        {/* Title & Pattern */}
        <div className="mt-2.5">
          <h3 className="line-clamp-1 text-sm font-semibold text-white group-hover:text-amber-300">
            {item.name}
          </h3>
          <p className="line-clamp-1 text-[0.68rem] text-slate-400">
            {item.movementPattern} · {item.equipment[0] || "Free Weights"}
          </p>
        </div>

        {/* Visual Display Container with safe fallback */}
        <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
          {item.aiImageDataUrl && showAiVisual && !aiImageFailed ? (
            <img
              src={item.aiImageDataUrl}
              alt={`${item.name} exercise visual`}
              onError={() => setAiImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <img
              src={item.svgDataUrl || generateExerciseSvgDataUrl(item)}
              alt={`${item.name} SVG form diagram`}
              className="h-full w-full object-contain p-1"
            />
          )}

          {/* Dual Engine View Switcher when AI is present */}
          {item.aiImageDataUrl && !aiImageFailed && (
            <button
              type="button"
              onClick={() => setShowAiVisual((prev) => !prev)}
              className="absolute bottom-2 right-2 rounded-md bg-slate-950/80 px-2 py-1 text-[0.62rem] font-mono text-slate-300 backdrop-blur-sm transition-colors hover:bg-slate-900 hover:text-white"
            >
              {showAiVisual ? "Show SVG Diagram" : "Show AI Visual"}
            </button>
          )}
        </div>

        {/* Cue */}
        <p className="mt-2.5 line-clamp-2 text-xs italic text-slate-400">
          &ldquo;{item.cue}&rdquo;
        </p>
      </div>

      {/* Card Action Footer */}
      <div className="mt-4 flex items-center justify-between gap-1 border-t border-slate-800/80 pt-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onInspect}
            className="h-7 px-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <Maximize2 className="mr-1 size-3 text-slate-400" />
            Inspect
          </Button>

          {item.status !== "ai_ready" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={item.status === "generating"}
              onClick={onGenerateAi}
              className="h-7 px-2 text-xs text-amber-400 hover:bg-amber-500/10 hover:text-amber-300 disabled:opacity-40"
            >
              <Sparkles className="mr-1 size-3" />
              AI
            </Button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDownloadSvg}
            title="Download SVG file"
            className="size-7 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Download className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            title="Remove from queue"
            className="size-7 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </article>
  );
}

// Modal for inspecting & editing an exercise visual
function InspectorEditorModal({
  item,
  previewTab,
  setPreviewTab,
  onClose,
  onSave,
  onGenerateAi,
  onDownloadSvg,
  onDownloadPng,
  onCopySvg,
}: {
  item: ExerciseVisualQueueItem;
  previewTab: "side_by_side" | "svg" | "ai";
  setPreviewTab: (tab: "side_by_side" | "svg" | "ai") => void;
  onClose: () => void;
  onSave: (updated: ExerciseVisualQueueItem) => void;
  onGenerateAi: () => void;
  onDownloadSvg: () => void;
  onDownloadPng: () => void;
  onCopySvg: () => void;
}) {
  const [formName, setFormName] = useState(item.name);
  const [formCategory, setFormCategory] = useState(item.category);
  const [formPattern, setFormPattern] = useState(item.movementPattern);
  const [formMuscle, setFormMuscle] = useState(item.primaryMuscles[0] || "Quads");
  const [formEquip, setFormEquip] = useState(item.equipment[0] || "Barbell & Free Weights");
  const [formCue, setFormCue] = useState(item.cue);
  const [formSetsReps, setFormSetsReps] = useState(item.setsReps || "");

  function handleApply() {
    onSave({
      ...item,
      name: formName.trim(),
      category: formCategory,
      movementPattern: formPattern.trim(),
      primaryMuscles: [formMuscle],
      equipment: [formEquip],
      cue: formCue.trim(),
      setsReps: formSetsReps.trim(),
    });
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto border-slate-800 bg-[#0c1018] text-slate-100 sm:rounded-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <DialogTitle className="text-base font-bold text-white sm:text-lg">
              Inspect &amp; Tailor Exercise Visual: {formName}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={onDownloadSvg}
                className="h-8 border-slate-700 bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
              >
                <Download className="mr-1.5 size-3.5" />
                SVG
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onDownloadPng}
                className="h-8 border-slate-700 bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
              >
                <Download className="mr-1.5 size-3.5" />
                PNG (High-Res)
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onCopySvg}
                className="h-8 border-slate-700 bg-slate-800 text-xs text-slate-200 hover:bg-slate-700"
              >
                <Code2 className="mr-1.5 size-3.5" />
                Copy SVG
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Visual Previews (Side-by-Side or Selected) */}
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Visual Demonstration &amp; Form Guide
            </span>
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPreviewTab("side_by_side")}
                className={`rounded px-2.5 py-1 ${
                  previewTab === "side_by_side" ? "bg-slate-800 text-amber-300" : "text-slate-400"
                }`}
              >
                Side-by-Side
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("svg")}
                className={`rounded px-2.5 py-1 ${
                  previewTab === "svg" ? "bg-slate-800 text-emerald-400" : "text-slate-400"
                }`}
              >
                Kinematic SVG
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("ai")}
                className={`rounded px-2.5 py-1 ${
                  previewTab === "ai" ? "bg-slate-800 text-amber-400" : "text-slate-400"
                }`}
              >
                AI Visual
              </button>
            </div>
          </div>

          <div
            className={`grid gap-4 ${
              previewTab === "side_by_side" ? "sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {/* SVG Kinematic Diagram */}
            {(previewTab === "side_by_side" || previewTab === "svg") && (
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#080b11] p-2">
                <div className="mb-2 flex items-center justify-between px-2 pt-1 text-[0.68rem] text-slate-400">
                  <span className="font-mono text-emerald-400">Vector SVG Form Kinematics</span>
                  <span>100% Vector · No Artifacts</span>
                </div>
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#0b0f17]">
                  <img
                    src={item.svgDataUrl || generateExerciseSvgDataUrl(item)}
                    alt={`${item.name} SVG kinematic diagram`}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            )}

            {/* AI Visual */}
            {(previewTab === "side_by_side" || previewTab === "ai") && (
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#080b11] p-2">
                <div className="mb-2 flex items-center justify-between px-2 pt-1 text-[0.68rem] text-slate-400">
                  <span className="font-mono text-amber-400">Gemini 3.1 Movement Visual</span>
                  {item.status === "ai_ready" && <span>Ready</span>}
                </div>
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#0b0f17]">
                  {item.aiImageDataUrl ? (
                    <img
                      src={item.aiImageDataUrl}
                      alt={`${item.name} Gemini visual`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-500">
                      <ImageIcon className="size-8 text-slate-600" />
                      <p className="mt-2 text-xs">No AI image generated yet for this exercise.</p>
                      <Button
                        onClick={onGenerateAi}
                        size="sm"
                        disabled={item.status === "generating"}
                        className="mt-3 bg-amber-500 font-medium text-slate-950 hover:bg-amber-400"
                      >
                        {item.status === "generating" ? (
                          <>
                            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-1.5 size-3.5" />
                            Generate with Gemini
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {item.errorMessage && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              <strong>Notice:</strong> {item.errorMessage}
            </div>
          )}

          {/* Form Editor Fields */}
          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Exercise Properties &amp; Biomechanical Cues
            </h4>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="text-xs text-slate-300">Exercise Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300">Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as ExerciseCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  {EXERCISE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300">Movement Pattern</label>
                <input
                  type="text"
                  value={formPattern}
                  onChange={(e) => setFormPattern(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300">Primary Target Muscle</label>
                <select
                  value={formMuscle}
                  onChange={(e) => setFormMuscle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  {BODY_PART_FILTERS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300">Equipment</label>
                <select
                  value={formEquip}
                  onChange={(e) => setFormEquip(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  {EQUIPMENT_FILTERS.map((eq) => (
                    <option key={eq} value={eq}>
                      {eq}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300">Sets / Reps Prescription</label>
                <input
                  type="text"
                  value={formSetsReps}
                  onChange={(e) => setFormSetsReps(e.target.value)}
                  placeholder="e.g. 4 sets × 6 reps (RPE 8)"
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] px-3 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="text-xs text-slate-300">Biomechanical Coaching Cue</label>
                <textarea
                  rows={2}
                  value={formCue}
                  onChange={(e) => setFormCue(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-[#090d14] p-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="border-slate-700 bg-slate-800 text-xs text-slate-300"
              >
                Close
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleApply}
                className="bg-amber-500 text-xs font-medium text-slate-950 hover:bg-amber-400"
              >
                Apply Changes &amp; Rebuild SVG
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
