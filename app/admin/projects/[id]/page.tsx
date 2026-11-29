import { notFound } from "next/navigation";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { getDistinctCategoriesAndTech } from "@/app/admin/actions/projects";
import { ProjectForm } from "../project-form";
import type { Project } from "@/types/database";

export const instant = false;

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Admin Edit Project Page [PRD 4.2 ADM-02, Ticket T-14]
 * Guarded by assertAdminOrRedirect().
 * Fetches project by ID and distinct categories/tech for autocomplete.
 */
export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  const { supabase } = await assertAdminOrRedirect();

  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !project) {
    notFound();
  }

  const { categories, techStack } = await getDistinctCategoriesAndTech();

  return (
    <div className="py-2">
      <ProjectForm
        initialData={project as Project}
        existingCategories={categories}
        existingTech={techStack}
      />
    </div>
  );
}
