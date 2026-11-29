import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKET_IMAGES, BUCKET_DOCS, type StorageBucket } from "./constants";
import { storagePathFromPublicUrl } from "./paths";
import { createClient as createBrowserClient } from "@/lib/supabase/client";

/**
 * Deletes a single file from Supabase Storage given its public URL [PRD 4.4 #2, #5, #6].
 * Extracts bucket and path via storagePathFromPublicUrl().
 * 
 * NOTE: Logs error if deletion fails without throwing, preventing failure of the main DB transaction.
 */
export async function deleteFileByUrl(
  publicUrl: string | null | undefined,
  client?: SupabaseClient
): Promise<boolean> {
  if (!publicUrl) return true;

  const info = storagePathFromPublicUrl(publicUrl);
  if (!info) {
    console.warn(`[Storage] Could not parse storage path from URL: ${publicUrl}`);
    return false;
  }

  try {
    const supabase = client || createBrowserClient();
    const { error } = await supabase.storage
      .from(info.bucket)
      .remove([info.path]);

    if (error) {
      console.error(
        `[Storage] Failed to delete file "${info.path}" from bucket "${info.bucket}":`,
        error.message
      );
      return false;
    }

    return true;
  } catch (err) {
    console.error(`[Storage] Unexpected error deleting file "${publicUrl}":`, err);
    return false;
  }
}

/**
 * Deletes multiple files from a specific storage bucket [PRD 4.4 #3, #6].
 * Does not throw on failure; logs and returns boolean.
 */
export async function deleteFilesFromBucket(
  bucket: StorageBucket,
  paths: string[],
  client?: SupabaseClient
): Promise<boolean> {
  if (!paths || paths.length === 0) return true;

  try {
    const supabase = client || createBrowserClient();
    const { error } = await supabase.storage.from(bucket).remove(paths);

    if (error) {
      console.error(
        `[Storage] Failed to delete files from bucket "${bucket}":`,
        error.message
      );
      return false;
    }

    return true;
  } catch (err) {
    console.error(`[Storage] Unexpected error deleting files from "${bucket}":`, err);
    return false;
  }
}

/**
 * Deletes all files in a project's folder (`projects/{project_id}/`) from both
 * `portfolio-images` and `portfolio-docs` buckets [PRD 4.4 #3].
 * Used when a project is deleted or when a new project creation is cancelled.
 */
export async function deleteProjectStorageFolder(
  projectId: string,
  client?: SupabaseClient
): Promise<void> {
  if (!projectId) return;

  const supabase = client || createBrowserClient();
  const folderPrefix = `projects/${projectId}`;

  // 1. Delete image files (thumbnail & gallery)
  try {
    const { data: imageFiles, error: listImgErr } = await supabase.storage
      .from(BUCKET_IMAGES)
      .list(folderPrefix);

    if (listImgErr) {
      console.warn(
        `[Storage] Could not list images in "${folderPrefix}":`,
        listImgErr.message
      );
    } else if (imageFiles && imageFiles.length > 0) {
      const pathsToDelete = imageFiles.map((f: { name: string }) => `${folderPrefix}/${f.name}`);
      await deleteFilesFromBucket(BUCKET_IMAGES, pathsToDelete, supabase);
    }
  } catch (err) {
    console.error(`[Storage] Error cleaning images for project ${projectId}:`, err);
  }

  // 2. Delete doc files (case study PDF)
  try {
    const { data: docFiles, error: listDocErr } = await supabase.storage
      .from(BUCKET_DOCS)
      .list(folderPrefix);

    if (listDocErr) {
      console.warn(
        `[Storage] Could not list docs in "${folderPrefix}":`,
        listDocErr.message
      );
    } else if (docFiles && docFiles.length > 0) {
      const pathsToDelete = docFiles.map((f: { name: string }) => `${folderPrefix}/${f.name}`);
      await deleteFilesFromBucket(BUCKET_DOCS, pathsToDelete, supabase);
    }
  } catch (err) {
    console.error(`[Storage] Error cleaning docs for project ${projectId}:`, err);
  }
}
