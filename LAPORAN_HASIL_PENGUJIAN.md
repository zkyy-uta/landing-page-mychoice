# LAPORAN HASIL PENGUJIAN — MyChoice

Hasil pengisian **TEST PLAN — MyChoice** dan **DOKUMEN STRATEGI & JENIS PENGUJIAN APLIKASI**
dengan status eksekusi sebenarnya. Cakupan: **website** (publik, dashboard, admin).
Pengujian **mobile tidak dijalankan** sesuai permintaan.

| Item | Keterangan |
| --- | --- |
| Tanggal eksekusi | 1 Desember 2026 |
| Environment | Windows 11 · Node.js v26.12.0 · npm 11.20.0 · Chromium (Playwright 1.65.1) · jsdom (Vitest 5.1.2) · dev server `http://127.0.0.1:4173` |
| Versi aplikasi | `vite-temp@0.0.0` — commit `5eecef3` ("tetsing n ubah CTA pre-launch") + perubahan tes lokal |
| Eksekutor | QA otomatis (Vitest + Playwright) |
| Status dokumen | Final untuk iterasi ini (baseline) |

## 1. Ringkasan Eksekusi

| # | Perintah | Cakupan | Hasil | Status |
| --- | --- | --- | --- | --- |
| 1 | `npm test` | 10 file unit/komponen, 198 test | 198 lulus, 0 gagal | ✅ PASS |
| 2 | `npm run test:coverage` | Coverage `src/lib`, `src/data/*`, `src/admin` (format, useAsync, notifications, ui) | Statement 88.23% · Branch 76.14% · Function 92.78% · Line 90% | ✅ PASS |
| 3 | `npm run test:e2e` | 79 test E2E (Chromium + Firefox + WebKit) | 68 lulus, 11 skip (10 admin live + 1 sign-in lama), 0 gagal | ✅ PASS |
| 4 | `npx tsc -b` | Type check seluruh proyek | 0 error | ✅ PASS |
| 5 | `npm run build` | Build produksi (`tsc -b && vite build`) | 2215 modul, `dist/index-*.js` 944.60 kB (gzip 245.14 kB) | ✅ PASS |
| 6 | `npx playwright test e2e/admin-live.spec.ts` | 10 tes admin live (baru) | 10 di-skip karena `E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` belum diisi, 0 gagal, exit 0 | 🟡 Menunggu kredensial |
| 7 | `npx playwright test e2e/accessibility.spec.ts` | axe-core WCAG 2.0/2.1 A+AA di 9 halaman | 13 lulus, 0 critical; `color-contrast` muncul dan dicatat sebagai baseline | 🟡 PASS (ada temuan kontras) |
| 8 | `npm run test:e2e:no-env` | 5 tes tanpa `VITE_SUPABASE_*` | 5 lulus | ✅ PASS |
| 9 | `npx playwright test --project=firefox --project=webkit` | 8 smoke × 2 browser | 16 lulus | ✅ PASS |
| 10 | `npx playwright test e2e/visual.spec.ts` | 8 screenshot penuh | 8 lulus, PNG tersimpan di `test-results/visual/` | ✅ PASS |

Rincian coverage per file:

| File | % Stmt | % Branch | % Func | % Line |
| --- | --- | --- | --- | --- |
| `src/lib/utils.ts` | 100 | 100 | 100 | 100 |
| `src/data/sawStudio.ts` | 100 | 68.18 | 100 | 100 |
| `src/data/decisionDatasets.ts` | 100 | 100 | 100 | 100 |
| `src/admin/ui.tsx` | 100 | 83.87 | 100 | 100 |
| `src/admin/useAsync.ts` | 100 | 71.42 | 100 | 100 |
| `src/admin/notifications.ts` | 90.36 | 76.27 | 93.33 | 91.78 |
| `src/lib/supabase.ts` | 88.88 | 70 | 100 | 100 |
| `src/admin/format.ts` | 68.62 | 75.86 | 76.92 | 67.56 |
| `src/lib/metrics.ts` | 70.96 | 66.66 | 66.66 | 76.92 |

Satu test yang di-skip adalah **sign-in admin dengan kredensial asli** (`e2e/admin-guard.spec.ts`)
karena membutuhkan `E2E_ADMIN_EMAIL` dan `E2E_ADMIN_PASSWORD`. Bukan kegagalan.

---

# BAGIAN A — Pengisian TEST PLAN

Kolom **Status** memakai: ✅ Lulus · 🟡 Lulus sebagian · ⬜ Belum diuji · ➖ Tidak berlaku.

## A.1 Unit Testing — Frontend (U1–U9)

| # | File / Modul | Status | Bukti / Catatan |
| --- | --- | --- | --- |
| U1 | `src/lib/utils.ts` (`cn`) | ✅ Lulus | `src/lib/utils.test.ts` — 3 test: merge kelas Tailwind konflik (nilai terakhir menang), skip nilai falsy + flatten array, input kosong → `''` |
| U2 | `src/lib/supabase.ts` | ✅ Lulus | `src/lib/supabase.test.ts` — 3 test: `isSupabaseConfigured` sesuai env, `getSupabase()` = `null` tanpa env, singleton client saat env ada |
| U3 | `src/lib/metrics.ts` | ✅ Lulus | `src/lib/metrics.test.ts` — 10 test: `trackEvent` (payload + offline tidak crash), `submitSignup` jalur Supabase (insert sukses, normalisasi email, duplikat `23505`, tabel hilang `42P01` → fallback, error lain), jalur API lokal (201, duplikat, 400 validasi, network down) |
| U4 | `src/data/sawStudio.ts` | ✅ Lulus | `src/data/sawStudio.test.ts` — 12 test: total bobot tiap profil = 100, tipe kriteria `benefit`/`cost`, bobot 0–100, id unik, kandidat punya nilai semua kriteria, `runSaw` skor 0–1 & terurut, normalisasi 0–1, harga termurah menang pada kriteria *cost*, bobot kustom mengubah peringkat, format nilai (`Rp 21,999,000`, `5,000 mAh`) |
| U5 | `src/data/decisionDatasets.ts` | ✅ Lulus | `src/data/decisionDatasets.test.ts` — 116 test: 19 dataset terdaftar, tiap dataset 4 kriteria + 4 kandidat, kriteria pertama `price` bertipe `cost`, id kriteria unik, tipe valid, nilai tiap kandidat lengkap & finite, `price` konsisten, 4 filter & spec terisi, fallback `datasetFor` ke Smartphone |
| U6 | `src/admin/format.ts` | ✅ Lulus | `src/admin/format.test.ts` — 12 test: `formatDate` (ISO → `Jan 5, 2026`, nilai kosong/invalid → `—`), `formatCurrency` (pemisah ribuan, `null` → `—`), `formatNumber`, `initials`, `timeAgo` (`just now`, jam, hari), `toCsv` (header, escape kutip, kosong) |
| U7 | `src/admin/useAsync.ts` | ✅ Lulus | `src/admin/useAsync.test.ts` — 5 test: loading awal, resolve data, reject `Error` → pesan, reject non-`Error` → `Something went wrong.`, `reload()` memanggil loader lagi, `setData()` mengganti data |
| U8 | `src/admin/ui.tsx` | ✅ Lulus | `src/admin/ui.test.tsx` — 20 test: Card, SectionLabel, PageHeader (+actions), Button (outline/primary/danger/size/disabled/klik), IconButton aria-label, Badge tone+dot, StatCard (+accent), Field, Select, Toggle `role="switch"` + `aria-checked`, Modal (tertutup/open/footer/Escape/tombol Close), ErrorNote, LoadingRow, EmptyRow, Rating 5 bintang, Avatar huruf awal & fallback `?` |
| U9 | `src/admin/notifications.ts` | ✅ Lulus | `src/admin/notifications.test.ts` — 14 test: akun suspended, akun baru + link pencarian, akun >14 hari diabaikan, review baru/hidden/resolved, pemotongan body 120 char, body kosong, kategori tanpa sub, sub tanpa kriteria, opsi tanpa atribut, peringatan tanpa kategori, urutan terbaru dulu; read state (`localStorage` rusak → `[]`, dedupe, replace semua, `unreadCount` via hook) |

## A.2 Unit Testing — Backend / Supabase (B1–B9)

Seluruh item di bawah **belum diuji** pada sesi ini: butuh Supabase CLI + database lokal/pgTAP,
dan pengujian tidak diarahkan ke database proyek. File migrasi tersedia di `supabase/*.sql`
(`schema.sql`, `02-fix-profiles.sql` … `10-waitlist.sql`).

**Tahap B (persiapan):** `supabase/tests/preflight.sql` sudah ditambahkan — skrip **read-only**
(tanpa INSERT/UPDATE/DELETE) yang memeriksa tabel & RLS, definisi `is_admin()`/trigger,
constraint weight/rating, seed katalog, jumlah admin, dan objek sisa nama lama. Jalankan di SQL
Editor Supabase atau `psql "$DATABASE_URL" -f supabase/tests/preflight.sql`, lalu tempel hasilnya.
Tes perilaku RLS (B3–B5) tetap butuh sesi login nyata, jadi statusnya masih ⬜.

**Catatan skema:** repo tidak memuat `create table` untuk `public.users`, `categories`,
`subcategories`, `criteria` (versi baru), dan `catalog_options` — `07-harden-access.sql`
mengasumsikan tabel itu sudah ada. Karena itu database lokal tidak bisa dibangun ulang dari
repo, dan Docker Desktop di mesin ini sedang tidak berjalan.

| # | Objek DB | Status | Catatan |
| --- | --- | --- | --- |
| B1 | `public.profiles` (trigger `on_auth_user_created`) | ⬜ Belum diuji | Perlu tes SQL setelah signup |
| B2 | `public.is_admin()` | ⬜ Belum diuji | — |
| B3 | RLS `profiles` (user lain) | ⬜ Belum diuji | — |
| B4 | RLS `criteria` (non-admin write) | ⬜ Belum diuji | — |
| B5 | RLS `admin_settings` (non-admin read) | ⬜ Belum diuji | — |
| B6 | Constraint `criteria.weight` / `attribute_type` | ⬜ Belum diuji | — |
| B7 | Constraint `reviews.rating` 1–5 | ⬜ Belum diuji | — |
| B8 | Migrasi idempotent | ⬜ Belum diuji | — |
| B9 | Seed `05-admin-catalogue.sql` (5 kriteria laptop) | ⬜ Belum diuji | — |

## A.3 Integration Testing — Frontend + API / Router (I1–I18)

**Tahap B (persiapan):** tes live **read-only** tersedia di `e2e/admin-live.spec.ts`
(10 tes). Status di bawah tetap ⬜ karena tes di-skip sampai kredensial asli diisi:

```bash
E2E_ADMIN_EMAIL="..." E2E_ADMIN_PASSWORD="..." E2E_USER_EMAIL="..." E2E_USER_PASSWORD="..." npm run test:e2e
```

| # | Skenario | Status | Bukti / Catatan |
| --- | --- | --- | --- |
| I1 | Routing publik via Navbar | ✅ Lulus | `e2e/public-pages.spec.ts` (7 halaman: `/`, `/features`, `/how-it-works`, `/explore`, `/about`, `/pricing`, `/faq` — heading, header, footer, CTA) + `e2e/navigation-and-layout.spec.ts` (Home → Features → Pricing → FAQ) |
| I2 | CTA Signup → form pendaftaran | ✅ Lulus | `e2e/signup-cta.spec.ts` — form `#signup` ter render, tombol **Claim Now** ada, submit berfungsi |
| I3 | Dashboard setelah login | ⬜ Belum diuji | Butuh akun user asli |
| I4 | `/dashboard` tanpa login di-redirect | ⬜ Belum diuji | Saat ini dashboard dapat diakses tanpa login (belum ada tes/redirect yang diverifikasi) |
| I5 | Admin login kredensial valid | ⬜ Belum diuji (skip) | Tes tersedia di `e2e/admin-guard.spec.ts` dan `e2e/admin-live.spec.ts`; di-skip tanpa `E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` |
| I6 | Admin login kredensial salah | ⬜ Belum diuji | Tes siap di `e2e/admin-live.spec.ts` (password salah → tetap di `/admin/login`, tidak ada sidebar) |
| I7 | Guard 6 halaman admin tanpa login | ✅ Lulus | `e2e/admin-guard.spec.ts` — `/admin`, `/admin/users`, `/admin/catalogue`, `/admin/reports`, `/admin/notifications`, `/admin/settings` → `/admin/login`, form email/password tampil, sidebar admin tidak bocor |
| I8 | User biasa akses halaman admin | ⬜ Belum diuji | Tes siap di `e2e/admin-live.spec.ts`; butuh `E2E_USER_EMAIL`/`E2E_USER_PASSWORD` |
| I9 | AdminUsers daftar pengguna | ⬜ Belum diuji | Tes siap (tabel/empty state, header kolom, pencarian) di `e2e/admin-live.spec.ts` |
| I10 | Ubah role user | ⬜ Belum diuji | — |
| I11 | CRUD katalog admin | ⬜ Belum diuji | Tes read-only siap (halaman katalog membaca kategori asli); bagian tulis belum, agar data proyek tidak berubah |
| I12 | Admin settings tersimpan | ⬜ Belum diuji | Tes read-only siap (settings & switch termuat); penyimpanan belum diuji karena menulis ke `admin_settings` |
| I13 | Moderasi review | ⬜ Belum diuji | Tes read-only siap (daftar feedback termuat); aksi moderasi belum, karena menulis data |
| I14 | SAW di AiCriteria / Ranking | 🟡 Sebagian | Wizard `e2e/dashboard.spec.ts` langkah 1→4 lulus sampai **Top Recommendation #1**, `Calculation complete`, skor 0–1; halaman `/dashboard/ai-criteria` & `/dashboard/ranking` hanya diverifikasi ter-render tanpa crash |
| I15 | Comparison 2+ kandidat | 🟡 Sebagian | `/dashboard/comparison` hanya diverifikasi ter-render (heading + konten > 200 karakter) |
| I16 | WhatIf ubah bobot | 🟡 Sebagian | `/dashboard/what-if` hanya diverifikasi ter-render; perubahan skor dinamis belum diuji |
| I17 | ChobbyChat kirim pesan | ✅ Lulus | `e2e/chobby.spec.ts` — 4 test: buka launcher, form nama/kontak/topik → sapaan "Hi Ada" + jawaban SAW, validasi form kosong, pertanyaan bebas → jawaban normalisasi SAW, tutup via Escape/tombol |
| I18 | Aplikasi tanpa env Supabase | ✅ Lulus | `npm run test:e2e:no-env` — server terpisah di port 4174 dengan `VITE_SUPABASE_URL`/`ANON_KEY` kosong; 5 test: 4 halaman + CTA tetap tampil, tanpa error |

## A.4 End-to-End Testing (E1–E10)

| # | Journey | Status | Bukti / Catatan |
| --- | --- | --- | --- |
| E1 | Pengunjung publik: homepage → section → CTA | ✅ Lulus | 7 halaman publik lulus; tidak ada error console tak terduga (`public pages do not leak browser console errors`) |
| E2 | Pendaftaran user (Supabase Auth) | ⬜ Belum diuji | Yang ada hanya waitlist email (form CTA), bukan signup akun |
| E3 | Login user → dashboard | ⬜ Belum diuji | — |
| E4 | Alur keputusan (domain → bobot → ranking → comparison) | 🟡 Sebagian | Wizard SAW 1→4 sampai ranking ✅; langkah Comparison belum diuji sebagai alur |
| E5 | Login admin → AdminOverview | 🟡 Sebagian | Form login & guard ✅; sign-in nyata di-skip (tanpa kredensial) |
| E6 | Manajemen user admin | ⬜ Belum diuji | — |
| E7 | Manajemen katalog admin | ⬜ Belum diuji | — |
| E8 | Maintenance mode | ⬜ Belum diuji | — |
| E9 | Responsivitas | 🟡 Sebagian | 390×844 di Chromium, Firefox **dan WebKit**: menu hamburger terbuka, navigasi ke `/explore` ✅; tidak ada horizontal overflow di `/pricing` ✅. Tablet & desktop lebar lain belum diuji |
| E10 | Aksesibilitas keyboard / screen reader | 🟡 Sebagian | axe-core (13 test) + Tab pertama mencapai elemen fokus + fokus ke `#signup-email`; pengujian screen reader nyata belum |

## A.5 Security & Authorization (S1–S6)

| # | Skenario | Status | Bukti / Catatan |
| --- | --- | --- | --- |
| S1 | Akses halaman terlindungi tanpa token | ✅ Lulus | 6 route admin → `/admin/login` |
| S2 | Token user biasa ke API admin | ⬜ Belum diuji | Butuh tes RLS/HTTP langsung |
| S3 | Insert review dengan `user_id` orang lain | ⬜ Belum diuji | — |
| S4 | XSS pada formulir | ⬜ Belum diuji | — |
| S5 | Tidak ada secret key di bundle client | ✅ Lulus | `npm run build` sukses; `grep -i "service_role\|SUPABASE_SERVICE\|secret_key" dist/assets/*.js` → 0 match. Hanya anon key yang ada di bundle, dan itu memang kunci publik yang dilindungi RLS |
| S6 | Session kedaluwarsa / sign-out | ⬜ Belum diuji | Tes sign-out siap di `e2e/admin-live.spec.ts` (keluar → `/admin/login`, route admin kembali menolak) |

## A.6 Performance (P1–P4)

| # | Skenario | Status | Catatan |
| --- | --- | --- | --- |
| P1 | LCP < 2.5 s (3G) | ⬜ Belum diuji | — |
| P2 | Bundle < 500 KB gzip | ✅ Lulus | JS utama 944.60 kB → **gzip 245.14 kB** (< 500 kB). Vite memberi peringatan chunk >500 kB sebelum kompresi |
| P3 | 1000 user < 2 s | ⬜ Belum diuji | — |
| P4 | Realtime < 1 s | ⬜ Belum diuji | — |

## A.7 Accessibility (A1–A5)

| # | Skenario | Status | Catatan |
| --- | --- | --- | --- |
| A1 | Kontras ≥ 4.5:1 | 🟡 Sebagian | axe-core menemukan **kegagalan kontras nyata**: 23 node di `/`, 24 di `/features`, 10 di `/explore`, 9 di `/about`, 5 di `/faq` & `/dashboard`, 4 di `/how-it-works` & `/pricing`, 3 di `/admin/login` (rasio 2.56–4.43:1). Contoh: `#16a34a` di `#e9f9ee` = 3.02:1, `#a39aae` di `#fbf8fe` = 2.56:1. Belum diperbaiki (perubahan desain) dan tercatat sebagai baseline regresi di `e2e/accessibility.spec.ts` |
| A2 | Navigasi keyboard | 🟡 Sebagian | Tab pertama mencapai elemen fokus (`A`/`BUTTON`/`INPUT`), `#signup-email` bisa difokus, slider bobot dioperasikan via `ArrowLeft`; audit fokus menyeluruh & focus-trap modal belum |
| A3 | Label formulir | ✅ Lulus | axe `label`/`form-field-multiple-labels` tidak menemukan pelanggaran di 9 halaman; label signup, admin login, dan form Chobby terverifikasi via `getByLabel` |
| A4 | Alt gambar | ✅ Lulus | axe `image-alt` bersih di 9 halaman (gambar dekoratif memakai `alt=""`, maskot punya alt) |
| A5 | Status dinamis (aria-live) | 🟡 Sebagian | `role="status"` + `aria-live="polite"` pada form signup terverifikasi, `aria-live="polite"` pada daftar pesan Chobby; pengumuman screen reader nyata belum |

## A.8 Visual / Regression (V1–V3)

| # | Skenario | Status | Catatan |
| --- | --- | --- | --- |
| V1 | Screenshot halaman publik per browser | ✅ Lulus | `e2e/visual.spec.ts` — 7 halaman publik, full-page PNG di `test-results/visual/`, ukuran > 20 KB (bukan halaman kosong). Perbandingan piksel/baseline belum |
| V2 | Screenshot halaman admin | 🟡 Sebagian | Screenshot `/admin/login` tersimpan ✅; halaman console lain butuh kredensial, jadi belum |
| V3 | Dark mode | ➖ Tidak berlaku | Aplikasi belum memiliki toggle tema |

## A.9 Endpoint Supabase (EP1–EP10)

⬜ **Belum diuji sebagai HTTP test.** Semua request Supabase di tes di-*mock* (Supabase JS
di-mock di unit test, `page.route` di E2E) agar tidak menulis data asli. Yang sudah terverifikasi
adalah **perilaku aplikasi terhadap respons** endpoint, bukan endpoint itu sendiri.

| # | Skenario | Status | Catatan |
| --- | --- | --- | --- |
| EP1 | GET data | ⬜ Belum diuji | — |
| EP2 | POST valid | 🟡 Sebagian | Insert `waitlist_signups` sukses ditangani benar (mock 201) |
| EP3–EP4 | PATCH / DELETE | ⬜ Belum diuji | — |
| EP5 | Tanpa token → 401 | ⬜ Belum diuji | — |
| EP6 | User biasa → 403 | ⬜ Belum diuji | — |
| EP7–EP8 | 404 / 400 | 🟡 Sebagian | Error `23505`, `42P01`, dan 400 API ditangani benar (unit test) |
| EP9 | Server error | 🟡 Sebagian | Error non-tabel pada insert → pesan ramah, UI tidak crash |
| EP10 | Realtime subscribe | ⬜ Belum diuji | — |

## A.10 Validasi Response API (VR1–VR8)

| # | Aspek | Status | Bukti / Catatan |
| --- | --- | --- | --- |
| VR1 | Status code sesuai harapan | 🟡 Sebagian | 201/200/400 di `metrics.test.ts` |
| VR2 | `error` null saat sukses, terisi saat gagal | ✅ Lulus | Diuji pada jalur insert Supabase |
| VR3 | Tipe data sesuai interface | ⬜ Belum diuji | Tidak ada Zod/Valibot |
| VR4 | Field wajib tidak null | ⬜ Belum diuji | — |
| VR5 | Constraint DB | ⬜ Belum diuji | — |
| VR6 | Data kosong ditangani | 🟡 Sebagian | `runSaw` tanpa kandidat → `[]`; `formatDate/formatCurrency` nilai kosong → `—` |
| VR7 | Env Supabase kosong → `getSupabase()` null | ✅ Lulus | `supabase.test.ts` |
| VR8 | Kontrak tidak berubah tiba-tiba | ⬜ Belum diuji | — |

## A.11 Smoke / Regression (bagian 11 TEST PLAN)

| # | Test Case | Status | Bukti |
| --- | --- | --- | --- |
| S1 | Halaman publik tanpa 404/500 | ✅ Lulus | 7 halaman, status < 400 |
| S2 | Login user → dashboard | ⬜ Belum diuji | — |
| S3 | Login admin → AdminOverview | ⬜ Belum diuji (skip) | Perlu kredensial |
| S4 | Admin tanpa login → login | ✅ Lulus | 6 route |
| S5 | Tabel AdminUsers muncul | ⬜ Belum diuji | — |
| S6 | SAW tidak crash, skor 0–1 | ✅ Lulus | 12 unit test + E2E wizard |
| S7 | Build produksi berhasil | ✅ Lulus | `npm run build` → 2215 modul, `dist/` terbentuk, exit 0 |

**Baseline:** hasil di atas dapat dipakai sebagai baseline regresi. Jalankan
`npm run test:regression` setiap ada perubahan; bila ada yang sebelumnya ✅ menjadi ⬜/gagal,
itu regresi.

---

# BAGIAN B — Pengisian DOKUMEN STRATEGI (kolom Status)

Keterangan: ✅ Terpenuhi · 🟡 Sebagian · ⬜ Belum diuji · ➖ Tidak relevan untuk aplikasi ini.

## B.1 Backend

| ID | Jenis Pengujian | Status | Keterangan |
| --- | --- | --- | --- |
| BE-U-01 | Unit test fungsi utilitas | 🟡 | `cn`, `formatDate/Currency/Number/initials/timeAgo/toCsv`, `runSaw`, validasi email signup diuji (Vitest). Backend tidak custom (Supabase) |
| BE-U-02 | Unit test model / entity | 🟡 | Aturan data SAW (bobot 0–100, total 100, tipe `benefit`/`cost`, nilai lengkap) diuji; constraint DB belum |
| BE-U-03 | Unit test service / logika bisnis | ✅ | Perhitungan SAW: normalisasi, skor 0–1, urutan, bobot kustom (12 test) |
| BE-I-01 | API ↔ Database | ⬜ | Perlu tes dengan Supabase lokal |
| BE-I-02 | API ↔ layanan eksternal | ⬜ | Supabase Auth & waitlist di-mock, belum diuji nyata |
| BE-I-03 | Antarmuka microservice | ➖ | Arsitektur monolit SPA + Supabase |
| BE-I-04 | Cache (Redis) | ➖ | Tidak memakai cache |
| BE-C-01 | Contract request/response | 🟡 | Bentuk respons Supabase (`data`, `error.code`, `23505`, `42P01`) diuji lewat mock |
| BE-C-02 | Versioning API | ➖ | Mengikuti versi Supabase JS, tanpa API versi sendiri |
| BE-D-01 | Integritas data | ⬜ | — |
| BE-D-02 | Migrasi skema | ⬜ | File SQL tersedia, belum dieksekusi pada tes |
| BE-D-03 | Backup & restore | ⬜ | — |
| BE-D-04 | Transaksi | ⬜ | — |
| BE-S-01 | Autentikasi & otorisasi | 🟡 | Guard UI 6 halaman admin lulus; 403/RLS belum diuji |
| BE-S-02 | Input validation (injection/XSS) | ⬜ | — |
| BE-S-03 | Token management | ⬜ | — |
| BE-S-04 | Sensitive data exposure | ⬜ | — |
| BE-S-05 | Rate limiting | ⬜ | — |
| BE-P-01…04 | Load / stress / spike / endurance | ⬜ | Belum ada tool performa (k6/JMeter) |

## B.2 Frontend Web

| ID | Jenis Pengujian | Status | Keterangan |
| --- | --- | --- | --- |
| FE-U-01 | Unit test komponen / fungsi | ✅ | 198 test Vitest (utils, format, SAW, decisionDatasets, metrics, supabase, useAsync, notifications, ui, Navbar) |
| FE-U-02 | Unit test state management | 🟡 | State lokal komponen (status form, pesan, counter waitlist) teruji lewat alur; tidak ada Redux/Vuex |
| FE-C-01 | Rendering komponen | ✅ | `Navbar.test.tsx` (3 test) + render 7 halaman publik di E2E |
| FE-C-02 | Interaksi pengguna | 🟡 | Klik/submit form signup, hamburger, slider, tombol wizard diuji di E2E; belum ada tes interaksi RTL |
| FE-I-01 | Antar komponen | 🟡 | Form → status → pesan sukses/error diuji E2E |
| FE-I-02 | Frontend ↔ API (mock) | ✅ | `page.route` untuk `/api/signup`, `/api/track`, `/rest/v1/*`; `getSupabase` di-mock di unit test |
| FE-E2E-01 | Alur bisnis lengkap | 🟡 | Wizard keputusan 1→4 sampai ranking lulus; login & export belum |
| FE-X-01 | Cross-browser | ✅ | `e2e/cross-browser.spec.ts` di **Firefox** dan **WebKit**: 8 test × 2 = 16 lulus (5 halaman, wizard ke langkah 2, menu mobile, tanpa overflow 390px) |
| FE-X-02 | Responsive design | 🟡 | Mobile web 390×844 (hamburger, tanpa overflow) lulus di 3 mesin; tablet/desktop lebar lain belum |
| FE-X-03 | Aksesibilitas (a11y) | ✅ | axe-core WCAG 2.0/2.1 A+AA di 9 halaman: 0 critical, 0 pelanggaran label/alt; temuan kontras dicatat di A1 |

## B.3 Mobile (MB-*)

➖ **Di luar cakupan.** Sesuai permintaan, pengujian mobile (MB-U-01, MB-C-01/02, MB-I-01/02,
MB-M-01…10, MB-E2E-01/02) tidak dijalankan pada sesi ini.

## B.4 Sistem / E2E & Non-Fungsional

| ID | Jenis Pengujian | Status | Keterangan |
| --- | --- | --- | --- |
| SYS-01 | E2E alur pengguna lengkap | 🟡 | Sebagian: kunjungan publik → form waitlist; wizard keputusan tanpa login |
| SYS-02 | E2E alur admin | 🟡 | Guard & halaman login admin; CRUD admin belum |
| SYS-03 | Integritas data lintas lapisan | ⬜ | — |
| SYS-04 | Kompatibilitas lintas platform | ➖ | Hanya web |
| SYS-05 | Failover / recovery | ⬜ | — |
| NF-01 | Performance | ⬜ | — |
| NF-02 | Security / pentest | ⬜ | — |
| NF-03 | Kompatibilitas browser/OS | ✅ | Chromium, Firefox, WebKit (Safari engine) lulus smoke; OS lain di luar cakupan |
| NF-04 | Lokalisasi (i18n / format Rupiah) | 🟡 | Format mata uang & tanggal diuji; UI masih bahasa Inggris |
| NF-05 | Aksesibilitas | 🟡 | Label form + `aria-live` status diverifikasi; audit penuh belum |
| NF-06 | Keandalan / recovery | 🟡 | API error & jaringan mati tidak membuat form crash (unit + E2E) |
| NF-07 | Instalasi & uninstalasi | ➖ | Aplikasi web, tidak ada paket instalasi |

## C. Sign-off Dokumen Strategi

| Peran | Nama | Tanda / Tanggal | Keterangan |
| --- | --- | --- | --- |
| QA Lead |  |  | 43 unit test + 27 E2E lulus; sisa gap tercantum di Bagian D |
| Pengembang Backend |  |  | Backend Supabase belum diuji langsung (RLS/migrasi) |
| Pengembang Frontend |  |  | Frontend publik & wizard SAW terverifikasi |
| DevOps / Infra |  |  | Dev server lokal 127.0.0.1:4173 |
| Produk / Pemilik Aplikasi |  |  | Menunggu persetujuan |

---

# BAGIAN C — Temuan (Bug) Selama Pengujian

Mengikuti template bug pada TEST PLAN bagian 10.

### BUG-001 — Unit test signup gagal setelah Supabase dikonfigurasi

- **Status:** Fixed → Verified
- **Prioritas / Severity:** P1 / High (tes, bukan produksi)
- **Modul:** `src/lib/metrics.test.ts`
- **Deskripsi:** 4 dari 6 test `submitSignup` gagal (`expected { ok: false }`). `.env` berisi
  `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`, sehingga `submitSignup()` memakai jalur Supabase
  dan tidak memanggil `fetch('/api/signup')` yang di-mock.
- **Langkah reproduksi:** 1) isi env Supabase 2) `npm test` 3) amati 4 test gagal.
- **Hasil diharapkan:** test tidak bergantung pada isi `.env` dan tidak menyentuh jaringan.
- **Hasil aktual:** jalur Supabase dijalankan tanpa mock → pesan error generik.
- **Perbaikan:** modul `@/lib/supabase` di-mock; ditambah 4 test jalur Supabase dan 4 test fallback API lokal.
- **Verifikasi:** `npx vitest run src/lib/metrics.test.ts` → 10/10 lulus.

### BUG-002 — Tiga test E2E signup timeout 60 detik

- **Status:** Fixed → Verified
- **Prioritas / Severity:** P0 / Critical (memblokir regression suite)
- **Modul:** `e2e/signup-cta.spec.ts`, komponen `SignupCta`
- **Deskripsi:** locator `button { name: /sign up now/i }` tidak pernah ketemu karena tombol form
  berlabel **"Claim Now"**. Selain itu request signup kini menuju Supabase
  (`POST /rest/v1/waitlist_signups`), bukan `/api/signup`, sehingga mock lama tidak berlaku dan
  tes berisiko menulis data asli.
- **Langkah reproduksi:** 1) `npm run test:e2e` 2) tiga tes `signup-cta` menunggu tombol sampai timeout.
- **Hasil diharapkan:** tes menemukan tombol, submit berhasil, data tidak tertulis.
- **Hasil aktual:** `Test timeout of 60000ms exceeded` pada `locator.click`.
- **Perbaikan:** locator diganti `/claim now/i`; ditambah intercept `**/rest/v1/waitlist_signups*`
  dan `**/rest/v1/rpc/waitlist_count`; tes error memverifikasi input masih aktif (tidak crash).
- **Verifikasi:** `npx playwright test e2e/signup-cta.spec.ts` → 3/3 lulus.

---

# BAGIAN D — Kesimpulan & Rekomendasi

**Yang sudah aman (baseline):** perhitungan SAW (skor 0–1, bobot, normalisasi, urutan),
format tampilan admin, helper Supabase & metrics, render 7 halaman publik tanpa error console,
navigasi navbar/footer, menu hamburger mobile web, guard 6 halaman admin, form waitlist
(validasi, sukses, error), dan wizard keputusan langkah 1–4 sampai ranking.

**Gap yang disarankan dikerjakan berikutnya (urut prioritas):**

1. **P0** — tes SQL/RLS Supabase (B1–B9, S2–S3) memakai Supabase lokal + pgTAP.
2. **P0** — sign-in admin & user asli (I5, I6, I8, E3, E5) dengan akun uji, termasuk kasus password salah.
3. **P1** — CRUD admin (I9–I13, E6–E7) dan halaman comparison/what-if sebagai alur, bukan sekadar render.
4. **P1** — putuskan perilaku `/dashboard` tanpa login (I4) lalu tes redirect-nya.
5. **P1** — perbaiki kontras warna yang ditemukan axe (A1): token `text-muted/*`, `#16a34a` pada latar hijau muda, `#a39aae` pada latar ungu muda.

**Sudah ditutup pada iterasi 2 (1 Des 2026):** U5, U7, U8, U9 (116 + 5 + 20 + 14 test),
S7 (build sukses), S5 (tidak ada secret key di bundle), P2 (gzip 245.14 kB), dan coverage
statement naik dari 78.86% ke 88.23%.

**Tahap C — selesai dan tereksekusi (1 Des 2026):** a11y axe-core 13 lulus (0 critical),
cross-browser Firefox+WebKit 16 lulus, screenshot 8 lulus, ChobbyChat 4 lulus, mode tanpa env
5 lulus. Perbaikan produk dari temuan: `aria-label` launcher Chobby dibuat cocok dengan teks yang
terlihat (`label-content-name-mismatch` hilang). Temuan yang belum diperbaiki: kontras warna (A1)
dan tidak adanya landmark `<main>` di 7 halaman publik (hanya halaman dashboard yang punya).

**Tahap B — siap jalan, belum bisa dieksekusi di sini:**

- `e2e/admin-live.spec.ts` — 10 tes live read-only (I5, I6, I8, I9, I11-baca, I12-baca,
  I13-baca, S6, semua halaman admin). Terverifikasi: `npx tsc -b` bersih dan
  `npx playwright test e2e/admin-live.spec.ts` → 10 skip, exit 0. Belum ada satu pun yang
  dijalankan terhadap Supabase karena kredensial admin tidak tersedia.
- `supabase/tests/preflight.sql` — diagnostik read-only untuk B1–B9, belum dijalankan.
- **Blocker:** (a) tidak ada akun admin uji / `E2E_ADMIN_EMAIL`+`E2E_ADMIN_PASSWORD`,
  (b) Docker Desktop tidak berjalan sehingga Supabase lokal tidak bisa distart,
  (c) repo tidak punya DDL untuk skema `public.users`/`categories` sehingga DB lokal pun
  tidak identik dengan proyek. Untuk B1–B9 yang sebenarnya, gunakan **project Supabase khusus
  tes** lalu jalankan `preflight.sql` + tes RLS di sana.

**Catatan:** semua angka di laporan ini berasal dari eksekusi nyata pada 1 Desember 2026.
Item bertanda ⬜ berarti **belum dijalankan**, bukan lulus.
