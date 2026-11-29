import { BUCKET_IMAGES, BUCKET_DOCS, type StorageBucket } from "./constants";

export interface StoragePathInfo {
  bucket: StorageBucket;
  path: string;
}

/**
 * Extracts the file extension from a filename or MIME type.
 * Returns lowercase extension without leading dot (e.g. "jpg", "png", "webp", "pdf").
 */
export function getCleanExtension(fileNameOrMime: string): string {
  if (fileNameOrMime.includes("/")) {
    // MIME type
    if (fileNameOrMime === "image/jpeg") return "jpg";
    if (fileNameOrMime === "image/png") return "png";
    if (fileNameOrMime === "image/webp") return "webp";
    if (fileNameOrMime === "application/pdf") return "pdf";
  }

  const parts = fileNameOrMime.split(".");
  if (parts.length > 1) {
    const ext = parts.pop()?.toLowerCase();
    if (ext === "jpeg") return "jpg";
    if (ext) return ext;
  }

  return "jpg";
}

/**
 * Generates an avatar file path [PRD 4.4]:
 * Pattern: `profile/avatar-{uuid}.{ext}`
 */
export function generateAvatarPath(extension: string): string {
  const ext = getCleanExtension(extension);
  const uuid = crypto.randomUUID();
  return `profile/avatar-${uuid}.${ext}`;
}

/**
 * Generates a CV document path [PRD 4.4]:
 * Pattern: `profile/cv-{uuid}.pdf`
 */
export function generateCvPath(): string {
  const uuid = crypto.randomUUID();
  return `profile/cv-${uuid}.pdf`;
}

/**
 * Generates a project thumbnail file path [PRD 4.4]:
 * Pattern: `projects/{project_id}/thumb-{uuid}.{ext}`
 */
export function generateProjectThumbPath(
  projectId: string,
  extension: string
): string {
  const ext = getCleanExtension(extension);
  const uuid = crypto.randomUUID();
  return `projects/${projectId}/thumb-${uuid}.${ext}`;
}

/**
 * Generates a project gallery image file path [PRD 4.4]:
 * Pattern: `projects/{project_id}/gallery-{uuid}.{ext}`
 */
export function generateProjectGalleryPath(
  projectId: string,
  extension: string
): string {
  const ext = getCleanExtension(extension);
  const uuid = crypto.randomUUID();
  return `projects/${projectId}/gallery-${uuid}.${ext}`;
}

/**
 * Generates a project case study PDF file path [PRD 4.4]:
 * Pattern: `projects/{project_id}/case-study-{uuid}.pdf`
 */
export function generateProjectCaseStudyPath(projectId: string): string {
  const uuid = crypto.randomUUID();
  return `projects/${projectId}/case-study-${uuid}.pdf`;
}

/**
 * Helper to extract bucket and file path from a Supabase Storage public URL [PRD 4.4 #5].
 * Handles standard URL patterns:
 * e.g. `https://xyz.supabase.co/storage/v1/object/public/portfolio-images/projects/123/thumb-abc.jpg`
 *      -> { bucket: "portfolio-images", path: "projects/123/thumb-abc.jpg" }
 */
export function storagePathFromPublicUrl(url: string): StoragePathInfo | null {
  if (!url || typeof url !== "string") {
    return null;
  }

  try {
    // Regex matches /storage/v1/object/public/{bucket}/{path}
    const match = url.match(/\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);

    if (!match) {
      return null;
    }

    const bucketCandidate = decodeURIComponent(match[1]);
    const filePath = decodeURIComponent(match[2]);

    if (
      bucketCandidate !== BUCKET_IMAGES &&
      bucketCandidate !== BUCKET_DOCS
    ) {
      return null;
    }

    return {
      bucket: bucketCandidate as StorageBucket,
      path: filePath,
    };
  } catch {
    return null;
  }
}
