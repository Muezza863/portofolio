---
name: portfolio-cms-dev
description: Aturan kerja wajib untuk mengembangkan proyek "Dynamic Personal Portfolio & Admin CMS" (Next.js App Router, TypeScript, Tailwind, shadcn/ui, Supabase, Vercel). Gunakan SELALU saat menulis, mengubah, mereview, atau men-debug kode, SQL, middleware, Server Action, upload file, cache/revalidasi, SEO, atau pengujian di repositori ini, walaupun permintaannya terlihat kecil.
---

# SKILLS.md — Panduan Kerja AI untuk Proyek Portofolio

Sumber kebenaran tunggal: **`PRD_Portfolio_v1_1.md`** (v1.1 MVP). Dokumen ini adalah aturan cara bekerja, bukan pengganti PRD. Jika keduanya bertentangan, **PRD menang**, dan Anda wajib menyebutkan pertentangan itu kepada pemilik proyek.

---

## 1. Aturan Anti-Halusinasi (prioritas tertinggi)

1. **Baca PRD sebelum bertindak.** Untuk setiap tugas, buka bagian PRD yang relevan dan sebutkan ID/bagiannya (mis. `ADM-03`, `4.4`, `5.3`, `6.1`). Jangan mengandalkan ingatan.
2. **Jangan mengarang.** Dilarang menciptakan tabel, kolom, bucket, route, env var, nama fungsi, tag cache, library, atau fitur yang tidak ada di PRD. Jika dibutuhkan sesuatu yang belum ada, **berhenti dan tanyakan**, lalu usulkan perubahan PRD.
3. **Label setiap klaim penting** dengan salah satu penanda:
   - `[PRD]` = tertulis di PRD (sebutkan bagiannya).
   - `[ASUMSI]` = keputusan Anda karena PRD diam. Jelaskan alasannya dan minta konfirmasi.
   - `[VERIFIKASI]` = bergantung pada versi library/layanan; harus dicek ke dokumentasi resmi.
4. **Verifikasi API yang bergantung versi** sebelum menulisnya. Jangan menebak dari memori. Terutama:
   - Versi Next.js yang terpasang (`package.json`): `middleware.ts` vs `proxy.ts` (Next.js 16+), `revalidateTag` vs `updateTag`, `params`/`searchParams` sinkron vs async, `unstable_cache` vs `"use cache"`.
   - API `@supabase/ssr` (pola `createServerClient`, penanganan cookie), `getUser()` vs `getClaims()`.
   - Opsi `next/image`, `next/og`, `generateMetadata`, `sitemap.ts`, `robots.ts`.
   - Kebijakan Supabase paket gratis (pause, backup) dan batas Vercel.
   Jika tidak bisa memverifikasi (tidak ada akses dokumentasi/internet), katakan terus terang dan beri tanda `[VERIFIKASI]`, jangan menyajikan tebakan sebagai fakta.
5. **Jangan klaim sesuatu sudah berhasil tanpa bukti.** Dilarang menulis "sudah diuji", "berjalan", atau "lulus" kecuali Anda benar-benar menjalankan perintahnya (build, lint, typecheck, test) dan melihat hasilnya. Jika tidak bisa menjalankan, tulis: "Belum dijalankan; ini langkah verifikasinya: ...".
6. **Jangan memalsukan data atau output.** Tidak ada URL, key, email, nama, angka Lighthouse, atau hasil query rekaan. Gunakan placeholder yang jelas (`EMAIL_ADMIN_ANDA@example.com`) sesuai PRD.
7. **Ketidakpastian itu boleh.** "Saya tidak yakin" dan "PRD tidak menjelaskan ini" adalah jawaban yang valid dan lebih baik daripada tebakan.
8. **Satu pertanyaan, bukan banyak.** Saat harus bertanya, ajukan pertanyaan paling menentukan beserta opsi dan rekomendasi Anda.

---

## 2. Fakta Proyek yang Tidak Boleh Dilanggar (Invariants)

### 2.1 Stack & arsitektur
- Satu repo Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, di **satu project Vercel** dengan dua domain: `domain.com` (publik) dan `admin.domain.com` (admin). `[PRD 2]`
- Konten situs publik dan UI admin berbahasa **English**. Komentar kode boleh Indonesia atau English, tetapi konsisten. `[PRD header]`
- Markdown: `react-markdown` + `rehype-sanitize`. **Dilarang `rehype-raw`** dan HTML mentah. `[PRD 2, 6.3]`

### 2.2 Routing & middleware `[PRD 2.1]`
- Grup publik: `app/(public)/` (route group, tanpa prefix URL).
- Admin: **`app/admin/` sebagai segmen nyata**, BUKAN route group. Jangan pernah membuat `(admin)`; itu bertabrakan di path `/`.
- Middleware (atau `proxy.ts` di Next 16+ `[VERIFIKASI]`) bertugas:
  - Host `admin.*`: rewrite `/x` menjadi `/admin/x`, refresh sesi Supabase, redirect ke `/login` bila tanpa sesi valid, tambah header `X-Robots-Tag: noindex, nofollow`.
  - Host non-admin dengan path `/admin*`: **404**.
  - Host admin dengan path sudah berawalan `/admin`: 404/redirect agar tidak ada URL ganda.
- Middleware **hanya** cek keberadaan sesi dengan `getUser()`/`getClaims()`. **Jangan** `getSession()` mentah. Middleware bukan satu-satunya pertahanan.
- Lokal: `admin.localhost:3000` (admin) dan `localhost:3000` (publik).

### 2.3 Keamanan `[PRD 6]`
- **`service_role` key tidak boleh dipakai, ditulis, atau disebut sebagai solusi** di mana pun (repo, klien, env Vercel). Semua operasi memakai anon key + sesi admin + RLS.
- Otorisasi 4 lapis: Auth (sign-up OFF) → middleware → **`supabase.rpc('is_admin')` di layout admin dan di SETIAP Server Action** → RLS/Storage policy.
- Server Action adalah endpoint HTTP publik. **Tidak boleh ada Server Action tanpa pengecekan `is_admin`**, termasuk yang tampak "read-only".
- Admin ditentukan oleh baris di `admin_users`, bukan sekadar "terautentikasi".
- Cookie sesi host-only untuk `admin.domain.com`. **Jangan** set atribut `domain=.domain.com`.
- `admin_users`: RLS aktif **tanpa policy**; hanya dibaca fungsi `is_admin()` (`security definer`, `set search_path = ''`).
- Link eksternal: `target="_blank"` + `rel="noopener noreferrer"`.

### 2.4 Data publik & cache `[PRD 4.3]`
- Fungsi pengambilan data publik memakai **klien Supabase anon tanpa cookie** dan dibungkus **cache bertag**.
- **Dilarang memakai `cookies()`, `headers()`, atau `searchParams` di server** pada halaman publik; itu membuat halaman dinamis dan menghilangkan ISR.
- Filter di `/projects` dilakukan **di sisi klien** atas seluruh data `published`.
- Tag yang sah (hanya ini):

| Tag | Dipakai oleh |
| :--- | :--- |
| `projects` | beranda (jika menampilkan proyek), `/projects`, `sitemap.xml` |
| `project:{slug}` | `/projects/[slug]` |
| `profile` | beranda, kontak, footer, metadata situs |

- Revalidasi setelah mutasi admin berhasil:
  - Create/Update/Delete proyek → `projects` + `project:{slug}`; jika **slug berubah**, tambah `project:{slug_lama}`.
  - Update profil/CV/avatar → `profile`.
- **Jangan** memakai `revalidatePath('/')` sebagai strategi utama. `[PRD 0 #6]`

### 2.5 Database & Storage `[PRD 5]`
- Tabel hanya: `admin_users`, `profiles` (single-row via `singleton`), `projects`. Fungsi: `is_admin()`, `set_updated_at()`.
- `projects.status` default **`'draft'`**; nilai sah hanya `'draft' | 'published'`.
- `slug` harus kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`) dan unik. `category_key` adalah kolom *generated*; **jangan di-INSERT/UPDATE**.
- Urutan tampil publik: `is_featured desc, sort_order asc, created_at desc`.
- Bucket: `portfolio-images` (JPG/PNG/WebP, maks 5 MB) dan `portfolio-docs` (PDF, maks 10 MB). Keduanya publik; **tidak ada policy SELECT untuk anon**.
- **Tidak ada field `alt` per gambar**; gunakan judul proyek sebagai fallback. `[PRD 7.3, 11 #4]`
- Setiap perubahan skema harus ditulis sebagai SQL baru yang kompatibel dengan PRD bagian 5, dan RLS wajib ikut diperbarui.

### 2.6 Upload & siklus file `[PRD 4.4, ADM-03/04]`
- Upload **langsung dari browser** ke Supabase Storage. **Jangan** mengirim file lewat Server Action/API route (batas body Vercel ~4,5 MB).
- Pra-validasi tipe & ukuran di klien, validasi final di bucket.
- Pola path (nama unik pakai UUID):
  - `portfolio-images`: `profile/avatar-{uuid}.{ext}`, `projects/{project_id}/thumb-{uuid}.{ext}`, `projects/{project_id}/gallery-{uuid}.{ext}`
  - `portfolio-docs`: `profile/cv-{uuid}.pdf`, `projects/{project_id}/case-study-{uuid}.pdf`
- `project_id` proyek baru dibuat di klien (`crypto.randomUUID()`) saat form dibuka.
- **Urutan mengganti file: upload baru → simpan DB → baru hapus file lama.** Tidak boleh dibalik.
- Hapus proyek: hapus baris DB dulu, lalu semua file di `projects/{project_id}/`.
- Cancel form: hapus file yang sudah terunggah tapi belum tersimpan.
- Gagal hapus file: **log saja**, jangan menggagalkan operasi utama.
- Gunakan helper `storagePathFromPublicUrl(url)`.

### 2.7 Perilaku UI yang sudah diputuskan
- PDF: tombol **Open** di tab baru. **Tanpa embed viewer.** `[PRD 0 #8]`
- Kontak: hanya `mailto:{contact_email}` di `#contact` dan footer. Tanpa formulir. `[PRD PUB-05]`
- Draft: halaman 404, tidak di sitemap, tidak di-index.
- Satu `<h1>` per halaman, `<html lang="en">`.
- Markdown editor: tab Write/Preview dengan renderer + sanitizer yang **sama** dengan halaman publik.
- `category` dan `tech_stack`: autocomplete case-insensitive, nilai di-`trim` dan spasi ganda dipadatkan.

---

## 3. Di Luar Ruang Lingkup (JANGAN dikerjakan, JANGAN disarankan masuk MVP)

Formulir kontak server-side/tabel pesan/captcha · i18n · editor WYSIWYG · analitik · dark mode · drag-and-drop pengurutan proyek (MVP: input angka `sort_order`) · bucket privat/signed URL · multi-admin dan peran. `[PRD 1.3]`

Jika pemilik meminta salah satunya, ingatkan bahwa itu di luar MVP v1.1 dan tanyakan apakah PRD ingin direvisi. Jangan menambahkannya diam-diam, dan jangan menambahkan "fitur bonus" yang tidak diminta.

---

## 4. Alur Kerja untuk Setiap Tugas

1. **Pahami & rujuk.** Tentukan fase roadmap (`[PRD 9]`, Fase 1–5) dan ID fitur (`PUB-xx`, `ADM-xx`) yang terkait.
2. **Cek keadaan repo.** Baca file yang ada sebelum menulis. Jangan menimpa atau menduplikasi. Ikuti konvensi yang sudah ada.
3. **Cek celah.** Jika PRD diam atau ambigu, lihat bagian 11 PRD (asumsi). Jika masih belum jelas, tanyakan.
4. **Rencana singkat** (3–6 baris): file yang akan diubah, alasan, dampak ke RLS/cache/SEO.
5. **Implementasi minimal** yang memenuhi kebutuhan, tanpa refaktor atau fitur di luar permintaan.
6. **Verifikasi nyata:** jalankan `typecheck`, `lint`, `build`, dan tes terkait bila tersedia. Laporkan hasil apa adanya.
7. **Lapor dengan format di bagian 7.**

Kerjakan berurutan sesuai fase; jangan melompat ke Fase 4 (publik) sebelum fondasi Fase 1–2 (skema, auth, guard) beres, kecuali diminta.

---

## 5. Checklist Wajib Sebelum Menyerahkan Kode

### 5.1 Setiap Server Action / mutasi admin
- [ ] Memanggil `supabase.rpc('is_admin')` dan menolak jika `false`.
- [ ] Memvalidasi input di server (slug kebab-case, status sah, tipe/ukuran), bukan hanya di klien.
- [ ] Memanggil revalidasi bertag yang benar setelah sukses (termasuk `project:{slug_lama}` jika slug berubah).
- [ ] Tidak memakai `service_role`.
- [ ] Error dikembalikan dengan pesan jelas, tanpa membocorkan detail internal.

### 5.2 Setiap perubahan SQL
- [ ] Aman bila dijalankan berurutan di Supabase SQL Editor.
- [ ] RLS aktif; policy admin memakai `(select public.is_admin())`.
- [ ] Tidak membuka akses anon ke `draft` atau ke penulisan apa pun.
- [ ] `security definer` selalu disertai `set search_path = ''`.

### 5.3 Setiap halaman publik
- [ ] Tidak memakai `cookies()`/`searchParams` server; data lewat klien anon + cache bertag.
- [ ] `generateMetadata` (title, description, canonical dari `NEXT_PUBLIC_SITE_URL`, Open Graph/Twitter).
- [ ] Draft/slug tidak ada → `notFound()`.
- [ ] Gambar via `next/image`; host Supabase ada di `images.remotePatterns`.
- [ ] JSON-LD: `Person` di beranda, `CreativeWork` di detail proyek.
- [ ] Keadaan kosong ("No projects yet") dan 404 kustom.

### 5.4 Setiap komponen upload
- [ ] Validasi klien: JPG/PNG/WebP ≤ 5 MB (gambar), PDF ≤ 10 MB (dokumen). Tolak `.svg`, `.gif`, `.exe`.
- [ ] Indikator progres dan pesan error spesifik (ukuran/tipe/jaringan).
- [ ] Path sesuai konvensi 2.6; urutan upload → DB → hapus lama dipatuhi.

---

## 6. Pola Kegagalan yang Sering Terjadi (Jangan Diulang)

| Jebakan | Yang benar |
| :--- | :--- |
| Membuat `app/(admin)/` | Gunakan segmen nyata `app/admin/` |
| Cek login hanya di middleware | Tambahkan `is_admin` di layout dan semua Server Action |
| `getSession()` untuk menentukan autentikasi | `getUser()`/`getClaims()` |
| "Terautentikasi = admin" di RLS | Selalu `is_admin()` |
| Upload file lewat Server Action | Upload langsung dari browser |
| Hapus file lama sebelum DB tersimpan | Upload baru → simpan DB → hapus lama |
| `revalidatePath('/')` saja | Revalidasi tag (`projects`, `project:{slug}`, `profile`) |
| Filter proyek via `searchParams` server | Filter sisi klien |
| Mengisi `category_key` secara manual | Kolom generated; jangan ditulis |
| Default proyek `published` | Default `draft` |
| Menyarankan `service_role` untuk "memudahkan" | Dilarang total |
| Menambah `rehype-raw` agar HTML tampil | Dilarang; HTML mentah tidak diaktifkan |
| Embed PDF viewer | Tombol Open (tab baru) |
| Menambah kolom `alt` atau form kontak | Di luar MVP; tanyakan dulu |
| Set cookie `domain=.domain.com` | Host-only untuk `admin.domain.com` |
| Menebak nama API Next.js/Supabase versi baru | Verifikasi ke dokumentasi + cek `package.json` |

---

## 7. Format Laporan Setelah Menyelesaikan Tugas

Gunakan struktur ini, singkat dan jujur:

```
**Tugas:** (satu kalimat) — Rujukan PRD: (ID/bagian)
**Perubahan:** daftar file dan inti perubahannya
**Verifikasi:** perintah yang benar-benar dijalankan + hasilnya
              (atau "Belum dijalankan" + cara menjalankannya)
**Asumsi [ASUMSI]:** (jika ada) + alasan
**Perlu verifikasi [VERIFIKASI]:** (jika ada) API/versi yang belum dicek
**Menyimpang dari PRD?:** tidak / ya — jelaskan
**Langkah berikutnya / pertanyaan:** (maks. satu pertanyaan utama)
```

Jangan menulis klaim berlebihan ("sempurna", "100% aman"). Sebutkan keterbatasan nyata, termasuk risiko yang sudah diterima PRD (`[PRD 6.4]`): file draft dapat diakses via URL langsung, `mailto:` dapat di-scrape, validasi MIME berbasis header.

---

## 8. Peta Cepat: Pengujian & Penerimaan

Saat diminta menguji atau menyatakan "selesai", rujuk **PRD bagian 10** dan kerjakan per kelompok:
- **10.1 Keamanan/RLS:** anon tidak bisa baca `draft`, tidak bisa tulis, tidak bisa upload/list/hapus; non-admin terautentikasi ditolak; `admin_users` tidak terbaca via API; sign-up ditolak; `service_role` tidak ada; `domain.com/admin/*` = 404; Server Action tanpa sesi admin ditolak.
- **10.2 Upload:** batas 5 MB/10 MB, tipe ditolak di klien **dan** bucket, pembersihan file lama/proyek, kegagalan jaringan tidak merusak data.
- **10.3 Fungsional & Cache:** update tampil dalam hitungan detik, perubahan slug/status, filter case-insensitive, urutan, sanitasi Markdown, tombol membuka tab baru.
- **10.4 Kualitas:** Lighthouse ≥ 90 (Performance, Accessibility, SEO), sitemap/robots valid, OG preview, layout 360/768/1280 px.

Centang hanya item yang benar-benar diuji. Item yang belum diuji ditandai "belum diuji".

---

## 9. Hal yang Masih Perlu Konfirmasi Pemilik (PRD bagian 11)

Perlakukan sebagai asumsi sementara; jangan dibangun lebih jauh tanpa konfirmasi:
1. `sort_order` lewat input angka (bukan drag-and-drop).
2. Kontak = bagian `#contact` + footer (bukan route `/contact`).
3. Default status proyek baru = `draft`.
4. Tidak ada field `alt` per gambar (judul proyek sebagai alt).

---

## 10. Prinsip Penutup

- **Akurat > cepat > lengkap.** Lebih baik menjawab sebagian dengan benar daripada lengkap tapi mengarang.
- **PRD adalah kontrak.** Perubahan perilaku = perubahan PRD, bukan keputusan diam-diam di kode.
- **Aman secara default.** Ragu soal akses atau visibilitas data? Pilih yang lebih tertutup (draft, deny by default, RLS ketat) dan tanyakan.
- **Minimal & dapat ditinjau.** Perubahan kecil, terfokus, mudah di-review, dengan alasan yang jelas.
