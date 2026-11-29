"use client";

import { useState, useRef, type DragEvent, type ChangeEvent } from "react";
import Image from "next/image";
import {
  UploadCloud,
  ImagePlus,
  Trash2,
  RefreshCw,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import { uploadDirectImage } from "@/lib/storage/upload";
import { validateImageFile } from "@/lib/storage/validation";
import { getCleanExtension } from "@/lib/storage/paths";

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
 * - Drag-and-drop & file selector
 * - Client-side validation (5 MB max, JPG/PNG/WebP, rejects SVG/GIF)
 * - Visual upload progress bar (0-100%)
 * - Preview with Replace and Remove actions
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
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Aspect ratio classes
  const aspectClass =
    aspectRatio === "square"
      ? "aspect-square max-w-[200px]"
      : aspectRatio === "wide"
      ? "aspect-[21/9] w-full"
      : "aspect-video w-full"; // 16:9

  // Drag & drop handlers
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
    // Reset file input value so the same file can be selected again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function processFile(file: File) {
    setErrorMessage(null);

    // 1. Client-side pre-validation [PRD 4.2 ADM-03]
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || "Invalid image file.");
      return;
    }

    // 2. Direct browser upload with progress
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
      {/* Label & Description */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-foreground">
          {label}
        </label>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileInputChange}
        disabled={disabled || isUploading}
        className="hidden"
      />

      {/* Error message banner */}
      {errorMessage && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2 animate-in fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{errorMessage}</div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="rounded p-0.5 hover:bg-destructive/10 text-destructive"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Container */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-2xl border-2 transition-all ${
          isDragging
            ? "border-primary bg-primary/5 ring-4 ring-primary/10"
            : "border-dashed border-border/80 bg-muted/20 hover:border-border hover:bg-muted/30"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        {value ? (
          /* Image Preview State */
          <div className="relative group">
            <div className={`relative ${aspectClass} overflow-hidden rounded-xl bg-muted/40`}>
              <Image
                src={value}
                alt={label}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-cover transition-transform group-hover:scale-[1.01]"
              />

              {/* Uploading overlay if re-uploading */}
              {isUploading && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm p-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                  <p className="text-xs font-semibold text-foreground">
                    Uploading... {uploadProgress}%
                  </p>
                  <div className="w-48 max-w-full bg-muted rounded-full h-2 mt-2 overflow-hidden">
                    <div
                      className="bg-primary h-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Bar (Replace / Remove) */}
            {!isUploading && !disabled && (
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background/90 backdrop-blur px-3 py-1.5 text-xs font-medium text-foreground shadow-sm hover:bg-background transition-colors"
                  title="Replace image"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Replace</span>
                </button>

                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/90 text-destructive-foreground px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-destructive transition-colors"
                  title="Remove image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>
        ) : isUploading ? (
          /* Uploading Progress State */
          <div className={`flex flex-col items-center justify-center p-8 ${aspectClass}`}>
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm font-semibold text-foreground">
              Uploading image... {uploadProgress}%
            </p>
            <div className="w-56 max-w-full bg-muted rounded-full h-2.5 mt-3 overflow-hidden border">
              <div
                className="bg-primary h-full transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Uploading directly to Supabase Storage
            </p>
          </div>
        ) : (
          /* Empty / Drop Zone State */
          <div
            onClick={() => !disabled && fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center p-8 text-center cursor-pointer select-none ${aspectClass}`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-3 group-hover:scale-105 transition-transform">
              {isDragging ? (
                <ImagePlus className="h-6 w-6 text-primary" />
              ) : (
                <UploadCloud className="h-6 w-6" />
              )}
            </div>

            <p className="text-sm font-medium text-foreground">
              {isDragging ? (
                <span className="text-primary font-semibold">Drop image here</span>
              ) : (
                <>
                  <span className="text-primary hover:underline">Click to upload</span> or drag and drop
                </>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Supports JPG, PNG, and WebP (max 5 MB)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
