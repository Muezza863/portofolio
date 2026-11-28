# Product Requirements Document (PRD): Website Portofolio Dinamis & Admin CMS

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Proyek** | Dynamic Personal Portfolio & Admin Dashboard |
| **Versi** | 1.1 (MVP) |
| **Status** | Siap dikembangkan (semua keputusan terbuka v1.0 sudah ditutup) |
| **Tech Stack Utama** | Next.js (App Router), TypeScript, Tailwind CSS, Supabase, Vercel |
| **Arsitektur Domain** | Domain Utama (`domain.com`) & Subdomain Admin (`admin.domain.com`) |
| **Bahasa** | Konten situs publik: **English**. Antarmuka admin: **English**. Dokumen ini: Indonesia. |

---

## 0. Catatan Perubahan dari v1.0

| # | Perubahan | Alasan |
| :--- | :--- | :--- |
| 1 | Menambahkan tabel `admin_users` + fungsi `is_admin()`; semua RLS dikunci ke admin, bukan sekadar "terautentikasi". | v1.0 tidak menjelaskan bagaimana "admin" ditentukan. |
| 2 | Route group admin diganti menjadi segmen nyata `app/admin/`. | `(public)` dan `(admin)` adalah route group yang tidak muncul di URL, sehingga keduanya bertabrakan di path `/`. |
| 3 | Upload file dilakukan **langsung dari browser** ke Supabase Storage; validasi di level bucket dan policy. | Batas body Vercel (~4,5 MB) bertentangan dengan batas 5 MB gambar / 10 MB PDF. |
| 4 | Menambahkan kolom `sort_order`, `category_key`, `open_to_work`, `contact_email`. | Mendukung urutan manual, filter kategori case-insensitive, status kerja, dan `mailto:`. |
| 5 | Default `projects.status` diubah dari `published` menjadi `draft`. | Aman secara default: proyek baru tidak tayang sebelum disengaja. |
| 6 | `revalidatePath('/')` diganti strategi **cache tag**. | `revalidatePath('/')` tidak memperbarui halaman detail proyek dan daftar proyek. |
| 7 | Menambahkan pembersihan file lama di Storage. | Mencegah file yatim (*orphan*) menumpuk. |
| 8 | PDF: tombol **Open** (tab baru), tanpa embed viewer. | Stabil di mobile dan paling sederhana. |
| 9 | Menambahkan SEO konkret (sitemap, robots, Open Graph, structured data). | v1.0 hanya menyebut "optimasi SEO". |
| 10 | Menambahkan batasan ruang lingkup (*out of scope*), risiko, dan kriteria uji. | Menghindari scope creep dan memperjelas Fase 5. |

---

## 1. Ringkasan Eksekutif & Tujuan Produk

### 1.1 Latar Belakang
Website portofolio statis membutuhkan perubahan kode dan *deploy* ulang setiap kali ada penambahan proyek, pembaruan CV, atau perubahan profil. Dibutuhkan website portofolio berbasis **Next.js** yang cepat dan ramah SEO untuk pengunjung publik, dilengkapi **subdomain admin** agar pemilik dapat mengelola konten dan mengunggah aset (gambar dan PDF) secara mandiri.

### 1.2 Tujuan Utama
1. **Performa & SEO Tinggi:** halaman publik dimuat cepat melalui ISR/cache di Vercel.
2. **Manajemen Konten Mandiri:** CMS privat di `admin.domain.com` untuk CRUD proyek dan profil tanpa menyentuh kode.
3. **Pengelolaan Aset Terpusat:** upload gambar (thumbnail, galeri) dan PDF (CV, studi kasus) dari halaman admin.
4. **Update Cepat:** perubahan di admin tampil di halaman publik dalam hitungan detik melalui *On-Demand Revalidation* berbasis tag.

### 1.3 Di Luar Ruang Lingkup MVP (Out of Scope)
- Formulir kontak server-side, tabel pesan, captcha (kontak hanya `mailto:`).
- Multibahasa (i18n).
- Editor WYSIWYG (hanya Markdown + pratinjau).
- Analitik dan dark mode.
- Drag-and-drop pengurutan proyek (MVP: input angka `sort_order`).
- Bucket privat / signed URL (file draft boleh diakses via URL, lihat 6.4).
- Multi-admin dan manajemen peran.

---

## 2. Arsitektur Sistem & Tech Stack

Satu repositori Next.js (monolith full-stack) di **Vercel**, pemisahan akses berbasis *hostname* lewat **Middleware**.

* **Framework:** Next.js (App Router) + TypeScript.
* **Styling & UI:** Tailwind CSS + shadcn/ui.
* **Hosting:** Vercel. Kedua domain (`domain.com`, `admin.domain.com`) ditambahkan ke **satu project** Vercel yang sama.
* **Database:** Supabase (PostgreSQL).
* **Autentikasi:** Supabase Auth (Email & Password), paket `@supabase/ssr`.
* **Storage:** Supabase Storage.
* **Markdown:** `react-markdown` + `rehype-sanitize` (tanpa `rehype-raw`).

### 2.1 Struktur Folder & Routing

```
app/
  (public)/                  # route group publik, URL tanpa prefix
    page.tsx                 # /
    projects/page.tsx        # /projects
    projects/[slug]/page.tsx # /projects/:slug
    sitemap.ts, robots.ts
  admin/                     # SEGMEN NYATA (bukan route group)
    login/page.tsx
    page.tsx                 # dashboard
    projects/...             # daftar, baru, edit
    profile/page.tsx
middleware.ts                # (proxy.ts pada Next.js 16+)
```

Aturan `middleware.ts`:

| Kondisi | Aksi |
| :--- | :--- |
| Host = `admin.*` | *Rewrite* `/x` menjadi `/admin/x`. Refresh sesi Supabase. Jika tidak ada sesi valid dan bukan `/login`, redirect ke `/login`. |
| Host = `admin.*` | Tambahkan header `X-Robots-Tag: noindex, nofollow`. |
| Host bukan `admin.*` dan path diawali `/admin` | Kembalikan **404** (halaman admin tidak boleh terbuka dari domain publik). |
| Host = `admin.*` dan path sudah diawali `/admin` | 404 / redirect agar tidak ada URL ganda. |

> Middleware **hanya** memeriksa keberadaan sesi (`getUser()` / `getClaims()`, bukan `getSession()` mentah). Pemeriksaan **is_admin** dilakukan di layout admin dan di **setiap Server Action** (lihat 6.1). Middleware bukan satu-satunya garis pertahanan.

### 2.2 Pengembangan Lokal
Gunakan `admin.localhost:3000` untuk admin dan `localhost:3000` untuk publik. Middleware membaca host yang berawalan `admin.` sehingga logika yang sama berlaku di lokal.

### 2.3 Environment Variables

| Variabel | Keterangan |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon/publishable key |
| `NEXT_PUBLIC_SITE_URL` | `https://domain.com` (canonical, sitemap, OG) |
| `NEXT_PUBLIC_ADMIN_HOST` | `admin.domain.com` (deteksi host di middleware) |

**`service_role` key tidak digunakan sama sekali.** Semua operasi memakai anon key + sesi admin + RLS, sehingga tidak ada kunci sakti yang bisa bocor. Pisahkan nilai env untuk Development, Preview, dan Production. Di Supabase Auth, daftarkan Site URL dan Redirect URLs untuk `admin.domain.com` dan `admin.localhost:3000`.

---

## 3. Target Pengguna & Hak Akses

| Peran | Akses Domain | Kapabilitas |
| :--- | :--- | :--- |
| **Pengunjung Publik** | `domain.com` | Melihat profil, daftar & detail proyek (status `published`), membuka PDF di tab baru, menghubungi pemilik via email. |
| **Admin** (satu orang) | `admin.domain.com` | Login, mengelola profil, CV, proyek (CRUD), upload gambar/PDF. |

---

## 4. Kebutuhan Fungsional

### 4.1 Website Publik (`domain.com`)

| ID | Fitur | Deskripsi Kebutuhan |
| :--- | :--- | :--- |
| **PUB-01** | Beranda (Hero & Profil) | Nama, headline, ringkasan bio, avatar, tautan sosial (GitHub/LinkedIn), badge **Open to Work** (jika `open_to_work = true`), tombol utama **View Projects** dan **View CV** (membuka PDF di tab baru). |
| **PUB-02** | Daftar & Filter Proyek | Halaman `/projects`: grid kartu (thumbnail, judul, summary, label tech stack). Filter kategori dan teknologi (**case-insensitive**). Data seluruh proyek `published` diambil sekali dan **difilter di sisi klien** agar halaman tetap statis/ISR (tidak memakai `searchParams` di server). Urutan: `is_featured` desc, `sort_order` asc, `created_at` desc. |
| **PUB-03** | Detail Proyek | `/projects/[slug]`: konten Markdown (disanitasi), galeri gambar, tombol **Live Demo**, **Source Code**, dan **Open Case Study (PDF)** (tab baru, `rel="noopener noreferrer"`). Proyek `draft` atau slug tidak ada mengembalikan **404**. |
| **PUB-04** | Akses CV | Tombol **View CV** membuka `cv_pdf_url` di tab baru. Disembunyikan jika CV belum diunggah. |
| **PUB-05** | Kontak | Bagian `#contact` di beranda dan footer berisi tautan `mailto:{contact_email}`. Tanpa formulir. |

### 4.2 Halaman Admin (`admin.domain.com`)

| ID | Fitur | Deskripsi Kebutuhan |
| :--- | :--- | :--- |
| **ADM-01** | Autentikasi | Login email & password. **Sign-up dinonaktifkan** di Supabase Auth. Akses admin ditentukan oleh baris di `admin_users`. Pengguna terautentikasi yang bukan admin ditolak (redirect ke login dengan pesan "Not authorized"). |
| **ADM-02** | CRUD Proyek | Buat, edit, hapus proyek. Field: title, slug (auto dari title, bisa diedit, divalidasi unik), summary, content (Markdown), category, tech stack, demo/repo URL, `is_featured`, `sort_order` (input angka), `status` (Draft/Published). |
| **ADM-03** | Upload Gambar | *Drag-and-drop*, upload **langsung dari browser** ke bucket `portfolio-images`. Format JPG/PNG/WebP, maks **5 MB**/file. Pra-validasi di klien (tipe & ukuran) sebelum upload; validasi final di bucket. Thumbnail 1 gambar, galeri beberapa gambar (urutan array = urutan tampil). |
| **ADM-04** | Upload PDF | Upload langsung ke bucket `portfolio-docs`. Hanya `.pdf`, maks **10 MB**. Untuk lampiran studi kasus proyek dan CV utama. |
| **ADM-05** | Profil & Pengaturan | Edit full name, headline, bio, avatar, `contact_email`, `open_to_work`, tautan sosial, CV aktif. |
| **ADM-06** | Sinkronisasi Cache | Setelah setiap simpan/hapus berhasil, Server Action memanggil revalidasi berbasis tag (lihat 4.3). |
| **ADM-07** | Editor Markdown | Textarea dengan tab **Write / Preview**. Preview memakai renderer dan sanitizer yang sama dengan halaman publik. |
| **ADM-08** | Autocomplete | Input `category` dan `tech_stack` memberi saran dari nilai yang sudah ada (case-insensitive) untuk mencegah duplikasi seperti "Web App" vs "web app". Nilai di-*trim* dan spasi ganda dipadatkan sebelum disimpan. |
| **ADM-09** | Pembersihan File | Lihat 4.4. |

### 4.3 Strategi Cache & Revalidasi

Semua fungsi pengambilan data publik memakai **klien Supabase tanpa cookie** (anon) dan dibungkus cache bertag. Memakai `cookies()` di halaman publik akan membuatnya dinamis dan menghilangkan manfaat ISR.

| Tag | Dipakai oleh |
| :--- | :--- |
| `projects` | Beranda (jika menampilkan proyek), `/projects`, `sitemap.xml` |
| `project:{slug}` | `/projects/[slug]` |
| `profile` | Beranda, kontak, footer, metadata situs |

| Operasi Admin | Revalidasi |
| :--- | :--- |
| Create / Update / Delete proyek | `projects` + `project:{slug}`. Jika **slug berubah**, juga `project:{slug_lama}`. |
| Update profil / CV / avatar | `profile` |

Gunakan API yang sesuai versi Next.js (`revalidateTag` / `updateTag` pada Next.js 16+). Karena admin dan publik berada di satu aplikasi, revalidasi berlaku global.

### 4.4 Siklus Hidup File (Pembersihan File Lama)

**Konvensi path** (nama unik agar tidak terkena cache CDN saat file diganti):

| Bucket | Pola path |
| :--- | :--- |
| `portfolio-images` | `profile/avatar-{uuid}.{ext}`, `projects/{project_id}/thumb-{uuid}.{ext}`, `projects/{project_id}/gallery-{uuid}.{ext}` |
| `portfolio-docs` | `profile/cv-{uuid}.pdf`, `projects/{project_id}/case-study-{uuid}.pdf` |

Aturan:
1. `project_id` untuk proyek baru dibuat di klien (`crypto.randomUUID()`) saat form dibuka, sehingga file bisa diunggah sebelum baris proyek disimpan.
2. **Mengganti file:** upload file baru, **simpan ke database**, baru **hapus file lama**. Urutan ini mencegah proyek kehilangan gambar jika langkah tengah gagal.
3. **Menghapus proyek:** hapus baris DB, lalu hapus semua file miliknya (thumbnail, galeri, PDF) lewat Storage API menggunakan sesi admin (tidak perlu `service_role`). Folder `projects/{project_id}/` memudahkan penghapusan.
4. **Membatalkan form:** file yang sudah terunggah tetapi belum tersimpan dihapus saat admin menekan Cancel.
5. Helper `storagePathFromPublicUrl(url)` mengekstrak `bucket` dan `path` dari URL publik.
6. Kegagalan penghapusan file dicatat (log) dan **tidak** menggagalkan operasi utama. Skrip pembersih yatim berkala (opsional) boleh ditambahkan pasca-MVP.

---

## 5. Skema Database & Storage (SQL)

Jalankan di Supabase SQL Editor secara berurutan.

### 5.1 Fondasi: Admin, Fungsi, Trigger

```sql
-- ============================================================
-- 1. Daftar admin (single-owner)
-- ============================================================
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- RLS aktif TANPA policy: tidak ada yang bisa membaca/menulis lewat API.
-- Tabel hanya dibaca oleh fungsi is_admin() (security definer).
alter table public.admin_users enable row level security;

-- ============================================================
-- 2. Fungsi pengecekan admin
-- ============================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================
-- 3. Trigger updated_at
-- ============================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
```

### 5.2 Tabel `profiles` (single-row)

```sql
create table public.profiles (
  id            uuid primary key default gen_random_uuid(),
  -- Pengunci single-row: hanya boleh ada satu baris dengan singleton = true
  singleton     boolean not null default true unique check (singleton),
  full_name     text not null,
  headline      text,
  bio           text,
  avatar_url    text,
  cv_pdf_url    text,                       -- URL publik di bucket portfolio-docs
  contact_email text,                       -- dipakai untuk tautan mailto:
  open_to_work  boolean not null default false,
  social_links  jsonb not null default '{}'::jsonb,  -- {"github": "...", "linkedin": "..."}
  updated_at    timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- Publik boleh membaca profil
create policy "profiles: public read"
  on public.profiles for select
  to anon, authenticated
  using (true);

-- Hanya admin yang boleh menulis
create policy "profiles: admin insert"
  on public.profiles for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "profiles: admin update"
  on public.profiles for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "profiles: admin delete"
  on public.profiles for delete
  to authenticated
  using ((select public.is_admin()));
```

### 5.3 Tabel `projects`

```sql
create table public.projects (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(btrim(title)) > 0),
  slug          text not null unique
                  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),   -- kebab-case
  summary       text,                                         -- teks kartu proyek
  content       text,                                         -- Markdown
  category      text,                                         -- bebas diketik admin
  category_key  text generated always as (lower(btrim(category))) stored,
  tech_stack    text[] not null default '{}',
  thumbnail_url text,
  gallery_urls  text[] not null default '{}',                 -- urutan array = urutan tampil
  pdf_url       text,
  demo_url      text,
  repo_url      text,
  is_featured   boolean not null default false,
  sort_order    integer not null default 0,                   -- kecil = lebih awal
  status        text not null default 'draft'
                  check (status in ('draft', 'published')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index projects_listing_idx
  on public.projects (status, is_featured desc, sort_order asc, created_at desc);
create index projects_category_key_idx on public.projects (category_key);
create index projects_tech_stack_gin   on public.projects using gin (tech_stack);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

-- Publik: hanya proyek published
create policy "projects: public read published"
  on public.projects for select
  to anon, authenticated
  using (status = 'published');

-- Admin: boleh membaca semuanya (termasuk draft)
create policy "projects: admin read all"
  on public.projects for select
  to authenticated
  using ((select public.is_admin()));

create policy "projects: admin insert"
  on public.projects for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "projects: admin update"
  on public.projects for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "projects: admin delete"
  on public.projects for delete
  to authenticated
  using ((select public.is_admin()));
```

Urutan tampil publik:

```sql
select * from public.projects
where status = 'published'
order by is_featured desc, sort_order asc, created_at desc;
```

### 5.4 Bucket & Policy Storage

```sql
-- ============================================================
-- Bucket: publik (URL langsung bisa diakses), dengan batas di level bucket
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-images', 'portfolio-images', true,  5242880,  -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp']),
  ('portfolio-docs',   'portfolio-docs',   true, 10485760,  -- 10 MB
    array['application/pdf'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ============================================================
-- Policy storage.objects
-- Catatan: TIDAK ada policy SELECT untuk anon. Bucket publik tetap melayani
-- URL langsung, tetapi anon tidak dapat melakukan list/enumerasi isi bucket.
-- ============================================================
create policy "portfolio storage: admin read"
  on storage.objects for select
  to authenticated
  using (
    bucket_id in ('portfolio-images', 'portfolio-docs')
    and (select public.is_admin())
  );

create policy "portfolio storage: admin upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('portfolio-images', 'portfolio-docs')
    and (select public.is_admin())
  );

create policy "portfolio storage: admin update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('portfolio-images', 'portfolio-docs')
    and (select public.is_admin())
  )
  with check (
    bucket_id in ('portfolio-images', 'portfolio-docs')
    and (select public.is_admin())
  );

create policy "portfolio storage: admin delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('portfolio-images', 'portfolio-docs')
    and (select public.is_admin())
  );
```

### 5.5 Seed Awal (dijalankan sekali, manual)

```sql
-- 1. Buat akun admin lewat Supabase Dashboard > Authentication > Add user.
-- 2. Matikan sign-up: Authentication > Providers/Settings > "Allow new users to sign up" = OFF.
-- 3. Daftarkan akun tersebut sebagai admin:
insert into public.admin_users (user_id)
select id from auth.users where email = 'EMAIL_ADMIN_ANDA@example.com';

-- 4. Baris profil awal (hanya satu baris yang diizinkan)
insert into public.profiles (full_name, headline, bio, contact_email)
values ('Your Name', 'Your Headline', 'Short bio...', 'EMAIL_ADMIN_ANDA@example.com');
```

> Ukuran file dan tipe MIME di bucket dicek berdasarkan metadata/header upload, bukan isi biner (*magic bytes*). Untuk portofolio single-admin, risiko ini diterima karena hanya admin yang bisa mengunggah.

---

## 6. Keamanan

### 6.1 Autentikasi & Otorisasi (berlapis)
1. **Supabase Auth:** sign-up dimatikan. Login email & password. Disarankan mengaktifkan MFA untuk akun admin.
2. **Middleware:** memastikan sesi valid untuk host admin.
3. **Layout admin & Server Action:** setiap kali memanggil `supabase.rpc('is_admin')`; jika `false`, redirect/tolak. (Server Action adalah endpoint HTTP publik, jadi wajib diperiksa ulang.)
4. **RLS & Storage policy:** garis pertahanan terakhir. Meskipun lapisan aplikasi bocor, database tetap menolak penulisan oleh non-admin.

### 6.2 Cookie Sesi
Cookie sesi Supabase bersifat **host-only untuk `admin.domain.com`** (jangan set atribut `domain=.domain.com`). Situs publik tidak membuat/membaca sesi sehingga tidak ada kebocoran cookie ke `domain.com`.

### 6.3 Markdown & XSS
Render dengan `react-markdown` + `rehype-sanitize`. HTML mentah tidak diaktifkan. Tautan eksternal memakai `rel="noopener noreferrer"` dan `target="_blank"`.

### 6.4 Risiko yang Diterima (Accepted Risks)

| Risiko | Keputusan |
| :--- | :--- |
| Gambar/PDF dari proyek `draft` bisa diakses jika URL diketahui (bucket publik). | **Diterima.** Halaman web draft tetap 404 dan draft tidak masuk sitemap; hanya file-nya yang terjangkau via URL langsung. Jangan mengunggah dokumen sensitif ke proyek draft. |
| Email di `mailto:` dapat di-*scrape* bot. | Diterima. Gunakan alamat email khusus portofolio. |
| Validasi MIME berbasis header, bukan isi file. | Diterima (lihat catatan 5.5). |

---

## 7. Kebutuhan Non-Fungsional

1. **Performa:** `next/image` untuk optimasi gambar (WebP/AVIF). Tambahkan host Supabase ke `images.remotePatterns`. Target Lighthouse **90+** (Performance, Accessibility, SEO) di halaman publik.
2. **Responsivitas:** publik dan admin nyaman di desktop, tablet, smartphone.
3. **Aksesibilitas:** `alt` text untuk gambar (field `alt` tidak ada di skema MVP; gunakan judul proyek sebagai fallback), kontras warna memadai, navigasi keyboard.
4. **State & Error:** halaman 404 kustom, tampilan kosong ("No projects yet"), pesan error yang jelas saat upload gagal (ukuran/tipe/jaringan), indikator progres upload.
5. **Backup:** Ekspor database berkala (`pg_dump` atau fitur backup Supabase sesuai paket) dan simpan salinan CV/gambar penting secara lokal. Periksa kebijakan backup paket Supabase yang dipakai.
6. **Ketersediaan:** Proyek Supabase paket gratis dapat di-*pause* setelah periode tidak aktif. Untuk portofolio yang dilihat rekruter, ini fatal. Mitigasi: Vercel Cron yang melakukan query ringan berkala, atau paket berbayar. Verifikasi kebijakan terkini sebelum peluncuran.

---

## 8. SEO

| Item | Spesifikasi |
| :--- | :--- |
| **Metadata** | `generateMetadata` per halaman: `title`, `description` (dari `summary`/`headline`), `alternates.canonical` berbasis `NEXT_PUBLIC_SITE_URL`. |
| **Open Graph & Twitter** | `og:title`, `og:description`, `og:image`. Untuk proyek: `thumbnail_url` sebagai gambar utama. Untuk beranda: `avatar_url` atau gambar OG generik via `opengraph-image.tsx` (`next/og`) sebagai fallback. `twitter:card = summary_large_image`. |
| **sitemap.xml** | `app/(public)/sitemap.ts`: beranda, `/projects`, dan semua `/projects/{slug}` berstatus `published` dengan `lastModified = updated_at`. Memakai data bertag `projects` sehingga ikut ter-revalidate. |
| **robots.txt** | `app/(public)/robots.ts`: izinkan semua dan sertakan alamat sitemap. Host admin ditangani lewat header `X-Robots-Tag: noindex, nofollow` dan `metadata.robots` di layout admin. |
| **Structured data (JSON-LD)** | Beranda: `Person` (name, jobTitle, sameAs dari `social_links`). Detail proyek: `CreativeWork` (name, description, image, dateModified). |
| **Draft** | Tidak masuk sitemap, halaman 404, dan tidak di-index. |
| **Lainnya** | Satu `<h1>` per halaman, `lang="en"` pada `<html>`, URL slug yang deskriptif. |

---

## 9. Roadmap Pengembangan

| Fase | Fokus | Deliverable |
| :--- | :--- | :--- |
| **1. Setup & Infrastruktur** | Init Next.js, jalankan SQL bagian 5, tambah kedua domain ke satu project Vercel, atur env, `middleware.ts` + struktur `app/admin`. | Repo berjalan; host publik dan admin terpisah (juga di `admin.localhost`); `/admin` di domain publik = 404. |
| **2. Auth & Backend Admin** | Supabase Auth (`@supabase/ssr`), guard `is_admin()`, Server Actions CRUD proyek/profil, helper revalidasi bertag, helper upload langsung + pembersihan file. | Admin bisa login, menyimpan data, dan mengunggah file; non-admin ditolak. |
| **3. Dashboard Admin** | Daftar proyek, form tambah/edit (Markdown Write/Preview, autocomplete), uploader drag-and-drop dengan progres, halaman profil. | CMS admin fungsional penuh. |
| **4. Website Publik** | Beranda, `/projects` dengan filter klien, detail proyek, tombol Open PDF, kontak `mailto:`, SEO (bagian 8). | Situs publik penuh dengan data dinamis. |
| **5. Pengujian & Peluncuran** | Jalankan seluruh kriteria uji bagian 10, audit Lighthouse, cek responsivitas, atur cron anti-pause (jika perlu), peluncuran. | Situs aktif di `domain.com` dan `admin.domain.com`. |

---

## 10. Kriteria Penerimaan & Pengujian

### 10.1 Keamanan / RLS
- [ ] Anon **tidak dapat** `SELECT` proyek berstatus `draft` (hasil kosong).
- [ ] Anon **tidak dapat** `INSERT/UPDATE/DELETE` di `projects` dan `profiles`.
- [ ] Anon **tidak dapat** upload, update, hapus, atau *list* objek di kedua bucket.
- [ ] Pengguna terautentikasi yang **bukan** admin (uji dengan akun kedua sementara, lalu hapus) ditolak menulis ke tabel dan bucket.
- [ ] `admin_users` tidak dapat dibaca/ditulis via API oleh siapa pun.
- [ ] Sign-up baru ditolak oleh Supabase Auth.
- [ ] `service_role` key tidak ada di repo, bundle klien, maupun env Vercel.
- [ ] `domain.com/admin/*` mengembalikan 404.
- [ ] Server Action dipanggil tanpa sesi admin ditolak.

### 10.2 Upload
- [ ] Gambar 5 MB lolos; > 5 MB ditolak dengan pesan jelas.
- [ ] PDF 10 MB lolos; > 10 MB ditolak.
- [ ] File non-gambar/non-PDF (mis. `.exe`, `.svg`, `.gif`) ditolak oleh klien **dan** bucket.
- [ ] Mengganti thumbnail/CV menghapus file lama setelah DB tersimpan.
- [ ] Menghapus proyek menghapus seluruh file miliknya.
- [ ] Kegagalan jaringan saat upload tidak merusak data proyek yang sudah ada.

### 10.3 Fungsional & Cache
- [ ] Edit proyek: halaman `/projects`, `/projects/[slug]` ter-update dalam hitungan detik.
- [ ] Mengubah slug: URL lama menjadi 404, URL baru tayang, sitemap ter-update.
- [ ] Mengubah status ke `draft`: proyek hilang dari daftar, detail 404, hilang dari sitemap.
- [ ] Filter kategori "web app" dan "Web App" menghasilkan hasil yang sama.
- [ ] Urutan: featured dulu, lalu `sort_order`, lalu terbaru.
- [ ] Update profil/CV langsung tampil di beranda.
- [ ] Markdown dengan `<script>` atau HTML mentah tidak dieksekusi.
- [ ] Tombol View CV dan Open Case Study membuka tab baru.

### 10.4 Kualitas
- [ ] Lighthouse publik ≥ 90 (Performance, Accessibility, SEO) di mobile dan desktop.
- [ ] `sitemap.xml` dan `robots.txt` valid; OG preview benar (uji dengan debugger sosial media).
- [ ] Tata letak benar di lebar 360 px, 768 px, dan 1280 px.

---

## 11. Asumsi yang Perlu Dikonfirmasi

| # | Asumsi | Dampak jika berbeda |
| :--- | :--- | :--- |
| 1 | `sort_order` diedit lewat input angka di form (bukan drag-and-drop). | Drag-and-drop menambah pekerjaan di Fase 3. |
| 2 | Kontak berupa bagian `#contact` di beranda + footer, bukan halaman terpisah. | Perlu route `/contact` tambahan. |
| 3 | Default status proyek baru adalah `draft`. | Ubah default di SQL bila ingin langsung `published`. |
| 4 | Tidak ada field `alt` per gambar; judul proyek dipakai sebagai alt. | Perlu kolom/struktur tambahan untuk alt per gambar galeri. |
