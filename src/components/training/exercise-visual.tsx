import { ImagePlus, Loader2, RefreshCw, Save, Trash2, UploadCloud } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { processExerciseImageFile } from "@/lib/exercise-images";

export interface ExerciseVisualProps {
  exerciseId: string;
  name: string;
  customImageUrl?: string | null;
  isAdmin?: boolean;
  saving?: boolean;
  onSaveImage?: (exerciseId: string, imageDataUrl: string) => Promise<void> | void;
  onRemoveImage?: (exerciseId: string) => Promise<void> | void;
}

export function ExerciseVisual({
  exerciseId,
  name,
  customImageUrl = null,
  isAdmin = false,
  saving = false,
  onSaveImage,
  onRemoveImage,
}: ExerciseVisualProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imageError, setImageError] = useState(false);
  const [pendingPreview, setPendingPreview] = useState<string | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string | null>(null);
  const [processingFile, setProcessingFile] = useState(false);

  useEffect(() => {
    setImageError(false);
    setPendingPreview(null);
    setPendingFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [exerciseId, customImageUrl]);

  const activeImageSrc = pendingPreview ?? customImageUrl;
  const hasSavedImage = Boolean(customImageUrl);

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingFile(true);
    try {
      const dataUrl = await processExerciseImageFile(file);
      setPendingPreview(dataUrl);
      setPendingFileName(file.name);
      setImageError(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load selected image.");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setProcessingFile(false);
    }
  }

  async function handleSave() {
    if (!pendingPreview || !onSaveImage) return;
    await onSaveImage(exerciseId, pendingPreview);
    setPendingPreview(null);
    setPendingFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleRemove() {
    if (!onRemoveImage) return;
    setPendingPreview(null);
    setPendingFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    await onRemoveImage(exerciseId);
  }

  // Non-admin users see zero stick figures, SVG silhouettes, or placeholder graphics
  if (!isAdmin && (!activeImageSrc || imageError)) {
    return null;
  }

  return (
    <div className="space-y-3">
      {activeImageSrc && !imageError && (
        <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
          <img
            src={activeImageSrc}
            alt={`${name} exercise demonstration`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="max-h-72 w-full bg-white object-contain"
          />
        </div>
      )}

      {imageError && isAdmin && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-foreground">
          The saved image for <strong>{name}</strong> failed to load. Upload a replacement image or
          remove it below.
        </div>
      )}

      {isAdmin && (
        <div className="rounded-xl border border-brand-amber/35 bg-surface/80 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-brand-amber">
                Admin Image Control
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {pendingFileName
                  ? `Ready to save: ${pendingFileName}`
                  : hasSavedImage
                    ? "Custom exercise image saved"
                    : "No custom image yet — upload PNG, JPG, or WebP"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                id={inputId}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                className="sr-only"
              />

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={processingFile || saving}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-9 gap-1.5 whitespace-nowrap"
              >
                {processingFile ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : hasSavedImage || pendingPreview ? (
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                ) : (
                  <ImagePlus className="size-3.5 text-brand-amber" aria-hidden="true" />
                )}
                {hasSavedImage || pendingPreview ? "Replace Image" : "Upload Image"}
              </Button>

              {pendingPreview && onSaveImage && (
                <Button
                  type="button"
                  variant="hero"
                  size="sm"
                  disabled={saving}
                  onClick={handleSave}
                  className="min-h-9 gap-1.5 whitespace-nowrap"
                >
                  {saving ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="size-3.5" aria-hidden="true" />
                  )}
                  Save Image
                </Button>
              )}

              {pendingPreview && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    setPendingPreview(null);
                    setPendingFileName(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="min-h-9 whitespace-nowrap text-muted-foreground"
                >
                  Cancel
                </Button>
              )}

              {hasSavedImage && !pendingPreview && onRemoveImage && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={saving}
                  onClick={handleRemove}
                  className="min-h-9 gap-1.5 whitespace-nowrap text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Remove
                </Button>
              )}
            </div>
          </div>

          {!hasSavedImage && !pendingPreview && (
            <label
              htmlFor={inputId}
              className="mt-2.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border/80 bg-background/50 px-3 py-2.5 text-xs text-muted-foreground transition-colors hover:border-brand-amber/60 hover:text-foreground"
            >
              <UploadCloud className="size-3.5 text-brand-amber" aria-hidden="true" />
              <span>Pick a .png, .jpg, or .webp image from your computer</span>
            </label>
          )}
        </div>
      )}
    </div>
  );
}
