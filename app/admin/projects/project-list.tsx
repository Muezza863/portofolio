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
  FolderKanban,
  FileText,
  SearchX,
  X,
  Calendar,
  Layers,
} from "lucide-react";
import type { Project } from "@/types/database";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterChip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Filter Chips */}
        <div
          role="group"
          aria-label="Filter projects by status"
          className="flex flex-wrap items-center gap-2"
        >
          <FilterChip
            pressed={activeFilter === "all"}
            onClick={() => setActiveFilter("all")}
          >
            <span>All</span>
            <span className="ml-1 font-mono text-xs tabular-nums opacity-80">
              ({projects.length})
            </span>
          </FilterChip>

          <FilterChip
            pressed={activeFilter === "published"}
            onClick={() => setActiveFilter("published")}
          >
            <span>Published</span>
            <span className="ml-1 font-mono text-xs tabular-nums opacity-80">
              ({publishedCount})
            </span>
          </FilterChip>

          <FilterChip
            pressed={activeFilter === "draft"}
            onClick={() => setActiveFilter("draft")}
          >
            <span>Drafts</span>
            <span className="ml-1 font-mono text-xs tabular-nums opacity-80">
              ({draftCount})
            </span>
          </FilterChip>

          <FilterChip
            pressed={activeFilter === "featured"}
            onClick={() => setActiveFilter("featured")}
          >
            <span>Featured</span>
            <span className="ml-1 font-mono text-xs tabular-nums opacity-80">
              ({featuredCount})
            </span>
          </FilterChip>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <label htmlFor="admin-project-search" className="sr-only">
            Search projects
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="admin-project-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="pl-10 pr-11"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 right-0 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Project Count Indicator */}
      <div className="flex items-center justify-between border-b border-border pb-3 text-xs text-muted-foreground">
        <span>
          Showing <strong className="font-semibold text-foreground">{filteredProjects.length}</strong>{" "}
          of {projects.length} projects
        </span>
        {(activeFilter !== "all" || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setActiveFilter("all");
              setSearchQuery("");
            }}
            className="min-h-11 px-2 text-xs font-medium text-primary hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Projects Table & Cards */}
      {filteredProjects.length === 0 ? (
        /* Empty States */
        <Card variant="outlined" padding="lg" className="border-dashed text-center">
          {projects.length === 0 ? (
            <div className="mx-auto max-w-sm space-y-4 py-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-border bg-muted text-muted-foreground">
                <FolderKanban className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-foreground">
                  No projects yet
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Get started by adding your first project to your portfolio.
                  Projects are saved as drafts by default.
                </p>
              </div>
              <Link href="/projects/new" className={buttonVariants({ size: "sm" })}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create First Project</span>
              </Link>
            </div>
          ) : (
            <div className="mx-auto max-w-sm space-y-4 py-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-border bg-muted text-muted-foreground">
                <SearchX className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-foreground">
                  No projects match your filter
                </h3>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your search query or switching the status filter tab.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveFilter("all");
                  setSearchQuery("");
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <>
          {/* Desktop & Tablet Table View (14px table body text per admin spec) */}
          <Card variant="outlined" padding="none" className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="w-16 px-4 py-3 text-center">Order</th>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Category &amp; Stack</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-center">Featured</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      {/* Sort Order */}
                      <td className="px-4 py-3.5 text-center font-mono text-xs text-muted-foreground tabular-nums">
                        #{project.sort_order}
                      </td>

                      {/* Project Title, Thumbnail, Slug, Links */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted">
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
                              <FolderKanban
                                className="h-5 w-5 text-muted-foreground"
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/projects/${project.id}`}
                                className="max-w-xs truncate font-semibold text-foreground transition-colors hover:text-primary"
                                title={project.title}
                              >
                                {project.title}
                              </Link>

                              {project.demo_url && (
                                <a
                                  href={project.demo_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground transition-colors hover:text-foreground"
                                  title="Live Demo"
                                  aria-label={`Open live demo for ${project.title}`}
                                >
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              )}
                              {project.repo_url && (
                                <a
                                  href={project.repo_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground transition-colors hover:text-foreground"
                                  title="Repository"
                                  aria-label={`Open repository for ${project.title}`}
                                >
                                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              )}
                              {project.pdf_url && (
                                <a
                                  href={project.pdf_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground transition-colors hover:text-foreground"
                                  title="Case Study PDF"
                                  aria-label={`Open case study PDF for ${project.title}`}
                                >
                                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              )}
                            </div>

                            <p className="max-w-xs truncate font-mono text-xs text-muted-foreground">
                              /{project.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category & Tech Stack */}
                      <td className="px-4 py-3.5">
                        <div className="max-w-xs space-y-1.5">
                          {project.category ? (
                            <Badge variant="secondary" className="gap-1">
                              <Layers className="h-3 w-3" aria-hidden="true" />
                              <span>{project.category}</span>
                            </Badge>
                          ) : (
                            <span className="text-xs italic text-muted-foreground">
                              Uncategorized
                            </span>
                          )}

                          {project.tech_stack && project.tech_stack.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {project.tech_stack.slice(0, 3).map((tech) => (
                                <Badge key={tech} variant="muted" className="text-[11px]">
                                  {tech}
                                </Badge>
                              ))}
                              {project.tech_stack.length > 3 && (
                                <Badge variant="outline" className="text-[11px]">
                                  +{project.tech_stack.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5 text-center">
                        <StatusBadge
                          status={
                            project.status === "published" ? "published" : "draft"
                          }
                        />
                      </td>

                      {/* Featured */}
                      <td className="px-4 py-3.5 text-center">
                        {project.is_featured ? (
                          <StatusBadge status="featured" />
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>

                      {/* Updated Date */}
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatDate(project.updated_at || project.created_at)}
                      </td>

                      {/* Actions (44x44px touch targets) */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/projects/${project.id}`}
                            className={buttonVariants({
                              variant: "outline",
                              size: "icon",
                            })}
                            title="Edit Project"
                            aria-label={`Edit ${project.title}`}
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                          </Link>

                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => handleOpenDelete(project)}
                            className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            title="Delete Project"
                            aria-label={`Delete ${project.title}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Card View */}
          <div className="space-y-3 md:hidden">
            {filteredProjects.map((project) => (
              <Card
                key={project.id}
                variant="outlined"
                padding="md"
                className="space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="relative flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden border border-border bg-muted">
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
                      <FolderKanban
                        className="h-6 w-6 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <Link
                      href={`/projects/${project.id}`}
                      className="block truncate text-sm font-bold text-foreground transition-colors hover:text-primary"
                    >
                      {project.title}
                    </Link>

                    <p className="truncate font-mono text-xs text-muted-foreground">
                      /{project.slug}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <StatusBadge
                        status={
                          project.status === "published" ? "published" : "draft"
                        }
                      />
                      {project.is_featured && <StatusBadge status="featured" />}
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        Order: #{project.sort_order}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meta details & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
                  <div className="flex flex-wrap items-center gap-2">
                    {project.category && (
                      <Badge variant="secondary">{project.category}</Badge>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {formatDate(project.updated_at || project.created_at)}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/projects/${project.id}`}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      <Edit className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDelete(project)}
                      className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </div>
              </Card>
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
