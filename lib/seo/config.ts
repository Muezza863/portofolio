/**
 * SEO & Canonical URL Configuration [PRD 8, Ticket T-20]
 */

export function getSiteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://domain.com"
      : "http://localhost:3000");

  return url.replace(/\/+$/, "");
}

export function getCanonicalUrl(path = "/"): string {
  const baseUrl = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
}
