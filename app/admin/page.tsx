import Link from "next/link";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back,{" "}
            <span className="font-semibold text-foreground">{user.email}</span>.
            Here is an overview of your portfolio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/projects/new" className={buttonVariants({ size: "sm" })}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Project</span>
          </Link>
          <Link
            href="/profile"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>Edit Profile</span>
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Projects */}
        <Card variant="outlined" padding="md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Total Projects
            </span>
            <div className="border border-border bg-muted p-2 text-foreground">
              <FolderKanban className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold tracking-tight text-card-foreground tabular-nums">
              {totalProjects}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {featuredProjects} featured on homepage
            </p>
          </div>
        </Card>

        {/* Published Projects */}
        <Card variant="outlined" padding="md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Published
            </span>
            <div className="border border-success/30 bg-success/10 p-2 text-success">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold tracking-tight text-success tabular-nums">
              {publishedProjects}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Visible on public showcase
            </p>
          </div>
        </Card>

        {/* Draft Projects */}
        <Card variant="outlined" padding="md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Drafts
            </span>
            <div className="border border-warning/30 bg-warning/10 p-2 text-warning">
              <FileEdit className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-bold tracking-tight text-warning tabular-nums">
              {draftProjects}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Unpublished / work in progress
            </p>
          </div>
        </Card>

        {/* Profile Status */}
        <Card variant="outlined" padding="md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Profile Status
            </span>
            <div className="border border-primary/30 bg-primary/10 p-2 text-primary">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3">
            <div className="truncate text-sm font-semibold text-card-foreground">
              {profile?.full_name || "Profile not setup"}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge
                status={profile?.open_to_work ? "open-to-work" : "draft"}
                label={profile?.open_to_work ? "Open to Work" : "Unavailable"}
              />
              {profile?.cv_pdf_url && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CV Active</span>
                </span>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content: Recent Projects & Quick Overview */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left (2 cols): Recent Projects List */}
        <Card variant="outlined" padding="lg" className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border pb-4">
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
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4">
            {recentProjects.length === 0 ? (
              <div className="py-12 text-center">
                <FolderKanban
                  className="mx-auto h-10 w-10 text-muted-foreground"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-sm font-semibold text-foreground">
                  No projects created yet
                </h3>
                <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
                  Start by adding your first project to showcase on your portfolio.
                </p>
                <div className="mt-5">
                  <Link
                    href="/projects/new"
                    className={buttonVariants({ size: "sm" })}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Create Project</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border overflow-hidden">
                {recentProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex flex-col gap-3 px-2 py-3.5 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {proj.title}
                        </span>
                        {proj.is_featured && <StatusBadge status="featured" />}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{proj.category || "Uncategorized"}</span>
                        <span aria-hidden="true">•</span>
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
                      <StatusBadge
                        status={proj.status === "published" ? "published" : "draft"}
                      />
                      <Link
                        href={`/projects/${proj.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Right (1 col): Profile Overview Card */}
        <Card variant="outlined" padding="lg" className="space-y-6">
          <div className="border-b border-border pb-4">
            <h2 className="text-lg font-bold tracking-tight text-card-foreground">
              Profile Overview
            </h2>
            <p className="text-xs text-muted-foreground">
              Public profile card preview
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs font-medium text-muted-foreground">
                Full Name
              </span>
              <p className="text-sm font-semibold text-foreground">
                {profile?.full_name || "Not set"}
              </p>
            </div>

            <div>
              <span className="text-xs font-medium text-muted-foreground">
                Headline
              </span>
              <p className="text-sm text-foreground">
                {profile?.headline || "No headline provided"}
              </p>
            </div>

            <div>
              <span className="text-xs font-medium text-muted-foreground">
                Contact Email
              </span>
              <p className="text-sm text-foreground">
                {profile?.contact_email || "No contact email provided"}
              </p>
            </div>

            <div>
              <span className="text-xs font-medium text-muted-foreground">
                CV Attachment
              </span>
              <p className="mt-1 text-sm text-foreground">
                {profile?.cv_pdf_url ? (
                  <a
                    href={profile.cv_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <span>View uploaded CV</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    No CV uploaded
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <Link
              href="/profile"
              className={
                buttonVariants({ variant: "outline", size: "sm" }) + " w-full"
              }
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              <span>Manage Profile Settings</span>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
