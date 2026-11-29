"use client";

import { useState, useRef, type DragEvent, type ChangeEvent } from "react";
import Image from "next/image";
import {
  UploadCloud,
  ImagePlus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2,
  X,
  Layers,
} from "lucide-react";
import { uploadDirectImage } from "@/lib/storage/upload";
import { validateImageFile } from "@/lib/storage/validation";
import { getCleanExtension } from "@/lib/storage/paths";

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
 * - Multi-file drag-and-drop & file selection
 * - Client-side validation (5 MB max/file, JPG/PNG/WebP, rejects SVG/GIF)
 * - Queue progress indicator
 * - Reorder gallery items (Move Left / Move Right)
 * - Delete/Remove item from gallery
 */
export function GalleryUploader({
  label = "Project Gallery",
  description = "Add multiple screenshots or project images. Drag or use arrows to reorder. JPG, PNG, WebP up to 5 MB each.",
  value = [],
  onChange,
  getTargetPath,
  onNewUpload,
  disabled = false,
}: GalleryUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadingQueueItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag & drop handlers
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

    // 1. Pre-validate all files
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

    // 2. Initialize upload queue items
    const queueItems: UploadingQueueItem[] = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      fileName: file.name,
      progress: 10,
    }));

    setUploadQueue((prev) => [...prev, ...queueItems]);

    // 3. Process uploads sequentially to avoid burst failures and track progress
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

        // Remove item from queue upon success
        setUploadQueue((prev) => prev.filter((item) => item.id !== queueItem.id));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Upload failed.";
        setErrorMessage(`Failed to upload "${file.name}": ${msg}`);
        // Remove item from queue upon error
        setUploadQueue((prev) => prev.filter((item) => item.id !== queueItem.id));
      }
    }

    if (uploadedUrls.length > 0) {
      onChange([...value, ...uploadedUrls]);
    }
  }

  // Reorder: Move Item Left (earlier in array)
  function handleMoveLeft(index: number) {
    if (index <= 0 || disabled) return;
    const newUrls = [...value];
    const temp = newUrls[index - 1];
    newUrls[index - 1] = newUrls[index];
    newUrls[index] = temp;
    onChange(newUrls);
  }

  // Reorder: Move Item Right (later in array)
  function handleMoveRight(index: number) {
    if (index >= value.length - 1 || disabled) return;
    const newUrls = [...value];
    const temp = newUrls[index + 1];
    newUrls[index + 1] = newUrls[index];
    newUrls[index] = temp;
    onChange(newUrls);
  }

  // Delete item from gallery
  function handleRemoveItem(index: number) {
    if (disabled) return;
    const newUrls = value.filter((_, i) => i !== index);
    onChange(newUrls);
  }

  return (
    <div className="space-y-3">
      {/* Label and Description */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
        <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Layers className="h-4 w-4 text-muted-foreground" />
          <span>{label}</span>
          <span className="text-xs font-normal text-muted-foreground">
            ({value.length} {value.length === 1 ? "image" : "images"})
          </span>
        </label>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileInputChange}
        disabled={disabled}
        className="hidden"
      />

      {/* Error message banner */}
      {errorMessage && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2 animate-in fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="rounded p-0.5 hover:bg-destructive/10 text-destructive"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Drop Zone Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`flex flex-col items-center justify-center p-6 text-center rounded-2xl border-2 border-dashed transition-all cursor-pointer select-none ${
          isDragging
            ? "border-primary bg-primary/5 ring-4 ring-primary/10"
            : "border-border/80 bg-muted/20 hover:border-border hover:bg-muted/30"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground mb-2">
          {isDragging ? (
            <ImagePlus className="h-5 w-5 text-primary" />
          ) : (
            <UploadCloud className="h-5 w-5" />
          )}
        </div>
        <p className="text-xs font-medium text-foreground">
          {isDragging ? (
            <span className="text-primary font-semibold">Drop images here</span>
          ) : (
            <>
              <span className="text-primary hover:underline">Click to upload</span> or drag multiple images here
            </>
          )}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          JPG, PNG, WebP up to 5 MB each
        </p>
      </div>

      {/* Active Upload Queue Items */}
      {uploadQueue.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {uploadQueue.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-sm text-xs"
            >
              <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {item.fileName}
                </p>
                <div className="w-full bg-muted rounded-full h-1.5 mt-1 overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-200"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                {item.progress}%
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Gallery Items Grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
          {value.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="group relative rounded-xl border bg-card overflow-hidden shadow-sm hover:shadow transition-all"
            >
              {/* Thumbnail Image */}
              <div className="relative aspect-video w-full bg-muted/40 overflow-hidden">
                <Image
                  src={url}
                  alt={`Gallery image #${index + 1}`}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform group-hover:scale-105"
                />

                {/* Index Order Badge */}
                <span className="absolute top-2 left-2 rounded-md bg-background/90 backdrop-blur px-1.5 py-0.5 text-[10px] font-mono font-semibold text-foreground shadow-sm">
                  #{index + 1}
                </span>
              </div>

              {/* Action Controls Bar */}
              <div className="flex items-center justify-between p-1.5 bg-background border-t border-border/60">
                <div className="flex items-center gap-1">
                  {/* Move Left */}
                  <button
                    type="button"
                    disabled={index === 0 || disabled}
                    onClick={() => handleMoveLeft(index)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    title="Move left (earlier)"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span className="sr-only">Move left</span>
                  </button>

                  {/* Move Right */}
                  <button
                    type="button"
                    disabled={index === value.length - 1 || disabled}
                    onClick={() => handleMoveRight(index)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    title="Move right (later)"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                    <span className="sr-only">Move right</span>
                  </button>
                </div>

                {/* Remove */}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleRemoveItem(index)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-destructive/20 bg-background text-destructive hover:bg-destructive/10 disabled:opacity-30 transition-colors"
                  title="Remove from gallery"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="sr-only">Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
