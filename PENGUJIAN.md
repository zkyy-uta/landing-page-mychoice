# Cara Menjalankan Pengujian Website MyChoice

Semua pengujian di bawah khusus **website** (mobile app tidak termasuk).

## 1. Persiapan (sekali saja)

```bash
npm install
npx playwright install chromium   # atau: npm run test:e2e:install
```

## 2. Unit & integrasi (Vitest) — cepat, tanpa browser

```bash
npm test                # 198 test
npm run test:coverage   # + laporan coverage (folder coverage/)
```

## 3. End-to-end (Playwright) — browser sungguhan

```bash
npm run test:e2e          # 79 test di Chromium + Firefox + WebKit (dev server otomatis, 127.0.0.1:4173)
                          # 11 di antaranya (admin live + sign-in lama) di-skip tanpa kredensial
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

## 6. Aksesibilitas, cross-browser, screenshot, tanpa env (tahap C)

```bash
npx playwright test e2e/accessibility.spec.ts            # axe-core WCAG A/AA, 13 test
npx playwright test --project=firefox --project=webkit  # smoke 8 test × 2 browser
npx playwright test e2e/visual.spec.ts                   # screenshot → test-results/visual/
npm run test:e2e:no-env                                  # port 4174, VITE_SUPABASE_* kosong
npx playwright test e2e/chobby.spec.ts                   # ChobbyChat (I17)
```

`accessibility.spec.ts` memakai baseline `KNOWN_ISSUES`: tes gagal bila ada jenis pelanggaran
**baru**, dan selalu gagal bila ada pelanggaran `critical`. Pelanggaran kontras yang sudah ada
tercatat di laporan (A1), bukan disembunyikan.

## 7. Tes admin live & backend (tahap B)

Tes live hanya membaca data, tidak mengubah role/setting/katalog/review:

```bash
E2E_ADMIN_EMAIL="admin@contoh.com" E2E_ADMIN_PASSWORD="********" \
  npx playwright test e2e/admin-live.spec.ts
```

Untuk cek otorisasi user biasa, tambahkan `E2E_USER_EMAIL` dan `E2E_USER_PASSWORD`.

Backend (B1–B9) memakai skrip **read-only** di SQL Editor Supabase atau psql:

```bash
psql "$DATABASE_URL" -f supabase/tests/preflight.sql
```

Disarankan memakai **project Supabase khusus tes**, bukan project produksi.

## Cakupan pengujian

| File | Isi |
|------|-----|
| `src/lib/utils.test.ts` | helper `cn` (Tailwind merge) |
| `src/lib/supabase.test.ts` | konfigurasi Supabase & singleton client |
| `src/lib/metrics.test.ts` | `trackEvent`, `submitSignup` via Supabase (sukses/duplikat/tabel hilang/error) dan fallback API lokal (sukses/duplikat/validasi/offline) |
| `src/data/sawStudio.test.ts` | bobot profil = 100, normalisasi 0–1, urutan skor, bobot kustom, format nilai |
| `src/data/decisionDatasets.test.ts` | 19 dataset demo: jumlah kriteria/kandidat, tipe kriteria, kelengkapan nilai, filter & spec, fallback `datasetFor` |
| `src/admin/format.test.ts` | tanggal, IDR, angka, inisial, waktu relatif, CSV |
| `src/admin/useAsync.test.ts` | state loading/sukses/error, `reload()`, `setData()` |
| `src/admin/notifications.test.ts` | penyusunan feed aktivitas admin dari data user/review/katalog + status dibaca di `localStorage` |
| `src/admin/ui.test.tsx` | komponen UI admin: Card, header, Button, Badge, StatCard, Field, Select, Toggle, Modal, Rating, Avatar, dll. |
| `src/components/navbar/Navbar.test.tsx` | render link navbar & aksi login/get started |
| `e2e/public-pages.spec.ts` | 7 halaman publik: heading, header, footer, CTA, tanpa error console |
| `e2e/navigation-and-layout.spec.ts` | routing navbar, link footer, menu hamburger (responsive web) |
| `e2e/signup-cta.spec.ts` | validasi email, submit sukses, error API (API di-mock, data tidak ditulis) |
| `e2e/dashboard.spec.ts` | wizard SAW langkah 1–4 sampai ranking, gating, 4 sub-halaman dashboard |
| `e2e/admin-guard.spec.ts` | 6 halaman admin dialihkan ke login, form login, sign-in opsional |
| `e2e/admin-live.spec.ts` | admin live (read-only): login valid/salah, semua halaman console, tabel user, katalog, settings, reports, sign-out, user biasa ditolak |
| `e2e/accessibility.spec.ts` | axe-core WCAG 2.0/2.1 A+AA di 9 halaman + landmark & keyboard |
| `e2e/cross-browser.spec.ts` | smoke Firefox & WebKit: halaman, wizard, menu mobile, overflow 390px |
| `e2e/visual.spec.ts` | screenshot full-page halaman publik + admin login |
| `e2e/chobby.spec.ts` | ChobbyChat: form, sapaan, jawaban, validasi, tutup |
| `e2e/no-env.spec.ts` | aplikasi berjalan tanpa `VITE_SUPABASE_URL`/`ANON_KEY` |
| `supabase/tests/preflight.sql` | diagnostik read-only: tabel & RLS, `is_admin()`, trigger, constraint, seed, jumlah admin |

Hasil eksekusi, status per test case, dan daftar gap ada di `LAPORAN_HASIL_PENGUJIAN.md`
(mengisi tabel TEST PLAN dan DOKUMEN STRATEGI).

Build produksi bisa dicek dengan `npm run build` (menghasilkan folder `dist/`).

Catatan: pengujian RLS/SQL Supabase, performance, aksesibilitas (axe-core), cross-browser,
dan visual regression belum termasuk.
