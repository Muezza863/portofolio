import { cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Profile, Project } from "@/types/database";

/**
 * Fetch public profile [PRD 4.1 PUB-01, PRD 4.3]
 * Uses public client without cookies, tagged with 'profile'.
 */
export async function getProfile(): Promise<Profile | null> {
  "use cache";
  cacheTag("profile");

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("Error fetching public profile:", error);
      return null;
    }

    return data;
  } catch (err) {
    console.error("Unexpected error in getProfile:", err);
    return null;
  }
}

/**
 * Cached current year for static footer [PRD 4.1]
 * Uses "use cache" to prevent unstable Date evaluation during prerendering.
 */
export async function getCurrentYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

/**
 * Fetch all published projects ordered by:
 * is_featured desc, sort_order asc, created_at desc [PRD 4.1 PUB-02, PRD 5.3]
 * Tagged with 'projects'.
 */
export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheTag("projects");

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching published projects:", error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error("Unexpected error in getPublishedProjects:", err);
    return [];
  }
}

/**
 * Fetch a single published project by its slug [PRD 4.1 PUB-03, PRD 4.3]
 * Tagged with 'project:{slug}'.
 * Returns null if not found or if the project status is 'draft'.
 */
export async function getPublishedProjectBySlug(
  slug: string
): Promise<Project | null> {
  "use cache";
  cacheTag(`project:${slug}`);

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error(`Error fetching project by slug "${slug}":`, error);
      return null;
    }

    return data;
  } catch (err) {
    console.error(`Unexpected error in getPublishedProjectBySlug("${slug}"):`, err);
    return null;
  }
}

/**
 * Fetch all published project slugs and updated_at timestamps for sitemap generation [PRD 4.3, PRD 8]
 * Tagged with 'projects'.
 */
export async function getPublishedProjectSlugs(): Promise<
  Array<{ slug: string; updated_at: string }>
> {
  "use cache";
  cacheTag("projects");

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select("slug, updated_at")
      .eq("status", "published");

    if (error) {
      console.error("Error fetching project slugs:", error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error("Unexpected error in getPublishedProjectSlugs:", err);
    return [];
  }
}
