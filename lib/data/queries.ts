import { profileData } from "@/data/profile";
import { projectsData } from "@/data/projects";
import type { Profile, Project } from "@/types/portfolio";

/**
 * Fetch public profile from local static configuration [PRD v2.0 Section 4.1 & 4.3]
 */
export async function getProfile(): Promise<Profile | null> {
  return profileData;
}

/**
 * Cached current year for static footer [PRD v2.0]
 * Uses "use cache" to keep Next.js Cache Components prerendering deterministic.
 */
export async function getCurrentYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

/**
 * Fetch all published projects ordered by:
 * is_featured desc, sort_order asc, created_at desc [PRD v2.0 Section 4.1 PUB-02, Section 5]
 */
export async function getPublishedProjects(): Promise<Project[]> {
  return [...projectsData]
    .filter((project) => project.status === "published")
    .sort((a, b) => {
      if (a.is_featured !== b.is_featured) {
        return a.is_featured ? -1 : 1;
      }
      if (a.sort_order !== b.sort_order) {
        return a.sort_order - b.sort_order;
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
}

/**
 * Fetch a single published project by its slug [PRD v2.0 Section 4.1 PUB-03]
 * Returns null if not found or if the project status is 'draft' (triggers 404).
 */
export async function getPublishedProjectBySlug(
  slug: string
): Promise<Project | null> {
  const project = projectsData.find(
    (item) => item.slug === slug && item.status === "published"
  );
  return project ?? null;
}

/**
 * Fetch all published project slugs and updated_at timestamps for SSG & sitemap [PRD v2.0 Section 4.3 & 8]
 */
export async function getPublishedProjectSlugs(): Promise<
  Array<{ slug: string; updated_at: string }>
> {
  return projectsData
    .filter((project) => project.status === "published")
    .map((project) => ({
      slug: project.slug,
      updated_at: project.updated_at,
    }));
}
