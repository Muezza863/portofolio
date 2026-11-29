"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Code2,
  Star,
  FolderKanban,
  FileText,
  SearchX,
  X,
  Calendar,
  Layers,
} from "lucide-react";
import type { Project } from "@/types/database";
import { DeleteProjectDialog } from "./delete-dialog";

interface ProjectListProps {
  initialProjects: Project[];
}

type FilterStatus = "all" | "published" | "draft" | "featured";

export function ProjectList({ initialProjects }: ProjectListProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Compute status counts
  const publishedCount = useMemo(
    () => projects.filter((p) => p.status === "published").length,
    [projects]
  );
  const draftCount = useMemo(
    () => projects.filter((p) => p.status === "draft").length,
    [projects]
  );
  const featuredCount = useMemo(
    () => projects.filter((p) => p.is_featured).length,
    [projects]
  );

  // Filter projects by status tab and search query
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // 1. Status Filter
      if (activeFilter === "published" && project.status !== "published") {
        return false;
      }
      if (activeFilter === "draft" && project.status !== "draft") {
        return false;
      }
      if (activeFilter === "featured" && !project.is_featured) {
        return false;
      }

      // 2. Search Query (case-insensitive across title, slug, category, summary, tech_stack)
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const titleMatch = project.title.toLowerCase().includes(query);
        const slugMatch = project.slug.toLowerCase().includes(query);
        const categoryMatch = project.category?.toLowerCase().includes(query);
        const summaryMatch = project.summary?.toLowerCase().includes(query);
        const techMatch = project.tech_stack?.some((t) =>
          t.toLowerCase().includes(query)
        );

        if (
          !titleMatch &&
          !slugMatch &&
          !categoryMatch &&
          !summaryMatch &&
          !techMatch
        ) {
          return false;
        }
      }

      return true;
    });
  }, [projects, activeFilter, searchQuery]);

  function handleOpenDelete(project: Project) {
    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  }

  function handleDeleted(deletedId: string) {
    setProjects((prev) => prev.filter((p) => p.id !== deletedId));
    router.refresh();
  }

  // Format date helper
  function formatDate(dateStr: string) {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center sm:justify-between">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/60 border border-border/50 text-xs font-medium overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeFilter === "all"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px]">
              {projects.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("published")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeFilter === "published"
                ? "bg-background text-emerald-600 dark:text-emerald-400 shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Published
            <span className="rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 text-[10px]">
              {publishedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("draft")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeFilter === "draft"
                ? "bg-background text-amber-600 dark:text-amber-400 shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Drafts
            <span className="rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 text-[10px]">
              {draftCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter("featured")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeFilter === "featured"
                ? "bg-background text-yellow-600 dark:text-yellow-400 shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Star className="h-3 w-3 fill-current" />
            Featured
            <span className="rounded-full bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 px-1.5 py-0.5 text-[10px]">
              {featuredCount}
            </span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-input bg-card pl-9 pr-9 py-1.5 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Project Count Indicator */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <span>
          Showing {filteredProjects.length} of {projects.length} projects
        </span>
        {activeFilter !== "all" && (
          <button
            type="button"
            onClick={() => {
              setActiveFilter("all");
              setSearchQuery("");
            }}
            className="text-primary hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Projects Table & Cards */}
      {filteredProjects.length === 0 ? (
        /* Empty States */
        <div className="rounded-2xl border border-dashed bg-card/50 p-12 text-center">
          {projects.length === 0 ? (
            <div className="mx-auto max-w-sm space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <FolderKanban className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-foreground">
                  No projects yet
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Get started by adding your first project to your portfolio. Projects
                  are saved as drafts by default.
                </p>
              </div>
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow transition-colors hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" />
                <span>Create First Project</span>
              </Link>
            </div>
          ) : (
            <div className="mx-auto max-w-sm space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <SearchX className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-foreground">
                  No projects match your filter
                </h3>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your search query or switching the status filter tab.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("all");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table View (hidden on small mobile) */}
          <div className="hidden md:block rounded-2xl border bg-card shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b bg-muted/30 text-xs font-medium text-muted-foreground">
                    <th className="py-3 px-4 w-12 text-center">Order</th>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">Category & Stack</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Featured</th>
                    <th className="py-3 px-4">Updated</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="group hover:bg-muted/30 transition-colors"
                    >
                      {/* Sort Order */}
                      <td className="py-4 px-4 text-center font-mono text-xs text-muted-foreground">
                        #{project.sort_order}
                      </td>

                      {/* Project Title, Thumbnail, Slug, Links */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          {/* Thumbnail Preview */}
                          <div className="relative h-12 w-16 shrink-0 rounded-lg border bg-muted/60 overflow-hidden flex items-center justify-center">
                            {project.thumbnail_url ? (
                              <Image
                                src={project.thumbnail_url}
                                alt={project.title}
                                fill
                                unoptimized
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <FolderKanban className="h-5 w-5 text-muted-foreground/60" />
                            )}
                          </div>

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/projects/${project.id}`}
                                className="font-semibold text-foreground hover:text-primary transition-colors truncate max-w-xs"
                                title={project.title}
                              >
                                {project.title}
                              </Link>

                              {/* External Links */}
                              {project.demo_url && (
                                <a
                                  href={project.demo_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground transition-colors"
                                  title="Live Demo"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                              {project.repo_url && (
                                <a
                                  href={project.repo_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground transition-colors"
                                  title="Repository"
                                >
                                  <Code2 className="h-3 w-3" />
                                </a>
                              )}
                              {project.pdf_url && (
                                <a
                                  href={project.pdf_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground transition-colors"
                                  title="Case Study PDF"
                                >
                                  <FileText className="h-3 w-3" />
                                </a>
                              )}
                            </div>

                            <p className="text-xs font-mono text-muted-foreground truncate max-w-xs">
                              /{project.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category & Tech Stack */}
                      <td className="py-4 px-4">
                        <div className="space-y-1 max-w-xs">
                          {project.category ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-secondary/80 px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                              <Layers className="h-3 w-3" />
                              {project.category}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">
                              Uncategorized
                            </span>
                          )}

                          {project.tech_stack && project.tech_stack.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {project.tech_stack.slice(0, 3).map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded border border-border/60 bg-muted/40 px-1.5 py-0.2 text-[10px] text-muted-foreground"
                                >
                                  {tech}
                                </span>
                              ))}
                              {project.tech_stack.length > 3 && (
                                <span className="rounded border border-border/40 px-1 py-0.2 text-[10px] text-muted-foreground">
                                  +{project.tech_stack.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 text-center">
                        {project.status === "published" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Published
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            Draft
                          </span>
                        )}
                      </td>

                      {/* Featured */}
                      <td className="py-4 px-4 text-center">
                        {project.is_featured ? (
                          <span
                            className="inline-flex items-center gap-1 text-xs font-medium text-yellow-600 dark:text-yellow-400"
                            title="Featured on homepage"
                          >
                            <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                            <span className="sr-only">Featured</span>
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground/40">—</span>
                        )}
                      </td>

                      {/* Updated Date */}
                      <td className="py-4 px-4 text-xs text-muted-foreground">
                        {formatDate(project.updated_at || project.created_at)}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/projects/${project.id}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                            title="Edit Project"
                          >
                            <Edit className="h-3.5 w-3.5" />
                            <span className="sr-only">Edit</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleOpenDelete(project)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-destructive/20 bg-background text-destructive hover:bg-destructive/10 transition-colors"
                            title="Delete Project"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="sr-only">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View (shown only on small screens) */}
          <div className="md:hidden space-y-3">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="rounded-2xl border bg-card p-4 shadow-sm space-y-3"
              >
                {/* Header: Thumbnail, Title, Status */}
                <div className="flex items-start gap-3">
                  <div className="relative h-14 w-20 shrink-0 rounded-lg border bg-muted overflow-hidden flex items-center justify-center">
                    {project.thumbnail_url ? (
                      <Image
                        src={project.thumbnail_url}
                        alt={project.title}
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <FolderKanban className="h-6 w-6 text-muted-foreground/60" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/projects/${project.id}`}
                        className="font-bold text-foreground hover:text-primary transition-colors text-sm truncate"
                      >
                        {project.title}
                      </Link>
                      {project.is_featured && (
                        <Star className="h-3.5 w-3.5 shrink-0 fill-yellow-500 text-yellow-500" />
                      )}
                    </div>

                    <p className="text-xs font-mono text-muted-foreground truncate">
                      /{project.slug}
                    </p>

                    <div className="flex items-center gap-2 pt-0.5">
                      {project.status === "published" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.2 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.2 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          Draft
                        </span>
                      )}

                      <span className="text-[10px] font-mono text-muted-foreground">
                        Order: #{project.sort_order}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meta details */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-border/50 text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    {project.category && (
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                        {project.category}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-[11px]">
                      <Calendar className="h-3 w-3" />
                      {formatDate(project.updated_at || project.created_at)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/projects/${project.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-input bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      <Edit className="h-3 w-3" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleOpenDelete(project)}
                      className="inline-flex items-center gap-1 rounded-lg border border-destructive/20 bg-background px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteProjectDialog
        project={projectToDelete}
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setProjectToDelete(null);
        }}
        onDeleted={handleDeleted}
      />
    </div>
  );
}
