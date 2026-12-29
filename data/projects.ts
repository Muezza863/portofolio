import type { Project } from "@/types/portfolio";

/**
 * Static Projects Catalog [PRD v2.0 Section 4.2 & 5]
 * Edit this array directly to add, update, reorder, or unpublish projects.
 *
 * Rules:
 * - `slug`: unique kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`)
 * - `status`: `"published"` (visible on site & sitemap) or `"draft"` (hidden, returns 404)
 * - Sorting order: `is_featured` desc -> `sort_order` asc -> `created_at` desc
 */
export const projectsData: Project[] = [
  {
    id: "proj-01-luxora-watches",
    title: "Luxora Watches",
    slug: "luxora-watches",
    summary:
      "E-Commerce Website & UI/UX Design crafted for luxury timepieces with editorial product storytelling.",
    content: `## Overview

Luxora Watches is a luxury e-commerce showcase designed around high-contrast dark editorial presentation and tactile product browsing.

## Highlights

- Editorial hero framing with restrained gold-accented call-to-actions.
- Fast static catalog filtering and responsive product detail views.
`,
    category: "E-Commerce Website",
    tech_stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    thumbnail_url: null,
    gallery_urls: [],
    pdf_url: null,
    demo_url: null,
    repo_url: null,
    is_featured: true,
    sort_order: 1,
    status: "published",
    created_at: "2026-12-15T00:00:00.000Z",
    updated_at: "2026-12-29T00:00:00.000Z",
  },
  {
    id: "proj-02-interior-studio",
    title: "Interior Studio",
    slug: "interior-studio",
    summary:
      "Corporate Website & Web Design highlighting architectural spaces, tactile materials, and studio portfolio.",
    content: `## Overview

A refined architectural and interior design studio website built with balanced whitespace, modular grid rhythm, and crisp typography.
`,
    category: "Corporate Website",
    tech_stack: ["React", "TypeScript", "Figma"],
    thumbnail_url: null,
    gallery_urls: [],
    pdf_url: null,
    demo_url: null,
    repo_url: null,
    is_featured: true,
    sort_order: 2,
    status: "published",
    created_at: "2026-12-10T00:00:00.000Z",
    updated_at: "2026-12-29T00:00:00.000Z",
  },
  {
    id: "proj-03-fitzone-gym",
    title: "FitZone Gym",
    slug: "fitzone-gym",
    summary:
      "High-impact Landing Page & UI/UX Design engineered for performance coaching and membership conversion.",
    content: `## Overview

A bold performance-focused landing experience combining strong condensed headlines with clear membership plans and coach profiles.
`,
    category: "Landing Page",
    tech_stack: ["Next.js", "Tailwind CSS", "UI/UX Design"],
    thumbnail_url: null,
    gallery_urls: [],
    pdf_url: null,
    demo_url: null,
    repo_url: null,
    is_featured: true,
    sort_order: 3,
    status: "published",
    created_at: "2026-12-05T00:00:00.000Z",
    updated_at: "2026-12-29T00:00:00.000Z",
  },
  {
    id: "proj-04-cafe-aurora",
    title: "Café Aurora",
    slug: "cafe-aurora",
    summary:
      "Restaurant Website & Web Design blending warm culinary photography with streamlined menu & reservation flows.",
    content: `## Overview

Warm artisan café and dining website featuring curated seasonal menus, story-driven visuals, and mobile-first navigation.
`,
    category: "Restaurant Website",
    tech_stack: ["Next.js", "TypeScript", "Web Design"],
    thumbnail_url: null,
    gallery_urls: [],
    pdf_url: null,
    demo_url: null,
    repo_url: null,
    is_featured: true,
    sort_order: 4,
    status: "published",
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-29T00:00:00.000Z",
  },
  {
    id: "proj-draft-example",
    title: "Work-in-Progress Draft Example",
    slug: "draft-project-example",
    summary:
      "Draft entries are excluded from listings, sitemap.xml, and return 404 when visited directly.",
    content: "Internal draft notes.",
    category: "Experiment",
    tech_stack: ["Next.js"],
    thumbnail_url: null,
    gallery_urls: [],
    pdf_url: null,
    demo_url: null,
    repo_url: null,
    is_featured: false,
    sort_order: 99,
    status: "draft",
    created_at: "2026-11-01T00:00:00.000Z",
    updated_at: "2026-12-29T00:00:00.000Z",
  },
];
