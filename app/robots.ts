import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/config";

/**
 * Dynamic robots.txt configuration [PRD 8, Ticket T-20]
 * - Allows all public web crawlers on root /
 * - Disallows /admin/ and /api/
 * - Links to sitemap.xml
 */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
