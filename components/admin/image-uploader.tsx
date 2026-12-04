"use client";

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCleanExtension } from "@/lib/storage/paths";
import { uploadDirectImage } from "@/lib/storage/upload";
import { validateImageFile } from "@/lib/storage/validation";

interface ImageUploaderProps {
  label: string;
  description?: string;
  value: string | null;
  onChange: (url: string | null) => void;
  getTargetPath: (extension: string) => string;
  onNewUpload?: (url: string) => void;
  aspectRatio?: "video" | "square" | "wide";
  disabled?: boolean;
}

/**
 * Single Image Uploader Component [PRD 4.2 ADM-03, Ticket T-13]
 * - Drag-and-drop & accessible file selector button
 * - Client-side validation (5 MB max, JPG/PNG/WebP, rejects SVG/GIF)
 * - Explicit visual states (idle / drag-over / uploading / error / done)
 * - Accessible upload progress bar (0-100%)
 * - Preview with 44px+ Replace and Remove actions
 */
export function ImageUploader({
  label,
  description = "JPG, PNG, or WebP up to 5 MB",
  value,
  onChange,
  getTargetPath,
  onNewUpload,
  aspectRatio = "video",
  disabled = false,
}: ImageUploaderProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const aspectClass =
    aspectRatio === "square"
      ? "aspect-square max-w-[220px]"
      : aspectRatio === "wide"
        ? "aspect-[21/9] w-full"
        : "aspect-video w-full";

  const visualState = errorMessage
    ? "error"
    : isUploading
      ? "uploading"
      : isDragging
        ? "drag-over"
        : value
          ? "done"
          : "idle";

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isUploading) {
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

    if (disabled || isUploading) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }

  function handleFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function processFile(file: File) {
    setErrorMessage(null);

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || "Invalid image file.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      const ext = getCleanExtension(file.name);
      const targetPath = getTargetPath(ext);

      const result = await uploadDirectImage(file, targetPath, (percent) => {
        setUploadProgress(percent);
      });

      onChange(result.publicUrl);
      onNewUpload?.(result.publicUrl);
      setUploadProgress(100);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload image.";
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
    }
  }

  function handleRemove() {
    if (disabled || isUploading) return;
    setErrorMessage(null);
    onChange(null);
  }

  return (
    <div className="space-y-2">
      {/* Label, State & Description */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label htmlFor={inputId} className="text-sm font-semibold text-foreground">
            {label}
          </label>
          {visualState === "done" && (
            <Badge variant="published" className="gap-1">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Uploaded</span>
            </Badge>
          )}
          {visualState === "uploading" && (
            <Badge variant="outline">Uploading {uploadProgress}%</Badge>
          )}
          {visualState === "drag-over" && (
            <Badge variant="accent">Drop to upload</Badge>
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
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileInputChange}
        disabled={disabled || isUploading}
        className="sr-only"
      />

      {/* Error message banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 border border-destructive bg-destructive/5 pl-3 text-xs text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="flex-1 py-2.5 font-medium">{errorMessage}</div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-destructive hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-destructive"
            aria-label="Dismiss image upload error"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Container */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden border transition-colors ${
          visualState === "drag-over"
            ? "border-2 border-dashed border-primary bg-primary/5"
            : visualState === "error"
              ? "border-destructive bg-muted/20"
              : value
                ? "border-border bg-card"
                : "border-dashed border-input bg-muted/20"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        {value ? (
          /* Image Preview State */
          <div>
            <div className={`relative overflow-hidden bg-muted ${aspectClass}`}>
              <Image
                src={value}
                alt={label}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-cover"
              />

              {/* Uploading overlay if replacing */}
              {isUploading && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/90 p-4">
                  <Loader2
                    className="mb-2 h-7 w-7 animate-spin text-primary"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-semibold text-foreground">
                    Uploading... {uploadProgress}%
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Upload progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={uploadProgress}
                    className="mt-2 h-2 w-48 max-w-full border border-border bg-muted"
                  >
                    <div
                      className="h-full bg-primary transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Bar (Replace / Remove) */}
            {!isUploading && !disabled && (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-background p-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Replace Image</span>
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleRemove}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              </div>
            )}
          </div>
        ) : isUploading ? (
          /* Uploading Progress State */
          <div
            className={`flex flex-col items-center justify-center p-6 text-center ${aspectClass}`}
          >
            <Loader2
              className="mb-3 h-7 w-7 animate-spin text-primary"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-foreground">
              Uploading image... {uploadProgress}%
            </p>
            <div
              role="progressbar"
              aria-label="Upload progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={uploadProgress}
              className="mt-3 h-2.5 w-56 max-w-full border border-border bg-muted"
            >
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Uploading directly to Supabase Storage
            </p>
          </div>
        ) : (
          /* Empty / Drop Zone State */
          <div
            className={`flex flex-col items-center justify-center gap-3 p-6 text-center ${aspectClass}`}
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
                  ? "Drop image here to upload"
                  : "Drag & drop an image here"}
              </p>
              <p className="text-xs text-muted-foreground">
                Supports JPG, PNG, and WebP (max 5 MB)
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>Select Image</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
