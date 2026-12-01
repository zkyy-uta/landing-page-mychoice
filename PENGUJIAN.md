# Cara Menjalankan Pengujian Website MyChoice

Semua pengujian di bawah khusus **website** (mobile app tidak termasuk).

## 1. Persiapan (sekali saja)

```bash
npm install
npx playwright install chromium   # atau: npm run test:e2e:install
```

## 2. Unit & integrasi (Vitest) — cepat, tanpa browser

```bash
npm test                # 39 test
npm run test:coverage   # + laporan coverage (folder coverage/)
```

## 3. End-to-end (Playwright) — browser sungguhan

```bash
npm run test:e2e          # 28 test, otomatis menyalakan dev server di 127.0.0.1:4173
npm run test:e2e:headed   # lihat browsernya berjalan
npm run test:e2e:ui       # mode UI interaktif
```

Dev server tidak perlu dinyalakan manual; Playwright menyalakannya sendiri.
Untuk memakai server yang sudah berjalan: `E2E_BASE_URL=http://127.0.0.1:5173 npm run test:e2e`.

## 4. Semua sekaligus

```bash
npm run test:regression   # vitest + playwright
```

## 5. Tes login admin dengan akun asli (opsional)

Secara default tes sign-in admin **di-skip** karena butuh akun Supabase asli.
Aktifkan dengan environment variable:

```bash
E2E_ADMIN_EMAIL="admin@contoh.com" E2E_ADMIN_PASSWORD="********" npm run test:e2e
```

## Cakupan pengujian

| File | Isi |
|------|-----|
| `src/lib/utils.test.ts` | helper `cn` (Tailwind merge) |
| `src/lib/supabase.test.ts` | konfigurasi Supabase & singleton client |
| `src/lib/metrics.test.ts` | `trackEvent`, `submitSignup` (sukses/duplikat/error/offline) |
| `src/data/sawStudio.test.ts` | bobot profil = 100, normalisasi 0–1, urutan skor, bobot kustom, format nilai |
| `src/admin/format.test.ts` | tanggal, IDR, angka, inisial, waktu relatif, CSV |
| `src/components/navbar/Navbar.test.tsx` | render link navbar & aksi login/get started |
| `e2e/public-pages.spec.ts` | 7 halaman publik: heading, header, footer, CTA, tanpa error console |
| `e2e/navigation-and-layout.spec.ts` | routing navbar, link footer, menu hamburger (responsive web) |
| `e2e/signup-cta.spec.ts` | validasi email, submit sukses, error API (API di-mock, data tidak ditulis) |
| `e2e/dashboard.spec.ts` | wizard SAW langkah 1–4 sampai ranking, gating, 4 sub-halaman dashboard |
| `e2e/admin-guard.spec.ts` | 6 halaman admin dialihkan ke login, form login, sign-in opsional |

Catatan: pengujian RLS/SQL Supabase, performance, dan visual regression belum termasuk.
