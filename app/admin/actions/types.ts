export interface ProjectFormData {
  id?: string;
  title: string;
  slug: string;
  summary?: string | null;
  content?: string | null;
  category?: string | null;
  tech_stack?: string[];
  thumbnail_url?: string | null;
  gallery_urls?: string[];
  pdf_url?: string | null;
  demo_url?: string | null;
  repo_url?: string | null;
  is_featured?: boolean;
  sort_order?: number;
  status?: "draft" | "published";
}

export interface ProfileFormData {
  full_name: string;
  headline?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  cv_pdf_url?: string | null;
  contact_email?: string | null;
  open_to_work?: boolean;
  social_links?: Record<string, string>;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Trims and collapses multiple spaces into a single space [PRD 4.2 ADM-08].
 */
export function compactWhitespace(value: string | null | undefined): string {
  if (!value) return "";
  return value.trim().replace(/\s+/g, " ");
}

/**
 * Validates slug format: lowercase kebab-case [PRD 5.3].
 * Pattern: `^[a-z0-9]+(-[a-z0-9]+)*$`
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}
