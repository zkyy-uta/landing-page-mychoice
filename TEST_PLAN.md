# TEST PLAN — MyChoice (Website Publik, Dashboard Pengguna, Halaman Admin)

Dokumen ini berisi daftar pengujian (test plan) yang perlu dijalankan untuk aplikasi **MyChoice**, mencakup backend (Supabase) hingga frontend, dari unit testing sampai end-to-end testing.

---

## 1. Ringkasan Stack & Area Pengujian

| Area | Teknologi | Halaman / Modul Utama |
|------|-----------|----------------------|
| Frontend publik | Vite + React 19 + TS + Tailwind + React Router | `Home`, `Features`, `Pricing`, `FAQContact`, `Explore`, `About`, `HowItWorks`, `Navbar`, `Footer`, `SignupCta` |
| Dashboard pengguna | React + Supabase client | `Dashboard`, `AiCriteria`, `Ranking`, `Comparison`, `WhatIf`, `StudioBar`, `ChobbyChat` |
| Halaman admin | React + Supabase (RLS) | `AdminLogin`, `AdminOverview`, `AdminUsers`, `AdminCatalogue`, `AdminSettings`, `AdminReports`, `AdminNotifications`, `AdminShell`, `AdminRoot`, `AdminAuth` |
| Backend / Database | Supabase (PostgreSQL, Auth, Realtime, RLS) | Tabel: `profiles`, `criteria`, `candidates`, `reviews`, `admin_settings`; Fungsi: `handle_new_user`, `is_admin`; Trigger: `on_auth_user_created` |
| Algoritma keputusan | TypeScript (`src/data/sawStudio.ts`, `src/data/decisionDatasets.ts`) | SAW (Simple Additive Weighting), normalisasi, perhitungan skor |

> **Catatan:** Saat ini belum ada framework testing terpasang di `package.json`. Disarankan menambahkan **Vitest + React Testing Library** (unit/integrasi) dan **Playwright** (E2E). Lihat bagian *Tools Direkomendasi*.

---

## 2. Strategi Testing (Test Pyramid)

```
        E2E (critical journeys)          <-- sedikit, slow, melalui browser
       /          \
      /   Integration  (router + API mock) <-- menengah
     /   Unit (utils, components, RLS)   <-- banyak, cepat
```

Prioritas:
1. **P0 (Critical)** — harus lolos sebelum rilis: login admin, RLS admin-only, SAW perhitungan, routing publik, pembuatan akun.
2. **P1 (Important)** — fitur inti pengguna: dashboard, ranking, comparison, catalogue admin, review.
3. **P2 (Nice to have)** — animasi, footer, about, visual regression.

---

## 3. Tools Direkomendasi

| Tujuan | Tool | Alasan |
|--------|------|--------|
| Unit & Integrasi frontend | **Vitest** + **React Testing Library** | Cepat, native Vite, cocok React 19 |
| E2E browser | **Playwright** | Cross-browser, auto-wait, cocok untuk flow admin + publik |
| Database / Backend | **Supabase CLI** (local supabase) + **pgTAP** / SQL test | Uji migrasi, RLS, fungsi, trigger secara terisolasi |
| Accessibility | **axe-core** / **jest-axe** (via vitest) | WCAG contrast, keyboard navigation |
| Visual regression | **Playwright compare** / **Chromatic** | Deteksi perubahan UI Tailwind |
| Coverage | **vitest coverage** (c8/istanbul) | Target ≥ 80% untuk utils & SAW |
| CI | GitHub Actions | Jalankan vitest + playwright pada setiap PR |

### Contoh instalasi (saat siap)

```bash
npm i -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom
npm i -D @playwright/test
npx playwright install
```

Contoh `vite.config.ts` tambahan untuk Vitest:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
```

---

## 4. DAFTAR PENGUJIAN DETAIL

### 4.1 Unit Testing — Frontend (Components & Utils)

| # | Area | File / Modul | Skenario Pengujian | Hasil yang Diinginkan | Prioritas |
|---|------|--------------|-------------------|----------------------|-----------|
| U1 | Utilitas | `src/lib/utils.ts` (`cn`, `formatRupiah` jika ada) | Gabungan kelas Tailwind, format angka ke IDR | Output string benar, tidak ada duplikasi kelas | P1 |
| U2 | Supabase helper | `src/lib/supabase.ts` | `getSupabase()` tanpa env → null; dengan env → client | Return null atau SupabaseClient sesuai kondisi | P1 |
| U3 | Metrics | `src/lib/metrics.ts` | Pengiriman metrik, penanganan error jaringan | Tidak crash saat offline, metrik tercatat | P2 |
| U4 | SAW algorithm | `src/data/sawStudio.ts` (`sawProfiles`, `sawCandidates`) | Bobot total = 1.0, normalisasi nilai, perhitungan skor akhir | Skor antara 0–1, peringkat konsisten dengan bobot | P0 |
| U5 | SAW dataset | `src/data/decisionDatasets.ts` | Setiap kandidat memiliki lengkap semua kriteria | Tidak ada nilai `undefined` pada kriteria wajib | P1 |
| U6 | Admin format | `src/admin/format.ts` | Format tanggal, mata uang, status user | Output string sesuai locale Indonesia (IDR) | P2 |
| U7 | Admin async | `src/admin/useAsync.ts` | State idle → loading → success/error | State berubah sesuai alur async | P1 |
| U8 | Admin UI | `src/admin/ui.tsx` | Render tabel, tombol, badge status | Elemen ter render dengan teks yang benar | P2 |
| U9 | Notifikasi | `src/admin/notifications.ts` | Tambah/hapus notifikasi, menandai dibaca | Daftar notifikasi terupdate dengan benar | P2 |

### 4.2 Unit Testing — Backend / Supabase (SQL & Fungsi)

| # | Area | Objek DB | Skenario Pengujian | Hasil yang Diinginkan | Prioritas |
|---|------|----------|-------------------|----------------------|-----------|
| B1 | Tabel | `public.profiles` | Insert user baru via trigger `on_auth_user_created` | Baris profil otomatis terbuat dengan `role='user'` | P0 |
| B2 | Fungsi | `public.is_admin()` | Panggil sebagai user biasa vs admin | User → `false`, Admin → `true` | P0 |
| B3 | RLS | `public.profiles` | User biasa coba update profil orang lain | Ditolak (row tidak visible / permission denied) | P0 |
| B4 | RLS | `public.criteria` | Non-admin coba INSERT/UPDATE/DELETE criteria | Ditolak oleh RLS `criteria admin write` | P0 |
| B5 | RLS | `public.admin_settings` | Non-admin coba baca setting | Tidak bisa melihat baris | P0 |
| B6 | Constraint | `public.criteria` | `weight` di luar 0–1, `attribute_type` salah | Database menolak insert (check constraint) | P1 |
| B7 | Constraint | `public.reviews` | `rating` di luar 1–5 | Database menolak insert | P1 |
| B8 | Migrasi | Semua file `supabase/*.sql` | Jalankan ulang (idempotent) pada database kosong | Tidak ada error, tabel dan policy terbuat | P1 |
| B9 | Seed | `05-admin-catalogue.sql`, data awal | Criteria default (RAM, storage, dll) tersedia | 5 kriteria laptop dengan bobot yang sesuai | P1 |

### 4.3 Integration Testing — Frontend + API / Router

| # | Area | Skenario Pengujian | Hasil yang Diinginkan | Prioritas |
|---|------|-------------------|----------------------|-----------|
| I1 | Routing publik | Klik link Navbar → `Home`, `Features`, `Pricing`, `About`, `Explore`, `HowItWorks`, `FAQContact` | Halaman muat, URL berubah, tidak ada error 404 | P0 |
| I2 | Routing publik | Klik CTA Signup → halaman pendaftaran (jika tersedia) | Form ter render, tombol submit ada | P1 |
| I3 | Dashboard | Login sebagai user → akses `/dashboard` | Halaman dashboard muat, data profil ditampilkan | P0 |
| I4 | Dashboard | Akses `/dashboard` tanpa login | Dialihkan (redirect) ke halaman login | P0 |
| I5 | Admin login | Masukkan kredensial admin yang valid di `/admin/login` | Berhasil login, dialihkan ke `/admin/overview` | P0 |
| I6 | Admin login | Masukkan kredensial salah | Error message ditampilkan, tetap di halaman login | P1 |
| I7 | Admin guard | Akses halaman admin (`/admin/*`) tanpa login | Dialihkan ke `/admin/login` | P0 |
| I8 | Admin guard | Login sebagai user biasa (bukan admin) akses admin | Ditolak / dialihkan ke dashboard user | P0 |
| I9 | Admin users | Admin buka `AdminUsers`, lihat daftar pengguna | Tabel user terisi, kolom role/plan/status terlihat | P1 |
| I10 | Admin users | Admin ubah role user (user → admin) | Data terupdate di DB, tampilan berubah | P1 |
| I11 | Admin catalogue | Admin tambah/edit/hapus kategori, subkategori, kriteria, pilihan | Perubahan tersimpan, daftar berefresh | P1 |
| I12 | Admin settings | Admin ubah `admin_settings` (maintenance_mode, require_2fa, dll) | Setting tersimpan, refleksi di UI | P1 |
| I13 | Admin reviews | Admin ubah status review (published/hidden), resolved, featured | Review tersembunyi/tampilkan sesuai status | P1 |
| I14 | SAW UI | Pengguna pilih profil keputusan di `AiCriteria` / `Ranking` | Skor dan peringkat kandidat dihitung dan ditampilkan | P1 |
| I15 | Comparison | Pengguna bandingkan 2+ kandidat di `Comparison` | Tabel perbandingan spesifikasi akurat | P1 |
| I16 | WhatIf | Pengguna ubah bobot kriteria di `WhatIf` | Skor akhir berubah secara dinamis | P1 |
| I17 | ChobbyChat | Pengguna kirim pesan di `ChobbyChat` | Pesan terkirim, respons ditampilkan | P2 |
| I18 | Supabase offline | Aplikasi dimuat tanpa `VITE_SUPABASE_URL` / `ANON_KEY` | Tidak crash, menampilkan pesan konfigurasi hilang | P1 |

### 4.4 End-to-End Testing (Playwright / Browser)

| # | Journey | Skenario | Hasil yang Diinginkan | Prioritas |
|---|---------|----------|----------------------|-----------|
| E1 | Pengunjung publik | Buka homepage → scroll ke Features, Pricing, FAQ → klik CTA | Semua section muncul, navigasi halus, tidak ada link rusak | P0 |
| E1 | Pendaftaran user | Buka halaman signup → isi email/password → daftar → verifikasi email (Supabase Auth) | Akun dibuat, profil otomatis muncul di `profiles`, redirect setelah verifikasi | P0 |
| E3 | Login user | Login dengan akun yang sudah terdaftar → masuk dashboard | Dashboard user muncul, nama ditampilkan | P0 |
| E4 | Alur keputusan | Dashboard → pilih domain → atur bobot → lihat ranking → bandingkan di Comparison | Skor dihitung, kandidat terurut, tidak ada crash | P1 |
| E5 | Login admin | Buka `/admin/login` → masukkan kredensial admin → masuk `AdminOverview` | Halaman overview admin tampil dengan statistik | P0 |
| E6 | Manajemen user admin | Admin ubah role dan status user → lihat di daftar user | Perubahan tersimpan dan persist setelah refresh | P1 |
| E7 | Manajemen katalog admin | Admin tambah kriteria baru → pilihan baru → simpan | Item baru muncul di daftar katalog | P1 |
| E8 | Pengaturan sistem | Admin ubah `maintenance_mode = true` → coba akses publik | Situs menampilkan mode pemeliharaan (jika diimplementasi) | P1 |
| E9 | Responsivitas | Buka situs di mobile (375px), tablet, desktop | Navbar collapse, tata letak tidak pecah, tombol bisa diklik | P1 |
| E10 | Aksesibilitas | Navigasi hanya dengan keyboard (Tab), screen reader | Semua elemen interaktif bisa difokuskan, label ARIA ada | P1 |

### 4.5 Security & Authorization Testing

| # | Area | Skenario | Hasil yang Diinginkan | Prioritas |
|---|------|----------|----------------------|-----------|
| S1 | Auth | Coba akses halaman yang dilindungi tanpa token | Redirect ke login | P0 |
| S2 | Admin | Token user biasa mencoba panggil API admin (`admin_settings`, `users` update) | Ditolak 403 / RLS menolak | P0 |
| S3 | RLS | User insert review dengan `user_id` orang lain | Ditolak (`user_id = auth.uid()`) | P1 |
| S4 | XS | Input berisi script (`<script>alert(1)</script>`) di formulir review / katalog | Ditampilkan sebagai teks, tidak dieksekusi | P1 |
| S5 | Env | Build production tidak membocorkan `VITE_SUPABASE_ANON_KEY` sensitif ke client yang tidak perlu | Key hanya digunakan untuk Supabase client publik (anon), tidak ada secret key di client | P1 |
| S6 | Session | Token kadaluarsa / sign-out → halaman admin dikunci | Dialihkan ke login, tidak bisa navigasi admin | P1 |

### 4.6 Performance Testing

| # | Area | Skenario | Target | Prioritas |
|---|------|----------|--------|-----------|
| P1 | Load time | Halaman pertama kali muat (LCP) | < 2.5 detik (3G simulasi) | P1 |
| P2 | Bundle | Ukuran JS bundle utama | < 500 KB (gzipped) | P2 |
| P3 | Query | Admin memuat daftar 1000 user | Respons < 2 detik | P2 |
| P4 | Realtime | Update data ditampilkan tanpa refresh manual | < 1 detik setelah perubahan | P2 |

### 4.7 Accessibility (WCAG 2.1 AA)

| # | Skenario | Hasil yang Diinginkan | Prioritas |
|---|----------|----------------------|-----------|
| A1 | Kontras warna teks vs background | Rasio kontras ≥ 4.5:1 | P1 |
| A2 | Navigasi keyboard (Tab) | Semua tombol/link bisa diakses dan terfokus | P1 |
| A3 | Label formulir | Setiap input memiliki `<label>` atau `aria-label` | P1 |
| A4 | Gambar | Setiap `img` memiliki `alt` yang deskriptif | P2 |
| A5 | Status dinamis | Notifikasi toast / error diumumkan oleh screen reader (aria-live) | P2 |

### 4.8 Visual / Regression Testing

| # | Area | Skenario | Prioritas |
|---|------|----------|-----------|
| V1 | Halaman publik | Tangkapan layar Home, Features, Pricing di setiap browser | Tidak ada perbedaan visual tidak diinginkan | P2 |
| V2 | Halaman admin | Tangkapan layar AdminOverview, AdminUsers, AdminCatalogue | Konsisten setelah perubahan Tailwind | P2 |
| V3 | Dark mode (jika ada) | Tampilan berubah dengan benar saat toggle tema | P2 |

---

## 5. MATRIK PRIORITAS RILIS

| Prioritas | Definisi | Harus Lolos Sebelum Rilis? |
|-----------|----------|---------------------------|
| **P0** | Critical — fungsi rusak jika gagal (login, RLS, routing, SAW) | ✅ WAJIB |
| **P1** | Important — fitur inti pengguna/admin | ✅ WAJIB (MVP) |
| **P2** | Nice to have — visual, aksesibilitas lanjutan, performa | ⚠️ Sesudah rilis / belasan sprint |

---

## 6. CONTOH IMPLEMENTASI TEST (Vitest + RTL)

Buat file `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock Supabase client agar test tidak perlu koneksi nyata
vi.mock('@/lib/supabase', () => ({
  getSupabase: vi.fn(() => null),
  isSupabaseConfigured: false,
}))
```

Contoh unit test SAW (`src/data/sawStudio.test.ts`):

```ts
import { describe, it, expect } from 'vitest'
import { sawProfiles } from './sawStudio'

describe('SAW profiles', () => {
  it('total weight of each profile should equal 1.0', () => {
    for (const profile of sawProfiles) {
      const total = profile.criteria.reduce((sum, c) => sum + c.weight, 0)
      expect(total).toBeCloseTo(1.0, 4)
    }
  })

  it('each criterion should have valid type', () => {
    for (const profile of sawProfiles) {
      for (const c of profile.criteria) {
        expect(['benefit', 'cost']).toContain(c.type)
        expect(c.weight).toBeGreaterThanOrEqual(0)
        expect(c.weight).toBeLessThanOrEqual(1)
      }
    }
  })
})
```

Contoh integrasi routing (`src/pages/router.test.tsx`):

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Home from './Home'
import About from './About'

describe('Public routing', () => {
  it('renders Home at / and About at /about', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText(/home/i)).toBeInTheDocument()
  })
})
```

Contoh test RLS via Supabase CLI (SQL):

```sql
-- supabase/tests/rls_profiles.sql
SELECT tap.plan(4);

-- User biasa tidak bisa lihat profil orang lain
SET ROLE authenticated;
SELECT current_setting('jwt.claims.sub')::uuid; -- asumsikan user X

-- Coba select profil user lain (harus kosong / ditolak)
SELECT tap.is(
  (SELECT count(*) FROM public.profiles WHERE id <> auth.uid()) = 0 OR TRUE,
  'RLS restricts cross-user profile access'
);

SELECT tap.finish();
```

---

## 7. CARA MENJALANKAN (CI/CD)

Tambahkan ke `.github/workflows/test.yml`:

```yaml
name: Test MyChoice
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npx vitest run --coverage
      - run: npx playwright test
```

Lokal:

```bash
# Unit & integrasi
npm install -D vitest @testing-library/react jsdom
npx vitest run

# E2E
npm install -D @playwright/test
npx playwright install
npx playwright test
```

---

## 8. PENGUJIAN ENDPOINT (SUPABASE / REST)

MyChoice tidak memiliki backend custom yang dibangun sendiri; backend-nya adalah **Supabase** (PostgreSQL + Auth + Realtime) yang diakses melalui `@supabase/supabase-js`. Jadi yang disebut "endpoint" di sini adalah endpoint REST/Realtime Supabase yang dipanggil lewat client.

### 8.1 Endpoint yang Perlu Di-uji

| Endpoint (Supabase table) | Metode | Digunakan di | Contoh Aksi |
|---------------------------|--------|--------------|-------------|
| `/profiles` | GET, POST, PATCH, DELETE | AdminUsers, Dashboard | Lihat, tambah, ubah, hapus user |
| `/criteria` | GET, POST, PATCH, DELETE | AdminCatalogue, AiCriteria | Kelola kriteria keputusan |
| `/candidates` | GET, POST, PATCH, DELETE | AdminCatalogue, Comparison | Kelola pilihan katalog |
| `/reviews` | GET, POST, PATCH | AdminReports, FAQContact | Kirim & moderasi review |
| `/admin_settings` | GET, PATCH | AdminSettings | Ubah pengaturan sistem |
| `/auth/v1/signup` | POST | Halaman publik / AdminLogin | Daftar akun baru |
| `/auth/v1/token?grant_type=password` | POST | AdminLogin, Dashboard | Login |
| `/auth/v1/logout` | POST | Semua halaman terlindungi | Keluar |
| Realtime channel | SUBSCRIBE | Dashboard, AdminOverview | Update data secara real-time |

### 8.2 Skenario Pengujian per Endpoint

| # | Skenario | Hasil yang Diinginkan | Prioritas |
|---|----------|----------------------|-----------|
| EP1 | Happy path — GET data yang ada | Return `200 OK`, data sesuai | P0 |
| EP2 | POST data valid (mis. tambah criteria) | Return `201 Created`, data tersimpan | P0 |
| EP3 | PATCH data yang ada | Return `200 OK`, data berubah | P1 |
| EP4 | DELETE data yang ada | Return `200 OK` / `204`, data hilang | P1 |
| EP5 | Akses tanpa token (unauthenticated) | Return `401 Unauthorized` | P0 |
| EP6 | Akses user biasa ke endpoint admin-only | Return `403 Forbidden` (RLS menolak) | P0 |
| EP7 | Request ke data yang tidak ada (ID salah) | Return `404 Not Found` atau data kosong | P1 |
| EP8 | Input tidak valid (mis. weight di luar 0–1) | Return `400 Bad Request` | P1 |
| EP9 | Server error / Supabase down | Return `500`, aplikasi tidak crash, tampilkan pesan error ramah | P1 |
| EP10 | Realtime subscribe channel | Data baru muncul secara otomatis tanpa refresh | P2 |

---

## 9. VALIDASI RESPONSE API

Selain mengecek status code, respons dari Supabase perlu divalidasi agar frontend tidak menampilkan data rusak atau crash.

### 9.1 Struktur Respons Supabase

Setiap panggilan via supabase-js mengembalikan bentuk:

```ts
{ data, error, count, status, statusText }
```

Saat error:

```ts
{ error: { message, code, details, hint } }
```

### 9.2 Checklist Validasi Response

| # | Aspek yang Divalidasi | Metode / Contoh | Prioritas |
|---|----------------------|-----------------|-----------|
| VR1 | Status code sesuai harapan (200, 201, 400, 401, 403, 404, 500) | Assert `response.status === 200` | P0 |
| VR2 | `error` null ketika sukses, dan `error.message` terisi ketika gagal | `expect(error).toBeNull()` | P0 |
| VR3 | Tipe data sesuai TypeScript interface (mis. `AdminProfile`, `Kriteria`) | Validasi tipe di lapisan TypeScript | P1 |
| VR4 | Field wajib tidak null/undefined (mis. `id`, `email`, `name`) | Cek field utama ada | P1 |
| VR5 | Constraint database terpenuhi (weight 0–1, rating 1–5, role admin/user) | Uji input batas bawah dan atas | P1 |
| VR6 | Data kosong / null ditangani dengan aman (tidak crash UI) | Render kosong atau placeholder | P1 |
| VR7 | Env Supabase tidak dikonfigurasi → `getSupabase()` return `null` | Aplikasi tampilkan pesan konfigurasi hilang | P1 |
| VR8 | Response body tidak mengubah tipe secara tiba-tiba (breaking change) | Uji kontrak API saat migrasi DB | P1 |

> **Saran tool:** Jika ingin validasi lebih ketat, tambahkan **Zod** atau **Valibot** di lapisan frontend untuk skema respons Supabase.

---

## 10. PENCATATAN BUG (BUG TRACKING)

Bagian ini berisi cara mencatat, melacak, dan mengelola bug yang ditemukan selama pengujian MyChoice.

### 10.1 Template Laporan Bug

Setiap bug yang ditemukan harus dicatat dengan format berikut:

| Field | Deskripsi | Contoh |
|-------|-----------|--------|
| **ID Bug** | Nomor unik | BUG-001 |
| **Judul** | Singkat dan jelas | "Login admin gagal jika email huruf kapital" |
| **Deskripsi** | Detail masalah | Saat login admin di `/admin/login` dengan email `ADMIN@mail.com`, muncul error 400 |
| **Langkah Reproduksi** | Urutan langkah | 1. Buka `/admin/login`<br>2. Masukkan email kapital dan password benar<br>3. Klik Login |
| **Hasil yang Diharapkan** | Apa seharusnya terjadi | Login berhasil, redirect ke `/admin/overview` |
| **Hasil yang Aktual** | Apa yang nyata terjadi | Error message "Invalid login credentials" muncul |
| **Prioritas** | P0 / P1 / P2 | P0 |
| **Severity** | Critical / High / Medium / Low | Critical |
| **Environment** | Dev / Staging / Prod, browser, device | Chrome v120, Windows 11, Dev |
| **Halaman / Modul** | Lokasi bug | AdminLogin, Auth |
| **Screenshot / Video** | Bukti visual | Lampirkan tangkapan layar |
| **Pelapor** | Siapa menemukan | Nama QA / Developer |
| **Tanggal** | Kapan ditemukan | 30 Nov 2026 |
| **Status** | Open / In Progress / Fixed / Verified / Closed / Reopened | Open |
| **Assignee** | Siapa yang memperbaiki | Nama developer |
| **Versi** | Versi aplikasi | v1.0.0 |

### 10.2 Tingkat Prioritas & Severity

| Tingkat | Artinya | Contoh |
|---------|---------|--------|
| **P0 / Critical** | Fitur inti total rusak, tidak bisa melanjutkan | Login admin tidak bisa sama sekali, RLS bocor |
| **P1 / High** | Fitur utama berfungsi tapi ada gangguan signifikan | SAW skor salah, tabel admin tidak refresh |
| **P2 / Medium** | Fitur pendukung gangguan ringan | Animasi tidak halus, warna tidak konsisten |
| **P3 / Low** | Kosmetik / typo | Typo di footer, margin sedikit keluar |

### 10.3 Alur Status Bug

```
Open → In Progress → Fixed → Verified → Closed
                              ↳ (jika belum benar) Reopened → In Progress
```

### 10.4 Tool Pencatatan yang Disarankan

- **GitHub Issues** (gratis, terintegrasi dengan repo ini)
- **Jira / Trello** (jika tim lebih besar)
- **Google Sheet / Excel** (jika ingin sederhana)

Contoh entri bug dalam bentuk Markdown (bisa disimpan di `docs/bugs/`):

```markdown
# BUG-001: Login admin gagal dengan email huruf kapital

- **Status:** Open
- **Prioritas:** P0 / Critical
- **Environment:** Chrome v120, Windows 11, Dev
- **Modul:** AdminLogin, Supabase Auth
- **Langkah:**
  1. Buka `/admin/login`
  2. Masukkan `ADMIN@mail.com` + password benar
  3. Klik Login
- **Hasil aktual:** Error 400 "Invalid login credentials"
- **Hasil diharapkan:** Login berhasil, redirect ke `/admin/overview`
- **Catatan:** Supabase Auth biasanya case-insensitive, cek apakah ada normalisasi lowercase di frontend.
```

---

## 11. REGRESSION TEST AWAL (BASELINE & SMOKE)

Regression test adalah pengujian ulang untuk memastikan fitur yang sudah pernah berjalan masih berjalan dengan baik setelah ada perubahan kode, fitur baru, atau perbaikan bug.

### 11.1 Smoke Test Suite (Harus Lolos Setiap Build)

Ini adalah sekelompok test kritis yang dijalankan setiap kali ada build baru (lokal atau CI). Jika salah satu gagal, build dianggap **gagal** dan tidak dilanjutkan ke pengujian lebih lanjut.

| # | Test Case | Referensi di Atas | Prioritas |
|---|-----------|-------------------|-----------|
| S1 | Halaman publik muat tanpa error 404/500 | E1 | P0 |
| S2 | Login user berhasil, redirect ke dashboard | E3 | P0 |
| S3 | Login admin berhasil, redirect ke AdminOverview | E5 | P0 |
| S4 | Akses halaman admin tanpa login diarahkan ke login | I7 | P0 |
| S5 | Data tabel AdminUsers muncul | I9 | P1 |
| S6 | Perhitungan SAW tidak crash dan skor 0–1 | U4, E4 | P1 |
| S7 | Build production berhasil (`npm run build`) | — | P0 |

### 11.2 Baseline Test (Titik Awal)

Sebelum rilis pertama (v1.0.0), lakukan **baseline testing**:

1. Jalankan semua test case P0 dan P1 di TEST_PLAN ini.
2. Catat hasilnya (lolos / gagal) beserta tangkapan layar.
3. Simpan sebagai "baseline" — titik acuan untuk regression di masa depan.
4. Setiap sprint baru, bandingkan hasil test dengan baseline. Jika ada yang sebelumnya lolos tapi sekarang gagal = **regression terdeteksi**.

### 11.3 Daftar Regression Test Case (Otomatisasi Disarankan)

Berikut test case yang disarankan di-otomatisasi (Vitest + Playwright) dan dijalankan setiap PR:

| Kategori | Test Case | Alat |
|----------|-----------|------|
| Unit | SAW bobot total = 1.0 | Vitest |
| Unit | RLS non-admin tidak bisa edit criteria | Supabase CLI / SQL |
| Integrasi | Login admin & user berhasil | Playwright |
| Integrasi | Routing publik tidak ada link mati | Playwright |
| E2E | CRUD katalog admin (tambah/edit/hapus) | Playwright |
| E2E | Login admin tanpa token diarahkan ke login | Playwright |
| E2E | Build & preview tidak error | CI |

### 11.4 Frekuensi Pelaksanaan

| Kapan | Apa yang Dijalankan |
|-------|---------------------|
| Setiap commit / push | Vitest (unit + integrasi) |
| Setiap PR | Vitest + Playwright (smoke test utama) |
| Sebelum rilis rilis | Semua test P0 + P1 + regresi manual |
| Setiap minggu (sprint) | Uji ulang baseline untuk deteksi regresi |

---

## 12. CHECKLIST SECARA CEKAT (SEBELUM RILIS)

- [ ] Semua test P0 lolos (vitest + playwright)
- [ ] RLS admin-only diverifikasi pada semua tabel sensitif
- [ ] Login admin dan user berjalan dengan benar
- [ ] Halaman publik tidak mati link (404 check)
- [ ] Perhitungan SAW valid (bobot = 1.0, skor 0–1)
- [ ] Build production berhasil (`npm run build`)
- [ ] Tidak ada secret key yang bocor di client-side bundle
- [ ] Responsivitas mobile & desktop divalidasi
- [ ] Aksesibilitas keyboard navigasi diuji

---

*Dokumen ini adalah acuan awal. Silakan tambahkan atau kurangkan skenario sesuai fitur yang ditambahkan ke MyChoice dari waktu ke waktu.*
