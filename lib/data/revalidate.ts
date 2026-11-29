import { revalidateTag, updateTag } from "next/cache";

/**
 * Safely invalidates a cache tag in Next.js 16 [PRD 4.3, SKILLS.md 2.4].
 * Attempts updateTag() first for immediate read-your-own-writes in Server Actions,
 * then falls back to or pairs with revalidateTag(tag, "max").
 */
function invalidateTag(tag: string): void {
  try {
    updateTag(tag);
  } catch {
    // updateTag is only valid inside Server Actions; ignore if called from another context
  }

  try {
    revalidateTag(tag, "max");
  } catch (err) {
    console.error(`Failed to revalidate tag "${tag}":`, err);
  }
}

/**
 * Revalidate project cache tags [PRD 4.3, Ticket T-08].
 * Must be called upon Create, Update, or Delete of a project.
 * 
 * Tags invalidated:
 * - `projects` (affects /projects, homepage featured projects, sitemap.xml)
 * - `project:{slug}` (affects /projects/[slug])
 * - `project:{oldSlug}` (if the slug has changed, to clear the old URL)
 */
export function revalidateProject(slug: string, oldSlug?: string): void {
  invalidateTag("projects");
  invalidateTag(`project:${slug}`);

  if (oldSlug && oldSlug !== slug) {
    invalidateTag(`project:${oldSlug}`);
  }
}

/**
 * Revalidate profile cache tags [PRD 4.3, Ticket T-08].
 * Must be called upon Profile, Avatar, or CV PDF update.
 * 
 * Tags invalidated:
 * - `profile` (affects homepage hero, contact, footer, site metadata)
 */
export function revalidateProfile(): void {
  invalidateTag("profile");
}
