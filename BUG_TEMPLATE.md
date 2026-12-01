# Template Laporan Bug — MyChoice

Salin file ini menjadi `docs/bugs/BUG-XXX.md` (ganti `XXX` dengan nomor urut), isi semua field, lalu buat issue di GitHub atau catat di sistem pencatatan bug tim.

---

## 1. Identifikasi Bug

| Field | Isian |
|-------|-------|
| **ID Bug** | BUG-001 |
| **Judul** | Singkat dan jelas, maksimal 1 baris |
| **Pelapor** | Nama / username |
| **Tanggal Ditemukan** | 30 Nov 2026 |
| **Versi Aplikasi** | v1.0.0 (atau commit hash) |
| **Environment** | Dev / Staging / Production |
| **Browser & Versi** | Chrome 120, Firefox 121, Safari 17, dll. |
| **OS & Device** | Windows 11, macOS 14, Android, iPhone, dll. |
| **Status** | Open |
| **Assignee** | (kosongkan jika belum ditetapkan) |

---

## 2. Prioritas & Severity

Pilih satu untuk masing-masing:

**Prioritas (seberapa segera harus diperbaiki):**
- [ ] **P0 — Critical** (wajib diperbaiki sebelum rilis, fitur total rusak)
- [ ] **P1 — High** (perlu diperbaiki dalam sprint ini)
- [ ] **P2 — Medium** (perlu diperbaiki rilis mendatang)
- [ ] **P3 — Low** (kosmetik / typo, boleh ditunda)

**Severity (dampak terhadap pengguna):**
- [ ] **Critical** — tidak bisa login / pakai fitur inti sama sekali
- [ ] **High** — fitur utama berfungsi tapi ada gangguan besar
- [ ] **Medium** — fitur pendukung gangguan ringan
- [ ] **Low** — tidak mengganggu fungsi (warna, typo, spasi)

---

## 3. Deskripsi Masalah

Tulis di sini apa yang sebenarnya terjadi, dampaknya, dan modul yang terkait.

> Contoh: Saat admin mencoba login di halaman `/admin/login` dengan email yang mengandung huruf kapital, muncul error 400 dan halaman tidak redirect ke dashboard.

**Modul / Halaman terkait:** AdminLogin, Supabase Auth, Dashboard, dll.

---

## 4. Langkah Reproduksi (Steps to Reproduce)

Tulis langkah demi langkah agar developer bisa mereproduksi bug dengan tepat.

1. Buka browser dan kunjungi `https://mychoice.example.com/admin/login`
2. Masukkan email `ADMIN@mail.com` dan password yang benar
3. Klik tombol "Masuk"
4. Amati hasilnya

---

## 5. Hasil yang Diharapkan (Expected Result)

Jelaskan apa seharusnya terjadi jika sistem berjalan normal.

> Contoh: Login berhasil, redirect otomatis ke `/admin/overview`, dan statistik admin ditampilkan.

---

## 6. Hasil yang Aktual (Actual Result)

Jelaskan apa yang sebenarnya terjadi, sertakan pesan error lengkap jika ada.

> Contoh: Muncul toast error "Invalid login credentials", halaman tetap di `/admin/login`, tidak ada redirect.

---

## 7. Bukti (Evidence)

Lampirkan satu atau lebih berikut:

- [ ] Screenshot (format PNG/JPG)
- [ ] Rekaman layar / GIF
- [ ] Log konsol browser (F12 → Console)
- [ ] Network tab (Request/Response yang error)
- [ ] Log server / Supabase (jika tersedia)

Contoh penandaan di Markdown:

```markdown
![Screenshot error login](screenshots/BUG-001-login-error.png)
```

---

## 8. Data Terkait (Opsional)

Jika bug terkait data tertentu, sertakan:

- **User ID / Email:** `admin@mail.com`
- **Record ID:** `uuid-1234-5678`
- **Payload request:** (isi JSON yang dikirim ke Supabase, hapus data sensitif)
- **Response error:** (isi JSON error yang diterima dari Supabase)

---

## 9. Catatan Tambahan / Saran Perbaician

Tulis catatan dari pelapor atau saran arahan perbaikan.

> Contoh: Cek apakah ada normalisasi lowercase pada email sebelum kirim ke Supabase Auth.

---

## 10. Riwayat Status (diisi oleh tim)

| Tanggal | Status | Catatan | Oleh |
|---------|--------|---------|------|
| 30 Nov 2026 | Open | Ditemukan saat regression test | QA |
| | | | |
| | | | |

---

### Checklist Sebelum Submit Issue

- [ ] Judul singkat dan deskriptif
- [ ] Langkah reproduksi jelas dan dapat diulang
- [ ] Hasil diharapkan vs aktual ditulis terpisah
- [ ] Prioritas dan severity telah dipilih
- [ ] Bukti (screenshot/log) dilampirkan
- [ ] Data sensitif (password, token, API key) telah dihapus
