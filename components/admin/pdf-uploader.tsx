"use client";

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { uploadDirectDoc } from "@/lib/storage/upload";
import { validateDocFile } from "@/lib/storage/validation";

interface PdfUploaderProps {
  label: string;
  description?: string;
  value: string | null;
  onChange: (url: string | null) => void;
  getTargetPath: () => string;
  onNewUpload?: (url: string) => void;
  disabled?: boolean;
}

/**
 * PDF Document Uploader Component [PRD 4.2 ADM-04, Ticket T-13]
 * - Drag-and-drop & accessible file selector button for PDF files
 * - Client-side validation (10 MB max, application/pdf only)
 * - Explicit visual states (idle / drag-over / uploading / error / done)
 * - Accessible upload progress bar (0-100%)
 * - Preview with View in New Tab, Replace, and Remove
 */
export function PdfUploader({
  label,
  description = "PDF document up to 10 MB",
  value,
  onChange,
  getTargetPath,
  onNewUpload,
  disabled = false,
}: PdfUploaderProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileName = value ? value.split("/").pop() || "Document.pdf" : null;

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

    const validation = validateDocFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || "Invalid PDF document.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      const targetPath = getTargetPath();

      const result = await uploadDirectDoc(file, targetPath, (percent) => {
        setUploadProgress(percent);
      });

      onChange(result.publicUrl);
      onNewUpload?.(result.publicUrl);
      setUploadProgress(100);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to upload document.";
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
      {/* Label, State and Description */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label
            htmlFor={inputId}
            className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
          >
            <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>{label}</span>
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
            <Badge variant="accent">Drop PDF</Badge>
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
        accept="application/pdf"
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
            aria-label="Dismiss PDF upload error"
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
          /* PDF Active / Preview State */
          <div className="flex flex-col gap-4 bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-primary/30 bg-primary/10 text-primary">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="max-w-sm truncate text-sm font-semibold text-foreground">
                  {fileName}
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF Document (ready &amp; uploaded)
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>View PDF</span>
              </a>

              {!disabled && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Replace</span>
                </Button>
              )}

              {!disabled && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleRemove}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              )}
            </div>
          </div>
        ) : isUploading ? (
          /* Uploading State */
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <Loader2
              className="mb-2 h-7 w-7 animate-spin text-primary"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-foreground">
              Uploading PDF document... {uploadProgress}%
            </p>
            <div
              role="progressbar"
              aria-label="PDF upload progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={uploadProgress}
              className="mt-2.5 h-2.5 w-56 max-w-full border border-border bg-muted"
            >
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          /* Empty / Drop Zone State */
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center border border-border bg-background text-muted-foreground">
              {isDragging ? (
                <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
              ) : (
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                {isDragging ? "Drop PDF here to upload" : "Drag & drop a PDF file here"}
              </p>
              <p className="text-xs text-muted-foreground">
                Only .pdf files up to 10 MB are allowed
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Select PDF</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
