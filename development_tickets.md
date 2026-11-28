# Development Tickets: Website Portofolio Dinamis & Admin CMS

Daftar *ticket* pengembangan berurutan berdasarkan **PRD v1.1** (Next.js App Router, TypeScript, Tailwind CSS, Supabase, Vercel).

---

## Fase 1: Setup Proyek, Infrastruktur & Routing Subdomain

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-01** | Inisialisasi Proyek Next.js & Konfigurasi Dasar | Init Next.js (App Router + TypeScript), install Tailwind CSS dan `shadcn/ui`. Atur `lang="en"` di root layout, tambahkan host Supabase pada `images.remotePatterns` di `next.config`, dan siapkan `.env.example`. | Proyek berjalan lokal tanpa error; komponen dasar `shadcn/ui` dan konfigurasi gambar siap digunakan. |
| **T-02** | Setup Skema Database PostgreSQL & RLS di Supabase | Buat project Supabase, lalu jalankan SQL Bagian 5.1–5.3 di SQL Editor: tabel `admin_users`, fungsi `is_admin()`, trigger `set_updated_at()`, tabel `profiles` (single-row), tabel `projects` (beserta index `listing`, `category_key`, `tech_stack` GIN), dan seluruh RLS policy. | Semua tabel, index, fungsi, trigger, dan RLS aktif sesuai spesifikasi tanpa error SQL. |
| **T-03** | Setup Supabase Storage, Auth & Seed Data Awal | Jalankan SQL Bagian 5.4 untuk membuat bucket publik `portfolio-images` (5 MB: JPG/PNG/WebP) dan `portfolio-docs` (10 MB: PDF) beserta Storage Policy admin-only. Buat 1 akun admin di Auth, matikan opsi *Allow new users to sign up*, daftarkan Redirect URLs (`admin.domain.com` & `admin.localhost:3000`), lalu jalankan SQL seed `admin_users` & `profiles` (Bagian 5.5). | Bucket & policy aktif; sign-up publik tertolak; akun admin terdaftar di `admin_users` dan 1 baris awal `profiles` tersedia. |
| **T-04** | Setup Deployment Vercel & Custom Domain | Hubungkan repositori ke **satu** project Vercel. Tambahkan `domain.com` dan `admin.domain.com` ke project tersebut. Konfigurasi 4 env variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ADMIN_HOST`) untuk Development, Preview, dan Production (tanpa `service_role`). | Kedua domain aktif dengan SSL di Vercel; build awal berhasil dan tidak ada `service_role` key di env mana pun. |
| **T-05** | Struktur Folder & Middleware Routing Subdomain | Buat struktur `app/(public)/` dan segmen nyata `app/admin/`. Implementasikan `middleware.ts` (`proxy.ts` di Next.js 16+): rewrite host `admin.*` ke `/admin/*`, tambahkan header `X-Robots-Tag: noindex, nofollow`, refresh sesi Supabase (`getUser()`/`getClaims()`), redirect ke `/login` jika tanpa sesi, serta kembalikan **404** untuk `domain.com/admin/*` dan `admin.*/admin/*`. | `localhost:3000` dan `admin.localhost:3000` terpisah rapi; akses `/admin` dari domain publik mengembalikan 404. |

---

## Fase 2: Autentikasi, Guard Admin & Layer Backend

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-06** | Integrasi Supabase Client (`@supabase/ssr`) & Guard `is_admin()` | Buat 3 klien Supabase: (1) Browser client untuk komponen admin, (2) Server client dengan cookie *host-only* untuk admin, (3) Anon client **tanpa cookie** khusus halaman publik agar ISR/cache tidak rusak. Buat helper `requireAdmin()` yang memanggil `supabase.rpc('is_admin')`. | Klien terpisah berfungsi; `requireAdmin()` menolak user tanpa sesi maupun user terautentikasi non-admin. |
| **T-07** | Halaman Login Admin & Proteksi Layout Admin | Bangun `app/admin/login/page.tsx` (form email & password) dan fungsi logout. Pasang pengecekan `is_admin()` serta `metadata.robots` (`noindex, nofollow`) di `app/admin/layout.tsx`. Jika user login tetapi bukan admin, redirect ke `/login` dengan pesan *"Not authorized"*. | Admin dapat login/logout di `admin.localhost:3000`; akun non-admin ditolak masuk dashboard. |
| **T-08** | Layer Data Publik & Helper Revalidasi Berbasis Tag | Buat fungsi query publik (profil, daftar proyek `published` urut `is_featured desc, sort_order asc, created_at desc`, detail proyek per slug) memakai anon client tanpa cookie dan bungkus dengan cache tag (`projects`, `project:{slug}`, `profile`). Buat helper revalidasi yang juga merevalidasi `project:{slug_lama}` saat slug berubah. | Data publik ter-cache berdasarkan tag; pemanggilan helper revalidasi memperbarui cache sesuai target tag. |
| **T-09** | Helper Upload Langsung Storage & Siklus Hidup File | Implementasikan utilitas upload langsung dari browser ke Supabase Storage menggunakan pola path UUID (`profile/avatar-{uuid}.{ext}`, `projects/{project_id}/thumb-{uuid}.{ext}`, `gallery-{uuid}.{ext}`, `case-study-{uuid}.pdf`, `profile/cv-{uuid}.pdf`). Tambahkan pra-validasi ukuran/MIME di klien, helper `storagePathFromPublicUrl(url)`, dan helper hapus file/folder (error penghapusan di-log, tidak menggagalkan operasi utama). | File dapat diunggah langsung dari browser tanpa melewati batas payload Vercel dan file lama dapat dihapus via Storage API sesi admin. |
| **T-10** | Server Actions CRUD Proyek & Update Profil | Buat Server Actions untuk Create/Update/Delete proyek dan Update profil. Setiap action wajib memanggil `requireAdmin()`, memvalidasi slug kebab-case unik, men-*trim* & memadatkan spasi pada `category` dan `tech_stack`, menjalankan urutan *upload baru → simpan DB → hapus file lama*, lalu memicu revalidasi tag. | Seluruh operasi CRUD berjalan aman, menolak panggilan tanpa sesi admin, dan membersihkan file lama setelah DB sukses tersimpan. |

---

## Fase 3: Antarmuka Dashboard Admin (`admin.domain.com`)

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-11** | Shell Dashboard Admin & Navigasi | Buat tampilan navigasi admin (Dashboard, Projects, Profile, Logout) yang responsif untuk desktop, tablet, dan mobile, beserta halaman ringkasan `app/admin/page.tsx`. | Navigasi antar halaman admin berjalan mulus dan responsif. |
| **T-12** | Halaman Daftar Proyek Admin | Bangun halaman daftar seluruh proyek (baik `draft` maupun `published`) menampilkan judul, status, badge `featured`, `sort_order`, kategori, serta tombol Edit dan Delete (dengan dialog konfirmasi yang memicu penghapusan baris DB + seluruh file proyek di Storage). | Admin dapat melihat semua proyek, membedakan status draft/published, dan menghapus proyek beserta seluruh filenya. |
| **T-13** | Komponen Uploader Drag-and-Drop (Gambar & PDF) | Buat komponen upload *drag-and-drop* dengan indikator progres upload, pratinjau thumbnail/galeri, pengaturan urutan/hapus item galeri, serta pesan error yang jelas jika ukuran (>5 MB gambar / >10 MB PDF), format, atau jaringan bermasalah. | Uploader mendukung single image, multi-image gallery, dan single PDF dengan validasi klien dan progress bar. |
| **T-14** | Form Tambah & Edit Proyek (Markdown + Autocomplete) | Bangun halaman buat & edit proyek. Generate `project_id` dengan `crypto.randomUUID()` saat form baru dibuka. Sediakan auto-slug dari title (bisa diedit), input angka `sort_order`, toggle `is_featured`, status default `draft`, input autocomplete *case-insensitive* untuk `category` & `tech_stack`, editor Markdown bertab **Write / Preview** (`react-markdown` + `rehype-sanitize`), serta pembersihan file terunggah jika tombol **Cancel** ditekan. | Admin bisa membuat/mengedit proyek lengkap dengan pratinjau Markdown yang aman; menekan Cancel membersihkan file sementara. |
| **T-15** | Halaman Manajemen Profil & Pengaturan Umum | Bangun `app/admin/profile/page.tsx` untuk mengubah `full_name`, `headline`, `bio`, `contact_email`, toggle `open_to_work`, `social_links` (GitHub, LinkedIn, dll.), serta upload/ganti avatar dan CV PDF aktif. | Perubahan profil dan CV langsung tersimpan, file lama terhapus, dan cache `profile` ter-revalidate. |

---

## Fase 4: Website Publik (`domain.com`) & SEO

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-16** | Layout Publik, Footer Kontak & Halaman Error/Empty | Bangun layout `app/(public)` (navbar, footer dengan tautan `mailto:{contact_email}`), halaman 404 kustom, dan komponen *empty state* (*"No projects yet"*). Pastikan hanya ada satu `<h1>` per halaman dan navigasi keyboard berjalan baik. | Layout publik rapi di lebar 360 px, 768 px, dan 1280 px; halaman 404 kustom tampil pada URL tidak valid. |
| **T-17** | Halaman Beranda Publik (`/`) | Bangun `app/(public)/page.tsx`: hero profil (nama, headline, bio, avatar via `next/image`), badge **Open to Work** kondisional, tautan sosial, tombol **View Projects**, tombol **View CV** (membuka tab baru, disembunyikan jika kosong), daftar proyek unggulan, dan bagian `#contact` dengan `mailto:`. | Beranda tampil dinamis dari data `profile` dan `projects`, ter-cache (ISR), dan tombol CV hanya muncul jika CV tersedia. |
| **T-18** | Halaman Daftar & Filter Proyek (`/projects`) | Bangun `app/(public)/projects/page.tsx` yang mengambil seluruh proyek `published` di server (tanpa `searchParams`) dan melakukan filter kategori serta tech stack secara **case-insensitive di sisi klien**. Tampilkan grid kartu (thumbnail, judul, summary, label tech stack). | Filter `"web app"` dan `"Web App"` menampilkan hasil identik; urutan kartu mengikuti `is_featured`, `sort_order`, dan `created_at`. |
| **T-19** | Halaman Detail Proyek (`/projects/[slug]`) | Bangun `app/(public)/projects/[slug]/page.tsx`: kembalikan 404 jika proyek `draft` atau slug tidak ditemukan. Render konten Markdown dengan `react-markdown` + `rehype-sanitize` (tanpa `rehype-raw`), tampilkan galeri gambar (fallback `alt` memakai judul proyek), serta tombol **Live Demo**, **Source Code**, dan **Open Case Study (PDF)** (tab baru, `rel="noopener noreferrer"`). | Halaman detail aman dari XSS, proyek draft mengembalikan 404, dan PDF terbuka di tab baru tanpa embed viewer. |
| **T-20** | Implementasi SEO Lengkap | Tambahkan `generateMetadata` (title, description, canonical berbasis `NEXT_PUBLIC_SITE_URL`, Open Graph, Twitter `summary_large_image`) dan `opengraph-image.tsx` fallback. Buat `app/(public)/sitemap.ts` (bertag `projects`, hanya `published` dengan `lastModified`) dan `app/(public)/robots.ts`. Sisipkan JSON-LD `Person` di beranda dan `CreativeWork` di detail proyek. | `sitemap.xml` dan `robots.txt` valid; preview OG/Twitter terbaca benar; proyek draft tidak masuk sitemap. |

---

## Fase 5: Pengujian, Audit & Peluncuran

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-21** | Pengujian Keamanan & RLS (Checklist 10.1) | Uji seluruh skenario keamanan: anon `SELECT` draft (kosong), anon write DB/Storage (ditolak), anon list bucket (ditolak), buat akun non-admin sementara untuk uji penolakan write lalu hapus, cek `admin_users` tidak bisa diakses API, verifikasi sign-up tertutup, cek tidak ada `service_role` di repo/bundle/env, cek `domain.com/admin/*` = 404, dan uji panggil Server Action tanpa sesi. | Seluruh 9 poin checklist Bagian 10.1 lulus 100%. |
| **T-22** | Pengujian Upload, Fungsionalitas & Cache (Checklist 10.2–10.3) | Uji batas ukuran file (5 MB gambar, 10 MB PDF) dan penolakan `.exe`/`.svg`/`.gif` di klien & bucket; uji hapus file lama saat ganti/hapus proyek; uji simulasi gagal jaringan; uji edit proyek, ubah slug (slug lama 404, sitemap update), ubah ke `draft`, filter case-insensitive, urutan proyek, update profil/CV, dan injeksi `<script>` di Markdown. | Seluruh poin checklist Bagian 10.2 dan 10.3 lulus tanpa regresi. |
| **T-23** | Audit Kualitas, Mitigasi Anti-Pause & Go-Live (Checklist 10.4) | Jalankan audit Google Lighthouse di mobile dan desktop (target ≥ 90 untuk Performance, Accessibility, SEO). Uji responsivitas pada 360 px, 768 px, dan 1280 px serta cek OG debugger. Setup Vercel Cron query ringan berkala jika memakai Supabase free tier agar database tidak *pause*, dan catat jadwal backup DB/aset. | Skor Lighthouse ≥ 90; situs live stabil di `domain.com` dan `admin.domain.com`. |