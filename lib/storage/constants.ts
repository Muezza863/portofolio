/**
 * Supabase Storage Constants [PRD 4.2 ADM-03/04, PRD 5.4, SKILLS.md 2.6]
 */

export const BUCKET_IMAGES = "portfolio-images" as const;
export const BUCKET_DOCS = "portfolio-docs" as const;

export type StorageBucket = typeof BUCKET_IMAGES | typeof BUCKET_DOCS;

// File size limits in bytes
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10 MB

// Allowed MIME types
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_DOC_TYPES = [
  "application/pdf",
] as const;

// Allowed file extensions
export const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export const ALLOWED_DOC_EXTENSIONS = [
  ".pdf",
] as const;
