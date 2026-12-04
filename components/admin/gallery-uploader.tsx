"use client";

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Layers,
  Loader2,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCleanExtension } from "@/lib/storage/paths";
import { uploadDirectImage } from "@/lib/storage/upload";
import { validateImageFile } from "@/lib/storage/validation";

interface GalleryUploaderProps {
  label?: string;
  description?: string;
  value: string[];
  onChange: (urls: string[]) => void;
  getTargetPath: (extension: string) => string;
  onNewUpload?: (url: string) => void;
  disabled?: boolean;
}

interface UploadingQueueItem {
  id: string;
  fileName: string;
  progress: number;
}

/**
 * Multi-Image Gallery Uploader Component [PRD 4.2 ADM-03, Ticket T-13]
 * - Multi-file drag-and-drop & accessible file selection button
 * - Client-side validation (5 MB max/file, JPG/PNG/WebP, rejects SVG/GIF)
 * - Explicit visual states (idle / drag-over / uploading / error / done)
 * - Accessible progress indicators & keyboard-friendly 44x44px reorder/remove controls
 */
export function GalleryUploader({
  label = "Project Gallery",
  description = "Add multiple screenshots or project images. Use the arrow buttons on each item to reorder. JPG, PNG, WebP up to 5 MB each.",
  value = [],
  onChange,
  getTargetPath,
  onNewUpload,
  disabled = false,
}: GalleryUploaderProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadingQueueItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isUploading = uploadQueue.length > 0;
  const visualState = errorMessage
    ? "error"
    : isUploading
      ? "uploading"
      : isDragging
        ? "drag-over"
        : value.length > 0
          ? "done"
          : "idle";

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      processFiles(files);
    }
  }

  function handleFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      processFiles(files);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function processFiles(files: File[]) {
    setErrorMessage(null);

    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        errors.push(`"${file.name}": ${validation.error}`);
      } else {
        validFiles.push(file);
      }
    }

    if (errors.length > 0) {
      setErrorMessage(errors.join(" | "));
    }

    if (validFiles.length === 0) {
      return;
    }

    const queueItems: UploadingQueueItem[] = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      fileName: file.name,
      progress: 10,
    }));

    setUploadQueue((prev) => [...prev, ...queueItems]);

    const uploadedUrls: string[] = [];

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      const queueItem = queueItems[i];

      try {
        const ext = getCleanExtension(file.name);
        const targetPath = getTargetPath(ext);

        const result = await uploadDirectImage(file, targetPath, (percent) => {
          setUploadQueue((prev) =>
            prev.map((item) =>
              item.id === queueItem.id ? { ...item, progress: percent } : item
            )
          );
        });

        uploadedUrls.push(result.publicUrl);
        onNewUpload?.(result.publicUrl);

        setUploadQueue((prev) => prev.filter((item) => item.id !== queueItem.id));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Upload failed.";
        setErrorMessage(`Failed to upload "${file.name}": ${msg}`);
        setUploadQueue((prev) => prev.filter((item) => item.id !== queueItem.id));
      }
    }

    if (uploadedUrls.length > 0) {
      onChange([...value, ...uploadedUrls]);
    }
  }

  function handleMoveLeft(index: number) {
    if (index <= 0 || disabled) return;
    const newUrls = [...value];
    const temp = newUrls[index - 1];
    newUrls[index - 1] = newUrls[index];
    newUrls[index] = temp;
    onChange(newUrls);
  }

  function handleMoveRight(index: number) {
    if (index >= value.length - 1 || disabled) return;
    const newUrls = [...value];
    const temp = newUrls[index + 1];
    newUrls[index + 1] = newUrls[index];
    newUrls[index] = temp;
    onChange(newUrls);
  }

  function handleRemoveItem(index: number) {
    if (disabled) return;
    const newUrls = value.filter((_, i) => i !== index);
    onChange(newUrls);
  }

  return (
    <div className="space-y-3">
      {/* Label, State and Description */}
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={inputId}
            className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
          >
            <Layers className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>{label}</span>
          </label>
          <span className="font-mono text-xs text-muted-foreground">
            ({value.length} {value.length === 1 ? "image" : "images"})
          </span>
          {visualState === "done" && (
            <Badge variant="published" className="gap-1">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Ready</span>
            </Badge>
          )}
          {visualState === "uploading" && (
            <Badge variant="outline">
              Uploading {uploadQueue.length}{" "}
              {uploadQueue.length === 1 ? "file" : "files"}
            </Badge>
          )}
          {visualState === "drag-over" && (
            <Badge variant="accent">Drop images</Badge>
          )}
          {visualState === "error" && (
            <Badge variant="destructive">Upload error</Badge>
          )}
        </div>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        id={inputId}
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileInputChange}
        disabled={disabled}
        className="sr-only"
      />

      {/* Error message banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 border border-destructive bg-destructive/5 pl-3 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="flex-1 py-2.5 leading-relaxed font-medium">
            {errorMessage}
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-destructive"
            aria-label="Dismiss gallery upload error"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Drop Zone Box with dedicated keyboard-accessible Select button */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed p-6 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : visualState === "error"
              ? "border-destructive bg-muted/20"
              : "border-input bg-muted/20"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <div className="flex h-11 w-11 items-center justify-center border border-border bg-background text-muted-foreground">
          {isDragging ? (
            <ImagePlus className="h-5 w-5 text-primary" aria-hidden="true" />
          ) : (
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            {isDragging
              ? "Drop gallery images here"
              : "Drag & drop multiple gallery images here"}
          </p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP up to 5 MB each
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          <span>Select Images</span>
        </Button>
      </div>

      {/* Active Upload Queue Items */}
      {uploadQueue.length > 0 && (
        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
          {uploadQueue.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 border border-border bg-card p-3 text-xs"
            >
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin text-primary"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {item.fileName}
                </p>
                <div
                  role="progressbar"
                  aria-label={`Upload progress for ${item.fileName}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.progress}
                  className="mt-1.5 h-2 w-full border border-border bg-muted"
                >
                  <div
                    className="h-full bg-primary transition-all duration-200"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                {item.progress}%
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Gallery Items Grid (with keyboard/single-pointer 44x44px reorder buttons) */}
      {value.length > 0 && (
        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {value.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="overflow-hidden border border-border bg-card"
            >
              {/* Thumbnail Image */}
              <div className="relative aspect-video w-full overflow-hidden bg-muted">
                <Image
                  src={url}
                  alt={`Gallery image #${index + 1}`}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />

                {/* Index Order Badge */}
                <span className="absolute top-2 left-2 border border-border bg-background px-2 py-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                  #{index + 1}
                </span>
              </div>

              {/* Action Controls Bar (44x44px targets for single-pointer & keyboard use) */}
              <div className="flex items-center justify-between border-t border-border bg-background p-1.5">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={index === 0 || disabled}
                    onClick={() => handleMoveLeft(index)}
                    title="Move earlier"
                    aria-label={`Move gallery image ${index + 1} earlier`}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={index === value.length - 1 || disabled}
                    onClick={() => handleMoveRight(index)}
                    title="Move later"
                    aria-label={`Move gallery image ${index + 1} later`}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={disabled}
                  onClick={() => handleRemoveItem(index)}
                  className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  title="Remove from gallery"
                  aria-label={`Remove gallery image ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
