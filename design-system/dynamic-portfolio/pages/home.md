# Home Page Overrides

> **PROJECT:** Dynamic Portfolio
> **Generated:** 2026-12-04 23:21:41
> **Page Type:** Landing / Marketing

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Decision Overrides (Final Verified Rules)

- **Pattern:** Minimal Single Column (`Hero → Featured Projects → #contact`) in a 12-column responsive grid (`max-width: 1200px`, `gap: 2rem`).
- **Hero Layout:** Asymmetric 12-col split (e.g., 7 cols text / 5 cols avatar on desktop, single column on mobile). Display `<h1>` uses `Archivo`, body uses `Space Grotesk`, natural line wrapping (no hardcoded `<br>` or mass `&nbsp;`), `priority` ONLY on LCP avatar image, conditional **Open to Work** badge, conditional **View CV** (opens new tab).
- **Style & Motion:** Minimalism & Swiss (`0px` radius, no shadows/gradients) + limited CSS/`IntersectionObserver` `Reveal` (`prefers-reduced-motion` respected).

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1200px
- **Layout:** Responsive grid

### Spacing Overrides

- No overrides — use Master spacing

### Typography Overrides

- No overrides — use Master typography

### Color Overrides

- No overrides — use Master colors

### Component Overrides

- No overrides — use Master component specs

---

## Page-Specific Components

- No unique components for this page

---

## Recommendations

- Refer to MASTER.md for all design rules
- Add specific overrides as needed for this page
