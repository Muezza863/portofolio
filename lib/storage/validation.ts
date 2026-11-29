import {
  MAX_IMAGE_SIZE,
  MAX_DOC_SIZE,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOC_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_DOC_EXTENSIONS,
} from "./constants";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Pre-validates an image file on the client before upload [PRD 4.2 ADM-03, SKILLS.md 5.4].
 * - Must be JPG, PNG, or WebP
 * - Must be <= 5 MB
 * - Rejects SVGs, GIFs, EXEs, etc.
 */
export function validateImageFile(file: File): ValidationResult {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  // 1. Check file size (max 5 MB)
  if (file.size > MAX_IMAGE_SIZE) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size (${sizeInMB} MB) exceeds the 5 MB limit for images.`,
    };
  }

  // 2. Check MIME type
  const isAllowedMime = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(
    file.type
  );

  // 3. Check extension
  const fileName = file.name.toLowerCase();
  const hasAllowedExt = (ALLOWED_IMAGE_EXTENSIONS as readonly string[]).some(
    (ext) => fileName.endsWith(ext)
  );

  if (!isAllowedMime || !hasAllowedExt) {
    return {
      valid: false,
      error:
        "Invalid image format. Only JPG, PNG, and WebP files are allowed (SVG and GIF are not supported).",
    };
  }

  return { valid: true };
}

/**
 * Pre-validates a document file on the client before upload [PRD 4.2 ADM-04, SKILLS.md 5.4].
 * - Must be PDF
 * - Must be <= 10 MB
 */
export function validateDocFile(file: File): ValidationResult {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  // 1. Check file size (max 10 MB)
  if (file.size > MAX_DOC_SIZE) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size (${sizeInMB} MB) exceeds the 10 MB limit for documents.`,
    };
  }

  // 2. Check MIME type and extension
  const isPdfMime = (ALLOWED_DOC_TYPES as readonly string[]).includes(file.type);
  const isPdfExt = (ALLOWED_DOC_EXTENSIONS as readonly string[]).some((ext) =>
    file.name.toLowerCase().endsWith(ext)
  );

  if (!isPdfMime && !isPdfExt) {
    return {
      valid: false,
      error: "Invalid document format. Only PDF (.pdf) files are allowed.",
    };
  }

  return { valid: true };
}
