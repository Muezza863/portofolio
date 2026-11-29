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
 * Public Projects Directory Page [PRD 4.1 PUB-02, Ticket T-18, T-20]
 * - Server component takes NO searchParams to preserve static ISR caching [PRD 4.1 PUB-02]
 * - Queries all published projects (tagged 'projects')
 * - Client-side case-insensitive filtering for categories and technologies
 * - Single <h1> per page for accessibility and SEO
 */
export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  // Extract distinct categories (case-insensitively deduplicated for display)
  const categoryMap = new Map<string, string>(); // lower -> canonical display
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
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
      {/* Page Header with single <h1> */}
      <div className="space-y-3 max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
          Portfolio Catalog
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
          Projects
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          A collection of web applications, open-source libraries, digital
          products, and case studies I&apos;ve designed and developed.
        </p>
      </div>

      {/* Interactive Explorer with Client-Side Filters */}
      <ProjectsExplorer
        projects={projects}
        categories={categories}
        allTech={allTech}
      />
    </div>
  );
}
