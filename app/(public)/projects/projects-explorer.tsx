"use client";

import { useState, useMemo } from "react";
import { Search, X, Filter, RotateCcw, SearchX } from "lucide-react";
import { ProjectCard } from "@/components/public/project-card";
import { EmptyState } from "@/components/public/empty-state";
import type { Project } from "@/types/database";

interface ProjectsExplorerProps {
  projects: Project[];
  categories: string[];
  allTech: string[];
}

/**
 * Client-Side Projects Explorer & Filter [PRD 4.1 PUB-02, Ticket T-18]
 * - Evaluates filters case-insensitively ("Web App" == "web app")
 * - Client-side filtering keeps the page fully static / ISR-cached (no searchParams on server)
 * - Preserves server order: is_featured desc, sort_order asc, created_at desc
 */
export function ProjectsExplorer({
  projects,
  categories,
  allTech,
}: ProjectsExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTech, setSelectedTech] = useState<string[]>([]);

  // Filtered projects computed in real-time
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // 1. Category filter (case-insensitive) [PRD 4.1 PUB-02]
      if (selectedCategory !== null) {
        if (!project.category) return false;
        if (
          project.category.trim().toLowerCase() !==
          selectedCategory.trim().toLowerCase()
        ) {
          return false;
        }
      }

      // 2. Tech stack filter (case-insensitive)
      if (selectedTech.length > 0) {
        const projectTechLower = (project.tech_stack || []).map((t) =>
          t.trim().toLowerCase()
        );
        const hasAllSelected = selectedTech.every((tech) =>
          projectTechLower.includes(tech.trim().toLowerCase())
        );
        if (!hasAllSelected) return false;
      }

      // 3. Search query (case-insensitive across title, summary, category, tech_stack)
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const titleMatch = project.title.toLowerCase().includes(q);
        const summaryMatch =
          project.summary?.toLowerCase().includes(q) ?? false;
        const categoryMatch =
          project.category?.toLowerCase().includes(q) ?? false;
        const techMatch = (project.tech_stack || []).some((t) =>
          t.toLowerCase().includes(q)
        );

        if (!titleMatch && !summaryMatch && !categoryMatch && !techMatch) {
          return false;
        }
      }

      return true;
    });
  }, [projects, selectedCategory, selectedTech, searchQuery]);

  // Toggle tech tag in filter
  function toggleTech(tech: string) {
    const techLower = tech.trim().toLowerCase();
    setSelectedTech((prev) => {
      const exists = prev.some((t) => t.toLowerCase() === techLower);
      if (exists) {
        return prev.filter((t) => t.toLowerCase() !== techLower);
      } else {
        return [...prev, tech];
      }
    });
  }

  // Clear all filters
  function clearAllFilters() {
    setSearchQuery("");
    setSelectedCategory(null);
    setSelectedTech([]);
  }

  const isFiltered =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== null ||
    selectedTech.length > 0;

  return (
    <div className="space-y-8">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-6 rounded-3xl border border-border/70 bg-card/60 backdrop-blur-sm p-6 shadow-sm">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by title, summary, or technology..."
            className="w-full rounded-2xl border border-input bg-background pl-10 pr-10 py-2.5 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Pills (Case-Insensitive) */}
        {categories.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Categories
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === null
                    ? "bg-primary text-primary-foreground shadow"
                    : "border border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                All Projects ({projects.length})
              </button>

              {categories.map((cat) => {
                const isSelected =
                  selectedCategory?.toLowerCase() === cat.toLowerCase();
                const count = projects.filter(
                  (p) => p.category?.toLowerCase() === cat.toLowerCase()
                ).length;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(isSelected ? null : cat)
                    }
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-primary text-primary-foreground shadow"
                        : "border border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tech Stack Pills (Case-Insensitive) */}
        {allTech.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-border/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Filter className="h-3 w-3" />
                <span>Filter by Technology</span>
              </span>
              {selectedTech.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedTech([])}
                  className="text-[11px] text-muted-foreground hover:text-foreground underline"
                >
                  Clear tech filters ({selectedTech.length})
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {allTech.map((tech) => {
                const isSelected = selectedTech.some(
                  (t) => t.toLowerCase() === tech.toLowerCase()
                );

                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleTech(tech)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                      isSelected
                        ? "bg-foreground text-background font-semibold shadow-sm"
                        : "border border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {isSelected ? `✓ ${tech}` : tech}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Filters Summary & Reset */}
        {isFiltered && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/40 text-xs">
            <span className="text-muted-foreground">
              Showing <strong className="text-foreground font-semibold">{filteredProjects.length}</strong> of {projects.length} projects
            </span>

            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset all filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Projects Grid or Empty State */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No published projects yet"
          description="Check back soon for new case studies, applications, and work."
        />
      ) : (
        <EmptyState
          title="No matching projects found"
          description="We couldn't find any projects matching your filter criteria. Try adjusting your search query or technology filter."
          icon={<SearchX className="h-8 w-8 text-muted-foreground/80" />}
          actionHref="/projects"
          actionLabel="Clear Filters"
        />
      )}
    </div>
  );
}
