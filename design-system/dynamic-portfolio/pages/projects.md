# Projects Page Overrides

> **PROJECT:** Dynamic Portfolio
> **Generated:** 2026-12-04 23:21:46
> **Page Type:** General

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Decision Overrides (Final Verified Rules)

- **Style Override:** Reject raw Brutalism instant (`0ms`) transitions in Recommendations below. Use **Minimalism & Swiss Style** (`0px` radius, no shadows, `200ms` smooth transitions, card hover border/color + `translateY(-2px)`).
- **Filtering & Behavior:** Client-side case-insensitive filtering (no `searchParams` on server to preserve ISR). Filter chips in horizontally scrollable container with `aria-pressed`, `nowrap` + ellipsis, and one atomic polite live region for result counts.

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

- Effects: No smooth transitions (instant), sharp corners (0px), bold typography (700+), visible grid, large blocks
