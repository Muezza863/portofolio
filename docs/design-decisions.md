# Design Decisions & Skill Query Log (`ui-ux-pro-max`)

Dokumen ini mencatat keputusan desain terverifikasi untuk proyek **Dynamic Personal Portfolio & Admin CMS** berdasarkan **PRD v1.1**, `SKILLS.md`, dan hasil eksekusi skill `ui-ux-pro-max` (`scripts/search.py`) pada **Fase 5 (Ticket T-21)**.

---

## 1. Status Skill & Hasil Verifikasi

Skill `ui-ux-pro-max` dijalankan dari foldernya (`scripts/search.py`) pada produk **portofolio personal**, stack **Next.js (App Router) + shadcn/ui** (dari `package.json`: `next@16.4.6`, `tailwindcss@4.3.3`, `shadcn@^4.23.1`).

**Temuan penting:** Output `--design-system` mentah **tidak dipakai apa adanya**. Palet cocok, tetapi gaya, tipografi, dan pola halaman yang dikembalikan generator tidak sesuai produk (rekruter/klien melihat portofolio profesional) dan sebagian bertabrakan dengan aturan skill sendiri maupun PRD. Setiap bagian diverifikasi per domain lalu diputuskan:

| Aspek | Output skill | Keputusan | Alasan / dasar verifikasi |
| :--- | :--- | :--- | :--- |
| Kecocokan produk | Query `"portfolio"` (domain `product`): **0 hasil**. Retry `"developer portfolio personal"`: cocok **Portfolio/Personal** (primary: *Motion-Driven + Minimalism & Swiss Style*; secondary: Brutalism, Aurora UI; pola: Storytelling-Driven). | **Diterima** (setelah retry) | Retry sekali sesuai aturan; tipe produk terverifikasi. |
| Palet warna | Portfolio/Personal: monokrom + aksen biru (`--domain color`, juga muncul di `--design-system`). | **Diterima** | Cocok produk; mode terang didukung. Kontras dihitung (lihat bagian 2). |
| Gaya visual | `--design-system` memilih **Brutalism** (efek: *"No smooth transitions (instant), sharp corners 0px, bold 700+"*). | **Ditolak** | Transisi instan (0 ms) bertentangan dengan anti-pattern skill "instant state changes" (Touch & Interaction). Dipilih **Minimalism & Swiss Style** (primary pada baris produk) + **Motion-Driven versi terbatas** (reveal via Intersection Observer; tanpa parallax). |
| Pola halaman | **Scroll-Triggered Storytelling** (bab: problem → journey → solution → climax). | **Diadaptasi** | Struktur "masalah/solusi" tidak relevan untuk portofolio. Dipakai prinsipnya (narasi tetap utuh tanpa efek scroll, tampil final saat reduced-motion), dengan bagian: Hero → Featured Projects → Contact. Rujukan struktur: pola `Minimal Single Column`. |
| Tipografi | **Caveat / Quicksand** (tulisan tangan, santai). | **Ditolak** | Mood tidak cocok untuk audiens profesional. Publik: **Archivo (heading) + Space Grotesk (body)** (pairing *Minimalist Portfolio*). Admin: **Inter** (pairing *Minimal Swiss*). |
| Motion | Snippet GSAP *Stagger List* (300–450 ms, `back.out(1.4)`, stagger 0,06 s). | **Diadaptasi ke CSS** | GSAP tidak dipakai (performa/Lighthouse ≥ 90; lihat Pagar Pembatas). Durasi 300–450 ms dipertahankan; stagger diubah ke 30–50 ms (aturan `stagger-sequence`); easing `ease-out` tanpa overshoot `[ASUMSI]`. |
| Dark mode | Palet/gaya menyebut dark didukung; shadcn: "Support dark mode". | **Ditolak** | Dark mode di luar ruang lingkup (`PRD 1.3`). |
| Dial | `variance 6`, `motion 5`, `density 4` (publik); `density 8` sebagai acuan admin. | **Diterima** | Skala spasi diambil dari output `--tokens css` (bagian 2). |

Catatan `[ASUMSI]`/`[VERIFIKASI]`:
- Font mono untuk label teknis memakai *system monospace stack* (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`).
- Tailwind terpasang versi **v4.3.3** (`package.json`) memakai `@import "tailwindcss";` dan `@theme inline` di `app/globals.css`.
- `Archivo`, `Space Grotesk`, dan `Inter` terverifikasi tersedia sebagai **variable fonts** di `next/font/google` (`node_modules/next/dist/compiled/@next/font/dist/google/font-data.json`).

---

## 2. Token Terverifikasi (Tema Terang Saja)

### Warna (palet Portfolio/Personal)

| Token | Nilai | Catatan kontras (dihitung) |
| :--- | :--- | :--- |
| `--color-background` | `#FAFAFA` | |
| `--color-foreground` | `#09090B` | 19,06:1 di atas background |
| `--color-card` / `--color-card-foreground` | `#FFFFFF` / `#09090B` | 19,90:1 |
| `--color-primary` / `--color-on-primary` | `#18181B` / `#FFFFFF` | 17,72:1 |
| `--color-secondary` / `--color-on-secondary` | `#3F3F46` / `#FFFFFF` | 10,44:1 |
| `--color-accent` / `--color-on-accent` | `#2563EB` / `#FFFFFF` | 5,17:1 (tombol); teks aksen di background 4,95:1 |
| `--color-muted` / `--color-muted-foreground` | `#E8ECF0` / `#475569` | teks muted: 7,26:1 (background), 6,38:1 (di atas muted) |
| `--color-border` | `#E4E4E7` | **1,22:1 → hanya pemisah dekoratif** |
| `--color-destructive` / `--color-on-destructive` | `#DC2626` / `#FFFFFF` | 4,83:1; teks destruktif di background 4,63:1 |
| `--color-ring` | `#18181B` | 16,97:1 |

Aturan turunan: **border input/komponen interaktif** tidak boleh memakai `--color-border` (`1,22:1`, di bawah `3:1`). Token `--input` di `:root` diatur ke `#475569` (`--muted-foreground`, `7,26:1`). Status Draft/Published/Featured wajib memadukan teks + ikon (bukan warna saja).

### Spasi (kelipatan 4/8, hasil dial `--density`)

| Token | Publik (`density 4`) | Admin (`density 8`, `.admin-theme`) |
| :--- | :--- | :--- |
| `--space-xs` | `4px` | `2px` |
| `--space-sm` | `8px` | `4px` |
| `--space-md` | `16px` | `8px` |
| `--space-lg` | `24px` | `12px` |
| `--space-xl` | `32px` | `16px` |
| `--space-2xl` | `48px` | `24px` |
| `--space-3xl` | `64px` | `32px` |

---

## 3. Pagar Pembatas (Guardrails)

Fase 5 **hanya mengubah tampilan, interaksi, dan gerak**; tidak boleh mengubah perilaku yang diputuskan PRD.

| Pagar | Alasan |
| :--- | :--- |
| **Tidak ada dark mode.** Token gelap dari skill diabaikan. | `PRD 1.3` |
| Tidak ada analitik, i18n, formulir kontak, editor WYSIWYG, drag-and-drop pengurutan proyek. | `PRD 1.3` |
| Halaman publik tetap statis/ISR: dilarang `cookies()`, `headers()`, `searchParams` server demi efek visual. Komponen server secara default; **client island** hanya untuk bagian interaktif (`Reveal`, filter, menu mobile). | `PRD 4.3`; panduan stack `nextjs` skill |
| Tidak memakai GSAP/SplitText; pola dari skill diterjemahkan ke CSS + `IntersectionObserver`. | Lighthouse ≥ 90 (`PRD 7.1`) |
| Tidak ada parallax. | Aturan skill: parallax hanya sparing dan tidak diperlukan MVP |
| Filter proyek tetap sisi klien; PDF tetap tombol **Open** tab baru. | `PUB-02`, `PRD 0 #8` |
| `alt` gambar tetap fallback judul proyek. | `PRD 7.3`, `11 #4` |
| UI dalam **English**; tidak ada RTL (`--rtl` tidak dipakai). | Header PRD |
| Ikon SVG `lucide-react` (bukan emoji). | Aturan skill (Style Selection) |
| `references/pro-rules.md` ditujukan untuk UI native/mobile; hanya bagian relevan (aksesibilitas, kontras, umpan balik) yang diambil. | Cakupan skill |

---

## 4. Log Query Skill Terverifikasi (Ticket T-21)

Status: `✓` cocok · `~` cocok sebagian · `✗` tidak cocok/ditolak · `0` = nol hasil.

| Ticket | Query (mode / flag) | Hasil teratas | Status | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| T-21 | `"developer portfolio personal showcase projects"` (`--design-system --persist --preview --tokens css -p "Dynamic Portfolio" --variance 6 --motion 5 --density 4`) | Pola Scroll-Triggered Storytelling; gaya Brutalism; font Caveat/Quicksand; palet monokrom+biru | `~` (palet `✓`; gaya/font/pola dioverride di `MASTER.md`) | Persist `MASTER.md`, `tokens.json`, `tokens.css`, `preview.html` |
| T-21 | `"developer portfolio personal showcase projects"` (`--design-system --persist --page home|projects|project-detail` `--density 4` dan `--page admin --density 8`) | Page overrides + skala spasi density 8 (`2px..32px`) | `✓` | `pages/*.md` + `.admin-theme` |
| T-21 | `"developer portfolio personal"` (`--domain product`) | `Portfolio/Personal` (Motion-Driven + Minimalism & Swiss Style) | `✓` | Konfirmasi tipe produk |
| T-21 | `"portfolio creative personal"` (`--domain color`) | `Portfolio/Personal`: monokrom + aksen `#2563EB` | `✓` | Palet di `app/globals.css` |
| T-21 | `"minimalism swiss style"` (`--domain style`) | Minimalism & Swiss Style (`0px` radius, tanpa bayangan, grid 12 kolom, hover 200–250 ms) | `✓` | Gaya utama |
| T-21 | `"minimal swiss clean portfolio"` (`--domain typography`) | Minimalist Portfolio: `Archivo` + `Space Grotesk`; Flat Design: `Inter` | `✓` | Font publik dan admin |
| T-21 | `"portfolio static images fonts"` (`--stack nextjs`) | Gunakan `next/font` dengan variable fonts (tanpa external link) | `✓` | `app/layout.tsx` & `app/admin/layout.tsx` |
| T-21 | `"theme tokens css variables"` (`--stack shadcn`) | Variabel semantik di `globals.css` + `@theme inline` (bagian `.dark` ditolak sesuai PRD 1.3) | `~` | `app/globals.css` |
| T-22 | `"icon button accessible label"` & `"decorative icon aria hidden"` (`--domain icons`) | `icon-context-accessibility`: dekoratif pakai `aria-hidden="true"`, tombol ikon wajib `aria-label`, toggle pakai `aria-pressed`/`aria-expanded` (ikon memakai `lucide-react` yang sudah terpasang sesuai Guardrails) | `~` | `components/ui/{button,badge,chip,dialog,toast}.tsx` |
| T-22 | `"dialog button variants"` (`--stack shadcn`) | Pakai varian `cva` & ukuran konsisten (hindari kelas kondisional inline) | `✓` | Seluruh komponen di `components/ui/` |
| T-22 | `"focus not obscured"` (`--domain ux`) | `scroll-padding-top` untuk navbar sticky + fokus terlihat (catatan: Enhanced AAA tidak diklaim sebagai syarat AA) | `✓` | `app/globals.css` & focus ring `components/ui/*` |
| T-23 | `"reduced motion preference"` (`--domain ux`) | `Reduced Motion` (`@media (prefers-reduced-motion: reduce)`) + `Excessive Motion` | `✓` | `app/globals.css` & `components/motion/reveal.tsx` |
| T-23 | `"rapid chip animation interrupted"` (`--domain ux`) | `Cancellable State Transitions` (jangan bergantung `transitionend`/`animationend`, langsung tetapkan state akhir) | `✓` | `components/ui/chip.tsx` |
| T-23 | `"scroll reveal stagger"` (`--domain gsap`) | GSAP SplitText Stagger (ditolak per Guardrails — tidak memakai GSAP) | `✗` | Diganti CSS `--motion-*` + island `Reveal` (`IntersectionObserver`) |
| T-23 | `"client components boundary server"` (`--stack nextjs`) | Server Components default; dorong `'use client'` ke leaf island sekecil mungkin | `✓` | `components/motion/reveal.tsx` |
| T-24 | `"skip link keyboard"` (`--domain ux`) | `Skip Links` & `Keyboard Navigation` (tab order sinkron, skip link pada halaman bernavigasi) | `✓` | `app/(public)/layout.tsx` (`tabIndex={-1}` pada `<main>`) |
| T-24 | `"mobile navigation menu"` (`--domain ux`) | `Back Button` & `Sticky Navigation` (jangan merusak riwayat Back; kompensasi sticky nav) | `✓` | `components/public/public-nav.tsx` & `scroll-padding-top` |
| T-24 | `"hamburger menu overlay"` (`--domain ux`) | 0 hasil — fallback ke aturan prioritas skill (Esc/klik luar menutup menu, fokus kembali ke pemicu, area sentuh 44 px, ≤ 5 item) | `0` | `components/public/public-nav.tsx` |
| T-25 | `"hero social-proof"` (`--domain landing`) | Hero + Testimonials + CTA (ditolak: tidak ada testimoni di MVP) | `✗` | Ditolak sesuai PRD 1.3 |
| T-25 | `"minimal direct hero cta"` (`--domain landing`) | `Minimal Single Column` (`Hero -> Featured Projects -> #contact`) | `✓` | `app/(public)/page.tsx` |
| T-25 | `"orphan heading line balance"` (`--domain ux`) | `Heading Line Balance` (batasi measure + `text-wrap: balance`, tanpa `<br>`/`&nbsp;` massal) | `✓` | `app/(public)/page.tsx` (`max-w-[20ch] [text-wrap:balance]`) |
| T-25 | `"image dimensions aspect ratio cls"` (`--domain ux`) | `Image Optimization` & `Image Scaling` (cadangkan ruang rasio kontainer) | `~` | `app/(public)/page.tsx` & `components/public/project-card.tsx` |
| T-25 | `"image priority lcp"` (`--stack nextjs`) | `priority` **hanya** pada gambar LCP hero (`avatar_url`) | `✓` | `app/(public)/page.tsx` |
| T-26 | `"badge chip label wraps"` (`--domain ux`) | `Compact Label Overflow` (chip `nowrap` dengan label `min-w-0 truncate`, teks penuh tersedia untuk keyboard/sentuh) | `✓` | `components/ui/chip.tsx` & `app/(public)/projects/projects-explorer.tsx` |
| T-26 | `"live badge count screen reader"` (`--domain ux`) | `Contextual Live Badge Updates` (satu `<p role="status" aria-live="polite" aria-atomic="true">` bermakna, bukan angka telanjang) | `✓` | `app/(public)/projects/projects-explorer.tsx` |
| T-26 | `"chip badge overflow nowrap"` (`--stack html-tailwind`) | Kontainer scroll horizontal `flex-nowrap overflow-x-auto` + `min-w-0 whitespace-nowrap truncate` | `✓` | `app/(public)/projects/projects-explorer.tsx` |
| T-27 | `"readable line length prose"` (`--domain ux`) | `Line Length` (`65–75` karakter), `Readable Font Size` (`≥ 16px`), `Line Height` (`1.5–1.75`) | `✓` | `components/public/markdown-content.tsx` (`max-w-[72ch]`) |
| T-27 | `"dialog focus trap restore"` (`--domain ux`) | `Modal Dialog Focus` (fokus masuk dialog, Tab terkunci, `Esc` menutup, fokus kembali ke pemicu) | `✓` | `components/public/project-gallery.tsx` (Base UI `Dialog` + `finalFocus`) |
| T-28 | `"error summary validation"` (`--domain ux`) | `Focusable Error Summary` (`role="alert" tabindex="-1"` fokus pindah ke atas saat submit gagal, anchor `#field-id`, inline error via `aria-describedby`) & `Preserve Input After Failed Submit` | `✓` | `app/admin/login/login-form.tsx`, `app/admin/projects/project-form.tsx`, `app/admin/profile/profile-form.tsx` |
| T-28 | `"accessible authentication"` (`--domain ux`) | `Accessible Authentication (Minimum)` (mendukung `autocomplete="email"` & `"current-password"`, paste diizinkan, tanpa tes kognitif) | `✓` | `app/admin/login/page.tsx`, `app/admin/login/login-form.tsx` |
| T-28 | `"dragging movements"` (`--domain ux`) | `Dragging Movements` (tombol non-drag keyboard/single-pointer `Select Image`/`Select Images`/`Select PDF` & tombol reorder galeri 44x44px) | `✓` | `components/admin/image-uploader.tsx`, `components/admin/gallery-uploader.tsx`, `components/admin/pdf-uploader.tsx` |
| T-29 | `"empty state error recovery"` (`--domain ux`) | `Error Recovery` & `Empty States` (setiap error/empty state memiliki judul, penjelasan English non-teknis, dan jalur pemulihan jelas; validasi form hanya saat submit/perubahan terarah) | `~` | `app/not-found.tsx`, `components/ui/route-error.tsx`, `app/{error,(public)/error,admin/error}.tsx`, `loading.tsx` |
| T-30 | `"color contrast accessible pairs"` (`--domain ux`) | `Color Contrast` (teks normal ≥ 4,5:1, batas UI ≥ 3:1) & `Color Only` (status selalu memadukan teks + ikon) | `✓` | `app/globals.css`, `app/{icon,apple-icon}.tsx`, `app/(public)/opengraph-image.tsx`, perbaikan kontras alert admin |

---

## 5. Catatan Audit QA UI & Aksesibilitas (Ticket T-30)

Audit dilakukan berurutan sesuai prioritas `ui-ux-pro-max` terhadap codebase final Fase 5:

1. **Aksesibilitas & Kontras Warna (terukur):**
   - Pasangan inti terukur memenuhi WCAG 2.1 AA (`≥ 4,5:1` teks normal, `≥ 3:1` border interaktif): `--foreground` vs `--background` (`19.06:1`), `--foreground` vs `--card` (`19.90:1`), `--primary-foreground` vs `--primary` (`17.72:1`), `--secondary-foreground` vs `--secondary` (`10.44:1`), `--accent-foreground` vs `--accent` (`5.17:1`), `--accent` vs `--background` (`4.95:1`) & `--card` (`5.17:1`), `--muted-foreground` vs `--background` (`7.26:1`) / `--card` (`7.58:1`) / `--muted` (`6.38:1`), `--input` vs `--background` (`7.26:1`).
   - **Temuan & Perbaikan (Ditutup):**
     - Banner error berbasis `bg-destructive/5` atau `/10` menurunkan kontras `#DC2626` di atas `#FFFFFF` menjadi `4.47:1` (di bawah `4,5:1`); diubah ke `bg-card` dengan border `border-destructive` sehingga rasio kontras kembali ke **`4.83:1`**.
     - Kelas status admin `success`/`warning` sebelumnya belum terpetakan di `@theme inline` [app/globals.css](file:///c:/laragon/www/project/Portofolio/Portofolio/app/globals.css); ditambahkan `--success` (`#166534`: `7.13:1` di `--card`, `6.14:1` di tint 10%) dan `--warning` (`#92400E`: `7.09:1` di `--card`, `6.08:1` di tint 10%).
     - Hierarki heading di [projects-explorer.tsx](file:///c:/laragon/www/project/Portofolio/Portofolio/app/(public)/projects/projects-explorer.tsx) melompati `<h2>` langsung ke `<h3>` pada kartu proyek; ditambahkan `<h2 className="sr-only">Project catalog</h2>` agar outline berurutan `h1 → h2 → h3`.
     - Seluruh 25+ tautan eksternal (`target="_blank"`) terverifikasi memakai `rel="noopener noreferrer"`; nol kelas `dark:*` pada UI; nol pengumuman status hanya-warna (semua memakai teks + ikon); skip link & `scroll-padding-top: 4.5rem` menjaga fokus tidak tertutup navbar sticky (catatan: *Focus Not Obscured Enhanced* AAA tidak diklaim sebagai syarat AA).
2. **Sentuh & Interaksi:**
   - Seluruh tombol, trigger tab/chip/dialog, kontrol galeri/uploader, dan aksi tabel/kartu memakai tinggi/ukuran minimum `44×44 px` (`h-11` / `min-h-11` / `size="icon"`) dengan jarak antar elemen `>= 8 px` (`gap-2`/`gap-3`), serta status loading eksplisit pada tombol submit/logout/delete.
3. **Performa & Media (`next/image`):**
   - `priority` terverifikasi **hanya** pada gambar LCP hero di beranda dan banner utama detail proyek (tidak pernah pada daftar `ProjectCard`); wadah gambar menggunakan rasio tetap (`aspect-video`, `aspect-square`) guna mencegah layout shift (CLS).
4. **Brand Assets & OG Image:**
   - Dibuat `app/icon.tsx` (`32×32`) dan `app/apple-icon.tsx` (`180×180`), serta diperbarui [opengraph-image.tsx](file:///c:/laragon/www/project/Portofolio/Portofolio/app/(public)/opengraph-image.tsx) (`1200×630`) dari latar gelap menjadi tema terang Minimalism & Swiss sesuai token terverifikasi.
5. **Layout & Gerak:**
   - Kontainer utama `max-w-[1200px]` dengan chip filter horizontal `overflow-x-auto` dan tabel/kode markdown terkandung di overflow internal kontainer. `@media (prefers-reduced-motion: reduce)` menonaktifkan gerak non-esensial dan menampilkan state akhir `[data-reveal]` secara langsung; `FilterChip` menetapkan state sinkron tanpa bergantung `transitionend`.

---

## 6. Transisi ke Arsitektur Statis Murni (PRD v2.0)

Mengikuti pembaruan [PRD_Portfolio_v2.0.md](file:///c:/laragon/www/project/Portofolio/Portofolio/PRD_Portfolio_v2.0.md):
- Seluruh halaman, komponen, routing proxy, env, dan dependensi Admin CMS + Supabase dihapus (`app/admin/`, `components/admin/`, `lib/supabase/`, `lib/storage/`, `proxy.ts`, `@supabase/ssr`, `@supabase/supabase-js`).
- Scope CSS `.admin-theme` dan `design-system/dynamic-portfolio/pages/admin.md` dihapus; situs mempertahankan penuh sistem desain publik **Minimalism & Swiss Style** (tema terang, `Archivo` + `Space Grotesk`, `0px` radius, kontras terukur WCAG AA, serta UI state `404`/`error`/`loading`).
- Data profil dan proyek kini bersumber statis dari `data/profile.ts` dan `data/projects.ts`, sedangkan aset gambar dan dokumen PDF dikelola manual pada direktori `public/images/` dan `public/docs/`.

---

## 7. Penambahan Dark Mode sebagai Default (PRD v2.0 + User Request)

- **Default Theme:** `<html>` menerapkan kelas `.dark` secara default dengan skrip inisialisasi sinkron di `app/layout.tsx` (`localStorage.getItem('theme')`) untuk mencegah FOUC saat memuat halaman, serta komponen aksesibel [theme-toggle.tsx](file:///c:/laragon/www/project/Portofolio/Portofolio/components/public/theme-toggle.tsx) (`44×44 px`, `aria-pressed`, `aria-label`) di [public-nav.tsx](file:///c:/laragon/www/project/Portofolio/Portofolio/components/public/public-nav.tsx).
- **Token Dark Mode Terukur (`.dark` di `app/globals.css`):**
  - `--background: #09090B`, `--foreground: #FAFAFA` (`19.06:1`), `--card: #121215` (`17.91:1`)
  - `--primary: #FAFAFA`, `--primary-foreground: #09090B` (`19.06:1`)
  - `--secondary: #27272A`, `--secondary-foreground: #FAFAFA` (`14.27:1`)
  - `--muted: #1E1E24`, `--muted-foreground: #A1A1AA` (`7.76:1` di background, `7.30:1` di card, `6.47:1` di muted)
  - `--accent: #3B82F6`, `--accent-foreground: #09090B` (`5.08:1` teks di card, `5.41:1` teks tombol)
  - `--destructive: #F87171`, `--destructive-foreground: #09090B` (`6.76:1` di card, `7.19:1` teks tombol)
  - `--input: #71717A` (`3.87:1` di card `≥ 3:1`), `--border: #27272A` (pemisah dekoratif).
- **OG Image:** [opengraph-image.tsx](file:///c:/laragon/www/project/Portofolio/Portofolio/app/(public)/opengraph-image.tsx) disesuaikan ke palet Dark Mode default (`#09090B` / `#121215` / `#3B82F6` / `#FAFAFA`).
