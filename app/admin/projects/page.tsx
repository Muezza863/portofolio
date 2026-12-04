import Link from "next/link";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { buttonVariants } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ProjectList } from "./project-list";
import type { Project } from "@/types/database";

export const instant = false;

/**
 * Admin Projects Management Page [PRD 4.2 ADM-02, Ticket T-12]
 * Lists all projects (both draft and published) with search, filter tabs,
 * status badges, sort order, and Edit / Delete actions.
 */
export default async function AdminProjectsPage() {
  const { supabase } = await assertAdminOrRedirect();

  // Query all projects ordered by is_featured desc, sort_order asc, created_at desc
  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch projects in admin dashboard:", error.message);
  }

  const projectList: Project[] = projects || [];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Projects
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your portfolio projects, drafts, and published works.
          </p>
        </div>

        <Link href="/projects/new" className={buttonVariants({ size: "sm" })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Project</span>
        </Link>
      </div>

      {/* Database Error Banner if any */}
      {error && (
        <div
          role="alert"
          className="border border-destructive bg-destructive/5 p-4 text-sm text-destructive"
        >
          <p className="font-semibold">Failed to load projects from database</p>
          <p className="mt-1 text-xs text-muted-foreground">{error.message}</p>
        </div>
      )}

      {/* Projects List & Controls */}
      <ProjectList initialProjects={projectList} />
    </div>
  );
}
