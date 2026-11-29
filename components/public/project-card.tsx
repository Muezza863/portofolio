import Link from "next/link";
import Image from "next/image";
import {
  ExternalLink,
  Code2,
  FileText,
  Star,
  FolderKanban,
  ArrowRight,
  Layers,
} from "lucide-react";
import type { Project } from "@/types/database";

interface ProjectCardProps {
  project: Project;
}

/**
 * Public Project Card Component [PRD 4.1 PUB-02, Ticket T-17]
 * Displays thumbnail, title, summary, category, tech stack tags, and external action links.
 */
export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="group relative flex flex-col rounded-3xl border border-border/70 bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-border transition-all duration-300">
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full bg-muted/40 overflow-hidden">
        {project.thumbnail_url ? (
          <Image
            src={project.thumbnail_url}
            alt={project.title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted/60 text-muted-foreground/60">
            <FolderKanban className="h-10 w-10" />
          </div>
        )}

        {/* Top Badges (Featured & Category) */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          {project.category ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-background/90 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm">
              <Layers className="h-3 w-3 text-muted-foreground" />
              <span>{project.category}</span>
            </span>
          ) : (
            <span />
          )}

          {project.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 bg-background/90 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-yellow-600 dark:text-yellow-400 shadow-sm">
              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
              <span>Featured</span>
            </span>
          )}
        </div>
      </div>

      {/* Card Content Area */}
      <div className="flex flex-1 flex-col p-6 space-y-4">
        <div className="space-y-2 flex-1">
          <h3 className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
            <Link href={`/projects/${project.slug}`}>
              {project.title}
            </Link>
          </h3>

          {project.summary && (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {project.summary}
            </p>
          )}
        </div>

        {/* Tech Stack Tags */}
        {project.tech_stack && project.tech_stack.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.tech_stack.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-lg bg-secondary/80 px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
              >
                {tech}
              </span>
            ))}
            {project.tech_stack.length > 4 && (
              <span className="rounded-lg bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                +{project.tech_stack.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Card Footer: External Links & Details CTA */}
        <div className="flex items-center justify-between pt-4 border-t border-border/50 text-xs">
          {/* External Links */}
          <div className="flex items-center gap-2">
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors p-1"
                title="Live Demo"
              >
                <ExternalLink className="h-4 w-4" />
                <span className="sr-only">Live Demo</span>
              </a>
            )}

            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors p-1"
                title="Source Code"
              >
                <Code2 className="h-4 w-4" />
                <span className="sr-only">Source Code</span>
              </a>
            )}

            {project.pdf_url && (
              <a
                href={project.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors p-1"
                title="Case Study PDF"
              >
                <FileText className="h-4 w-4" />
                <span className="sr-only">Case Study PDF</span>
              </a>
            )}
          </div>

          {/* View Details Link */}
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-foreground group-hover:text-primary transition-colors"
          >
            <span>Read Case Study</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
