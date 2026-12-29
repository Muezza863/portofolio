import type { Project } from "@/types/portfolio";

/**
 * Static Projects Catalog [PRD v2.0 Section 4.2 & 5]
 * Edit this array directly to add, update, reorder, or unpublish projects.
 *
 * Rules:
 * - `slug`: unique kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`)
 * - `status`: `"published"` (visible on site & sitemap) or `"draft"` (hidden, returns 404)
 * - Sorting order: `is_featured` desc -> `sort_order` asc -> `created_at` desc
 * - Local images: place in public/images/projects/{slug}/ -> "/images/projects/{slug}/thumb.webp"
 * - Local PDF:    place in public/docs/projects/{slug}/   -> "/docs/projects/{slug}/case-study.pdf"
 */
export const projectsData: Project[] = [
  {
    id: "static-swiss-design-system",
    title: "Minimalist Portfolio Architecture",
    slug: "minimalist-portfolio-architecture",
    summary:
      "A fast, static-first personal portfolio engineered with Swiss grid discipline, accessible UI primitives, and zero runtime database overhead.",
    content: `## Overview

This starter case study demonstrates how Markdown project write-ups are rendered across the site using \`react-markdown\` and \`rehype-sanitize\`.

## Key Highlights

- **Static Site Generation:** All public routes and case study pages are pre-rendered at build time.
- **Accessible by Default:** WCAG 2.1 AA contrast ratios, full keyboard support, and \`prefers-reduced-motion\` compliance.
- **Predictable Assets:** Images and PDF documents are managed directly under \`public/images/\` and \`public/docs/\`.

> Replace these starter entries in \`data/projects.ts\` with your real engineering projects and case studies.

## Architecture Snapshot

| Layer | Implementation |
| :--- | :--- |
| Framework | Next.js App Router + TypeScript |
| Styling | Tailwind CSS v4 + Base UI |
| Content | Local static TypeScript & Markdown |
`,
    category: "Web App",
    tech_stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    thumbnail_url: null,
    gallery_urls: [],
    pdf_url: null,
    demo_url: null,
    repo_url: null,
    is_featured: true,
    sort_order: 1,
    status: "published",
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-29T00:00:00.000Z",
  },
  {
    id: "static-cli-tooling-kit",
    title: "Developer Workflow CLI",
    slug: "developer-workflow-cli",
    summary:
      "Sample secondary project entry demonstrating client-side category & technology filtering, clean card layout, and semantic metadata.",
    content: `## Overview

Another starter entry so the public **Projects** explorer renders filtering chips immediately out of the box.

## Goals

1. Keep build artifacts deterministic and dependency-free at runtime.
2. Provide clean typographic rhythm between \`65–75ch\` reading width.
`,
    category: "CLI & Tooling",
    tech_stack: ["TypeScript", "Node.js"],
    thumbnail_url: null,
    gallery_urls: [],
    pdf_url: null,
    demo_url: null,
    repo_url: null,
    is_featured: false,
    sort_order: 2,
    status: "published",
    created_at: "2026-11-15T00:00:00.000Z",
    updated_at: "2026-12-29T00:00:00.000Z",
  },
  {
    id: "static-draft-example",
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
