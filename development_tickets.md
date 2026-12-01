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

Skrip pencarian `scripts/search.py` dan basis data skill ui-ux-pro-max **tidak tersedia** saat dokumen ini disusun (folder skill hanya berisi `SKILL.md`). Maka arah desain di bawah **bukan hasil `--design-system`**, melainkan usulan berdasarkan tabel prioritas dan aturan skill serta penilaian desain. Konsekuensinya:

1. Ticket **T-21** mewajibkan menjalankan `--design-system` di lingkungan yang skripnya lengkap, lalu **membandingkan** hasilnya dengan brief ini. Jika berbeda, pemilik proyek memutuskan mana yang dipakai.
2. Nilai kontras warna di bawah adalah **perkiraan**; wajib diverifikasi dengan alat kontras (T-30), bukan dianggap lulus.
3. Perintah acuan (jalankan dari folder skill, `--output-dir` diarahkan ke root repo):

```bash
python scripts/search.py "developer portfolio personal showcase projects" \
  --design-system --persist -p "Dynamic Portfolio" \
  --variance 6 --motion 5 --density 4 --output-dir "<project-root>"
python scripts/search.py "portfolio" --stack nextjs
python scripts/search.py "portfolio" --stack shadcn
```

Jika hasil kosong/di luar topik, ulangi sekali dengan query lebih sempit, lalu nyatakan bahwa rekomendasi berasal dari *default* bawaan (aturan skill).

---

## Pagar Pembatas (Guardrails) untuk Seluruh Fase 5

Fase ini **hanya mengubah tampilan, interaksi, dan gerak**. Tidak boleh mengubah perilaku yang sudah diputuskan PRD.

| Pagar | Alasan (PRD) |
| :--- | :--- |
| **Tidak ada dark mode.** Hanya tema terang. | Dark mode di luar ruang lingkup (1.3). |
| Tidak ada analitik, i18n, formulir kontak, editor WYSIWYG, drag-and-drop pengurutan proyek. | Di luar ruang lingkup (1.3). Pengurutan galeri di uploader mengikuti T-13 (tombol/atur urutan), bukan menambah fitur baru. |
| Halaman publik **tetap statis/ISR**: dilarang memakai `cookies()`, `headers()`, `searchParams` server demi efek visual. | 4.3 |
| Animasi hanya di **client island** kecil; data tetap dari server cache bertag. | 4.3, 7.1 |
| Filter proyek tetap di sisi klien; PDF tetap tombol **Open** tab baru (tanpa embed). | PUB-02, 0 #8 |
| `alt` gambar tetap fallback judul proyek (tanpa field baru). | 7.3, 11 #4 |
| Konten dan UI dalam **English**. | Header PRD |
| Target Lighthouse ≥ 90 (Performance, Accessibility, SEO) tidak boleh turun karena visual. | 7.1 |
| Tidak menambah library animasi/UI berat tanpa persetujuan; default: CSS + `IntersectionObserver` + `lucide-react` (ikon SVG, **bukan emoji**). | Performa; aturan skill: SVG icons |

---

## Arah Desain: "Warm Editorial"

**Konsep:** portofolio bergaya editorial majalah teknologi: tipografi serif ekspresif untuk judul, latar hangat (off-white), satu warna aksen indigo untuk aksi, aksen oranye hanya dekoratif. Tata letak sedikit asimetris dan lapang (variance 6, density 4), gerak halus dan bermakna (motion 5). Admin memakai token yang sama namun lebih padat (density tinggi) agar terasa satu produk.

### Token Warna (tema terang saja; `[VERIFIKASI kontras di T-30]`)

| Token | Nilai | Pemakaian |
| :--- | :--- | :--- |
| `--background` | `#FAF8F5` | Latar halaman |
| `--card` | `#FFFFFF` | Kartu, panel |
| `--foreground` | `#14110F` | Teks utama |
| `--muted-foreground` | `#57534E` | Teks sekunder |
| `--border` | `#E7E2DA` | Garis pemisah |
| `--primary` / `--ring` | `#4338CA` | Tombol utama, tautan, focus ring |
| `--primary-foreground` | `#FFFFFF` | Teks di atas primary |
| `--accent-warm` | `#F97316` | **Dekoratif saja** (bentuk, garis, highlight). Jangan untuk teks kecil |
| `--accent-soft` | `#FFEDD5` | Latar highlight/tag unggulan |
| `--success-bg` / `--success-fg` | `#DCFCE7` / `#166534` | Badge *Open to Work*, status Published |
| `--destructive` | `#B91C1C` | Hapus, error |

Aturan: komponen memakai **token semantik**, bukan hex mentah. Status tidak boleh dibedakan hanya lewat warna (selalu ada teks/ikon).

### Tipografi (via `next/font`, self-hosted, `display: swap`, subset `latin`)

| Peran | Font | Catatan |
| :--- | :--- | :--- |
| Display & judul | **Fraunces** (variable) | Display `clamp(2.75rem, 1rem + 6vw, 5.5rem)`, line-height 1.05 |
| Body & UI | **Inter** | Basis 16 px (publik) / 14 px (admin), line-height 1.5–1.6 |
| Label teknis (tech stack, slug, meta) | **JetBrains Mono** | 1 bobot, ukuran ≥ 13 px |

Batasi bobot yang dimuat agar tidak menurunkan skor Performance.

### Spasi, Bentuk, Breakpoint
- Skala spasi basis 4/8 px. Seksi publik: ±96 px (desktop) / ±64 px (mobile). Admin: skala rapat 8–32 px.
- Radius: kartu 12–16 px; chip/badge `9999px`; input 8 px.
- Breakpoint seragam dengan PRD: **360 / 768 / 1280 px**, *mobile-first*, tanpa scroll horizontal.
- Area sentuh minimal **44×44 px**, jarak antar target ≥ 8 px.

### Sistem Gerak
| Jenis | Durasi | Aturan |
| :--- | :--- | :--- |
| Micro-interaction (hover, press, focus) | 150 ms | `transform`/`opacity` saja |
| Reveal saat scroll | 400–500 ms, *ease-out* | Sekali per elemen, stagger ≤ 60 ms |
| Elemen keluar (dialog, toast) | ≈ 200 ms | Lebih cepat daripada masuk |
| `prefers-reduced-motion: reduce` | — | Semua animasi non-esensial dimatikan; konten tetap tampil |

Dilarang menganimasikan `width`/`height`/`top`/`left`. Tidak ada animasi yang menunda konten utama (LCP).

---

## Fase 5: Implementasi Desain UI/UX

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-21** | Design System, Design Tokens & Tipografi | Jalankan `--design-system` (lihat Catatan Sumber Desain), bandingkan dengan brief ini, dan catat keputusan akhir. Terapkan token warna sebagai CSS variables dan petakan ke tema Tailwind + variabel `shadcn/ui` (tema terang saja). Muat Fraunces, Inter, JetBrains Mono lewat `next/font` (subset `latin`, `display: swap`, bobot minimal). Tentukan skala tipografi, spasi, radius, dan breakpoint. Dokumentasikan di `design-system/MASTER.md` (bila memakai `--persist`) atau `docs/design-tokens.md`. | Semua warna/ukuran di komponen berasal dari token (tidak ada hex mentah di komponen); font termuat tanpa layout shift mencolok; dokumen token ada di repo; keputusan perbandingan hasil `--design-system` vs brief tercatat. |
| **T-22** | Pustaka Komponen Dasar & Ikon | Kustomisasi komponen `shadcn/ui` (Button, Badge, Card, Input, Textarea, Dialog, Toast, Tabs, Skeleton) sesuai token. Buat varian: tombol primer/sekunder/ghost/destruktif; chip filter; badge status (Draft/Published/Featured/Open to Work); kartu proyek. Gunakan `lucide-react` (SVG) untuk semua ikon; tombol hanya-ikon wajib punya `aria-label`. Pastikan **focus ring** terlihat jelas di semua elemen interaktif dan ukuran target ≥ 44 px. | Semua komponen punya state default/hover/focus/active/disabled/loading; tidak ada emoji sebagai ikon; navigasi keyboard menampilkan fokus jelas; komponen dipakai ulang oleh publik dan admin tanpa gaya duplikat. |
| **T-23** | Sistem Gerak & Dukungan Reduced-Motion | Implementasikan utilitas gerak berbasis CSS (durasi/easing sebagai token) dan satu komponen client kecil `Reveal` memakai `IntersectionObserver` (sekali jalan, stagger terbatas). Tambahkan micro-interaction: hover kartu (naik tipis + bayangan), press tombol, transisi chip aktif, pulse halus pada badge *Open to Work*. Terapkan `@media (prefers-reduced-motion: reduce)` yang menonaktifkan semuanya. | Gerak hanya memakai `transform`/`opacity`; konten tetap terlihat tanpa JavaScript/saat reduced-motion; tidak ada penurunan skor Performance; halaman publik tetap statis/ISR (tidak ada `cookies()`/`searchParams`). |
| **T-24** | Shell Publik: Navbar, Footer & Navigasi Mobile | Desain ulang layout `app/(public)`: navbar *sticky* dengan tautan Home / Projects / Contact dan tombol **View CV** (hanya jika CV ada), menu mobile (≤ 5 item) dengan area sentuh 44 px dan penutupan via `Esc`/klik luar. Footer berisi `mailto:` kontak, tautan sosial, dan tahun. Tambahkan *skip-to-content link*. Pastikan tetap satu `<h1>` per halaman. | Navigasi nyaman di 360/768/1280 px tanpa scroll horizontal; menu mobile dapat dioperasikan penuh dengan keyboard; skip link berfungsi; tautan eksternal tetap `rel="noopener noreferrer"`. |
| **T-25** | Desain Beranda: Hero Ekspresif & Proyek Unggulan | Desain hero asimetris: nama dengan tipografi display, headline, bio ringkas, avatar dalam bingkai berbentuk organik (`next/image`, ukuran dicadangkan agar CLS < 0.1), badge **Open to Work** kondisional, tombol **View Projects** dan **View CV**, tautan sosial. Bagian *Featured Projects* berbentuk **bento grid** (kartu besar + kecil) dengan fallback satu kolom di mobile. Bagian `#contact` bergaya editorial dengan tautan `mailto:` yang besar dan jelas. | Beranda menarik dan terbaca di 360/768/1280 px; tidak ada layout shift saat gambar dimuat; tombol CV tersembunyi bila kosong; semua teks memenuhi kontras (diverifikasi di T-30); data tetap dari cache tag `profile`/`projects`. |
| **T-26** | Desain Halaman Daftar Proyek & Filter | Desain `/projects`: kartu dengan thumbnail rasio tetap (mis. 16:10), judul, summary 2–3 baris (*line-clamp*), label tech stack (font mono), penanda *featured* berupa teks/ikon (bukan hanya warna). Filter kategori & teknologi sebagai **chip** yang dapat di-scroll horizontal di dalam kontainernya sendiri (halaman tidak ikut scroll), menampilkan jumlah hasil dan tombol **Clear filters**. Tambahkan *skeleton*/transisi halus saat daftar berubah dan *empty state* "No projects yet" / "No matching projects". | Filter tetap sisi klien dan case-insensitive; chip dapat dioperasikan keyboard dan membawa `aria-pressed`; perubahan daftar diumumkan ke pembaca layar (live region sopan); urutan kartu tidak berubah dari spesifikasi PRD. |
| **T-27** | Desain Halaman Detail Proyek & Tipografi Markdown | Desain `/projects/[slug]`: header dengan judul display, summary, meta (kategori, tech stack), tombol **Live Demo**, **Source Code**, **Open Case Study (PDF)** (tab baru). Gaya `prose` kustom untuk hasil Markdown (heading, daftar, kutipan, blok kode, tabel yang scroll di dalam kontainernya, tautan, gambar). Galeri gambar dengan rasio tetap; opsional dialog pembesar gambar yang dapat dioperasikan keyboard (`Esc`, fokus terperangkap lalu dikembalikan). Panjang baris konten ≤ ~70 karakter. | Konten Markdown terbaca nyaman di semua lebar; blok kode/tabel panjang tidak menyebabkan scroll horizontal pada halaman; galeri tidak menyebabkan CLS; tidak ada `rehype-raw` dan sanitasi tetap aktif. |
| **T-28** | Polishing UI Dashboard Admin | Terapkan token yang sama dengan kepadatan lebih tinggi (font dasar 14 px, spasi rapat). Sidebar/nav responsif (kolaps jadi menu di mobile), tabel proyek dengan badge status (teks + ikon), tombol aksi dengan label jelas, dialog konfirmasi hapus yang menyebutkan konsekuensi (baris DB + file Storage). Form: label selalu terlihat (bukan placeholder saja), teks bantu, **pesan error di dekat field**, validasi inline, *loading state* pada tombol simpan, toast sukses/gagal. Uploader (T-13): zona drop dengan state *idle/drag-over/uploading/error/done*, progress bar, pesan error spesifik (ukuran/tipe/jaringan). | Admin nyaman di desktop/tablet/mobile; setiap aksi mengubah data punya umpan balik (loading → sukses/gagal); error validasi muncul di dekat field dan terhubung via `aria-describedby`; admin tetap `noindex` dan tidak ada perubahan pada logika otorisasi. |
| **T-29** | State UI Menyeluruh: 404, Error, Loading & Kosong | Rancang konsisten halaman **404 kustom** (publik), tampilan error (`error.tsx`), *loading* (`loading.tsx`/skeleton) untuk publik dan admin, serta *empty state* di daftar proyek publik/admin. Setiap state punya judul, penjelasan singkat, dan aksi lanjutan (kembali ke beranda / coba lagi). Pesan teks dalam English dan tidak membocorkan detail teknis. | Semua state dapat dipicu dan terlihat selaras dengan desain; tidak ada layar kosong tanpa penjelasan; halaman draft/slug tidak ada tetap mengembalikan status 404. |
| **T-30** | Brand Assets, Gambar OG & QA UI/Aksesibilitas | Rancang favicon dan `opengraph-image.tsx` (`next/og`) sesuai token (nama + headline, font tertanam secukupnya). Lakukan QA UI: verifikasi kontras seluruh pasangan warna (teks normal ≥ 4.5:1) dengan alat kontras, uji navigasi keyboard penuh, uji pembaca layar pada alur utama, uji 360/768/1280 px, uji `prefers-reduced-motion`, ukur CLS (< 0.1) dan target sentuh 44 px. Catat temuan dan perbaiki. | Favicon dan OG image tampil benar; hasil QA tercatat (kontras, keyboard, reduced-motion, CLS, target sentuh) dengan semua temuan kritis tertutup; tidak ada fitur di luar ruang lingkup yang ikut ditambahkan. |

---

## Fase 6: Pengujian, Audit & Peluncuran

*(Sebelumnya Fase 5. Dijalankan setelah desain Fase 5 selesai agar audit mencerminkan tampilan akhir.)*

| ID | Judul Ticket | Rincian Pekerjaan | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **T-31** *(dulu T-21)* | Pengujian Keamanan & RLS (Checklist 10.1) | Uji seluruh skenario keamanan: anon `SELECT` draft (kosong), anon write DB/Storage (ditolak), anon list bucket (ditolak), buat akun non-admin sementara untuk uji penolakan write lalu hapus, cek `admin_users` tidak bisa diakses API, verifikasi sign-up tertutup, cek tidak ada `service_role` di repo/bundle/env, cek `domain.com/admin/*` = 404, dan uji panggil Server Action tanpa sesi. | Seluruh 9 poin checklist Bagian 10.1 lulus 100%. |
| **T-32** *(dulu T-22)* | Pengujian Upload, Fungsionalitas & Cache (Checklist 10.2–10.3) | Uji batas ukuran file (5 MB gambar, 10 MB PDF) dan penolakan `.exe`/`.svg`/`.gif` di klien & bucket; uji hapus file lama saat ganti/hapus proyek; uji simulasi gagal jaringan; uji edit proyek, ubah slug (slug lama 404, sitemap update), ubah ke `draft`, filter case-insensitive, urutan proyek, update profil/CV, dan injeksi `<script>` di Markdown. Pastikan desain Fase 5 (animasi, state UI) tidak mengubah perilaku fungsional di atas. | Seluruh poin checklist Bagian 10.2 dan 10.3 lulus tanpa regresi. |
| **T-33** *(dulu T-23)* | Audit Kualitas, Mitigasi Anti-Pause & Go-Live (Checklist 10.4) | Jalankan audit Google Lighthouse di mobile dan desktop pada desain final (target ≥ 90 untuk Performance, Accessibility, SEO). Uji responsivitas pada 360 px, 768 px, dan 1280 px serta cek OG debugger (termasuk gambar OG dari T-30). Setup Vercel Cron query ringan berkala jika memakai Supabase free tier agar database tidak *pause*, dan catat jadwal backup DB/aset. | Skor Lighthouse ≥ 90; situs live stabil di `domain.com` dan `admin.domain.com`. |

---

## Urutan & Dependensi Ringkas

`T-21` (token) → `T-22` (komponen) → `T-23` (gerak) → `T-24` (shell publik) → `T-25` / `T-26` / `T-27` (halaman publik, paralel) → `T-28` (admin) → `T-29` (state UI) → `T-30` (QA UI) → **Fase 6** (`T-31` → `T-32` → `T-33`).

T-28 dapat dikerjakan paralel dengan T-25–T-27 setelah T-22 selesai.