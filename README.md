# Static Personal Portfolio

A minimalist Swiss-grid personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Base UI**. Content and PDF documents are maintained manually in the repository with zero runtime backend or database dependencies.

## Editing Content & Documents Manually

1. **Profile & Contact Info:** Edit `data/profile.ts` (`full_name`, `headline`, `bio`, `contact_email`, `open_to_work`, `social_links`, `avatar_url`, `cv_pdf_url`).
2. **Projects & Case Studies:** Edit `data/projects.ts`.
   - Set `status: "published"` for public projects, or `status: "draft"` to exclude from listings, sitemap, and return `404`.
   - Write Markdown details inside `content` (sanitized automatically with `rehype-sanitize`).
3. **Images & PDFs:**
   - Profile avatar: `public/images/profile/` (e.g. reference `/images/profile/avatar.webp`)
   - Profile CV PDF: `public/docs/profile/` (e.g. reference `/docs/profile/cv.pdf`)
   - Project thumbnails & gallery: `public/images/projects/<slug>/`
   - Project case study PDF: `public/docs/projects/<slug>/`

## Local Development & Verification

```bash
npm run dev
npx tsc --noEmit
npm run lint
npm run build
```

Configure `NEXT_PUBLIC_SITE_URL` in `.env` for canonical URLs, `sitemap.xml`, and `robots.txt` in production.
