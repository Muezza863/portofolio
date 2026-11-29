"use client";

import { useState, useRef, type DragEvent, type ChangeEvent } from "react";
import {
  UploadCloud,
  FileText,
  Trash2,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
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
 * - Drag-and-drop & file selector for PDF files
 * - Client-side validation (10 MB max, application/pdf only)
 * - Visual upload progress bar (0-100%)
 * - Preview with View in New Tab (target="_blank" rel="noopener noreferrer"), Replace, and Remove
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
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extract clean filename from public URL for display
  const fileName = value ? value.split("/").pop() || "Document.pdf" : null;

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
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function processFile(file: File) {
    setErrorMessage(null);

    // 1. Client-side pre-validation [PRD 4.2 ADM-04]
    const validation = validateDocFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || "Invalid PDF document.");
      return;
    }

    // 2. Direct browser upload with progress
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
      const msg = err instanceof Error ? err.message : "Failed to upload document.";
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
      {/* Label and Description */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span>{label}</span>
        </label>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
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
          /* PDF Active / Preview State */
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 gap-4 bg-card rounded-2xl">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileText className="h-6 w-6" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-semibold text-foreground truncate max-w-sm">
                  {fileName}
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF Document (ready &amp; uploaded)
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* View in new tab [PRD 2.3] */}
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm hover:bg-muted transition-colors"
                title="Open PDF in new tab"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View</span>
              </a>

              {/* Replace */}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm hover:bg-muted transition-colors"
                  title="Replace PDF"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Replace</span>
                </button>
              )}

              {/* Remove */}
              {!disabled && (
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/20 bg-background text-destructive px-3 py-1.5 text-xs font-medium hover:bg-destructive/10 transition-colors"
                  title="Remove PDF"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        ) : isUploading ? (
          /* Uploading State */
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary mb-2" />
            <p className="text-sm font-semibold text-foreground">
              Uploading PDF document... {uploadProgress}%
            </p>
            <div className="w-56 max-w-full bg-muted rounded-full h-2 mt-2 overflow-hidden border">
              <div
                className="bg-primary h-full transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          /* Empty / Drop Zone State */
          <div
            onClick={() => !disabled && fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-6 text-center cursor-pointer select-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground mb-2">
              {isDragging ? (
                <FileText className="h-5 w-5 text-primary" />
              ) : (
                <UploadCloud className="h-5 w-5" />
              )}
            </div>

            <p className="text-xs font-medium text-foreground">
              {isDragging ? (
                <span className="text-primary font-semibold">Drop PDF here</span>
              ) : (
                <>
                  <span className="text-primary hover:underline">Click to upload</span> or drag and drop PDF
                </>
              )}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Only .pdf files up to 10 MB are allowed
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
