---
name: portfolio-static-dev
description: Aturan kerja wajib untuk mengembangkan proyek "Static Personal Portfolio Website" (Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui + Base UI). Gunakan SELALU saat menulis, mengubah, mereview, atau men-debug kode, sumber data statis, aset lokal, komponen UI, maupun SEO di repositori ini.
---

# SKILLS.md — Panduan Kerja AI untuk Portofolio Statis

Sumber kebenaran tunggal: **`PRD_Portfolio_v2.0.md`** (Static-Only Edition). Dokumen ini adalah aturan cara bekerja, bukan pengganti PRD. Jika keduanya bertentangan, **PRD menang**, dan Anda wajib menyebutkan pertentangan itu kepada pemilik proyek.

---

## 1. Aturan Anti-Halusinasi (prioritas tertinggi)

1. **Baca PRD sebelum bertindak.** Untuk setiap tugas, buka bagian PRD yang relevan (`PRD_Portfolio_v2.0.md`). Jangan mengandalkan ingatan.
2. **Jangan mengarang.** Dilarang menambahkan backend, database, login/admin, API mutasi, library eksternal, atau fitur yang tidak ada di PRD v2.0.
3. **Label setiap klaim penting:** `[PRD]` (tertulis di PRD), `[ASUMSI]` (keputusan wajar dengan alasan), `[VERIFIKASI]` (bergantung versi library/hosting).
4. **Verifikasi API yang bergantung versi** sebelum menulisnya (khususnya Next.js 16 `node_modules/next/dist/docs/`).
5. **Jangan klaim berhasil tanpa bukti.** Jalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run build`, lalu laporkan hasil aktualnya.
6. **Jangan memalsukan data atau URL/email pribadi.** Gunakan placeholder jelas sesuai `PRD_Portfolio_v2.0.md`.

---

## 2. Fakta Proyek yang Tidak Boleh Dilanggar (Invariants)

### 2.1 Arsitektur Statis & Stack `[PRD v2.0 Section 2]`
- Situs portofolio **statis murni** dengan Next.js (App Router) + TypeScript + Tailwind CSS v4 + `@base-ui/react` + `cva`.
- **Tidak ada** `/admin`, **tidak ada** `middleware.ts` / `proxy.ts`, **tidak ada** database/Supabase, **tidak ada** autentikasi/cookie sesi, **tidak ada** Server Actions mutasi.
- Konten situs publik berbahasa **English**.
- Markdown: `react-markdown` + `rehype-sanitize`. **Dilarang `rehype-raw`** dan HTML mentah. `[PRD v2.0 Section 6.2]`

### 2.2 Konten, Data Lokal & Aset Statis `[PRD v2.0 Section 4.2 & 5]`
- Sumber data berada di `data/profile.ts` dan `data/projects.ts` menggunakan tipe `Profile` & `Project` di `types/portfolio.ts`.
- Pembacaan data dilakukan lewat `lib/data/queries.ts` tanpa klien database eksternal maupun `cookies()`/`headers()`/`searchParams` server.
- Aset lokal disimpan manual di `public/images/...` dan `public/docs/...`.
- `projects.status` hanya `'draft' | 'published'`. Proyek `draft` diabaikan dari daftar, sitemap, dan `generateStaticParams`, serta mengembalikan `404` (`notFound()`).
- Urutan tampil: `is_featured desc`, lalu `sort_order asc`, lalu `created_at desc`.

### 2.3 Perilaku UI, Aksesibilitas & SEO `[PRD v2.0 Section 4.1, 7, 8]`
- Desain: Minimalism & Swiss Style, **Dark Mode sebagai default** dengan toggle Light Mode (`class="dark"` pada `<html>`, `.dark` token di `globals.css`), radius `0px`, zero shadows, font `Archivo` (heading) + `Space Grotesk` (body) via `next/font/google`.
- PDF (`View CV`, `Open Case Study (PDF)`): buka tab baru dengan `target="_blank" rel="noopener noreferrer"`. **Tanpa embed viewer.** `View CV` sembunyi bila `cv_pdf_url` kosong.
- Kontak: hanya `mailto:{contact_email}` di `#contact` dan footer. Tanpa formulir kontak server-side.
- Filter `/projects`: sisi klien, *case-insensitive*, chip tunggal horizontal tanpa wrap, satu live region status (`role="status"`).
- SEO: `generateMetadata` + canonical dari `NEXT_PUBLIC_SITE_URL`, `sitemap.ts`, `robots.ts`, JSON-LD `Person` & `CreativeWork`, `icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx`. Satu `<h1>` per halaman, `<html lang="en">`.

---

## 3. Di Luar Ruang Lingkup `[PRD v2.0 Section 1.3]`

Halaman admin/CMS · autentikasi/login · database/API backend · upload lewat browser · formulir kontak server-side · i18n · editor WYSIWYG · analitik · drag-and-drop pengurutan proyek.

---

## 4. Format Laporan Setelah Menyelesaikan Tugas

```text
**Tugas:** (satu kalimat) — Rujukan PRD: (bagian PRD_Portfolio_v2.0.md)
**Perubahan:** daftar file dan inti perubahannya
**Verifikasi:** perintah yang benar-benar dijalankan + hasilnya
**Asumsi [ASUMSI]:** (jika ada) + alasan
**Perlu verifikasi [VERIFIKASI]:** (jika ada) API/versi yang belum dicek
**Menyimpang dari PRD?:** tidak / ya — jelaskan
**Langkah berikutnya / pertanyaan:** (maks. satu pertanyaan utama)
```
