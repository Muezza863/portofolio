export type ProjectStatus = "draft" | "published";

/**
 * Portfolio Profile schema for static content [PRD v2.0 Section 5]
 */
export interface Profile {
  full_name: string;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  cv_pdf_url: string | null;
  contact_email: string | null;
  open_to_work: boolean;
  social_links: Record<string, string>;
  updated_at: string;
}

/**
 * Portfolio Project schema for static content [PRD v2.0 Section 5]
 */
export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string | null;
  category: string | null;
  tech_stack: string[];
  thumbnail_url: string | null;
  gallery_urls: string[];
  pdf_url: string | null;
  demo_url: string | null;
  repo_url: string | null;
  is_featured: boolean;
  sort_order: number;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}
