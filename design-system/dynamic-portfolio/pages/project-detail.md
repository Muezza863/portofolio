# Project Detail Page Overrides

> **PROJECT:** Dynamic Portfolio
> **Generated:** 2026-12-04 23:21:49
> **Page Type:** Product Detail

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Decision Overrides (Final Verified Rules)

- **Effects Override:** Reject WebGL/Three.js 3D, layered shadows, and parallax in Recommendations below (violates Guardrails & Lighthouse ≥ 90). Keep Minimalism & Swiss Style (`0px` radius, clean `1px` borders, no shadows).
- **Content & Typography:** Custom sanitized Markdown `prose` styling (`react-markdown` + `rehype-sanitize`, NO `rehype-raw`), `65–75ch` measure, `overflow-x-auto` code/tables, fallback `alt` = project title, **Open Case Study (PDF)** opens in new tab (`rel="noopener noreferrer"`), and accessible lightbox modal with focus trap & restore (`T-27`).

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1200px (standard)
- **Layout:** Full-width sections, centered content
- **Sections:** Hero (Name/Role) > Project Grid (Masonry) > About/Philosophy > Contact

### Spacing Overrides

- No overrides — use Master spacing

### Typography Overrides

- No overrides — use Master typography

### Color Overrides

- **Strategy:** Neutral background (let work shine). Text: Black/White. Accent: Minimal.

### Component Overrides

- No overrides — use Master component specs

---

## Page-Specific Components

- No unique components for this page

---

## Recommendations

- Effects: WebGL/Three.js 3D, realistic shadows (layers), physics lighting, parallax (3-5 layers), smooth 3D (300-400ms)
- CTA Placement: Project Card Hover + Footer Contact
