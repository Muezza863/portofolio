import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/config";

/**
 * Static robots.txt configuration [PRD v2.0 Section 8]
 * - Allows web crawlers across all public routes
 * - Links to sitemap.xml
 */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
