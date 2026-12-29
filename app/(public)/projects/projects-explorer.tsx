"use client";

import { useState, useMemo } from "react";
import { Search, X, Filter, RotateCcw, SearchX } from "lucide-react";
import { ProjectCard } from "@/components/public/project-card";
import { EmptyState } from "@/components/public/empty-state";
import { Button } from "@/components/ui/button";
import { FilterChip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import type { Project } from "@/types/portfolio";

interface ProjectsExplorerProps {
  projects: Project[];
  categories: string[];
  allTech: string[];
}

/**
 * Client-Side Projects Explorer & Filter [PRD 4.1 PUB-02, Ticket T-18, T-26]
 * - Evaluates filters case-insensitively ("Web App" == "web app")
 * - Client-side filtering keeps the page static/ISR-cached (no searchParams on server)
 * - Preserves server order: is_featured desc, sort_order asc, created_at desc
 * - Filter chips live in horizontally scrollable single-line containers (nowrap + ellipsis)
 * - Full chip label disclosed to keyboard & touch users (not hover-only tooltips)
 * - Single atomic polite live region announces meaningful result count (e.g. "12 projects")
 */
export function ProjectsExplorer({
  projects,
  categories,
  allTech,
}: ProjectsExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [focusedChipLabel, setFocusedChipLabel] = useState<string | null>(null);

  // Filtered projects computed client-side preserving server order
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

  function toggleTech(tech: string) {
    const techLower = tech.trim().toLowerCase();
    setFocusedChipLabel(tech);
    setSelectedTech((prev) => {
      const exists = prev.some((t) => t.toLowerCase() === techLower);
      if (exists) {
        return prev.filter((t) => t.toLowerCase() !== techLower);
      }
      return [...prev, tech];
    });
  }

  function clearAllFilters() {
    setSearchQuery("");
    setSelectedCategory(null);
    setSelectedTech([]);
    setFocusedChipLabel(null);
  }

  const isFiltered =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== null ||
    selectedTech.length > 0;

  const projectNoun = filteredProjects.length === 1 ? "project" : "projects";
  const resultStatusText = isFiltered
    ? `${filteredProjects.length} ${projectNoun} matching filters`
    : `${filteredProjects.length} ${projectNoun}`;

  return (
    <div className="space-y-8">
      <h2 className="sr-only">Project catalog</h2>

      {/* Search & Filter Toolbar (Minimalism & Swiss: 0px radius, crisp borders, zero shadows) */}
      <section
        aria-label="Filter projects"
        className="flex flex-col gap-6 rounded-none border border-input bg-card p-6"
      >
        {/* Search Bar with visible label */}
        <div className="space-y-2">
          <label
            htmlFor="project-search"
            className="block text-sm font-semibold text-foreground"
          >
            Search projects
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
            />
            <Input
              id="project-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, summary, category, or technology..."
              className="pl-10 pr-12"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex size-11 items-center justify-center rounded-none text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Chips (horizontally scrollable container, single-line nowrap chips) */}
        {categories.length > 0 && (
          <div className="space-y-2">
            <p
              id="category-filter-label"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Categories
            </p>
            <div
              role="group"
              aria-labelledby="category-filter-label"
              className="flex flex-nowrap items-center gap-2 overflow-x-auto py-1 px-1 -mx-1"
            >
              <FilterChip
                pressed={selectedCategory === null}
                onFocus={() => setFocusedChipLabel("All projects")}
                onClick={() => {
                  setSelectedCategory(null);
                  setFocusedChipLabel("All projects");
                }}
              >
                All projects ({projects.length})
              </FilterChip>

              {categories.map((cat) => {
                const isSelected =
                  selectedCategory?.toLowerCase() === cat.toLowerCase();
                const count = projects.filter(
                  (p) => p.category?.toLowerCase() === cat.toLowerCase()
                ).length;
                const fullLabel = `${cat} (${count})`;

                return (
                  <FilterChip
                    key={cat}
                    pressed={isSelected}
                    aria-label={fullLabel}
                    onFocus={() => setFocusedChipLabel(fullLabel)}
                    onClick={() => {
                      setSelectedCategory(isSelected ? null : cat);
                      setFocusedChipLabel(fullLabel);
                    }}
                  >
                    {fullLabel}
                  </FilterChip>
                );
              })}
            </div>
          </div>
        )}

        {/* Tech Stack Filter Chips (horizontally scrollable container, single-line nowrap chips) */}
        {allTech.length > 0 && (
          <div className="space-y-2 pt-4 border-t border-border">
            <div className="flex items-center justify-between gap-2">
              <p
                id="tech-filter-label"
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"
              >
                <Filter aria-hidden="true" className="size-3.5" />
                <span>Filter by technology</span>
              </p>

              {selectedTech.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedTech([])}
                  className="text-xs"
                >
                  Clear tech ({selectedTech.length})
                </Button>
              )}
            </div>

            <div
              role="group"
              aria-labelledby="tech-filter-label"
              className="flex flex-nowrap items-center gap-2 overflow-x-auto py-1 px-1 -mx-1"
            >
              {allTech.map((tech) => {
                const isSelected = selectedTech.some(
                  (t) => t.toLowerCase() === tech.toLowerCase()
                );

                return (
                  <FilterChip
                    key={tech}
                    size="compact"
                    pressed={isSelected}
                    aria-label={tech}
                    onFocus={() => setFocusedChipLabel(tech)}
                    onClick={() => toggleTech(tech)}
                  >
                    {tech}
                  </FilterChip>
                );
              })}
            </div>
          </div>
        )}

        {/* Accessible Full-Label Disclosure for Keyboard/Touch + Single Atomic Status Live Region + Clear Filters */}
        <div className="flex flex-col gap-3 pt-4 border-t border-border">
          {(focusedChipLabel || selectedCategory || selectedTech.length > 0) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {focusedChipLabel && (
                <span>
                  Filter label:{" "}
                  <strong className="font-semibold text-foreground">
                    {focusedChipLabel}
                  </strong>
                </span>
              )}
              {selectedCategory && (
                <span>
                  Category:{" "}
                  <strong className="font-semibold text-foreground">
                    {selectedCategory}
                  </strong>
                </span>
              )}
              {selectedTech.length > 0 && (
                <span>
                  Tech:{" "}
                  <strong className="font-semibold text-foreground">
                    {selectedTech.join(", ")}
                  </strong>
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Single atomic polite live region announcing meaningful count */}
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="text-sm font-semibold text-foreground"
            >
              {resultStatusText}
            </p>

            {isFiltered && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearAllFilters}
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                <span>Clear filters</span>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* 12-Column Projects Grid or Empty States */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {filteredProjects.map((project) => (
            <div key={project.id} className="md:col-span-6">
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Check back soon for new case studies, applications, and work."
        />
      ) : (
        <EmptyState
          title="No matching projects"
          description="No projects match your current filter selection. Try adjusting your search query or clearing active filters."
          icon={<SearchX aria-hidden="true" className="size-8" />}
          actionLabel="Clear filters"
          onAction={clearAllFilters}
        />
      )}
    </div>
  );
}
