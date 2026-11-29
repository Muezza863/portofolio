import { createClient as createBrowserClient } from "@/lib/supabase/client";
import { BUCKET_IMAGES, BUCKET_DOCS, type StorageBucket } from "./constants";
import { validateImageFile, validateDocFile } from "./validation";

export interface UploadResult {
  publicUrl: string;
  path: string;
  bucket: StorageBucket;
}

/**
 * Uploads an image directly from the browser to Supabase Storage [PRD 4.2 ADM-03, SKILLS.md 2.6].
 * Bypasses Vercel's payload limit (~4.5 MB).
 * Supports optional onProgress callback for progress bar UI.
 */
export async function uploadDirectImage(
  file: File,
  targetPath: string,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  // 1. Client-side pre-validation
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error || "Image validation failed.");
  }

  // 2. Direct upload via browser client with progress tracking
  onProgress?.(15);
  let current = 15;
  const timer = setInterval(() => {
    current = Math.min(current + 15, 88);
    onProgress?.(current);
  }, 200);

  try {
    const supabase = createBrowserClient();

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_IMAGES)
      .upload(targetPath, file, {
        cacheControl: "31536000", // 1 year cache since filename contains UUID [PRD 4.4]
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // 3. Obtain public URL
    const { data } = supabase.storage
      .from(BUCKET_IMAGES)
      .getPublicUrl(targetPath);

    onProgress?.(100);

    return {
      publicUrl: data.publicUrl,
      path: targetPath,
      bucket: BUCKET_IMAGES,
    };
  } finally {
    clearInterval(timer);
  }
}

/**
 * Uploads a PDF document directly from the browser to Supabase Storage [PRD 4.2 ADM-04, SKILLS.md 2.6].
 * Bypasses Vercel's payload limit (~4.5 MB).
 * Supports optional onProgress callback for progress bar UI.
 */
export async function uploadDirectDoc(
  file: File,
  targetPath: string,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  // 1. Client-side pre-validation
  const validation = validateDocFile(file);
  if (!validation.valid) {
    throw new Error(validation.error || "Document validation failed.");
  }

  // 2. Direct upload via browser client with progress tracking
  onProgress?.(15);
  let current = 15;
  const timer = setInterval(() => {
    current = Math.min(current + 15, 88);
    onProgress?.(current);
  }, 200);

  try {
    const supabase = createBrowserClient();

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_DOCS)
      .upload(targetPath, file, {
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // 3. Obtain public URL
    const { data } = supabase.storage
      .from(BUCKET_DOCS)
      .getPublicUrl(targetPath);

    onProgress?.(100);

    return {
      publicUrl: data.publicUrl,
      path: targetPath,
      bucket: BUCKET_DOCS,
    };
  } finally {
    clearInterval(timer);
  }
}
