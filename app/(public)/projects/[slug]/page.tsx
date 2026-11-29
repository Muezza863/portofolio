import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ExternalLink,
  Code2,
  FileText,
  Star,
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
 * Public Project Detail Page [PRD 4.1 PUB-03, Ticket T-19, T-20]
 * - Returns 404 if slug not found or if project is draft [PRD 4.1 PUB-03]
 * - Sanitized Markdown content (no rehype-raw, no raw HTML) [PRD 6.3]
 * - Screenshot gallery with fallback alt={project.title}
 * - Action buttons: Live Demo, Source Code, Open Case Study (PDF in new tab, NO iframe embed)
 * - Single <h1> per page for accessibility and SEO
 * - Structured data (JSON-LD CreativeWork schema) [PRD 8]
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

  // Format updated date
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
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 space-y-12">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeWorkJsonLd) }}
      />
      {/* Top Navigation & Breadcrumb */}
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors group py-1"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to all projects</span>
        </Link>
      </div>

      {/* Project Header Area */}
      <header className="space-y-6 border-b border-border/60 pb-8">
        {/* Category & Status Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {project.category && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              <Layers className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{project.category}</span>
            </span>
          )}

          {project.is_featured && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-yellow-600 dark:text-yellow-400">
              <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
              <span>Featured Project</span>
            </span>
          )}

          {formattedDate && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground ml-auto">
              <Calendar className="h-3.5 w-3.5" />
              <span>Updated {formattedDate}</span>
            </span>
          )}
        </div>

        {/* Single <h1> per page [Ticket T-16/T-19 DoD] */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-[1.15]">
          {project.title}
        </h1>

        {/* Summary Lead Text */}
        {project.summary && (
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl">
            {project.summary}
          </p>
        )}

        {/* External Action Links Row [PRD 4.1 PUB-03, 6.3] */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {/* Live Demo Link */}
          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Live Demo</span>
            </a>
          )}

          {/* Source Code Link */}
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-xs font-semibold text-foreground shadow-sm hover:bg-muted transition-colors"
            >
              <Code2 className="h-4 w-4 text-muted-foreground" />
              <span>Source Code</span>
            </a>
          )}

          {/* Open Case Study PDF in New Tab (NO embed iframe) [PRD 4.1 PUB-03, 6.3] */}
          {project.pdf_url && (
            <a
              href={project.pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-xs font-semibold text-foreground shadow-sm hover:bg-muted transition-colors"
            >
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span>Open Case Study (PDF)</span>
            </a>
          )}
        </div>

        {/* Tech Stack Pills */}
        {project.tech_stack && project.tech_stack.length > 0 && (
          <div className="space-y-2 pt-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Technologies Used
            </span>
            <div className="flex flex-wrap gap-2">
              {project.tech_stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-border/70 bg-muted/40 px-3 py-1 text-xs font-medium text-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Hero Thumbnail / Banner */}
      {project.thumbnail_url && (
        <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-border/80 shadow-lg bg-muted/40">
          <Image
            src={project.thumbnail_url}
            alt={project.title}
            fill
            unoptimized
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
        </div>
      )}

      {/* Sanitized Markdown Content [PRD 4.1 PUB-03, 6.3] */}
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
        <div className="pt-6 border-t border-border/60">
          <ProjectGallery
            images={project.gallery_urls}
            projectTitle={project.title}
          />
        </div>
      )}

      {/* Footer Navigation */}
      <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-10 border-t border-border/60 text-xs">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to all projects</span>
        </Link>

        <Link
          href="/#contact"
          className="font-medium text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
        >
          Have questions or feedback? Get in touch
        </Link>
      </footer>
    </article>
  );
}
