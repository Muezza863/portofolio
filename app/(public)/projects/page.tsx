import type { Metadata } from "next";
import { getProfile, getPublishedProjects } from "@/lib/data/queries";
import { ProjectsExplorer } from "./projects-explorer";
import { getCanonicalUrl } from "@/lib/seo/config";

/**
 * Dynamic metadata for public projects directory [PRD 8, Ticket T-20]
 */
export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const fullName = profile?.full_name || "Portfolio";
  const title = `Projects | ${fullName}`;
  const description = `Explore engineering projects, web applications, open-source work, and technical case studies by ${fullName}.`;
  const canonical = getCanonicalUrl("/projects");
  const ogImageUrl = getCanonicalUrl("/opengraph-image");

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
      type: "website",
      images: [
        {
          url: ogImageUrl,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

/**
 * Public Projects Directory Page [PRD 4.1 PUB-02, Ticket T-18, T-20, T-26]
 * - Server component takes NO searchParams to preserve static ISR caching [PRD 4.1 PUB-02]
 * - Queries all published projects (tagged 'projects', ordered is_featured desc, sort_order asc, created_at desc)
 * - Client-side case-insensitive filtering for categories and technologies
 * - Minimalism & Swiss layout (max-width 1200px, single <h1>, Archivo + Space Grotesk)
 */
export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  // Extract distinct categories (case-insensitively deduplicated for display)
  const categoryMap = new Map<string, string>();
  for (const p of projects) {
    if (p.category) {
      const lower = p.category.trim().toLowerCase();
      if (!categoryMap.has(lower)) {
        categoryMap.set(lower, p.category.trim());
      }
    }
  }
  const categories = Array.from(categoryMap.values()).sort();

  // Extract distinct tech stack tags (case-insensitively deduplicated)
  const techMap = new Map<string, string>();
  for (const p of projects) {
    if (Array.isArray(p.tech_stack)) {
      for (const t of p.tech_stack) {
        if (t) {
          const lower = t.trim().toLowerCase();
          if (!techMap.has(lower)) {
            techMap.set(lower, t.trim());
          }
        }
      }
    }
  }
  const allTech = Array.from(techMap.values()).sort();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
      {/* Page Header with single <h1> */}
      <header className="space-y-3 border-b border-border pb-8 max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
          Portfolio Catalog
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
          Projects
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-[65ch]">
          A collection of web applications, open-source libraries, digital
          products, and technical case studies.
        </p>
      </header>

      {/* Interactive Explorer with Client-Side Case-Insensitive Filters */}
      <ProjectsExplorer
        projects={projects}
        categories={categories}
        allTech={allTech}
      />
    </div>
  );
}
