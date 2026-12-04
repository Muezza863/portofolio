# Admin Page Overrides

> **PROJECT:** Dynamic Portfolio
> **Generated:** 2026-12-04 23:21:56
> **Page Type:** Dashboard / Data View

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Decision Overrides (Final Verified Rules)

- **Spacing Override (Density 8/10):** `--space-xs: 2px`, `--space-sm: 4px`, `--space-md: 8px`, `--space-lg: 12px`, `--space-xl: 16px`, `--space-2xl: 24px`, `--space-3xl: 32px`.
- **Typography Override:** Use `Inter` (`next/font/google` variable font) for both headings and body via `.admin-theme`. Mobile inputs and body text `≥ 16px` (prevent iOS auto-zoom); desktop table text `14px`.
- **Style & Borders:** Minimalism & Swiss Style (`radius: 0px`, no shadows, light mode only). Interactive input/component borders MUST use `--color-muted-foreground` (`#475569`).
- **Admin Invariants:** Keep `noindex, nofollow` metadata/headers, auth guard, and accessible error summary + inline validation (`T-28`).

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1200px (standard)
- **Layout:** Full-width sections, centered content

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

- Effects: Purposeful admin feedback and restrained transitions
