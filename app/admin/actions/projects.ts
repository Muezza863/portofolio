"use server";

import { requireAdmin } from "@/lib/supabase/admin";
import { revalidateProject } from "@/lib/data/revalidate";
import { deleteFileByUrl, deleteProjectStorageFolder } from "@/lib/storage/delete";
import type { Project } from "@/types/database";
import {
  type ProjectFormData,
  type ActionResult,
  compactWhitespace,
  isValidSlug,
} from "./types";

/**
 * Server Action: Create a new project [PRD 4.2 ADM-02, Ticket T-10]
 * - Guarded by requireAdmin()
 * - Validates slug uniqueness and kebab-case
 * - Sanitizes category and tech_stack (trim and collapse whitespace)
 * - Default status: 'draft' [PRD 0 #5, 5.3]
 * - Triggers revalidateProject()
 */
export async function createProject(
  data: ProjectFormData
): Promise<ActionResult<Project>> {
  try {
    const { supabase } = await requireAdmin();

    // 1. Validation
    const title = compactWhitespace(data.title);
    if (!title) {
      return { success: false, error: "Project title is required." };
    }

    const slug = data.slug ? data.slug.trim().toLowerCase() : "";
    if (!slug) {
      return { success: false, error: "Project slug is required." };
    }

    if (!isValidSlug(slug)) {
      return {
        success: false,
        error:
          "Invalid slug format. Use only lowercase alphanumeric characters and hyphens (e.g. 'my-project-1').",
      };
    }

    // Check slug uniqueness [PRD 4.2 ADM-02]
    const { data: existingSlug, error: checkSlugErr } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (checkSlugErr) {
      return { success: false, error: `Database error: ${checkSlugErr.message}` };
    }

    if (existingSlug) {
      return {
        success: false,
        error: `Slug "${slug}" is already in use. Please choose a different slug.`,
      };
    }

    // 2. Data sanitization
    const category = data.category ? compactWhitespace(data.category) : null;
    const techStack = (data.tech_stack || [])
      .map((t) => compactWhitespace(t))
      .filter((t) => t.length > 0);

    const status = data.status === "published" ? "published" : "draft";
    const isFeatured = Boolean(data.is_featured);
    const sortOrder = Number.isInteger(Number(data.sort_order))
      ? Number(data.sort_order)
      : 0;

    // 3. Database insert (Note: do NOT include category_key as it is generated [PRD 5.3, SKILLS.md 2.5])
    const { data: newProject, error: insertError } = await supabase
      .from("projects")
      .insert({
        ...(data.id ? { id: data.id } : {}),
        title,
        slug,
        summary: data.summary ? data.summary.trim() : null,
        content: data.content || null,
        category,
        tech_stack: techStack,
        thumbnail_url: data.thumbnail_url || null,
        gallery_urls: data.gallery_urls || [],
        pdf_url: data.pdf_url || null,
        demo_url: data.demo_url ? data.demo_url.trim() : null,
        repo_url: data.repo_url ? data.repo_url.trim() : null,
        is_featured: isFeatured,
        sort_order: sortOrder,
        status,
      })
      .select()
      .single();

    if (insertError) {
      return { success: false, error: `Failed to create project: ${insertError.message}` };
    }

    // 4. Tag revalidation [PRD 4.3, Ticket T-10]
    revalidateProject(slug);

    return { success: true, data: newProject };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create project.";
    return { success: false, error: message };
  }
}

/**
 * Server Action: Update an existing project [PRD 4.2 ADM-02, Ticket T-10]
 * - Guarded by requireAdmin()
 * - Order: Save to DB -> delete old replaced files [PRD 4.4 #2]
 * - If slug changed: revalidates both new and old slugs [PRD 4.3]
 */
export async function updateProject(
  id: string,
  data: ProjectFormData
): Promise<ActionResult<Project>> {
  try {
    const { supabase } = await requireAdmin();

    if (!id) {
      return { success: false, error: "Project ID is required." };
    }

    // 1. Fetch existing project record
    const { data: existing, error: fetchErr } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return { success: false, error: "Project not found." };
    }

    // 2. Validate title and slug
    const title = compactWhitespace(data.title);
    if (!title) {
      return { success: false, error: "Project title is required." };
    }

    const slug = data.slug ? data.slug.trim().toLowerCase() : "";
    if (!slug) {
      return { success: false, error: "Project slug is required." };
    }

    if (!isValidSlug(slug)) {
      return {
        success: false,
        error:
          "Invalid slug format. Use only lowercase alphanumeric characters and hyphens.",
      };
    }

    // If slug changed, verify new slug uniqueness
    if (slug !== existing.slug) {
      const { data: duplicate } = await supabase
        .from("projects")
        .select("id")
        .eq("slug", slug)
        .neq("id", id)
        .maybeSingle();

      if (duplicate) {
        return {
          success: false,
          error: `Slug "${slug}" is already in use by another project.`,
        };
      }
    }

    // 3. Data sanitization
    const category = data.category ? compactWhitespace(data.category) : null;
    const techStack = (data.tech_stack || [])
      .map((t) => compactWhitespace(t))
      .filter((t) => t.length > 0);

    const status = data.status === "published" ? "published" : "draft";
    const isFeatured = Boolean(data.is_featured);
    const sortOrder = Number.isInteger(Number(data.sort_order))
      ? Number(data.sort_order)
      : 0;

    // 4. Update database row FIRST [PRD 4.4 #2: upload -> simpan DB -> hapus file lama]
    const { data: updatedProject, error: updateError } = await supabase
      .from("projects")
      .update({
        title,
        slug,
        summary: data.summary ? data.summary.trim() : null,
        content: data.content || null,
        category,
        tech_stack: techStack,
        thumbnail_url: data.thumbnail_url || null,
        gallery_urls: data.gallery_urls || [],
        pdf_url: data.pdf_url || null,
        demo_url: data.demo_url ? data.demo_url.trim() : null,
        repo_url: data.repo_url ? data.repo_url.trim() : null,
        is_featured: isFeatured,
        sort_order: sortOrder,
        status,
      })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return { success: false, error: `Failed to update project: ${updateError.message}` };
    }

    // 5. Clean up old replaced files [PRD 4.4 #2]
    // Clean up replaced thumbnail
    if (
      existing.thumbnail_url &&
      existing.thumbnail_url !== data.thumbnail_url
    ) {
      await deleteFileByUrl(existing.thumbnail_url, supabase);
    }

    // Clean up replaced case study PDF
    if (existing.pdf_url && existing.pdf_url !== data.pdf_url) {
      await deleteFileByUrl(existing.pdf_url, supabase);
    }

    // Clean up removed gallery images
    if (existing.gallery_urls && existing.gallery_urls.length > 0) {
      const newGalleryUrls = new Set(data.gallery_urls || []);
      for (const oldUrl of existing.gallery_urls) {
        if (!newGalleryUrls.has(oldUrl)) {
          await deleteFileByUrl(oldUrl, supabase);
        }
      }
    }

    // 6. Tag revalidation (includes oldSlug if changed) [PRD 4.3, Ticket T-10]
    revalidateProject(slug, existing.slug);

    return { success: true, data: updatedProject };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update project.";
    return { success: false, error: message };
  }
}

/**
 * Server Action: Delete a project [PRD 4.2 ADM-02, Ticket T-10]
 * - Guarded by requireAdmin()
 * - Order: Delete DB row -> delete all files in projects/{id}/ [PRD 4.4 #3]
 * - Revalidates tags
 */
export async function deleteProject(
  id: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const { supabase } = await requireAdmin();

    if (!id) {
      return { success: false, error: "Project ID is required." };
    }

    // 1. Fetch slug for cache revalidation
    const { data: project, error: fetchErr } = await supabase
      .from("projects")
      .select("slug")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !project) {
      return { success: false, error: "Project not found or already deleted." };
    }

    // 2. Delete database row FIRST [PRD 4.4 #3]
    const { error: deleteDbErr } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (deleteDbErr) {
      return {
        success: false,
        error: `Failed to delete project: ${deleteDbErr.message}`,
      };
    }

    // 3. Delete all files in projects/{id}/ from Storage [PRD 4.4 #3]
    await deleteProjectStorageFolder(id, supabase);

    // 4. Revalidate cache tags [PRD 4.3]
    revalidateProject(project.slug);

    return { success: true, data: { id } };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete project.";
    return { success: false, error: message };
  }
}

/**
 * Server Action: Fetch existing categories and tech stacks for form autocomplete [PRD 4.2 ADM-08].
 * - Guarded by requireAdmin()
 */
export async function getDistinctCategoriesAndTech(): Promise<{
  categories: string[];
  techStack: string[];
}> {
  try {
    const { supabase } = await requireAdmin();

    const { data } = await supabase
      .from("projects")
      .select("category, tech_stack");

    const categoriesSet = new Set<string>();
    const techSet = new Set<string>();

    if (data) {
      for (const row of data) {
        if (row.category) {
          categoriesSet.add(row.category);
        }
        if (Array.isArray(row.tech_stack)) {
          for (const tech of row.tech_stack) {
            if (tech) techSet.add(tech);
          }
        }
      }
    }

    return {
      categories: Array.from(categoriesSet).sort(),
      techStack: Array.from(techSet).sort(),
    };
  } catch (err) {
    console.error("Error fetching distinct categories and tech:", err);
    return { categories: [], techStack: [] };
  }
}

/**
 * Server Action: Clean up temporary uploaded files when form is cancelled [PRD 4.4 #4].
 * - Guarded by requireAdmin()
 */
export async function cleanupTempFiles(
  urls: string[]
): Promise<ActionResult<{ deletedCount: number }>> {
  try {
    const { supabase } = await requireAdmin();

    if (!Array.isArray(urls) || urls.length === 0) {
      return { success: true, data: { deletedCount: 0 } };
    }

    let deletedCount = 0;
    for (const url of urls) {
      if (url) {
        const deleted = await deleteFileByUrl(url, supabase);
        if (deleted) deletedCount++;
      }
    }

    return { success: true, data: { deletedCount } };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to cleanup temp files.";
    return { success: false, error: message };
  }
}

