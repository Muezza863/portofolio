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

# Development Tickets (Lanjutan): Fase 5 UI/UX & Fase 6 Pengujian

Pelengkap `development_tickets.md` (Fase 1–4 tidak ditulis ulang). Mengacu pada **PRD v1.1** dan skill **ui-ux-pro-max** (urutan prioritas skill: Accessibility → Touch & Interaction → Performance → Style → Layout → Typography & Color → Animation → Forms → Navigation → Charts).

> **Penomoran:** Fase 5 lama (Pengujian, Audit & Peluncuran) menjadi **Fase 6**: `T-21 → T-31`, `T-22 → T-32`, `T-23 → T-33`. Fase 5 baru memakai `T-21` s.d. `T-30`.
> **Revisi v3:** skill kini lengkap (skrip, data, referensi tersedia), sehingga query **benar-benar dijalankan** dan hasilnya diverifikasi. Nilai desain di bawah berasal dari output skill, dengan keputusan terima/tolak yang dicatat.

---

## 1. Status Skill & Hasil Verifikasi

Skill `ui-ux-pro-max` dijalankan dari foldernya (`scripts/search.py`) pada produk **portofolio personal**, stack **Next.js (App Router) + shadcn/ui** (dari PRD).

**Temuan penting:** output `--design-system` mentah **tidak boleh dipakai apa adanya**. Palet cocok, tetapi gaya, tipografi, dan pola halaman yang dikembalikan generator tidak sesuai produk (rekruter/klien melihat portofolio profesional) dan sebagian bertabrakan dengan aturan skill sendiri maupun PRD. Karena itu, sesuai Query Contract skill ("verify... before applying"), setiap bagian diverifikasi per domain lalu diputuskan:

| Aspek | Output skill | Keputusan | Alasan / dasar verifikasi |
| :--- | :--- | :--- | :--- |
| Kecocokan produk | Query `"portfolio"` (domain `product`): **0 hasil**. Retry `"developer portfolio personal"`: cocok **Portfolio/Personal** (primary: *Motion-Driven + Minimalism & Swiss Style*; secondary: Brutalism, Aurora UI; pola: Storytelling-Driven). | **Diterima** (setelah retry) | Retry sekali sesuai aturan; tipe produk terverifikasi. |
| Palet warna | Portfolio/Personal: monokrom + aksen biru (`--domain color`, juga muncul di `--design-system`). | **Diterima** | Cocok produk; mode terang didukung. Kontras dihitung (lihat bagian 2). |
| Gaya visual | `--design-system` memilih **Brutalism** (efek: *"No smooth transitions (instant), sharp corners 0px, bold 700+"*). | **Ditolak** | Transisi instan (0 ms) bertentangan dengan anti-pattern skill "instant state changes" (Touch & Interaction). Dipilih **Minimalism & Swiss Style** (primary pada baris produk) + **Motion-Driven versi terbatas** (reveal via Intersection Observer; tanpa parallax). |
| Pola halaman | **Scroll-Triggered Storytelling** (bab: problem → journey → solution → climax). | **Diadaptasi** | Struktur "masalah/solusi" tidak relevan untuk portofolio. Dipakai prinsipnya (narasi tetap utuh tanpa efek scroll, tampil final saat reduced-motion), dengan bagian: Hero → Featured Projects → Contact. Rujukan struktur: pola `Minimal Single Column` (Hero > deskripsi singkat > CTA > Footer). |
| Tipografi | **Caveat / Quicksand** (tulisan tangan, santai). | **Ditolak** | Mood tidak cocok untuk audiens profesional. Publik: **Archivo (heading) + Space Grotesk (body)** (pairing *Minimalist Portfolio*, cocok "portfolio, creative professionals"). Admin: **Inter** (pairing *Minimal Swiss*, cocok "dashboards, admin panels"). |
| Motion | Snippet GSAP *Stagger List* (300–450 ms, `back.out(1.4)`, stagger 0,06 s). | **Diadaptasi ke CSS** | GSAP tidak dipakai (performa/Lighthouse ≥ 90; lihat Pagar Pembatas). Durasi 300–450 ms dipertahankan; stagger diubah ke 30–50 ms (aturan `stagger-sequence`); easing `ease-out` tanpa overshoot `[ASUMSI]`. |
| Dark mode | Palet/gaya menyebut dark didukung; shadcn: "Support dark mode". | **Ditolak** | Dark mode di luar ruang lingkup (PRD 1.3). |
| Dial | variance 6, motion 5, density 4 (publik); density 8 sebagai acuan admin. | **Diterima** | Skala spasi diambil dari output `--tokens css` (bagian 2). |

Hal yang masih `[ASUMSI]`/`[VERIFIKASI]`: font mono untuk label teknis memakai *system monospace stack* (tidak ada hasil skill khusus); versi Tailwind proyek (apakah v4 dengan `@theme inline`, sesuai panduan shadcn skill) harus dicek di `package.json`; query `"hamburger menu overlay"` mengembalikan 0 hasil, sehingga pola menu mobile memakai aturan prioritas bawaan skill (fallback, bukan kecocokan database).

---

## 2. Token Terverifikasi (dari `--tokens css`, tema terang saja)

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

Aturan turunan: **border input/komponen interaktif** tidak boleh memakai `--color-border` (1,22:1, di bawah 3:1 untuk batas komponen). Gunakan `--color-muted-foreground` (`#475569`, 7,26:1) `[ASUMSI: pilihan token]`. Status Draft/Published/Featured tidak boleh hanya dibedakan lewat warna (teks + ikon wajib).

### Spasi (kelipatan 4/8, hasil dial `--density`)

| Token | Publik (density 4) | Admin (density 8) |
| :--- | :--- | :--- |
| `--space-xs` | 4px | 2px |
| `--space-sm` | 8px | 4px |
| `--space-md` | 16px | 8px |
| `--space-lg` | 24px | 12px |
| `--space-xl` | 32px | 16px |
| `--space-2xl` | 48px | 24px |
| `--space-3xl` | 64px | 32px |

### Tipografi (diganti dari output mentah; lihat keputusan)
- `--font-heading`: **Archivo** (publik) · `--font-body`: **Space Grotesk** (publik) · admin: **Inter**.
- Dimuat via `next/font` (self-hosted, tanpa link font eksternal), memakai font variabel bila tersedia, bobot minimal (mis. Archivo 400/600/700, Space Grotesk 400/500, Inter 400/500/600) `[panduan stack nextjs skill]`.
- Body ≥ 16 px, line-height 1.5–1.75, panjang baris konten 65–75 karakter. Admin: input dan teks mobile 16 px (hindari zoom otomatis iOS), teks tabel desktop 14 px `[ASUMSI]`.

### Bentuk & gerak (dari baris gaya Minimalism & Swiss + referensi skill)
- Grid 12 kolom, `max-width: 1200px`, jarak antar-kolom 2rem. Radius `0px`, **tanpa bayangan dan gradien**, satu aksen utama (biru). Hover kartu: perubahan border/warna + `translateY(-2px)` (bukan bayangan).
- Hover/transisi UI ≈ 200 ms (gaya Minimalism: 200–250 ms); reveal 300–450 ms `ease-out`; stagger 30–50 ms per item; animasi keluar ≈ 60–70% durasi masuk; hanya `transform`/`opacity`.
- Breakpoint tetap **360 / 768 / 1280 px** (PRD menang atas contoh 375/768/1024/1440 di skill), tanpa scroll horizontal.

---

## 3. Protokol Query & Log Keputusan (berlaku untuk seluruh Fase 5)

Aturan skill, diterapkan sebagai kewajiban:

1. Mode terkecil yang cukup: `--design-system` (arah visual), satu `--domain` (masalah terarah), `--stack` (implementasi; stack proyek: `nextjs` dan `shadcn`). **Jangan mengasumsikan stack lain.**
2. Satu niat dominan, 2–5 kata. Verifikasi domain/kategori, identitas hasil teratas, dan kecocokan produk/platform sebelum memakai hasil.
3. **Retry sekali** bila kosong/off-topic. Bila tetap gagal: nyatakan "tidak ada kecocokan terverifikasi" dan labeli panduan umum sebagai *fallback*. **Jangan mem-persist output yang belum terverifikasi.**
4. Aksesibilitas: satu hasil yang dapat diamati per query; jangan menerima hasil generik untuk kriteria WCAG spesifik.
5. **Hasil query = rekomendasi, bukan perintah.** Tidak boleh mengalahkan PRD, `SKILLS.md`, atau Pagar Pembatas. Bila bertabrakan (dark mode, GSAP, Brutalism instan), **tolak dan catat**.
6. Jangan memasukkan data pribadi ke query/output yang disimpan.
7. Catat setiap query di `docs/design-decisions.md` (ticket, query, domain/stack, hasil teratas, diterima/ditolak, alasan). Bagian 1 dan 4 dokumen ini adalah log awalnya.
8. Jangan `--force` menimpa `MASTER.md`/halaman/`preview.html` tanpa izin eksplisit; baca `MASTER.md` yang ada dulu.

---

## 4. Pagar Pembatas (Guardrails)

Fase ini **hanya mengubah tampilan, interaksi, dan gerak**; tidak boleh mengubah perilaku yang diputuskan PRD.

| Pagar | Alasan |
| :--- | :--- |
| **Tidak ada dark mode.** Token gelap dari skill diabaikan. | PRD 1.3 |
| Tidak ada analitik, i18n, formulir kontak, editor WYSIWYG, drag-and-drop pengurutan proyek. | PRD 1.3 |
| Halaman publik tetap statis/ISR: dilarang `cookies()`, `headers()`, `searchParams` server demi efek visual. Komponen server secara default; **client island** hanya untuk bagian interaktif (`Reveal`, filter, menu mobile). | PRD 4.3; panduan stack nextjs skill ("Server Components by default", "Push Client Components down") |
| Tidak memakai GSAP/SplitText; pola dari skill diterjemahkan ke CSS + `IntersectionObserver`. GSAP baru boleh ditambahkan atas persetujuan pemilik. | Lighthouse ≥ 90 (PRD 7.1) |
| Tidak ada parallax. | Aturan skill: parallax hanya sparing dan wajib patuh reduced-motion; tidak diperlukan MVP |
| Filter proyek tetap sisi klien; PDF tetap tombol **Open** tab baru. | PUB-02, PRD 0 #8 |
| `alt` gambar tetap fallback judul proyek. | PRD 7.3, 11 #4 |
| UI dalam **English**; tidak ada RTL (`--rtl` tidak dipakai). | Header PRD |
| Ikon SVG `lucide-react` (bukan emoji). | Aturan skill (Style Selection) |
| `references/pro-rules.md` dan "Before Delivering App UI" skill ditujukan untuk UI **native/mobile**; hanya bagian relevan (aksesibilitas, kontras, umpan balik) yang diambil. | Cakupan skill |

---

## Fase 5: Implementasi Desain UI/UX

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-21** | Design System Terverifikasi: Persist, Token & Font | (1) Periksa `design-system/dynamic-portfolio/MASTER.md`; bila ada, baca dulu. (2) Jalankan `--design-system` dengan `--variance 6 --motion 5 --density 4 --tokens css --preview`, `-p "Dynamic Portfolio"`, `--output-dir` ke root repo. (3) **Terapkan keputusan bagian 1:** pakai palet; tolak Brutalism, Caveat/Quicksand, dark mode; pakai Minimalism & Swiss + Motion-Driven terbatas, Archivo/Space Grotesk (publik) dan Inter (admin). Karena output mentah memuat bagian yang ditolak, setelah `--persist` tambahkan bagian **"Decision Overrides"** di atas `MASTER.md` yang menyatakan nilai final (gaya, font, pola, spasi admin, larangan dark mode) agar dokumen tidak menyesatkan `[ASUMSI: cara menyimpan]`. (4) Buat override halaman dengan `--page`: `home`, `projects`, `project-detail`, `admin` (admin memakai skala spasi density 8). (5) Terapkan token ke tema Tailwind + variabel shadcn (tema terang saja; periksa versi Tailwind `[VERIFIKASI]`), ganti `--font-heading/--font-body` hasil ekspor dengan font terpilih, dan muat font lewat `next/font`. (6) Salin log keputusan bagian 1 dan 4 ke `docs/design-decisions.md`. | `MASTER.md` (dengan Decision Overrides), override halaman, token CSS, dan `preview.html` ada di repo; tidak ada `--force` tanpa izin; tidak ada hex mentah di komponen; font termuat via `next/font` tanpa link eksternal dan tanpa layout shift mencolok; tidak ada elemen/token dark mode; log keputusan lengkap. |
| **T-22** | Pustaka Komponen Dasar & Ikon | Kustomisasi shadcn/ui (Button, Badge, Card, Input, Textarea, Dialog, Toast, Tabs, Skeleton) memakai varian `cva` (bukan kelas kondisional inline). Varian: tombol primer/sekunder/ghost/destruktif; chip filter; badge status (Draft/Published/Featured/Open to Work); kartu proyek (radius 0, tanpa bayangan). Border input memakai `--color-muted-foreground` (bukan `--color-border`). Ikon `lucide-react`: ikon dekoratif disembunyikan dari pembaca layar (`aria-hidden`), tombol hanya-ikon wajib punya nama aksesibel (`aria-label`); toggle memakai `aria-pressed`/`aria-expanded` bila relevan. Fokus terlihat jelas dan **tidak tertutup elemen persisten** (navbar sticky, dialog). | Semua komponen punya state default/hover/focus/active/disabled/loading; tidak ada emoji sebagai ikon; target sentuh ≥ 44×44 px dengan jarak ≥ 8 px; fokus keyboard selalu terlihat; komponen dipakai bersama publik dan admin tanpa gaya duplikat. |
| **T-23** | Sistem Gerak & Dukungan Reduced-Motion | Token durasi/easing CSS (hover ≈ 200 ms; reveal 300–450 ms `ease-out`; stagger 30–50 ms; keluar ≈ 60–70% durasi masuk). Satu client island kecil `Reveal` (`IntersectionObserver`, sekali jalan). Micro-interaction: hover kartu (border + `translateY(-2px)`), press tombol, transisi chip aktif, pulse halus badge *Open to Work*. Transisi yang bisa terinterupsi (klik chip cepat) harus **dibatalkan/diganti dan langsung menetapkan state akhir**, tanpa bergantung pada `transitionend`/`animationend`. `@media (prefers-reduced-motion: reduce)` mematikan gerak non-esensial dan menampilkan state akhir. | Gerak hanya `transform`/`opacity`; konten tetap tampil tanpa JS dan saat reduced-motion; state chip benar meski transisi terinterupsi; tidak ada penundaan LCP; halaman tetap statis/ISR; tidak ada dependensi animasi baru. |
| **T-24** | Shell Publik: Navbar, Footer & Navigasi Mobile | Navbar *sticky* (Home / Projects / Contact + **View CV** bila ada), menu mobile ≤ 5 item dengan area sentuh 44 px, tutup via `Esc`/klik luar, perilaku tombol Back tetap benar (tidak merusak riwayat). Footer: `mailto:` + tautan sosial. **Skip-to-content link** untuk halaman dengan navigasi. Pastikan navbar sticky tidak menutupi elemen yang sedang fokus (gunakan `scroll-padding-top`). Satu `<h1>` per halaman. | Nyaman di 360/768/1280 px tanpa scroll horizontal; menu mobile operasional penuh via keyboard; skip link berfungsi; fokus tidak tertutup navbar; tautan eksternal `rel="noopener noreferrer"`. |
| **T-25** | Desain Beranda: Hero Editorial di Grid 12 Kolom | Terapkan `pages/home.md` dengan pola Hero → Featured Projects → `#contact`. Hero asimetris di grid 12 kolom (mis. teks 7 / avatar 5; satu kolom di mobile): nama dengan Archivo tebal, headline, bio ringkas, avatar `next/image` (dimensi dicadangkan; `priority` **hanya** pada gambar LCP), badge **Open to Work** kondisional, **View Projects**, **View CV**, tautan sosial. Judul display: batasi lebar baris (measure) dan uji pemecahan baris alami di berbagai lebar/font; **tanpa `<br>` hardcode atau `&nbsp;` massal** (`text-wrap: balance` hanya sebagai peningkatan progresif). *Featured Projects* di grid yang sama. `#contact` dengan `mailto:` besar dan jelas. | Terbaca di 360/768/1280 px; CLS < 0,1; tombol CV tersembunyi bila kosong; hanya satu gambar `priority`; data tetap dari cache tag `profile`/`projects`; kontras sesuai bagian 2. |
| **T-26** | Desain Daftar Proyek & Filter | Terapkan `pages/projects.md`. Kartu: thumbnail rasio tetap, judul, summary (*line-clamp*), label tech stack, penanda *featured* berupa teks/ikon. Filter sebagai **chip** dalam kontainer yang dapat di-scroll sendiri. Label chip: `nowrap` dengan teks yang dapat menyusut (ellipsis), teks penuh tersedia untuk keyboard/sentuh (bukan tooltip hover saja). Jumlah hasil diumumkan sebagai **satu pesan status atomik** yang bermakna (mis. "12 projects"), bukan angka telanjang, dan bukan banyak live region. Tombol **Clear filters**; *empty state* "No projects yet" / "No matching projects". | Filter tetap sisi klien dan case-insensitive; chip memakai `aria-pressed`, dapat dioperasikan keyboard, dan tidak membungkus ke baris kedua; hanya satu live region sopan untuk jumlah hasil; urutan kartu sesuai PRD. |
| **T-27** | Desain Detail Proyek & Tipografi Markdown | Terapkan `pages/project-detail.md`. Header: judul, summary, meta, **Live Demo**, **Source Code**, **Open Case Study (PDF)** (tab baru). Gaya `prose` kustom untuk Markdown (heading, daftar, kutipan, kode, tabel yang scroll di dalam kontainernya, tautan, gambar `max-width: 100%`). Panjang baris 65–75 karakter. Galeri rasio tetap; opsional dialog pembesar gambar mengikuti aturan **Modal Dialog Focus**: fokus masuk ke dialog, Tab terkunci di dalam, `Esc` menutup, fokus kembali ke pemicu. | Markdown terbaca nyaman; blok kode/tabel panjang tidak membuat halaman scroll horizontal; galeri tanpa CLS; dialog lulus uji keyboard; tanpa `rehype-raw`, sanitasi tetap aktif. |
| **T-28** | Polishing UI Admin: Login, Form, Tabel & Uploader | Terapkan `pages/admin.md` (spasi density 8, font Inter; input 16 px di mobile). Login (T-07): izinkan password manager dan paste, tanpa tes kognitif. Sidebar responsif; tabel proyek dengan badge status (teks + ikon); dialog hapus yang menyebut konsekuensi (baris DB + file Storage). Form: label selalu terlihat, teks bantu, **ringkasan error fokusable di atas form** (fokus pindah ke ringkasan setelah submit gagal, tiap item tertaut ke field) **plus** error inline di dekat field (`aria-describedby`); loading pada tombol simpan; toast hasil. Uploader (T-13): state *idle/drag-over/uploading/error/done*, progress bar, pesan error spesifik (ukuran/tipe/jaringan), dan **alternatif non-drag**: tombol pilih file dan kontrol pindah urutan galeri lewat tombol/menu dengan operasi keyboard (drag bukan satu-satunya cara). | Setiap aksi mengubah data punya umpan balik (loading → sukses/gagal); ringkasan error dan error inline keduanya ada; semua fungsi drag punya alternatif tombol/keyboard; login tidak memblokir paste/password manager; admin tetap `noindex`; logika otorisasi tidak berubah. |
| **T-29** | State UI Menyeluruh: 404, Error, Loading & Kosong | Rancang konsisten **404 kustom** (publik), `error.tsx`, `loading.tsx`/skeleton (publik & admin), dan *empty state* daftar proyek publik/admin. Tiap state memiliki judul, penjelasan singkat, dan **jalur pemulihan yang jelas** (kembali ke beranda / coba lagi). Teks English, tanpa detail teknis internal. | Semua state dapat dipicu dan selaras dengan desain; tidak ada error tanpa jalur pemulihan; draft/slug tidak ada tetap berstatus 404. |
| **T-30** | Brand Assets, Gambar OG & QA UI/Aksesibilitas | Favicon dan `opengraph-image.tsx` (`next/og`) sesuai token. QA berurutan sesuai prioritas skill: (1) **Aksesibilitas:** ukur kontras seluruh pasangan warna aktual (teks normal ≥ 4,5:1; batas komponen ≥ 3:1), keyboard penuh, fokus tidak tertutup, pembaca layar pada alur utama. Catatan: "Focus Not Obscured (Enhanced)" bersifat AAA; **jangan dinyatakan sebagai syarat AA**; (2) **Sentuh & interaksi:** target ≥ 44 px, umpan balik loading; (3) **Performa:** CLS < 0,1, gambar via `next/image`, hanya gambar LCP `priority`; (4) **Layout:** 360/768/1280 px tanpa scroll horizontal; (5) **Gerak:** uji `prefers-reduced-motion` dan klik chip cepat berulang. Catat temuan, perbaiki, perbarui `docs/design-decisions.md`. | Favicon dan OG image tampil benar; hasil QA tercatat per kategori dan semua temuan kritis tertutup; kontras terukur memenuhi ambang (atau token diperbaiki); tidak ada fitur di luar ruang lingkup yang ikut ditambahkan. |

---

## 5. Log Query Skill (sudah dijalankan; ulangi di repo saat T-21)

Status: ✓ cocok · ~ cocok sebagian · ✗ tidak cocok/ditolak · 0 = nol hasil.

| Ticket | Query (mode) | Hasil teratas | Status | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| T-21 | `"developer portfolio personal showcase projects"` (`--design-system`, dial 6/5/4) | Pola Scroll-Triggered Storytelling; gaya Brutalism; font Caveat/Quicksand; palet monokrom+biru | ~ (palet ✓; gaya/font/pola diadaptasi atau ditolak) | Lihat bagian 1 |
| T-21 | `"portfolio"` (`product`) | — | 0 | Retry |
| T-21 | `"developer portfolio personal"` (`product`) | Portfolio/Personal | ✓ | Konfirmasi tipe produk |
| T-21 | `"portfolio creative personal"` (`color`) | Portfolio/Personal: monokrom + aksen `#2563EB` | ✓ | Palet |
| T-21 | `"minimalism swiss style"` (`style`) | Minimalism & Swiss Style (radius 0, tanpa bayangan, grid 12 kolom, hover 200–250 ms) | ✓ | Gaya utama |
| T-21 | `"motion-driven"` (`style`) | Motion-Driven (Intersection Observer; parallax 3–5 lapis) | ~ | Hanya reveal; parallax ditolak |
| T-21 | `"minimal swiss clean portfolio"` (`typography`) | Minimalist Portfolio: Archivo + Space Grotesk; Minimal Swiss: Inter | ✓ | Font publik dan admin |
| T-21 | `"developer portfolio..." --density 8 --tokens css` | Skala spasi 2–32 px | ✓ | Spasi admin |
| T-21 | `"portfolio static images fonts"` (`--stack nextjs`) | Gunakan `next/font`; font variabel | ✓ | Pemuatan font |
| T-21 | `"theme tokens css variables"` (`--stack shadcn`) | Variabel semantik di `globals.css` + `@theme inline` | ✓ (bagian dark mode ditolak) | Pemetaan token |
| T-22 | `"icon button accessible label"` / `"decorative icon aria hidden"` (`icons`) | `icon-context-accessibility` | ✓ | Aturan ikon |
| T-22 | `"dialog button variants"` (`--stack shadcn`) | Gunakan varian `cva` | ✓ | Varian komponen |
| T-22 | `"focus not obscured"` (`ux`) | Focus Not Obscured (Enhanced, AAA) | ✓ | Fokus vs navbar/dialog |
| T-23 | `"reduced motion preference"` (`ux`) | Reduced Motion | ✓ | Reduced-motion |
| T-23 | `"rapid chip animation interrupted"` (`ux`) | Cancellable State Transitions | ✓ | Transisi chip |
| T-23 | `"scroll reveal stagger"` (`gsap`) | Preset SplitText Stagger | ✗ | Tidak relevan; ditolak (tanpa GSAP) |
| T-23 | `"client components boundary server"` (`--stack nextjs`) | Server Components default; dorong client ke bawah | ✓ | Island `Reveal` |
| T-24 | `"skip link keyboard"` (`ux`) | Skip Links | ✓ | Skip link |
| T-24 | `"mobile navigation menu"` (`ux`) | Back Button | ~ | Hanya perilaku Back |
| T-24 | `"hamburger menu overlay"` (`ux`) | — | 0 | Fallback: aturan prioritas bawaan skill |
| T-25 | `"hero social-proof"` (`landing`) | Hero + Testimonials + CTA | ✗ | Tidak ada testimoni di MVP; ditolak |
| T-25 | `"minimal direct hero cta"` (`landing`) | Minimal Single Column | ✓ | Rujukan struktur beranda |
| T-25 | `"orphan heading line balance"` (`ux`) | Heading Line Balance | ✓ | Judul hero |
| T-25 | `"image layout shift reserve space"` (`ux`) | Font Loading | ✗ | Retry |
| T-25 | `"image dimensions aspect ratio cls"` (`ux`) | Image Optimization; Image Scaling | ~ | Dipadukan dengan `content-jumping` (quick-reference) |
| T-25 | `"image priority lcp"` (`--stack nextjs`) | `priority` hanya untuk gambar LCP | ✓ | Gambar hero |
| T-26 | `"badge chip label wraps"` (`ux`) | Compact Label Overflow | ✓ | Label chip |
| T-26 | `"live badge count screen reader"` (`ux`) | Contextual Live Badge Updates | ✓ | Jumlah hasil |
| T-27 | `"readable line length prose"` (`ux`) | Line Length 65–75 karakter | ✓ | Markdown |
| T-27 | `"dialog focus trap restore"` (`ux`) | Modal Dialog Focus | ✓ | Dialog galeri |
| T-28 | `"error summary validation"` (`ux`) | Focusable Error Summary | ✓ | Form admin |
| T-28 | `"accessible authentication"` (`ux`) | Accessible Authentication | ✓ | Login |
| T-28 | `"dragging movements"` (`ux`) | Dragging Movements | ✓ | Uploader |
| T-29 | `"empty state error recovery"` (`ux`) | Error Recovery | ~ | Jalur pemulihan |
| T-30 | `"color contrast accessible pairs"` (`ux`) | Color Contrast 4,5:1 | ✓ | QA kontras |

Perintah acuan (jalankan dari folder skill; ganti `<root>` dengan path absolut root repo):

```bash
python3 scripts/search.py "developer portfolio personal showcase projects" \
  --design-system --persist --preview --tokens css -p "Dynamic Portfolio" \
  --variance 6 --motion 5 --density 4 --output-dir "<root>"
python3 scripts/search.py "<query>" --domain ux        # per ticket
python3 scripts/search.py "<query>" --stack nextjs     # atau shadcn
```

---

## Fase 6: Pengujian, Audit & Peluncuran

*(Sebelumnya Fase 5. Dijalankan setelah desain Fase 5 selesai agar audit mencerminkan tampilan akhir.)*

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-31** *(dulu T-21)* | Pengujian Keamanan & RLS (Checklist 10.1) | Uji seluruh skenario keamanan: anon `SELECT` draft (kosong), anon write DB/Storage (ditolak), anon list bucket (ditolak), buat akun non-admin sementara untuk uji penolakan write lalu hapus, cek `admin_users` tidak bisa diakses API, verifikasi sign-up tertutup, cek tidak ada `service_role` di repo/bundle/env, cek `domain.com/admin/*` = 404, dan uji panggil Server Action tanpa sesi. | Seluruh 9 poin checklist Bagian 10.1 lulus 100%. |
| **T-32** *(dulu T-22)* | Pengujian Upload, Fungsionalitas & Cache (Checklist 10.2–10.3) | Uji batas ukuran file (5 MB gambar, 10 MB PDF) dan penolakan `.exe`/`.svg`/`.gif` di klien & bucket; uji hapus file lama saat ganti/hapus proyek; uji simulasi gagal jaringan; uji edit proyek, ubah slug (slug lama 404, sitemap update), ubah ke `draft`, filter case-insensitive, urutan proyek, update profil/CV, dan injeksi `<script>` di Markdown. Pastikan desain Fase 5 (animasi, state UI, alternatif non-drag di uploader) tidak mengubah perilaku fungsional di atas. | Seluruh poin checklist Bagian 10.2 dan 10.3 lulus tanpa regresi. |
| **T-33** *(dulu T-23)* | Audit Kualitas, Mitigasi Anti-Pause & Go-Live (Checklist 10.4) | Jalankan audit Google Lighthouse di mobile dan desktop pada desain final (target ≥ 90 untuk Performance, Accessibility, SEO). Uji responsivitas pada 360 px, 768 px, dan 1280 px serta cek OG debugger (termasuk gambar OG dari T-30). Setup Vercel Cron query ringan berkala jika memakai Supabase free tier agar database tidak *pause*, dan catat jadwal backup DB/aset. | Skor Lighthouse ≥ 90; situs live stabil di `domain.com` dan `admin.domain.com`. |

---

## Urutan & Dependensi Ringkas

`T-21` (design system terverifikasi) → `T-22` (komponen) → `T-23` (gerak) → `T-24` (shell publik) → `T-25` / `T-26` / `T-27` (halaman publik, paralel) → `T-28` (admin; dapat paralel dengan T-25–T-27 setelah T-22) → `T-29` (state UI) → `T-30` (QA UI) → **Fase 6** (`T-31` → `T-32` → `T-33`).