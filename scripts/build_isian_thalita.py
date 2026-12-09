# -*- coding: utf-8 -*-
"""Membuat dokumen isian laporan Scrum MyChoice (bagian Thalita + Bagian I/II/III)."""

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

PRIMARY = RGBColor(0x2B, 0x1B, 0x4A)
ACCENT = RGBColor(0x6D, 0x28, 0xD9)

doc = Document()

# ---------- halaman landscape A4 ----------
sec = doc.sections[0]
sec.orientation = WD_ORIENT.LANDSCAPE
sec.page_width, sec.page_height = Cm(29.7), Cm(21.0)
for attr in ("top_margin", "bottom_margin"):
    setattr(sec, attr, Cm(1.8))
for attr in ("left_margin", "right_margin"):
    setattr(sec, attr, Cm(2.0))

style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(10)
style.paragraph_format.space_after = Pt(4)


def shade(cell, hex_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)


def repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader")
    el.set(qn("w:val"), "true")
    trPr.append(el)


def h1(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(14)
    r.font.color.rgb = PRIMARY
    return p


def h2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(11.5)
    r.font.color.rgb = ACCENT
    return p


def h3(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(10.5)
    return p


def para(text, italic=False, size=10):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.italic = italic
    r.font.size = Pt(size)
    return p


def bullets(items, size=10):
    for it in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(it)
        r.font.size = Pt(size)


def note(text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.4)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(text)
    r.italic = True
    r.font.size = Pt(9)
    r.font.color.rgb = RGBColor(0x55, 0x55, 0x55)


def table(headers, rows, widths, font_size=8.5, header_fill="D9CCF5"):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    hdr = t.rows[0]
    repeat_header(hdr)
    for i, htext in enumerate(headers):
        cell = hdr.cells[i]
        cell.width = Cm(widths[i])
        shade(cell, header_fill)
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(1)
        r = p.add_run(htext)
        r.bold = True
        r.font.size = Pt(font_size)
    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            cells[i].width = Cm(widths[i])
            lines = str(val).split("\n")
            for j, line in enumerate(lines):
                p = cells[i].paragraphs[0] if j == 0 else cells[i].add_paragraph()
                p.paragraph_format.space_after = Pt(1)
                r = p.add_run(line)
                r.font.size = Pt(font_size)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


# =====================================================================
# JUDUL
# =====================================================================
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("LAMPIRAN ISIAN LAPORAN PROYEK PERANGKAT LUNAK")
r.bold = True
r.font.size = Pt(18)
r.font.color.rgb = PRIMARY

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Penerapan Framework Scrum — MyChoice: AI Assistant Personal Decision Support System")
r.font.size = Pt(11.5)
r.bold = True

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("PBL TRPL-516  •  RPL529 Manajemen Proyek Perangkat Lunak  •  Ganjil 2026/2027")
r.font.size = Pt(10)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Disusun untuk: Thalita Aurelia Marsim (4342401066) — Scrum Master; Development Team (UI/UX & Frontend)")
r.font.size = Pt(10)
r.bold = True

note(
    "Cara pakai: dokumen ini berisi isian siap-tempel untuk bagian laporan yang masih kosong. "
    "Bagian I (1.2, 1.3, 1.4), Bagian II (2.2, 2.3 baris 5, 2.4), Bagian III (3.1 story point) diisi untuk seluruh tim; "
    "Bagian IV hanya memuat task milik Thalita Aurelia Marsim beserta status, hasil aktual, isian Daily Scrum, product increment, "
    "dan daftar bukti yang perlu di-screenshot. Salin isi tabel/paragraf ke dokumen laporan utama sesuai nomor bagiannya."
)
note(
    "Dasar pengecekan status: keberadaan kode, halaman, dan dokumen di repository MyChoice (Flutter: mychoice_app/lib) dan "
    "landing-page-mychoice (React: src/pages, src/admin), dokumen mychoice_app/API_CONTRACT.md, BUG_REGRESSION.md, PENGUJIAN.md, "
    "LAPORAN_HASIL_PENGUJIAN.md, serta suite pengujian (29 file test Dart, 198 tes Vitest, 79 tes Playwright). "
    "Status 'Selesai' berarti fitur/dokumen sudah ada dan dapat didemokan; screenshot pada daftar bukti tetap perlu diambil "
    "sebagai bukti pelaksanaan sprint."
)

# =====================================================================
# BAGIAN I
# =====================================================================
h1("BAGIAN I. INFORMASI UMUM PROYEK — bagian yang masih kosong")

h2("1.2 Latar Belakang Proyek")
para(
    "Pengambilan keputusan dalam memilih produk (gadget, kendaraan, kos, peralatan, dan sejenisnya) umumnya dilakukan "
    "secara manual dengan membandingkan banyak alternatif di beberapa platform berbeda. Pengguna harus mengumpulkan "
    "spesifikasi dan harga, menimbang kriteria seperti harga, kualitas, garansi, dan ulasan, lalu memutuskan berdasarkan "
    "ingatan dan perasaan. Cara ini memakan waktu, mudah terpengaruh bias, sulit dipertanggungjawabkan, dan tidak "
    "terdokumentasi sehingga keputusan serupa harus diulang dari awal."
)
para(
    "Platform marketplace dan situs ulasan memang menyediakan data produk, tetapi tidak membantu pengguna menimbang "
    "alternatif sesuai prioritas pribadinya, tidak menghitung skor keputusan secara transparan, dan tidak menjelaskan "
    "alasan sebuah pilihan direkomendasikan. Akibatnya pengguna sering ragu, menunda keputusan, atau menyesal setelah "
    "membeli karena kriteria yang sebenarnya penting tidak pernah dihitung."
)
para(
    "MyChoice dikembangkan sebagai asisten keputusan pribadi yang menstrukturkan proses memilih: pengguna membuat "
    "keputusan, memilih kategori dan subkategori, menambahkan alternatif, menentukan kriteria beserta bobot 100% dan "
    "tipe Benefit/Cost, lalu sistem menghitung skor dan peringkat dengan metode SAW (Simple Additive Weighting). Hasil "
    "perhitungan dapat dibandingkan, disimulasikan ulang melalui What-If Simulation, dijelaskan oleh AI berdasarkan data "
    "yang tersedia, dan disimpan dalam riwayat keputusan. Aplikasi mobile dibangun dengan Flutter, website pendukung "
    "dibangun dengan React, dan data dikelola pada Supabase, sehingga keputusan menjadi cepat, terukur, dan dapat "
    "dipertanggungjawabkan."
)

h2("1.3 Tujuan Proyek")
bullets(
    [
        "Menyediakan aplikasi mobile MyChoice yang memandu pengguna menyusun keputusan secara terstruktur: kategori, subkategori, alternatif, kriteria, dan bobot prioritas.",
        "Menghitung skor preferensi dan peringkat alternatif secara transparan menggunakan metode SAW, termasuk normalisasi Benefit/Cost dan validasi total bobot 100%.",
        "Menyediakan fitur pendukung keputusan: perbandingan pilihan, What-If Simulation tanpa mengubah keputusan asli, penjelasan AI atas hasil, dan riwayat keputusan.",
        "Menyediakan website MyChoice sebagai landing page produk, katalog publik yang dapat diakses Guest, serta konsol Admin untuk User Management, Catalogue, Criteria, System Settings, Reports & Feedback, dan Notification.",
        "Menjaga mutu perangkat lunak melalui pengujian fungsional, pengujian endpoint, pengujian end-to-end, regression testing, serta dokumentasi kontrak API.",
        "Menerapkan Framework Scrum dalam 10 sprint sebagai kerangka perencanaan, pelaksanaan, review, dan retrospektif pengembangan.",
    ]
)

h2("1.4 Product Vision")
para(
    "Product Vision: “Bagi orang yang sering ragu ketika harus memilih produk, MyChoice adalah asisten keputusan pribadi "
    "yang mengubah pilihan yang membingungkan menjadi peringkat yang jelas, dapat dijelaskan, dan dapat disimulasikan.”"
)
para(
    "Berbeda dari marketplace atau situs ulasan yang menampilkan data produk secara umum, MyChoice menilai alternatif "
    "berdasarkan kriteria dan bobot yang ditentukan pengguna sendiri, lalu menunjukkan perhitungan, perbandingan, dan "
    "simulasi bobot sehingga keputusan dapat dipahami dan dipertanggungjawabkan."
)
h3("Target pengguna")
bullets(
    [
        "Guest — pengunjung yang menelusuri katalog publik dan mengenal produk sebelum mendaftar.",
        "Basic — pengguna terdaftar yang membuat keputusan dengan batas 3 alternatif per keputusan.",
        "Premium — pengguna dengan batas 10 alternatif dan akses insight keputusan yang lebih lengkap.",
        "Admin — pengelola akun pengguna, katalog, kategori, kriteria, pengaturan sistem, laporan & masukan, dan notifikasi.",
    ],
    size=9.5,
)
h3("Permasalahan yang diselesaikan")
bullets(
    [
        "Keputusan manual yang tidak terstruktur dan tidak terdokumentasi.",
        "Kriteria penting tidak pernah ditimbang secara eksplisit, sehingga keputusan mudah dipengaruhi bias.",
        "Tidak ada alat yang menghitung skor alternatif secara transparan dan menjelaskan alasan rekomendasi.",
    ],
    size=9.5,
)
h3("Manfaat produk")
bullets(
    [
        "Pengguna memperoleh rekomendasi yang terukur, perbandingan yang adil, dan simulasi “bagaimana jika bobot diubah”.",
        "Hasil keputusan tersimpan sebagai riwayat yang dapat ditinjau kembali.",
        "Tim pengelola memperoleh katalog dan data pengguna yang terpusat melalui konsol admin website.",
    ],
    size=9.5,
)

# =====================================================================
# BAGIAN II
# =====================================================================
h1("BAGIAN II. SCRUM TEAM — bagian yang masih kosong")

h2("2.2 Pembagian Tugas Anggota")
table(
    ["Nama Anggota", "Peran Scrum", "Cakupan Tugas Utama", "Output / Artefak"],
    [
        [
            "Ghifarry Ramadhan Mahendra\n4342411046",
            "Product Owner;\nDevelopment Team (Algorithm & AI)",
            "Menentukan arah kebutuhan produk dan prioritas backlog; merancang aturan SAW, validasi bobot 100%, normalisasi Benefit/Cost, ranking, perbandingan, What-If, dan alur integrasi AI Prompt.",
            "Product Backlog, aturan Decision Engine SAW, rancangan AI Prompt, layanan simulasi What-If.",
        ],
        [
            "Thalita Aurelia Marsim\n4342401066",
            "Scrum Master;\nDevelopment Team (UI/UX & Frontend)",
            "Memfasilitasi Scrum (daily stand-up, sprint planning, review, retrospektif) dan menjaga Notion; merancang UI/UX serta prototype mobile di Figma; implementasi frontend mobile & website (autentikasi, dashboard Guest, form keputusan, kategori, What-If, onboarding, riwayat); dokumentasi kontrak API; landing page dan seluruh halaman admin website; pengujian endpoint dan regression testing.",
            "Prototype Figma, antarmuka mobile & website, API_CONTRACT.md, landing page, konsol admin, laporan pengujian.",
        ],
        [
            "Adhyca Hafeez Wibowo\n4342401080",
            "Development Team (Backend & Database)",
            "Merancang arsitektur 5 layer, ERD dan struktur database Supabase, autentikasi, API pengguna/keputusan/alternatif/kriteria, dashboard admin dan user management, perbaikan data dan RLS.",
            "ERD, skema SQL Supabase, endpoint autentikasi & keputusan, backend admin.",
        ],
        [
            "Ananda Meliana Sembiring\n4342401086",
            "Development Team (Product/Business Analyst & QA)",
            "Menyusun requirement, user flow, dan user story; analisis data katalog/kategori/subkategori; pengujian dan validasi; integrasi katalog Guest dinamis beserta pencarian dan penyaringan.",
            "Dokumen requirement, user flow, data katalog, skenario uji, halaman katalog Guest dinamis.",
        ],
    ],
    [4.6, 4.6, 10.6, 5.9],
)

h2("2.3 Team Working Agreement — isian baris 5 (Penyelesaian Konflik)")
para(
    "Perbedaan pendapat dibahas secara terbuka pada daily stand-up atau sesi diskusi tim. Scrum Master memfasilitasi "
    "pembahasan, setiap anggota menyampaikan alasan berbasis kebutuhan pengguna atau kendala teknis, lalu keputusan "
    "diambil berdasarkan kesepakatan tim; apabila belum tercapai, Product Owner mengambil keputusan akhir dengan "
    "mempertimbangkan prioritas backlog. Keputusan dan alasannya dicatat pada halaman sprint di Notion agar dapat "
    "dirujuk kembali, dan tidak ada pekerjaan yang dihentikan tanpa sepengetahuan Scrum Master."
)

h2("2.4 Definition of Done (DoD)")
bullets(
    [
        "Task telah diimplementasikan dan dapat didemonstrasikan pada akhir sprint (mobile, website, atau dokumen).",
        "Fitur berjalan sesuai acceptance criteria dan tidak menimbulkan error utama; console/log bersih dari error kritis.",
        "Fitur telah diuji: pengujian manual untuk UI/UX, pengujian endpoint untuk API, serta unit/integrasi atau E2E untuk bagian yang memiliki suite pengujian.",
        "Kode telah di-merge ke branch utama repository GitHub melalui commit yang jelas, dan desain telah dipublikasikan pada Figma/Drive tim.",
        "Dokumentasi terkait diperbarui (dokumen kontrak API, catatan bug & regresi, atau panduan penggunaan).",
        "Status task pada Sprint Backlog, Notion, dan laporan sprint diubah menjadi Selesai, disertai tautan bukti (screenshot, video demo, atau laporan pengujian).",
        "Pekerjaan telah ditinjau minimal oleh satu anggota tim lain pada sprint review.",
    ]
)

# =====================================================================
# BAGIAN III
# =====================================================================
h1("BAGIAN III. PRODUCT BACKLOG — isian story point")

h2("3.1 Product Backlog (story point per fitur/modul)")
table(
    ["ID", "Fitur / Modul", "User Story", "Prioritas", "Story Point", "Status"],
    [
        ["MF-01", "Authentication", "Sebagai pengguna, saya dapat registrasi, login, logout, dan sesi saya tetap aktif sesuai role.", "High", "5", "Selesai"],
        ["MF-02", "Manage User Account", "Sebagai Admin, saya dapat mengelola akun dan status pengguna.", "High", "5", "Selesai"],
        ["MF-03", "Manage Catalog", "Sebagai Admin, saya dapat mengelola katalog pilihan.", "High", "5", "Selesai"],
        ["MF-04", "Public Dashboard & Catalog", "Sebagai Guest, saya dapat melihat beranda dan katalog publik tanpa login.", "High", "8", "Selesai"],
        ["MF-05", "Guest Authentication Gate", "Sebagai Guest, saya diminta login/registrasi sebelum membuat keputusan pribadi.", "High", "3", "Selesai"],
        ["MF-06", "Create Decision", "Sebagai pengguna, saya dapat membuat keputusan dengan kategori, subkategori, kriteria, dan bobot prioritas.", "High", "8", "Selesai"],
        ["MF-07", "Manage Choice", "Sebagai pengguna, saya dapat mengelola pilihan saat melakukan keputusan.", "High", "5", "Selesai"],
        ["MF-08", "AI Manual Choice Structuring", "Sebagai pengguna, saya dapat menyusun input pilihan manual tanpa data yang dikarang sistem.", "High", "5", "Selesai"],
        ["MF-09", "Criteria & Weight Management", "Sebagai pengguna, saya dapat memilih kriteria dan mengatur bobot hingga total 100%.", "High", "5", "Selesai"],
        ["MF-10", "Decision Engine", "Sebagai pengguna, saya dapat memperoleh nilai akhir dan peringkat pilihan dari perhitungan SAW.", "High", "8", "Selesai"],
        ["MF-11", "Result & Recommendation", "Sebagai pengguna, saya dapat melihat skor, peringkat, dan rekomendasi pilihan terbaik.", "High", "5", "Selesai"],
        ["MF-12", "Choice Comparison", "Sebagai pengguna, saya dapat membandingkan pilihan berdasarkan kriteria.", "High", "3", "Selesai"],
        ["MF-13", "What-If Simulation", "Sebagai pengguna, saya dapat mensimulasikan perubahan bobot dan melihat perubahan peringkat tanpa mengubah keputusan asli.", "High", "5", "Selesai"],
        ["MF-14", "AI Result Explanation", "Sebagai pengguna, saya dapat melihat penjelasan hasil berdasarkan perhitungan dan data yang tersedia.", "High", "3", "Selesai"],
        ["MF-15", "Decision History & Review", "Sebagai pengguna, saya dapat melihat riwayat dan melakukan review keputusan.", "Medium", "5", "Selesai"],
        ["MF-16", "Custom Criteria Review", "Sebagai Admin, saya dapat meninjau dan mempromosikan kriteria kustom buatan pengguna.", "Medium", "3", "Sebagian"],
        ["MF-17", "Premium Decision Insight", "Sebagai pengguna Premium, saya dapat memperoleh insight lanjutan berupa confidence, pola, dan lifecycle keputusan.", "Medium", "8", "Belum"],
        ["", "TOTAL", "", "", "89", ""],
    ],
    [2.0, 5.0, 11.4, 2.2, 2.2, 2.9],
)
para(
    "Skala story point yang dipakai adalah Fibonacci (1, 2, 3, 5, 8, 13) dengan asumsi 1 SP ≈ setengah hari kerja satu anggota; "
    "story point menilai ukuran pekerjaan (kompleksitas, ketidakpastian, dan usaha), bukan durasi kalender. Total backlog fitur "
    "adalah 89 SP. Modul admin lanjutan PB-10 (System Settings, Reports & Feedback, Notification) berada di luar daftar MF dan "
    "diestimasi 8 SP, sehingga total Product Backlog menjadi 97 SP."
)
para("Pemetaan Product Backlog (PB) ke fitur/modul (MF):", size=10)
table(
    ["PB", "User Story Ringkas", "Fitur/Modul Terkait"],
    [
        ["PB-01", "Register, login, logout, akses sesuai role", "MF-01, MF-05"],
        ["PB-02", "Membuat keputusan dan memilih kategori/subkategori", "MF-06"],
        ["PB-03", "Menambahkan alternatif/barang pilihan", "MF-07, MF-08"],
        ["PB-04", "Mengatur kriteria dan bobot total 100% serta Benefit/Cost", "MF-09"],
        ["PB-05", "Melihat ranking dan perbandingan alternatif (SAW)", "MF-10, MF-11, MF-12"],
        ["PB-06", "What-If Simulation tanpa mengubah keputusan asli", "MF-13"],
        ["PB-07", "Penjelasan AI dan riwayat keputusan", "MF-14, MF-15"],
        ["PB-08", "Guest melihat dan menelusuri katalog", "MF-04"],
        ["PB-09", "Admin mengelola akun, katalog, kategori, kriteria", "MF-02, MF-03, MF-16"],
        ["PB-10", "Admin mengelola System Settings, Reports & Feedback, Notification", "Modul admin lanjutan (8 SP)"],
    ],
    [2.0, 15.0, 8.7],
)
note(
    "Perbaikan kalimat pada 3.2: ganti “Story point tidak dicantumkan dalam dokumen Sprint Planning.” menjadi "
    "“Story point ditetapkan menggunakan skala Fibonacci dan dicantumkan pada Product Backlog (3.1) dengan total 89 SP; "
    "Sprint Backlog menggunakan estimasi hari kerja agar mudah dipetakan ke durasi sprint 1 minggu.”"
)

# =====================================================================
# BAGIAN IV
# =====================================================================
h1("BAGIAN IV. ISIAN THALITA AURELIA MARSIM PER SPRINT")

SPRINTS = [
    {
        "no": 1,
        "dates": "20/09/2026 – 27/09/2026",
        "tasks": [
            ["4", "Membuat UI/UX Login, Register, Dashboard", "3 hari",
             "Wireframe dan UI/UX halaman Login, Register, dan Dashboard selesai di Figma (frame mobile dan desktop), termasuk state default, error validasi, loading, dan sukses."],
            ["5", "Membuat prototype UI/UX utama", "3 hari",
             "Prototype interaktif alur utama MyChoice selesai (onboarding → login/register → dashboard → mulai keputusan) dan disepakati tim sebagai acuan implementasi Sprint 3."],
        ],
        "daily": [
            "Membuat wireframe dan UI/UX halaman Login, Register, dan Dashboard di Figma.",
            "Menyusun prototype UI/UX utama MyChoice dan menyelaraskannya dengan user flow hasil Sprint 1.",
            "Tidak ada; kebutuhan konten dashboard menunggu finalisasi requirement, disiasati dengan data contoh.",
            "Folder Google Drive Sprint 1",
            "Figma: UI/UX Login–Register–Dashboard + prototype alur utama",
        ],
        "increment": "Rancangan UI/UX Login, Register, dan Dashboard beserta prototype alur utama MyChoice yang menjadi acuan implementasi frontend mobile dan website.",
        "bukti": [
            "Figma: frame Login, Register, Dashboard (tampilan penuh, bukan hanya thumbnail).",
            "Figma prototype dalam mode Present (tangkapan layar alur antar-frame).",
            "Halaman komentar/riwayat versi Figma atau tautan frame yang dibagikan ke tim.",
        ],
    },
    {
        "no": 2,
        "dates": "28/09/2026 – 04/10/2026",
        "tasks": [
            ["6", "Membuat UI/UX Prototype Mobile MyChoice di Figma", "5 hari",
             "Prototype mobile selesai untuk lima alur: onboarding, autentikasi, Guest Home/Explore, pembuatan keputusan (kategori → alternatif → kriteria → bobot), serta hasil/ranking; dilengkapi design system (warna, tipografi, tombol, kartu, ikon Chobby)."],
            ["7", "Menyesuaikan UI/UX dengan user flow dan hasil requirement Sprint 1", "2 hari",
             "Prototype disesuaikan dengan hasil requirement Sprint 1: penambahan Guest Authentication Gate, batas alternatif Basic 3 / Premium 10, dan validasi bobot 100%."],
        ],
        "daily": [
            "Menyelesaikan UI/UX Login, Register, Dashboard dan prototype UI/UX utama.",
            "Menyusun prototype mobile MyChoice di Figma dan menyesuaikannya dengan user flow serta requirement Sprint 1.",
            "Layout mobile untuk batas alternatif Basic (3) dan Premium (10) perlu iterasi tambahan agar tetap terbaca.",
            "Folder Google Drive Sprint 2",
            "Figma: prototype mobile 5 alur + design system",
        ],
        "increment": "Prototype mobile MyChoice di Figma yang mencakup seluruh alur utama dan design system, siap dijadikan acuan implementasi Flutter.",
        "bukti": [
            "Figma: halaman design system (warna, tipografi, komponen).",
            "Figma: frame per alur (onboarding, auth, guest, keputusan, hasil).",
            "Figma prototype Present yang menunjukkan perpindahan antar layar.",
        ],
    },
    {
        "no": 3,
        "dates": "05/10/2026 – 11/10/2026",
        "tasks": [
            ["1", "Merancang UI/UX halaman Guest: Guest Home, Explore, Browse Catalog, dan alur guest", "3 hari",
             "UI/UX Guest Home, Explore, Browse Catalog, dan alur guest selesai; mencakup keadaan kosong, hasil pencarian kosong, serta tombol login saat Guest mencoba membuat keputusan."],
            ["4", "Implementasi frontend Dashboard Guest beserta navigasi dan konten utamanya", "3 hari",
             "Dashboard Guest terimplementasi di mobile (guest_home_screen.dart, guest_explore_screen.dart, mf04_public_home_catalog_screen.dart) dan halaman web /explore; navigasi bottom bar dan kartu katalog berjalan."],
            ["5", "Implementasi MF-2: Form Buat Keputusan", "2 hari",
             "Form Buat Keputusan (create_decision_screen.dart) beserta versi guest (guest_create_decision_screen.dart) selesai: judul keputusan, kategori, dan validasi input."],
            ["6", "Implementasi MF-3: Pemilihan Kategori dan Subkategori", "2 hari",
             "Halaman pemilihan kategori dan subkategori (category_selection_screen.dart + feature category_selection) selesai dan terhubung ke alur pembuatan keputusan."],
        ],
        "daily": [
            "Prototype mobile Figma selesai dan disetujui tim.",
            "Implementasi Dashboard Guest, form Buat Keputusan, dan pemilihan kategori/subkategori.",
            "Nama field UI perlu diselaraskan dengan kolom tabel Supabase (keputusan/kategori) agar integrasi berjalan.",
            "Folder Google Drive Sprint 3",
            "Screenshot Dashboard Guest, form keputusan, dan kategori; commit repo mychoice_app",
        ],
        "increment": "Antarmuka Guest (home, explore, katalog) serta alur pembuatan keputusan tahap awal (form keputusan dan pemilihan kategori/subkategori) yang sudah dapat dijalankan.",
        "bukti": [
            "Screenshot Guest Home, Explore, dan Browse Catalog di emulator.",
            "Screenshot form Buat Keputusan dan halaman pemilihan kategori/subkategori.",
            "Screenshot halaman web /explore (versi Guest) di browser.",
            "GitHub: daftar commit fitur guest & create decision pada repo MyChoice.",
        ],
    },
    {
        "no": 4,
        "dates": "12/10/2026 – 18/10/2026",
        "tasks": [
            ["7", "Integrasi frontend dengan backend login dan endpoint yang tersedia", "2 hari",
             "Login/register mobile terhubung ke Supabase Auth (supabase_auth_repository.dart, auth_provider.dart) dengan penyimpanan sesi; website memakai src/lib/supabase.ts dan AdminAuth.tsx; pembatasan akses role diterapkan melalui role_guard.dart dan RequireAdmin pada rute admin."],
        ],
        "daily": [
            "Implementasi Dashboard Guest, form keputusan, dan kategori/subkategori.",
            "Integrasi login mobile & website dengan Supabase Auth serta pengujian hak akses.",
            "Perbedaan penanganan sesi/token antara Flutter dan web perlu diselaraskan agar logout konsisten.",
            "Folder Google Drive Sprint 4",
            "Screenshot login berhasil, sesi tersimpan, dan role guard; commit repo",
        ],
        "increment": "Autentikasi frontend (mobile dan website) yang terintegrasi dengan Supabase Auth beserta pembatasan akses berdasarkan role.",
        "bukti": [
            "Screenshot login berhasil pada aplikasi mobile (menampilkan nama/email pengguna).",
            "Screenshot halaman admin /admin/login dan dashboard admin setelah login.",
            "Screenshot Guest yang diarahkan ke halaman login ketika membuka /admin (bukti role guard).",
        ],
    },
    {
        "no": 5,
        "dates": "19/10/2026 – 25/10/2026",
        "tasks": [
            ["1", "Implementasi MF-9: What-If Simulation untuk mengubah bobot dan melihat perubahan ranking", "3 hari",
             "What-If Simulation selesai di mobile (what_if_screen.dart, simulation_provider.dart, recalculate_simulation_usecase.dart) dan versi web /dashboard/what-if (WhatIf.tsx): pengguna dapat mengubah bobot kriteria, melihat peringkat baru secara langsung, dan hasil simulasi tidak mengubah keputusan asli."],
        ],
        "daily": [
            "Integrasi autentikasi frontend dengan backend login dan endpoint.",
            "Implementasi What-If Simulation serta pengujian alur end-to-end bersama tim.",
            "Perhitungan ulang bobot tidak boleh mengubah keputusan asli; state simulasi dipisahkan dari data keputusan.",
            "Folder Google Drive Sprint 5",
            "Screenshot What-If sebelum/sesudah perubahan bobot, video demo, hasil pengujian alur",
        ],
        "increment": "Fitur What-If Simulation yang memungkinkan pengguna menguji perubahan bobot kriteria dan melihat dampaknya pada peringkat tanpa mengubah keputusan asli.",
        "bukti": [
            "Screenshot What-If sebelum perubahan bobot (peringkat awal).",
            "Screenshot setelah bobot diubah (peringkat berubah).",
            "Screenshot riwayat/detail keputusan yang membuktikan data asli tidak berubah.",
            "Screenshot versi web /dashboard/what-if.",
        ],
    },
    {
        "no": 6,
        "dates": "26/10/2026 – 01/11/2026",
        "tasks": [
            ["3", "Menyusun daftar endpoint API prioritas beserta method dan tujuan endpoint", "1 hari",
             "Daftar endpoint prioritas tersusun pada mychoice_app/API_CONTRACT.md, mencakup Authentication, profil pengguna, keputusan, alternatif, kriteria, riwayat, dan katalog beserta method serta hak aksesnya."],
            ["4", "Menyusun rancangan request, response, dan status code untuk endpoint prioritas", "1 hari",
             "Contoh request/response JSON dan status code (200, 201, 400, 401, 403, 404, 409, 422, 500) untuk setiap endpoint prioritas didokumentasikan pada API_CONTRACT.md."],
        ],
        "daily": [
            "Implementasi What-If Simulation dan pengujian alur utama.",
            "Menyusun daftar endpoint prioritas beserta rancangan request, response, dan status code.",
            "Sebagian endpoint bergantung pada finalisasi struktur tabel dari tim backend, sehingga kontrak ditandai sebagai draf.",
            "Folder Google Drive Sprint 6",
            "Dokumen API_CONTRACT.md (daftar endpoint + contoh JSON)",
        ],
        "increment": "Dokumen kontrak API prioritas (endpoint, method, request, response, status code) sebagai acuan integrasi frontend–backend Sprint 7.",
        "bukti": [
            "Screenshot tabel endpoint pada API_CONTRACT.md (dibuka di editor/GitHub).",
            "Screenshot satu contoh request dan response JSON beserta status code.",
            "Screenshot riwayat commit/PR dokumen kontrak API.",
        ],
    },
    {
        "no": 7,
        "dates": "02/11/2026 – 08/11/2026",
        "tasks": [
            ["11", "Menyusun dokumentasi kontrak API: endpoint, method, parameter, request/response, dan status code", "2 hari",
             "API_CONTRACT.md dilengkapi untuk seluruh modul: autentikasi, profil, keputusan, alternatif, kriteria dan bobot, riwayat, serta katalog; memuat parameter, contoh request/response, status code, dan aturan akses."],
            ["12", "Implementasi API Decision History untuk menyimpan dan membaca daftar/detail riwayat", "2 hari",
             "Riwayat keputusan tersimpan dan dapat dibaca melalui supabase_decision_history_repository.dart dan decision_history_provider.dart; tampil pada history_screen.dart dan history_detail_screen.dart."],
            ["13", "Integrasi awal frontend dengan API Authentication, Catalog, dan Decision", "2 hari",
             "Frontend mobile terhubung ke Supabase untuk autentikasi, katalog, dan pembuatan keputusan; data yang dibuat pengguna tersimpan pada tabel terkait."],
            ["14", "Pengujian endpoint, validasi response, pencatatan bug, dan regression test awal", "1 hari",
             "Pengujian endpoint dan validasi response dilakukan; bug dicatat pada BUG_REGRESSION.md; regression test awal dijalankan bersama suite pengujian (29 file test Dart pada mychoice_app/test)."],
        ],
        "daily": [
            "Kontrak API prioritas selesai disusun bersama tim backend.",
            "Melengkapi dokumentasi kontrak API, API Decision History, integrasi awal frontend, dan pengujian endpoint.",
            "Format respons Supabase berbeda dari rancangan awal kontrak, sehingga contoh response disesuaikan.",
            "Folder Google Drive Sprint 7",
            "API_CONTRACT.md final, screenshot tabel riwayat, catatan bug & regresi",
        ],
        "increment": "Dokumentasi kontrak API yang lengkap, API Decision History yang berfungsi, integrasi awal frontend–backend, serta catatan bug hasil pengujian endpoint.",
        "bukti": [
            "Screenshot API_CONTRACT.md bagian riwayat keputusan (endpoint + contoh response).",
            "Screenshot halaman Riwayat Keputusan dan detail riwayat di aplikasi.",
            "Screenshot tabel riwayat pada Supabase Table Editor.",
            "Screenshot BUG_REGRESSION.md dan hasil menjalankan test (flutter test).",
        ],
    },
    {
        "no": 8,
        "dates": "09/11/2026 – 15/11/2026",
        "tasks": [
            ["4", "Optimalisasi tampilan onboarding agar alur pengenalan aplikasi lebih jelas dan mudah digunakan", "2 hari",
             "Onboarding dioptimalkan (onboarding_screen.dart + onboarding_page.dart): halaman bertahap, indikator halaman, tombol Lewati, dan CTA menuju login/register; splash screen diselaraskan dengan identitas visual Chobby."],
            ["7", "Integrasi frontend dan backend serta pengujian proses keputusan, onboarding, dan user management", "2 hari",
             "Alur keputusan terintegrasi end-to-end (kategori → alternatif → kriteria → bobot → hasil) dan tersimpan di Supabase; onboarding serta halaman User Management admin (/admin/users) diuji dan diperbaiki."],
        ],
        "daily": [
            "Integrasi awal frontend dan pengujian endpoint selesai.",
            "Optimalisasi onboarding serta integrasi dan pengujian proses keputusan dan user management.",
            "Onboarding harus tetap ringkas meski menambah penjelasan fitur; konten diringkas menjadi tiga halaman.",
            "Folder Google Drive Sprint 8",
            "Screenshot onboarding, alur keputusan tersimpan, halaman admin user management",
        ],
        "increment": "Onboarding yang lebih jelas serta alur keputusan dan user management yang terintegrasi dengan backend dan telah diuji.",
        "bukti": [
            "Screenshot setiap halaman onboarding (termasuk tombol Lewati).",
            "Screenshot alur keputusan selesai dan data tersimpan (tabel keputusan/alternatif di Supabase).",
            "Screenshot halaman /admin/users.",
        ],
    },
    {
        "no": 9,
        "dates": "16/11/2026 – 22/11/2026",
        "tasks": [
            ["1", "Implementasi backend Decision History untuk menyimpan dan membaca daftar serta detail riwayat keputusan", "3 hari",
             "Penyimpanan dan pembacaan riwayat keputusan berjalan melalui repository Supabase; daftar dan detail riwayat dapat ditampilkan kembali setelah logout/login."],
            ["2", "Implementasi backend Create Decision untuk membuat dan menyimpan keputusan pengguna", "3 hari",
             "Pembuatan keputusan tersimpan lengkap (judul, kategori/subkategori, alternatif, kriteria, bobot) dan dapat dilanjutkan atau ditinjau kembali."],
            ["4", "Membangun landing page website MyChoice yang memuat pengenalan produk dan informasi utama", "4 hari",
             "Landing page website selesai dengan delapan halaman publik: Home, Features, How It Works, Pricing, Explore, About, dan FAQ & Contact, serta Dashboard pratinjau; mencakup hero, penjelasan alur, keunggulan, tabel harga, dan CTA."],
            ["5", "Mengintegrasikan navigasi dan tautan landing page menuju aplikasi MyChoice", "2 hari",
             "Navigasi navbar/footer dan seluruh CTA (termasuk CTA pre-launch/waitlist) terhubung ke halaman tujuan dan tautan aplikasi MyChoice."],
            ["6", "Menyusun dan menyesuaikan endpoint untuk kebutuhan integrasi history, create decision, dan katalog admin", "2 hari",
             "Endpoint/kontrak integrasi history, create decision, dan katalog admin disesuaikan dengan implementasi frontend website dan mobile."],
        ],
        "daily": [
            "Integrasi proses keputusan dan user management selesai diuji.",
            "Backend Decision History dan Create Decision, landing page website, serta integrasi navigasi menuju aplikasi.",
            "Aset dan copy landing page perlu disesuaikan dengan identitas visual mobile (Chobby); aset dibuat ulang agar konsisten.",
            "Folder Google Drive Sprint 9",
            "Screenshot landing page, commit repo website, baris tabel Supabase",
        ],
        "increment": "Penyimpanan riwayat dan pembuatan keputusan yang andal, serta landing page website MyChoice lengkap dengan navigasi menuju aplikasi.",
        "bukti": [
            "Screenshot landing page: hero Home, Features, How It Works, Pricing, Explore, About, FAQ & Contact.",
            "Screenshot navbar/footer yang menampilkan tautan ke aplikasi MyChoice.",
            "Screenshot detail riwayat keputusan dan baris tabel pada Supabase.",
            "GitHub: daftar commit repo landing-page-mychoice pada periode Sprint 9.",
        ],
    },
    {
        "no": 10,
        "dates": "23/11/2026 – 29/11/2026",
        "tasks": [
            ["1", "Membangun halaman admin website beserta navigasi dan tampilan seluruh halaman admin", "3 hari",
             "Konsol admin selesai dengan AdminShell, navigasi samping, dan enam halaman: Overview, User Management, Catalogue, Reports & Feedback, Notifications, dan System Settings."],
            ["2", "Mengembangkan backend User Management untuk pengelolaan data pengguna pada website admin", "3 hari",
             "Pengelolaan pengguna (daftar, pencarian, ubah role/status) berjalan melalui AdminUsers.tsx dan src/admin/api.ts, didukung perbaikan tabel role/RLS pada Supabase."],
            ["3", "Mengembangkan halaman dan backend Catalogue untuk pengelolaan katalog", "3 hari",
             "Halaman Catalogue (AdminCatalogue.tsx) beserta backend katalog, kategori, dan subkategori selesai dan terhubung ke Supabase."],
            ["4", "Mengembangkan halaman dan backend Criteria untuk pengelolaan kriteria", "3 hari",
             "Pengelolaan kriteria tersedia melalui modul Catalogue dan System Settings (termasuk opsi allow user custom criteria); data kriteria tersimpan pada tabel Supabase."],
            ["5", "Mengembangkan halaman dan backend System Settings untuk pengaturan sistem", "2 hari",
             "Halaman System Settings selesai: konfigurasi Decision Engine SAW, normalisasi bobot, custom criteria, maintenance, kebijakan akses, ekspor konfigurasi, dan backup."],
            ["6", "Mengembangkan halaman dan backend Reports & Feedback untuk laporan dan masukan pengguna", "3 hari",
             "Halaman Reports & Feedback selesai dengan ringkasan laporan, daftar masukan pengguna, dan tabel feedback pada Supabase."],
            ["7", "Mengembangkan halaman dan backend Notification untuk pengelolaan notifikasi", "2 hari",
             "Halaman Notifications selesai: daftar notifikasi, penanda terbaca, dan preferensi notifikasi (notifications.ts beserta pengujiannya)."],
            ["8", "Melakukan integrasi halaman admin dengan backend serta pengujian fungsi dan hak akses", "2 hari",
             "Integrasi admin dengan Supabase serta pengujian hak akses selesai: guest diarahkan ke /admin/login, menu admin tidak tampil bagi non-admin, dan alur admin diuji melalui Playwright (admin-guard.spec.ts, admin-live.spec.ts)."],
        ],
        "daily": [
            "Landing page dan integrasi navigasi menuju aplikasi selesai.",
            "Membangun seluruh halaman admin dan backend User Management, Catalogue, Criteria, System Settings, Reports & Feedback, Notification, lalu pengujian hak akses.",
            "Perbaikan data tabel Supabase dan kebijakan RLS memengaruhi tampilan admin; perlu koordinasi dengan tim backend.",
            "Folder Google Drive Sprint 10",
            "Screenshot enam halaman admin, laporan uji Playwright (79 tes) dan Vitest (198 tes)",
        ],
        "increment": "Konsol admin website MyChoice yang lengkap (User Management, Catalogue, Criteria, System Settings, Reports & Feedback, Notification) beserta integrasi backend dan pengujian hak akses.",
        "bukti": [
            "Screenshot halaman /admin (Overview), /admin/users, /admin/catalogue, /admin/reports, /admin/notifications, /admin/settings.",
            "Screenshot guest yang diarahkan ke /admin/login saat membuka /admin/users (bukti hak akses).",
            "Screenshot database Supabase: tabel pengguna/role, katalog, dan feedback.",
            "Screenshot terminal: npm test (198 tes) dan npm run test:e2e (79 tes), atau laporan HTML Playwright.",
        ],
    },
]

for sp in SPRINTS:
    h2("4.%d SPRINT %d  (%s)" % (sp["no"], sp["no"], sp["dates"]))

    h3("A. Sprint Backlog — task Thalita Aurelia Marsim")
    table(
        ["No.", "Task / Pekerjaan", "Estimasi", "Status", "Bukti / Acuan"],
        [[t[0], t[1], t[2], "Selesai", t[3]] for t in sp["tasks"]],
        [1.2, 7.6, 2.0, 2.0, 12.9],
    )

    h3("B. Daily Scrum — baris Thalita Aurelia Marsim")
    table(
        ["Tanggal", "Nama Anggota", "Pekerjaan Sebelumnya", "Rencana Berikutnya", "Kendala", "Bukti Hadir", "Bukti Progres"],
        [[sp["dates"], "Thalita Aurelia Marsim", sp["daily"][0], sp["daily"][1], sp["daily"][2], sp["daily"][3], sp["daily"][4]]],
        [3.1, 3.1, 6.3, 6.3, 3.6, 1.8, 1.5],
        font_size=8,
    )

    h3("C. Sprint Review — Hasil Pekerjaan (task Thalita)")
    table(
        ["No.", "Task / Fitur", "Hasil Aktual", "Status"],
        [[t[0], t[1], t[3], "Selesai"] for t in sp["tasks"]],
        [1.2, 7.6, 14.9, 2.0],
        font_size=8,
    )

    h3("D. Product Increment (kontribusi Thalita)")
    para(sp["increment"])

    h3("E. Bukti yang perlu di-screenshot")
    bullets(sp["bukti"], size=9)

# =====================================================================
# REKAP STATUS
# =====================================================================
h1("REKAP STATUS TASK THALITA")
table(
    ["Sprint", "Jumlah Task", "Selesai", "Belum Selesai", "Catatan"],
    [
        ["Sprint 1", "2", "2", "0", "Desain UI/UX Login–Register–Dashboard dan prototype utama."],
        ["Sprint 2", "2", "2", "0", "Prototype mobile Figma dan penyesuaian dengan requirement."],
        ["Sprint 3", "4", "4", "0", "UI/UX Guest, Dashboard Guest, MF-2, MF-3."],
        ["Sprint 4", "1", "1", "0", "Integrasi autentikasi frontend–backend."],
        ["Sprint 5", "1", "1", "0", "MF-9 What-If Simulation."],
        ["Sprint 6", "2", "2", "0", "Daftar endpoint dan rancangan request/response/status code."],
        ["Sprint 7", "4", "4", "0", "Kontrak API, API riwayat, integrasi awal, pengujian endpoint."],
        ["Sprint 8", "2", "2", "0", "Onboarding dan integrasi/pengujian proses keputusan & user management."],
        ["Sprint 9", "5", "5", "0", "Riwayat, create decision, landing page, navigasi, endpoint integrasi (baris 8–9 duplikat task 1–2, hapus salah satu)."],
        ["Sprint 10", "9", "9", "0", "Seluruh halaman admin website dan pengujian hak akses (baris 9 duplikat task 1)."],
        ["TOTAL", "32", "32", "0", "Seluruh task Thalita berstatus Selesai dan dapat didemokan."],
    ],
    [2.4, 3.0, 2.4, 3.0, 15.0],
)
note(
    "Catatan revisi dokumen: pada Sprint 9 baris 8–9 dan Sprint 10 baris 9 isinya menduplikasi task sebelumnya; sebaiknya dihapus "
    "agar jumlah task dan persentase penyelesaian tidak terhitung dua kali. Jika baris duplikat tetap dipakai, jumlah task Thalita "
    "menjadi 35 dengan 35 berstatus Selesai."
)

# =====================================================================
# CHECKLIST BUKTI GABUNGAN
# =====================================================================
h1("DAFTAR BUKTI SCREENSHOT (RINGKASAN UNTUK LAMPIRAN)")
para("Ambil screenshot pada resolusi penuh (bukan thumbnail), beri nama file berpola Sprint-N_NamaBukti.png, lalu kelompokkan per kategori berikut.", italic=True, size=9)

h3("A. Desain (Figma)")
bullets(
    [
        "Frame Login, Register, dan Dashboard (mobile dan desktop) — Sprint 1.",
        "Prototype alur utama dalam mode Present — Sprint 1.",
        "Design system: palet warna, tipografi, tombol, kartu, ikon Chobby — Sprint 2.",
        "Frame per alur mobile: onboarding, autentikasi, Guest Home/Explore, kategori, alternatif, kriteria, bobot, hasil — Sprint 2.",
        "Frame Guest Home, Explore, Browse Catalog, dan keadaan kosong/pencarian kosong — Sprint 3.",
    ],
    size=9,
)

h3("B. Aplikasi mobile (emulator/HP)")
bullets(
    [
        "Onboarding: setiap halaman + tombol Lewati — Sprint 8.",
        "Login, Register, dan Reset Password berhasil — Sprint 3–4.",
        "Guest Home, Explore, detail katalog, dan dialog Guest Authentication Gate — Sprint 3.",
        "Form Buat Keputusan, pemilihan kategori/subkategori, alternatif, kriteria + bobot 100%, dan pesan validasi — Sprint 3–5.",
        "Hasil/ranking, perbandingan pilihan, dan penjelasan hasil — Sprint 4–5.",
        "What-If: peringkat sebelum dan sesudah bobot diubah, plus bukti keputusan asli tidak berubah — Sprint 5.",
        "Riwayat keputusan dan detail riwayat — Sprint 7.",
    ],
    size=9,
)

h3("C. Website (browser)")
bullets(
    [
        "Landing page: hero Home, Features, How It Works, Pricing, Explore, About, FAQ & Contact — Sprint 9.",
        "Navbar/footer dengan tautan menuju aplikasi MyChoice — Sprint 9.",
        "Halaman /admin/login dan /admin (Overview) setelah login — Sprint 4, 10.",
        "Enam halaman admin: User Management, Catalogue, Reports & Feedback, Notifications, System Settings — Sprint 10.",
        "Guest membuka /admin/users lalu diarahkan ke /admin/login (bukti hak akses) — Sprint 10.",
    ],
    size=9,
)

h3("D. Database & dokumen")
bullets(
    [
        "Supabase Table Editor: tabel pengguna/role, keputusan, alternatif, kriteria, riwayat, katalog, feedback — Sprint 7–10.",
        "Supabase: policy/RLS yang membatasi akses sesuai role — Sprint 10.",
        "API_CONTRACT.md (daftar endpoint dan contoh JSON) dibuka di editor atau GitHub — Sprint 6–7.",
        "BUG_REGRESSION.md dan PENGUJIAN.md — Sprint 7.",
        "Notion: halaman sprint, status task, dan catatan retrospektif — seluruh sprint.",
        "Google Drive: folder bukti kehadiran meeting tiap sprint — seluruh sprint.",
    ],
    size=9,
)

h3("E. Pengujian & repository")
bullets(
    [
        "Terminal: flutter test pada mychoice_app (29 file test) — Sprint 7–8.",
        "Terminal: npm test (198 tes Vitest) dan laporan coverage — Sprint 10.",
        "Terminal/laporan HTML: npm run test:e2e (79 tes Playwright, Chromium/Firefox/WebKit) — Sprint 10.",
        "GitHub: daftar commit/PR per sprint pada repo MyChoice dan landing-page-mychoice beserta tanggalnya — seluruh sprint.",
        "Video demo singkat alur login → keputusan → hasil → What-If → riwayat (opsional, sangat membantu saat review).",
    ],
    size=9,
)

doc.save("Isian_Laporan_Scrum_MyChoice_Thalita.docx")
print("saved")
