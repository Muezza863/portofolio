import Link from "next/link";
import Image from "next/image";
import {
  ExternalLink,
  Code2,
  FileText,
  FolderKanban,
  ArrowRight,
  Layers,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";
import type { Project } from "@/types/portfolio";

interface ProjectCardProps {
  project: Project;
}

/**
 * Public Project Card Component [PRD 4.1 PUB-02, Ticket T-17, T-25]
 * - Uses shared Card variant="project" (radius 0px, zero shadows, border + -2px hover lift)
 * - Uses shared StatusBadge for "Featured" (icon + text, high contrast)
 * - Image does NOT set priority (reserved exclusively for LCP hero image)
 * - Touch targets >= 44x44px (size-11 / min-h-11) with >= 8px gap
 */
export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card
      variant="project"
      padding="none"
      className="group relative flex h-full flex-col overflow-hidden"
    >
      <article className="flex h-full flex-col">
        {/* Fixed 16:9 Thumbnail Container (reserves space -> zero CLS) */}
        <div className="relative aspect-video w-full border-b border-border bg-muted overflow-hidden">
          {project.thumbnail_url ? (
            <Image
              src={project.thumbnail_url}
              alt={project.title}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
              <FolderKanban aria-hidden="true" className="size-10" />
            </div>
          )}

          {/* Top Badges (Category & Featured) */}
          <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            {project.category ? (
              <Badge variant="outline" className="bg-card">
                <Layers aria-hidden="true" className="size-3.5" />
                <span>{project.category}</span>
              </Badge>
            ) : (
              <span />
            )}

            {project.is_featured && <StatusBadge status="featured" />}
          </div>
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col p-6 gap-4">
          <div className="space-y-2 flex-1">
            <h3 className="font-heading text-xl font-bold tracking-tight text-foreground group-hover:text-accent transition-colors [transition-duration:var(--motion-duration-hover)]">
              <Link
                href={`/projects/${project.slug}`}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {project.title}
              </Link>
            </h3>

            {project.summary && (
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed line-clamp-3">
                {project.summary}
              </p>
            )}
          </div>

          {/* Tech Stack Labels */}
          {project.tech_stack && project.tech_stack.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {project.tech_stack.slice(0, 4).map((tech) => (
                <Badge key={tech} variant="muted" className="font-mono text-xs">
                  {tech}
                </Badge>
              ))}
              {project.tech_stack.length > 4 && (
                <Badge variant="outline" className="font-mono text-xs">
                  +{project.tech_stack.length - 4}
                </Badge>
              )}
            </div>
          )}

          {/* Card Footer: External Links (>= 44x44px) & Read Case Study */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Live Demo for ${project.title}`}
                  title="Live Demo"
                  className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
              )}

              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Source Code for ${project.title}`}
                  title="Source Code"
                  className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Code2 aria-hidden="true" className="size-4" />
                </a>
              )}

              {project.pdf_url && (
                <a
                  href={project.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open Case Study PDF for ${project.title}`}
                  title="Open Case Study (PDF)"
                  className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <FileText aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>

            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-foreground hover:text-accent transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span>Read Case Study</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform [transition-duration:var(--motion-duration-hover)] group-hover:translate-x-1 motion-reduce:transform-none"
              />
            </Link>
          </div>
        </div>
      </article>
    </Card>
  );
}
