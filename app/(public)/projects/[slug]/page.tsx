import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ExternalLink,
  Code2,
  FileText,
  Layers,
  Calendar,
} from "lucide-react";
import {
  getProfile,
  getPublishedProjectBySlug,
  getPublishedProjectSlugs,
} from "@/lib/data/queries";
import { MarkdownContent } from "@/components/public/markdown-content";
import { ProjectGallery } from "@/components/public/project-gallery";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getCanonicalUrl, getSiteUrl } from "@/lib/seo/config";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Dynamic metadata for project detail page [PRD 8, Ticket T-20]
 * - Uses thumbnail_url as primary OG image [PRD 8]
 * - Canonical URL based on NEXT_PUBLIC_SITE_URL
 * - Fallbacks gracefully if project is draft or not found
 */
export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, profile] = await Promise.all([
    getPublishedProjectBySlug(slug),
    getProfile(),
  ]);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  const fullName = profile?.full_name || "Portfolio";
  const title = `${project.title} | ${fullName}`;
  const description =
    project.summary || `Technical overview and case study for ${project.title}.`;
  const canonical = getCanonicalUrl(`/projects/${slug}`);
  const ogImageUrl =
    project.thumbnail_url || getCanonicalUrl("/opengraph-image");

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: fullName,
      locale: "en_US",
      type: "article",
      images: [
        {
          url: ogImageUrl,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
      creator: profile?.social_links?.twitter || profile?.social_links?.x,
    },
  };
}

/**
 * Pre-render all published project slugs for static ISR generation [PRD 4.3]
 * When no projects exist yet, returns a dummy slug to satisfy Next.js 16 Cache Components build validation.
 */
export async function generateStaticParams() {
  const slugs = await getPublishedProjectSlugs();
  if (slugs.length === 0) {
    return [{ slug: "_preview" }];
  }
  return slugs.map((item) => ({
    slug: item.slug,
  }));
}

/**
 * Public Project Detail Page [PRD 4.1 PUB-03, Ticket T-19, T-20, T-27]
 * - Returns 404 if slug not found or if project is draft [PRD 4.1 PUB-03]
 * - Sanitized Markdown content (no rehype-raw, no raw HTML) [PRD 6.3]
 * - Custom Swiss prose typography (65-75ch measure, scrollable tables/code blocks)
 * - Screenshot gallery with fixed aspect ratio & accessible modal dialog (focus trap/restore)
 * - Action buttons: Live Demo, Source Code, Open Case Study (PDF in new tab, NO iframe embed)
 * - Single <h1> per page; structured data (JSON-LD CreativeWork schema)
 */
export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params;

  // Fetch published project (drafts return null and result in 404) [PRD 4.1 PUB-03]
  const [project, profile] = await Promise.all([
    getPublishedProjectBySlug(slug),
    getProfile(),
  ]);

  if (!project) {
    notFound();
  }

  const formattedDate = project.updated_at
    ? new Date(project.updated_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  // Schema.org CreativeWork JSON-LD [PRD 8]
  const creativeWorkJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.title,
    description: project.summary || project.title,
    url: getCanonicalUrl(`/projects/${project.slug}`),
    ...(project.thumbnail_url ? { image: project.thumbnail_url } : {}),
    datePublished: project.created_at,
    dateModified: project.updated_at,
    author: {
      "@type": "Person",
      name: profile?.full_name || "Author",
      url: getSiteUrl(),
    },
    keywords: project.tech_stack?.join(", "),
  };

  return (
    <article className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-16 lg:px-8 space-y-12">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeWorkJsonLd) }}
      />

      {/* Top Navigation & Breadcrumb (>= 44px touch target) */}
      <div>
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform [transition-duration:var(--motion-duration-hover)] group-hover:-translate-x-1 motion-reduce:transform-none"
          />
          <span>Back to all projects</span>
        </Link>
      </div>

      {/* Project Header Area */}
      <header className="space-y-6 border-b border-border pb-8">
        {/* Category, Featured & Date Meta */}
        <div className="flex flex-wrap items-center gap-3">
          {project.category && (
            <Badge variant="outline">
              <Layers aria-hidden="true" className="size-3.5" />
              <span>{project.category}</span>
            </Badge>
          )}

          {project.is_featured && <StatusBadge status="featured" />}

          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground sm:ml-auto">
              <Calendar aria-hidden="true" className="size-4" />
              <span>Updated {formattedDate}</span>
            </span>
          )}
        </div>

        {/* Single <h1> per page: Archivo bold, bounded measure */}
        <h1 className="font-heading max-w-[26ch] text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-[1.12] [text-wrap:balance]">
          {project.title}
        </h1>

        {/* Summary Lead Text */}
        {project.summary && (
          <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-[65ch]">
            {project.summary}
          </p>
        )}

        {/* Action Buttons Row [PRD 4.1 PUB-03, 6.3] */}
        {(project.demo_url || project.repo_url || project.pdf_url) && (
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "default", size: "default" })}
              >
                <ExternalLink aria-hidden="true" className="size-4" />
                <span>Live Demo</span>
              </a>
            )}

            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "default" })}
              >
                <Code2 aria-hidden="true" className="size-4" />
                <span>Source Code</span>
              </a>
            )}

            {/* Open Case Study PDF in New Tab (NO embed viewer) [PRD 4.1 PUB-03, 6.3] */}
            {project.pdf_url && (
              <a
                href={project.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "accent", size: "default" })}
              >
                <FileText aria-hidden="true" className="size-4" />
                <span>Open Case Study (PDF)</span>
              </a>
            )}
          </div>
        )}

        {/* Tech Stack Tags */}
        {project.tech_stack && project.tech_stack.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Technologies Used
            </p>
            <div className="flex flex-wrap gap-2">
              {project.tech_stack.map((tech) => (
                <Badge key={tech} variant="muted" className="font-mono text-xs">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Hero Thumbnail / Banner (reserved 16:9 space, radius 0px, priority LCP image) */}
      {project.thumbnail_url && (
        <div className="relative aspect-video w-full overflow-hidden rounded-none border border-input bg-muted">
          <Image
            src={project.thumbnail_url}
            alt={project.title}
            fill
            unoptimized
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover"
          />
        </div>
      )}

      {/* Sanitized Markdown Content (65-75ch prose measure) [PRD 4.1 PUB-03, 6.3] */}
      {project.content && (
        <section aria-label="Project Details" className="py-2">
          <MarkdownContent
            content={project.content}
            projectTitle={project.title}
          />
        </section>
      )}

      {/* Screenshot Gallery [PRD 4.1 PUB-03] */}
      {project.gallery_urls && project.gallery_urls.length > 0 && (
        <div className="pt-8 border-t border-border">
          <ProjectGallery
            images={project.gallery_urls}
            projectTitle={project.title}
          />
        </div>
      )}

      {/* Footer Navigation */}
      <footer className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-8 border-t border-border text-sm">
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform [transition-duration:var(--motion-duration-hover)] group-hover:-translate-x-1 motion-reduce:transform-none"
          />
          <span>Back to all projects</span>
        </Link>

        <Link
          href="/#contact"
          className="inline-flex min-h-11 items-center font-medium text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Have questions or feedback? Get in touch
        </Link>
      </footer>
    </article>
  );
}
