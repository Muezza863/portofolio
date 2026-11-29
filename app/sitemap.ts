import type { MetadataRoute } from "next";
import { getProfile, getPublishedProjectSlugs } from "@/lib/data/queries";
import { getCanonicalUrl } from "@/lib/seo/config";

/**
 * Dynamic sitemap.xml generator [PRD 8, Ticket T-20]
 * - Uses cached project slugs bertag 'projects' [PRD 4.3]
 * - ONLY published projects are included; drafts are strictly excluded [PRD 8]
 * - Sets lastModified from updated_at
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const profile = await getProfile();
  const projectSlugs = await getPublishedProjectSlugs();

  const profileLastModified = profile?.updated_at
    ? new Date(profile.updated_at)
    : new Date();

  // 1. Core static routes
  const routes: MetadataRoute.Sitemap = [
    {
      url: getCanonicalUrl("/"),
      lastModified: profileLastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: getCanonicalUrl("/projects"),
      lastModified: profileLastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  // 2. Published project pages (only status = 'published') [PRD 8]
  for (const item of projectSlugs) {
    if (item.slug && item.slug !== "_preview") {
      routes.push({
        url: getCanonicalUrl(`/projects/${item.slug}`),
        lastModified: item.updated_at ? new Date(item.updated_at) : new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return routes;
}
