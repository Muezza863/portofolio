"use client";

import { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { deleteProject } from "@/app/admin/actions/projects";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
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
  const { toast } = useToast();

  function handleOpenChange(open: boolean) {
    if (!open && !isDeleting) {
      setErrorMessage(null);
      onClose();
    }
  }

  async function handleDelete() {
    if (!project) return;
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const result = await deleteProject(project.id);
      if (!result.success) {
        const msg = result.error || "Failed to delete project.";
        setErrorMessage(msg);
        setIsDeleting(false);
        toast({
          title: "Failed to delete project",
          description: msg,
          type: "error",
        });
        return;
      }

      setIsDeleting(false);
      setErrorMessage(null);
      toast({
        title: "Project deleted",
        description: `"${project.title}" and its storage assets were permanently removed.`,
        type: "success",
      });
      onDeleted(project.id);
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
      setIsDeleting(false);
      toast({
        title: "Failed to delete project",
        description: msg,
        type: "error",
      });
    }
  }

  if (!project) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        size="sm"
        tone="destructive"
        showCloseButton={!isDeleting}
      >
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-destructive/30 bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <DialogTitle>Delete Project</DialogTitle>
              <DialogDescription>
                Permanently delete{" "}
                <strong className="font-semibold text-foreground">
                  &ldquo;{project.title}&rdquo;
                </strong>{" "}
                (<span className="font-mono text-xs">{project.slug}</span>)?
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Warning callout */}
        <div className="mt-4 space-y-1 border border-destructive/40 bg-destructive/5 p-3 text-xs text-foreground">
          <p className="font-semibold text-destructive">
            This action cannot be undone.
          </p>
          <p className="text-muted-foreground">
            This will remove the project from the database, delete all related
            files in <span className="font-mono">projects/{project.id}/</span>{" "}
            from Supabase Storage, and purge cached public pages.
          </p>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-4 border border-destructive bg-destructive/10 p-3 text-xs text-destructive"
          >
            {errorMessage}
          </div>
        )}

        <DialogFooter className="mt-6">
          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            loading={isDeleting}
            onClick={handleDelete}
          >
            {!isDeleting && <Trash2 className="h-4 w-4" aria-hidden="true" />}
            <span>{isDeleting ? "Deleting..." : "Delete Project"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
