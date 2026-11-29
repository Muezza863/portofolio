import Link from "next/link";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { buttonVariants } from "@/components/ui/button";
import {
  FolderKanban,
  FileCheck2,
  FileEdit,
  UserCheck,
  Plus,
  ArrowRight,
  ExternalLink,
  Briefcase,
  FileText,
} from "lucide-react";

export const instant = false;

export default async function AdminDashboardPage() {
  const { user, supabase } = await assertAdminOrRedirect();

  // 1. Fetch project stats and recent projects
  const { data: allProjects } = await supabase
    .from("projects")
    .select("id, title, slug, status, is_featured, category, created_at, sort_order")
    .order("created_at", { ascending: false });

  const projects = allProjects || [];
  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.status === "published").length;
  const draftProjects = projects.filter((p) => p.status === "draft").length;
  const featuredProjects = projects.filter((p) => p.is_featured).length;

  // 2. Fetch profile overview
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("singleton", true)
    .maybeSingle();

  const recentProjects = projects.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Header & Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back, <span className="font-semibold text-foreground">{user.email}</span>. Here is an overview of your portfolio.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/projects/new"
            className={buttonVariants({ size: "sm" }) + " flex items-center gap-2"}
          >
            <Plus className="h-4 w-4" />
            <span>Create Project</span>
          </Link>
          <Link
            href="/profile"
            className={buttonVariants({ variant: "outline", size: "sm" }) + " flex items-center gap-2"}
          >
            <UserCheck className="h-4 w-4" />
            <span>Edit Profile</span>
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Projects */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Total Projects</span>
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <FolderKanban className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold tracking-tight text-card-foreground">
              {totalProjects}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {featuredProjects} featured on homepage
            </p>
          </div>
        </div>

        {/* Published Projects */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Published</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <FileCheck2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              {publishedProjects}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Visible on public showcase
            </p>
          </div>
        </div>

        {/* Draft Projects */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Drafts</span>
            <div className="p-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg">
              <FileEdit className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {draftProjects}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Unpublished / work in progress
            </p>
          </div>
        </div>

        {/* Profile Status */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Profile Status</span>
            <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-sm font-semibold text-card-foreground truncate">
              {profile?.full_name || "Profile not setup"}
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  profile?.open_to_work
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {profile?.open_to_work ? "Open to Work" : "Not Open to Work"}
              </span>
              {profile?.cv_pdf_url && (
                <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                  <FileText className="h-3 w-3" /> CV Active
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Recent Projects & Quick Overview */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left (2 cols): Recent Projects Table */}
        <div className="rounded-xl border bg-card p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-card-foreground">
                Recent Projects
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest portfolio projects in your CMS
              </p>
            </div>
            <Link
              href="/projects"
              className={buttonVariants({ variant: "ghost", size: "sm" }) + " flex items-center gap-1 text-xs"}
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4">
            {recentProjects.length === 0 ? (
              <div className="py-12 text-center">
                <FolderKanban className="mx-auto h-10 w-10 text-muted-foreground/60" />
                <h3 className="mt-3 text-sm font-semibold text-foreground">
                  No projects created yet
                </h3>
                <p className="mt-1 text-xs text-muted-foreground max-w-xs mx-auto">
                  Start by adding your first project to showcase on your portfolio.
                </p>
                <div className="mt-5">
                  <Link
                    href="/projects/new"
                    className={buttonVariants({ size: "sm" }) + " flex items-center gap-1.5"}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Project</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border/60 overflow-hidden">
                {recentProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3.5 gap-2 hover:bg-muted/40 px-2 rounded-lg transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-foreground">
                          {proj.title}
                        </span>
                        {proj.is_featured && (
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{proj.category || "Uncategorized"}</span>
                        <span>•</span>
                        <span>
                          {new Date(proj.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${
                          proj.status === "published"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        {proj.status}
                      </span>
                      <Link
                        href={`/projects/${proj.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" }) + " h-7 text-xs"}
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right (1 col): Profile Overview Card */}
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-6">
          <div className="pb-4 border-b">
            <h2 className="text-lg font-bold tracking-tight text-card-foreground">
              Profile Overview
            </h2>
            <p className="text-xs text-muted-foreground">
              Public profile card preview
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs font-medium text-muted-foreground">Full Name</span>
              <p className="text-sm font-semibold text-foreground">
                {profile?.full_name || "Not set"}
              </p>
            </div>

            <div>
              <span className="text-xs font-medium text-muted-foreground">Headline</span>
              <p className="text-sm text-foreground">
                {profile?.headline || "No headline provided"}
              </p>
            </div>

            <div>
              <span className="text-xs font-medium text-muted-foreground">Contact Email</span>
              <p className="text-sm text-foreground">
                {profile?.contact_email || "No contact email provided"}
              </p>
            </div>

            <div>
              <span className="text-xs font-medium text-muted-foreground">CV Attachment</span>
              <p className="text-sm text-foreground">
                {profile?.cv_pdf_url ? (
                  <a
                    href={profile.cv_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <span>View uploaded CV</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">No CV uploaded</span>
                )}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t">
            <Link
              href="/profile"
              className={buttonVariants({ variant: "outline", size: "sm" }) + " w-full flex items-center justify-center gap-2"}
            >
              <UserCheck className="h-4 w-4" />
              <span>Manage Profile Settings</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
