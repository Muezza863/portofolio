# Product Requirements Document (PRD): Website Portofolio Statis

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Proyek** | Static Personal Portfolio Website |
| **Versi** | 2.0 (Static-Only Pivot dari v1.1) |
| **Status** | Siap diterapkan (arsitektur diubah dari dinamis + CMS menjadi statis murni) |
| **Tech Stack Utama** | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui + Base UI |
| **Arsitektur Domain** | Domain Tunggal Publik (`domain.com`) — tanpa subdomain admin maupun backend |
| **Bahasa** | Konten situs publik: **English**. Dokumen ini: Indonesia. |

---

## 0. Catatan Perubahan dari v1.1 ke v2.0 (Static-Only)

| # | Perubahan | Alasan |
| :--- | :--- | :--- |
| 1 | **Menghapus seluruh fitur Admin CMS** (`admin.domain.com`, `app/admin/`, login, form CRUD, tabel admin, uploader). | Pemilik memilih pembaruan konten dan dokumen dilakukan secara manual langsung di repositori tanpa panel admin web. |
| 2 | **Menghapus seluruh Backend, Database, Auth & Cloud Storage** (Supabase PostgreSQL, Auth, Storage, `@supabase/ssr`, `is_admin()`, RLS, Server Actions mutasi). | Website dibuat **statis murni** sehingga tidak membutuhkan database runtime, cookie sesi, maupun pemeliharaan server backend. |
| 3 | **Menghapus `middleware.ts` / `proxy.ts`** pemisah host admin dan seluruh environment variable Supabase / admin host. | Hanya ada satu situs publik (`domain.com`); tidak ada rute terproteksi yang perlu di-rewrite atau dicek sesinya. |
| 4 | **Pengelolaan konten & dokumen secara manual** lewat modul data lokal bertipe TypeScript/Markdown dan aset statis di folder `public/`. | Penambahan proyek, perubahan profil, serta penggantian PDF (CV / studi kasus) dan gambar cukup dilakukan via update file manual + re-deploy. |
| 5 | **Mengganti ISR/Cache Tag runtime menjadi Static Generation saat build time** (`generateStaticParams` untuk halaman detail). | Tanpa database dinamis, seluruh halaman dapat dibangun menjadi halaman statis saat `next build` tanpa mekanisme revalidasi tag maupun cron anti-pause. |
| 6 | **Mempertahankan penuh standar UI/UX, Desain Sistem & SEO** (Minimalism & Swiss Style, tema terang, `Archivo` + `Space Grotesk`, WCAG AA, `react-markdown` + `rehype-sanitize`, OG image, JSON-LD). | Aset visual, komponen publik, aksesibilitas, dan SEO yang sudah dirancang tetap dipertahankan pada situs statis final. |

---

## 1. Ringkasan Eksekutif & Tujuan Produk

### 1.1 Latar Belakang
Kebutuhan pengelolaan portofolio personal kini disederhanakan agar website berjalan **sepenuhnya statis** tanpa ketergantungan pada database, sistem autentikasi, cloud storage, maupun antarmuka admin. Seluruh data profil, proyek, studi kasus, gambar, dan dokumen PDF (CV maupun studi kasus) diperbarui langsung oleh pemilik secara manual melalui berkas lokal di repositori, lalu dipublikasikan lewat proses *build* dan *deploy*.

### 1.2 Tujuan Utama
1. **Performa & Keandalan Maksimal:** seluruh halaman publik disajikan secara statis (*Static Site Generation*) tanpa latensi query database atau risiko server/database *pause*.
2. **Nol Kompleksitas Backend:** tanpa login, tanpa sesi, tanpa kebijakan RLS, dan tanpa pemeliharaan layanan pihak ketiga untuk data maupun file.
3. **Pembaruan Manual Terstruktur:** struktur data TypeScript/Markdown dan direktori `public/` yang jelas untuk memperbarui profil, proyek, gambar, dan file PDF dengan aman.
4. **SEO, Aksesibilitas & Kualitas Visual Tinggi:** mempertahankan desain Minimalism & Swiss Style, keterbacaan tipografi, metadata lengkap, dan skor Lighthouse tinggi.

### 1.3 Di Luar Ruang Lingkup (Out of Scope)
- Halaman admin, CMS web, dashboard pengelolaan, maupun editor WYSIWYG/Markdown berbasis browser.
- Autentikasi pengguna, login/register, API backend, Server Actions mutasi, dan database (PostgreSQL/Supabase/sejenisnya).
- Upload gambar/PDF via antarmuka web dan penyimpanan cloud terpisah.
- Formulir kontak server-side, tabel pesan, captcha (kontak hanya `mailto:`).
- Multibahasa (i18n).
- Analitik.
- Drag-and-drop pengurutan proyek secara interaktif (urutan ditentukan lewat nilai `sort_order` di data manual).

---

## 2. Arsitektur Sistem & Tech Stack

Satu repositori Next.js (App Router) statis yang dapat di-deploy di **Vercel** atau penyedia static hosting standar pada satu domain publik (`domain.com`).

* **Framework:** Next.js (App Router) + TypeScript.
* **Styling & UI:** Tailwind CSS + shadcn/ui + Base UI (`cva`).
* **Sumber Konten & Aset:** Berkas data lokal (TypeScript/Markdown) + folder statis `public/` di repositori Git.
* **Markdown:** `react-markdown` + `rehype-sanitize` (tanpa `rehype-raw`).
* **Hosting:** Vercel (satu project, satu domain utama `domain.com`) atau static host setara.

### 2.1 Struktur Folder & Routing

```text
app/
  (public)/                    # route group publik, URL tanpa prefix
    page.tsx                   # / (beranda statis)
    projects/page.tsx          # /projects (katalog & filter sisi klien)
    projects/[slug]/page.tsx   # /projects/:slug (SSG via generateStaticParams)
    opengraph-image.tsx        # gambar OG fallback (next/og)
    not-found.tsx              # re-export custom 404 publik
    error.tsx / loading.tsx
  icon.tsx / apple-icon.tsx    # brand icons (next/og)
  not-found.tsx                # custom 404 root
  error.tsx
  sitemap.ts                   # sitemap.xml statis
  robots.ts                    # robots.txt statis
data/ (atau content/)          # sumber kebenaran manual: profile & projects
public/
  images/                      # gambar lokal (avatar, thumbnail, galeri)
  docs/                        # dokumen PDF lokal (CV, case study)
```

> **Catatan Arsitektur:** Tidak terdapat folder `app/admin/`, tidak ada API route mutasi, dan tidak ada `middleware.ts` / `proxy.ts` pemisah domain admin.

### 2.2 Pengembangan Lokal
Jalankan server pengembangan Next.js secara lokal hanya di `http://localhost:3000`. Pemilik mengedit data di `data/` dan menaruh file media/PDF ke `public/`, lalu memverifikasi tampilan dan menjalankan build secara lokal sebelum deploy.

### 2.3 Environment Variables

| Variabel | Keterangan |
| :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `https://domain.com` (dipakai untuk `metadataBase`, canonical, `sitemap.xml`, `robots.txt`, dan JSON-LD). Opsional di dev dengan fallback `http://localhost:3000`. |

Tidak ada kunci API rahasia, kredensial database, maupun `service_role` di repositori maupun lingkungan deploy.

---

## 3. Target Pengguna & Alur Pembaruan

| Peran | Akses / Alat | Kapabilitas |
| :--- | :--- | :--- |
| **Pengunjung Publik** | Browser ke `domain.com` | Melihat profil, daftar & detail proyek (status `published`), menyaring proyek di sisi klien, membuka dokumen PDF (`CV` / `Case Study`) di tab baru, dan menghubungi pemilik via `mailto:`. |
| **Pemilik Situs (Maintainer)** | Editor lokal & Git | Memperbarui data profil, menambah/mengedit proyek & Markdown, menaruh/mengganti file gambar serta PDF secara manual di `public/`, lalu mem-build dan me-deploy ulang. |

---

## 4. Kebutuhan Fungsional

### 4.1 Website Publik (`domain.com`)

| ID | Fitur | Deskripsi Kebutuhan |
| :--- | :--- | :--- |
| **PUB-01** | Beranda (Hero & Profil) | Menampilkan nama, headline, ringkasan bio, avatar, tautan sosial (GitHub/LinkedIn/X/Website), badge **Open to Work** kondisional (jika `open_to_work = true`), daftar proyek unggulan (*featured*), serta tombol utama **View Projects** dan **View CV** (membuka PDF statis di tab baru). |
| **PUB-02** | Daftar & Filter Proyek | Halaman `/projects`: grid kartu (thumbnail, judul, ringkasan *line-clamp*, kategori, label tech stack, penanda *featured*). Filter kategori dan teknologi (**case-insensitive**). Seluruh data proyek `published` di-embed saat build dan **difilter di sisi klien** (tanpa `searchParams` server). Urutan default: `is_featured` desc, `sort_order` asc, `created_at` desc. |
| **PUB-03** | Detail Proyek | `/projects/[slug]`: konten Markdown (disanitasi via `rehype-sanitize`), galeri gambar dengan pratinjau dialog aksesibel, tombol **Live Demo**, **Source Code**, dan **Open Case Study (PDF)** (membuka tab baru dengan `rel="noopener noreferrer"`). Proyek berstatus `draft` atau slug yang tidak terdaftar mengembalikan **404**. |
| **PUB-04** | Akses CV | Tombol **View CV** membuka berkas PDF lokal (`cv_pdf_url`, mis. `/docs/profile/cv.pdf`) di tab baru. Tombol otomatis disembunyikan apabila `cv_pdf_url` bernilai kosong/`null`. |
| **PUB-05** | Kontak | Bagian `#contact` di beranda dan footer berisi tautan `mailto:{contact_email}`. Tanpa formulir kontak server-side. |

### 4.2 Pengelolaan Konten & Dokumen Manual

Pemilik memperbarui situs dengan mengubah berkas data lokal dan direktori aset statis:

1. **Profil (`Profile`):** Menyimpan `full_name`, `headline`, `bio`, `avatar_url`, `cv_pdf_url`, `contact_email`, `open_to_work`, `social_links` (mis. `github`, `linkedin`, `twitter`, `website`), dan `updated_at`.
2. **Proyek (`Project[]`):** Setiap entri proyek memiliki `id`/`slug` (unik, kebab-case `^[a-z0-9]+(-[a-z0-9]+)*$`), `title`, `summary`, `content` (Markdown string atau dibaca dari berkas `.md` lokal saat build), `category`, `tech_stack`, `thumbnail_url`, `gallery_urls`, `pdf_url`, `demo_url`, `repo_url`, `is_featured`, `sort_order`, `status` (`'draft' | 'published'`), `created_at`, dan `updated_at`.
3. **Konvensi Direktori Aset Manual (`public/`):**
   - Gambar profil: `public/images/profile/avatar.{ext}` → direferensikan sebagai `/images/profile/avatar.{ext}`
   - Dokumen CV: `public/docs/profile/cv.pdf` → direferensikan sebagai `/docs/profile/cv.pdf`
   - Gambar proyek: `public/images/projects/{slug}/thumb.{ext}` & `gallery-1.{ext}`, dst. → `/images/projects/{slug}/...`
   - Studi kasus PDF proyek: `public/docs/projects/{slug}/case-study.pdf` → `/docs/projects/{slug}/case-study.pdf`
   - Format disarankan: gambar `.jpg`/`.jpeg`/`.png`/`.webp` dengan ukuran terkompresi wajar; dokumen `.pdf`.
4. **Status Draft & Normalisasi:**
   - Proyek berstatus `draft` diabaikan dari beranda, halaman `/projects`, `generateStaticParams`, dan `sitemap.xml`, serta menghasilkan halaman **404** jika URL-nya diakses.
   - Penulisan kategori dan `tech_stack` tetap dinormalisasi/dibandingkan secara *case-insensitive* saat pengelompokan chip filter agar variasi kapitalisasi tetap rapi.

### 4.3 Strategi Build & Rendering Statis

Seluruh lapisan pengambilan data (`lib/data/queries.ts`) membaca sumber konten lokal secara langsung pada waktu *build* (*Static Site Generation*), tanpa klien database eksternal, tanpa `cookies()`, `headers()`, atau `searchParams` runtime, dan tanpa kebutuhan `revalidateTag` / `updateTag`.

- Halaman `/projects/[slug]` menggunakan `generateStaticParams()` untuk men-generate seluruh slug berstatus `published`, dan mengembalikan `notFound()` untuk slug lain atau berstatus `draft`.
- Halaman `/`, `/projects`, `sitemap.xml`, `robots.txt`, serta `opengraph-image.tsx` ikut ter-generate ulang otomatis pada setiap proses *build & deploy*.

---

## 5. Struktur Data Statis & Contoh Berkas Lokal

Menggantikan skema database SQL, definisi tipe TypeScript di repositori tetap menjadi kontrak data antara berkas konten manual dan antarmuka publik:

```ts
export type ProjectStatus = "draft" | "published";

export interface Profile {
  full_name: string;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  cv_pdf_url: string | null;
  contact_email: string | null;
  open_to_work: boolean;
  social_links: Record<string, string>;
  updated_at: string; // ISO date string
}

export interface Project {
  id: string;
  title: string;
  slug: string; // kebab-case unik: ^[a-z0-9]+(-[a-z0-9]+)*$
  summary: string | null;
  content: string | null; // Markdown
  category: string | null;
  tech_stack: string[];
  thumbnail_url: string | null;
  gallery_urls: string[]; // urutan array = urutan tampil
  pdf_url: string | null;
  demo_url: string | null;
  repo_url: string | null;
  is_featured: boolean;
  sort_order: number; // angka lebih kecil tampil lebih awal
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}
```

Aturan urutan tampil publik yang harus dijaga pada fungsi pembaca data:
1. `is_featured` bernilai `true` lebih dahulu (`desc`).
2. `sort_order` angka terkecil lebih dahulu (`asc`).
3. `created_at` terbaru lebih dahulu (`desc`).

---

## 6. Keamanan & Privasi

### 6.1 Permukaan Serangan Minimal (Static-Only)
1. **Tanpa Autentikasi & Backend:** Tidak ada halaman login, sesi cookie, endpoint mutasi, maupun kunci rahasia server di aplikasi.
2. **Tanpa Eksekusi Input Pengguna:** Tidak ada formulir pengumpulan data dari pengunjung maupun penyimpanan pihak ketiga.

### 6.2 Markdown & Sanitasi XSS
Konten Markdown proyek tetap dirender dengan `react-markdown` + `rehype-sanitize`. HTML mentah (`rehype-raw`) dilarang diaktifkan. Seluruh tautan eksternal (`Live Demo`, `Source Code`, `Open Case Study (PDF)`, `View CV`, tautan sosial, serta tautan dalam Markdown) wajib memakai `target="_blank"` dan `rel="noopener noreferrer"`.

### 6.3 Risiko yang Diterima (Accepted Risks)

| Risiko | Keputusan |
| :--- | :--- |
| Berkas PDF/gambar dari proyek `draft` yang diletakkan di folder `public/` secara teknis tetap dapat diakses bila path URL-nya ditebak langsung. | **Diterima.** Halaman web proyek `draft` tetap 404 dan tidak masuk ke daftar maupun `sitemap.xml`. Pemilik tidak boleh menaruh berkas rahasia/sensitif di folder `public/`. |
| Alamat email di `mailto:` dapat di-*scrape* bot. | **Diterima.** Gunakan alamat email khusus portofolio. |

---

## 7. Kebutuhan Non-Fungsional

1. **Performa & Aset Gambar:** Menggunakan `next/image` (dengan `priority` hanya pada gambar LCP utama di hero/detail) serta rasio kontainer tetap guna menjaga `CLS < 0,1`. *(Catatan `[VERIFIKASI]`: bila nantinya mengaktifkan `output: "export"` penuh untuk static host non-Vercel, opsi `images: { unoptimized: true }` perlu diaktifkan pada `next.config.ts`.)* Target Lighthouse **90+** (Performance, Accessibility, SEO) di mobile dan desktop.
2. **Responsivitas:** Tata letak grid 12 kolom nyaman pada lebar `360 px`, `768 px`, dan `1280 px` tanpa horizontal scroll halaman.
3. **Aksesibilitas (WCAG 2.1 AA):** Tema **Dark Mode sebagai default** dilengkapi toggle **Light Mode** (`ThemeToggle` di navigasi, tanpa FOUC via inisialisasi `localStorage`), kontras teks normal `≥ 4,5:1` dan border komponen interaktif `≥ 3:1` pada kedua tema, navigasi keyboard penuh, *skip-to-content link*, kompensasi sticky navbar (`scroll-padding-top`), dukungan `@media (prefers-reduced-motion: reduce)`, target sentuh minimum `44×44 px`, dan `alt` gambar memakai fallback judul proyek.
4. **State & Error:** Halaman `404` kustom dengan jalur pemulihan jelas, boundary `error.tsx` tanpa membocorkan detail teknis internal, skeleton `loading.tsx`, serta *empty state* terarah (*No projects yet* / *No matching projects*).
5. **Backup & Riwayat:** Riwayat perubahan konten dan dokumen PDF/gambar tersimpan otomatis melalui version control **Git**.

---

## 8. SEO

| Item | Spesifikasi |
| :--- | :--- |
| **Metadata** | `generateMetadata` per halaman: `title`, `description` (dari `summary`/`headline`), `alternates.canonical` berbasis `NEXT_PUBLIC_SITE_URL`. |
| **Open Graph & Twitter** | `og:title`, `og:description`, `og:image`. Untuk proyek: `thumbnail_url` (atau fallback OG). Untuk beranda: `avatar_url` atau gambar OG bertema Swiss terang via `app/(public)/opengraph-image.tsx` (`next/og`). `twitter:card = summary_large_image`. |
| **sitemap.xml** | `app/sitemap.ts`: mencakup beranda (`/`), `/projects`, dan semua `/projects/{slug}` berstatus `published` dengan `lastModified = updated_at`. |
| **robots.txt** | `app/robots.ts`: mengizinkan crawler ke rute publik dan menyertakan URL `sitemap.xml` berbasis `NEXT_PUBLIC_SITE_URL`. |
| **Structured data (JSON-LD)** | Beranda: `Person` (`name`, `jobTitle`, `sameAs` dari `social_links`). Detail proyek: `CreativeWork` (`name`, `description`, `image`, `dateModified`). |
| **Brand Icons** | `app/icon.tsx` (`32×32`) dan `app/apple-icon.tsx` (`180×180`) sesuai token desain. |
| **Lainnya** | Satu `<h1>` per halaman, `lang="en"` pada `<html>`, URL slug kebab-case yang deskriptif, proyek `draft` tidak masuk sitemap dan berstatus `404`. |

---

## 9. Roadmap Penyesuaian Menuju Arsitektur Statis

| Fase | Fokus | Deliverable |
| :--- | :--- | :--- |
| **S1. Pembersihan Backend & Admin** | Hapus modul admin (`app/admin/`, `components/admin/`), middleware (`proxy.ts`/`middleware.ts`), klien Supabase (`lib/supabase/`, `lib/storage/`), dependensi `@supabase/*`, dan variabel env admin/Supabase. | Repositori bebas kode admin, auth, maupun panggilan database/storage eksternal. |
| **S2. Sumber Data & Aset Lokal** | Buat lapisan data lokal (`data/profile.ts`, `data/projects.ts` + opsi berkas Markdown) dan direktori aset `public/images/` & `public/docs/`. Ubah `lib/data/queries.ts` menjadi pembaca data lokal statis. | Seluruh halaman publik (`/`, `/projects`, `/projects/[slug]`) terhubung ke data manual & aset `public/` dengan `generateStaticParams()`. |
| **S3. Penyesuaian Konfigurasi, SEO & Panduan** | Perbarui `next.config.ts`, `app/sitemap.ts`, `app/robots.ts`, `SKILLS.md`, `design-system/`, dan `docs/design-decisions.md` agar 100% sesuai versi statis. | Konfigurasi build statis, metadata, sitemap, dan dokumentasi selaras dengan PRD v2.0. |
| **S4. Pengujian & Peluncuran** | Jalankan pengujian bagian 10 (`tsc`, `lint`, `build`, cek 404/draft/filter/Markdown/PDF tab baru, audit Lighthouse & responsivitas `360/768/1280px`). | Situs portofolio statis siap tayang di `domain.com`. |

---

## 10. Kriteria Penerimaan & Pengujian

### 10.1 Kebersihan Arsitektur Statis & Keamanan
- [ ] Tidak ada rute `/admin*` (mengakses `/admin` atau `/admin/login` mengembalikan **404**).
- [ ] Tidak ada dependensi `@supabase/*`, `middleware.ts`/`proxy.ts` auth, Server Action mutasi, maupun `service_role`/kredensial rahasia di kode dan `env`.
- [ ] Tidak ada `cookies()`/`headers()`/`searchParams` server pada halaman publik; build (`npm run build`) sukses tanpa koneksi database eksternal.
- [ ] Konten Markdown yang memuat `<script>` atau HTML mentah tidak dieksekusi (`rehype-sanitize` aktif, tanpa `rehype-raw`).
- [ ] Seluruh tautan eksternal dan tombol pembuka PDF menggunakan `target="_blank"` dan `rel="noopener noreferrer"`.

### 10.2 Fungsional Konten & Dokumen Statis
- [ ] Data profil (nama, headline, bio, avatar, status `open_to_work`, `mailto:`, tautan sosial) tampil di beranda sesuai berkas data lokal.
- [ ] Tombol **View CV** membuka file PDF lokal di tab baru, dan tersembunyi bila `cv_pdf_url` kosong.
- [ ] Proyek berstatus `draft` tidak muncul di beranda maupun `/projects`, tidak ada di `sitemap.xml`, dan mengembalikan **404** bila diakses langsung.
- [ ] Filter kategori dan tech stack di `/projects` bekerja secara *case-insensitive* di sisi klien dengan jumlah hasil akurat.
- [ ] Urutan proyek konsisten: `is_featured` terlebih dahulu, lalu `sort_order` naik, lalu `created_at` terbaru.
- [ ] Tombol **Open Case Study (PDF)** pada halaman detail membuka PDF lokal di tab baru.

### 10.3 Kualitas, Aksesibilitas & SEO
- [ ] Lighthouse halaman publik ≥ 90 (Performance, Accessibility, SEO) pada mobile dan desktop.
- [ ] `sitemap.xml`, `robots.txt`, JSON-LD (`Person`, `CreativeWork`), `icon`, dan `opengraph-image` valid.
- [ ] Tata letak rapi tanpa horizontal scroll di lebar `360 px`, `768 px`, dan `1280 px`; navigasi keyboard dan mode `prefers-reduced-motion` berjalan benar.

---

## 11. Asumsi yang Perlu Dikonfirmasi

| # | Asumsi | Dampak jika berbeda |
| :--- | :--- | :--- |
| 1 | Deploy tetap memakai build Next.js standar (mis. di Vercel), bukan mode `output: "export"` pure-HTML, sehingga `next/image` optimasi otomatis dan `next/og` (`opengraph-image.tsx`, `icon.tsx`) langsung bekerja saat build/request. | Bila target hosting murni CDN statis (GitHub Pages/Cloudflare Pages tanpa runtime Next), aktifkan `output: "export"` dan `images: { unoptimized: true }` di `next.config.ts` `[VERIFIKASI]`. |
| 2 | Data proyek dan studi kasus Markdown disimpan sebagai berkas TypeScript (`data/profile.ts`, `data/projects.ts`) atau kombinasi berkas `.md` di repositori. | Jika lebih suka setiap proyek ditulis di file `.md`/`.mdx` terpisah dengan frontmatter, bisa ditambahkan parser saat build di fase S2. |
| 3 | Pembaruan berkas PDF CV dan studi kasus dilakukan dengan mengganti file di `public/docs/...` (atau memakai nama file berversi bila CDN cache agresif). | Jika cache browser/CDN menahan PDF lama dengan nama file sama, gunakan nama berkas berversi (mis. `cv-2026.pdf`). |
| 4 | Tidak ada field `alt` per gambar di skema proyek; judul proyek tetap digunakan sebagai fallback teks `alt`. | Perlu memperluas tipe `gallery_urls` menjadi array objek `{ src, alt }` bila ingin teks `alt` unik per gambar galeri. |
