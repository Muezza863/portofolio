"use client";

import { useState, useEffect, useCallback } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { deleteProject } from "@/app/admin/actions/projects";
import type { Project } from "@/types/database";

interface DeleteProjectDialogProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  onDeleted: (projectId: string) => void;
}

/**
 * Delete Project Confirmation Dialog [PRD 4.2 ADM-02, 4.4 #3, Ticket T-12]
 * Confirms deletion with warning that DB row and all storage files in projects/{id}/ will be removed.
 */
export function DeleteProjectDialog({
  project,
  isOpen,
  onClose,
  onDeleted,
}: DeleteProjectDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    if (isDeleting) return;
    setIsDeleting(false);
    setErrorMessage(null);
    onClose();
  }, [isDeleting, onClose]);

  // Handle ESC key press
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen && !isDeleting) {
        handleClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, handleClose]);

  async function handleDelete() {
    if (!project) return;
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const result = await deleteProject(project.id);
      if (!result.success) {
        setErrorMessage(result.error || "Failed to delete project.");
        setIsDeleting(false);
        return;
      }

      setIsDeleting(false);
      setErrorMessage(null);
      onDeleted(project.id);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
      setIsDeleting(false);
    }
  }

  if (!isOpen || !project) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0"
        onClick={handleClose}
      />

      {/* Modal Box */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-destructive/20 bg-card p-6 text-card-foreground shadow-2xl transition-all">
        {/* Close Button */}
        <button
          type="button"
          disabled={isDeleting}
          onClick={handleClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </div>

          <div className="space-y-1">
            <h2
              id="delete-dialog-title"
              className="text-lg font-bold text-foreground"
            >
              Delete Project
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-foreground font-semibold">
                &ldquo;{project.title}&rdquo;
              </strong>{" "}
              (<span className="font-mono text-xs">{project.slug}</span>)?
            </p>
          </div>
        </div>

        {/* Warning callout */}
        <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive/90 space-y-1">
          <p className="font-semibold">This action cannot be undone.</p>
          <p className="text-muted-foreground">
            This will remove the project from the database, delete all related files
            (thumbnail, gallery images, case study PDF) from Supabase Storage, and
            purge cached public pages.
          </p>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400">
            {errorMessage}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleClose}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-input bg-background px-4 text-sm font-medium text-foreground shadow-sm hover:bg-muted disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isDeleting}
            onClick={handleDelete}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-destructive px-4 text-sm font-medium text-destructive-foreground shadow hover:bg-destructive/90 disabled:opacity-50 transition-colors"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                <span>Delete Project</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
