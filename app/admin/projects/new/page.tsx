import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { getDistinctCategoriesAndTech } from "@/app/admin/actions/projects";
import { ProjectForm } from "../project-form";

export const instant = false;

/**
 * Admin Create Project Page [PRD 4.2 ADM-02, Ticket T-14]
 * Guarded by assertAdminOrRedirect().
 * Fetches distinct categories and tech stacks for autocomplete.
 */
export default async function NewProjectPage() {
  await assertAdminOrRedirect();

  const { categories, techStack } = await getDistinctCategoriesAndTech();

  return (
    <div className="py-2">
      <ProjectForm
        existingCategories={categories}
        existingTech={techStack}
      />
    </div>
  );
}
