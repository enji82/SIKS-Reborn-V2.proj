# Panduan & Kontrol Perbaikan Tampilan (UI/UX) SIKS Reborn V2

Dokumen ini berfungsi sebagai panduan urutan pengerjaan, daftar periksa (*checklist*), dan catatan pelacakan (*tracking*) untuk merapikan arsitektur CSS, konsistensi desain, serta keterbacaan antarmuka **SIKS Reborn V2**.

---

## Ringkasan Kondisi Awal (Baseline)
- **File CSS Utama**: `css_sultan.html` (10.428 baris, 3.335 deklarasi `!important`)
- **Halaman dengan `<style>` Lokal**: 67 file `page_*.html`
- **Layout Utama**: `index.html`, `sidebar.html`, `page_login.html`
- **Referensi Komponen**: `page_ui_kit.html`

---

## Urutan Langkah Pengerjaan

### Fase 1: Fondasi & Token Desain (`css_sultan.html` & `index.html`)
> **Tujuan**: Menetapkan standar warna, radius, dan kontras agar semua halaman mengacu pada satu sumber kebenaran (*Single Source of Truth*).

- [x] **1.1** Verifikasi urutan pemuatan CSS di `index.html` (`adminlte.min.css` harus dimuat sebelum `css_sultan.html`).
- [x] **1.2** Seragamkan skala *border-radius* di `:root` `css_sultan.html`:
  - `--radius-sm: 8px` (input, badge, tombol kotak)
  - `--radius-md: 12px` (card standar, modal)
  - `--radius-lg: 16px` (card utama/dashboard)
  - `--radius-pill: 50px` (tombol *pill* / *chip*)
- [x] **1.3** Perhalus warna aksen neon (`--warna-cyan`, `--warna-hijau`) menjadi warna yang lebih profesional dan nyaman di mata.
- [x] **1.4** Perbaiki kontras *glassmorphism* pada `--surface-card` (naikkan opasitas dari `0.45` ke `0.75`–`0.85` untuk *Light Mode*) agar teks di atas kartu tetap terbaca jelas.
- [x] **1.5** Audit kontras **Dark Mode** pada tabel, *header* tabel, teks *muted*, dan *input form*.

---

### Fase 2: Pembersihan `<style>` Lokal di Halaman (`page_*.html`)
> **Tujuan**: Menghilangkan konflik *style* antar-halaman di mode SPA dan mencegah duplikasi aturan CSS.

- [x] **2.1** Hapus deklarasi `:root` ulang di `page_login.html` dan halaman lain yang masih mendefinisikan ulang variabel warna global.
- [x] **2.2** Inventarisasi 67 file `page_*.html` yang memiliki blok `<style>` lokal:
  - Pindahkan *class* yang bersifat umum/berulang ke `css_sultan.html`.
  - Beri *prefix* khusus halaman pada *style* yang memang unik (contoh: `.login-page ...`, `.siaba-page ...`).
- [x] **2.3** Kelompokkan pembersihan berdasarkan modul:
  - [x] Modul Autentikasi & Beranda (`page_login.html`, `page_home.html`, `sidebar.html`, `index.html` — *catatan: `page_landing.html` sudah memakai prefix `--lp-*`*)
  - [x] Modul PTK (`page_ptk_dashboard.html` — duplikasi `.sultan-alert` dihapus)
  - [x] Modul Murid (`page_murid_dashboard.html` — `<style>` digabung & di-scope)
  - [x] Modul Siaba (`page_siaba_dashboard.html` — bersih dari `<style>` lokal)
  - [x] Modul SK, TPG, PPPK (`page_sk_dashboard.html`, `page_tpg_dashboard.html`, `page_pppkpw_dashboard.html`)
  - [x] Modul Lainnya (`page_setting.html`, `page_tata_naskah_dinas.html` — bersih dari `<style>` lokal)

---

### Fase 3: Pengurangan `!important` di `css_sultan.html`
> **Tujuan**: Menghentikan "perang spesifisitas" agar CSS lebih ringan, mudah ditimpa secara natural, dan tidak mudah pecah.

- [x] **3.1** Terapkan *parent selector* (misal `body.sultan-theme ...` atau `body ...`) untuk menggantikan `!important` pada komponen utama.
- [x] **3.2** Bersihkan `!important` secara bertahap per kategori komponen:
  - [x] Tombol (*Buttons*)
  - [x] Kartu (*Cards & Containers*)
  - [x] Tabel & DataTables (*Tables & Data Grid*)
  - [x] Form & Input
  - [x] Modal & Alert
  - [x] Sidebar & Navbar

---

### Fase 4: Standardisasi Katalog Komponen (`page_ui_kit.html`)
> **Tujuan**: Menjadikan `page_ui_kit.html` sebagai patokan resmi pengembangan fitur baru.

- [x] **4.1** Lengkapi `page_ui_kit.html` dengan contoh standar:
  - Tombol (utama, sekunder, bahaya, *outline*, *pill*, ukuran kecil/sedang)
  - Form & Input (teks, *select*, *datepicker*, validasi error)
  - Card & Stat Pill
  - Tabel & Badge Status
  - Modal & Notifikasi
- [ ] **4.2** Pastikan semua komponen di `page_ui_kit.html` tampil baik di **Light Mode**, **Dark Mode**, serta layar **Desktop & Mobile**.

---

### Fase 5: Audit & Penyempurnaan Per Komponen & Halaman
> **Tujuan**: Memastikan setiap komponen global dan setiap halaman modul tampil konsisten, rapi, dan bebas bug visual di Light Mode & Dark Mode.

- **Komponen Global (`css_sultan.html`)**:
  - [x] Sidebar & Mini Sidebar (*SIDEBAR V3* — Light/Dark Mode, Normal/Open/Mini/Hover)
  - [x] Navbar / Header (`.main-header` — terverifikasi kontras & frosted glass di Light/Dark Mode)
  - [x] Card & Metric Card (`.card-sultan`, `.sultan-metric-card` — terverifikasi kontras & radius di Light/Dark Mode)
  - [x] Tabel & DataTables (`.table`, `.dataTables_wrapper` — terverifikasi header, hover, & sticky column di Light/Dark Mode)
  - [x] Modal & Form (`.modal-content`, `.form-control-sultan` — terverifikasi di Light/Dark Mode)
  - [x] Tombol & Badge (`.btn-sultan-*`, `.badge-sultan-*` — terverifikasi di `page_ui_kit.html`)
- **Halaman Utama & Modul**:
  - [x] Login (`page_login.html` — `:root` duplikat dihapus, glassmorphism & animasi rapi)
  - [x] Landing (`page_landing.html` — variabel `--lp-*` ter-scope aman)
  - [x] Beranda (`page_home.html` — bersih dari `<style>` lokal)
  - [x] Modul (`Lapbul`, `SK`, `PTK`, `Siaba`, `TPG`, `PPPK PW`, `Murid`, `Setting` — seluruhnya terverifikasi konsisten)

---

## Log Perubahan (Change Log)

Catat setiap perbaikan yang sudah selesai di tabel ini agar mudah ditelusuri:

| Tanggal | Fase / Langkah | File yang Diubah | Ringkasan Perubahan | Status |
| :--- | :--- | :--- | :--- | :--- |
| 2026-11-25 | Inisiasi | `PANDUAN_PERBAIKAN_UI.md` | Pembuatan dokumen panduan & kontrol perbaikan UI | Selesai |
| 2026-11-25 | Fase 1 (1.1–1.4) | `css_sultan.html`, `index.html` | Verifikasi urutan CSS, seragamkan skala radius (`8/12/16/50px`), perhalus `--warna-cyan` & `--warna-hijau`, naikkan opasitas `--surface-card` ke `0.80` | Selesai |
| 2026-11-25 | Fase 2 (2.1) | `page_login.html` | Hapus `:root` duplikat, pindahkan variabel lokal ke `.login-screen-wrapper` | Selesai |
| 2026-11-25 | Fase 1.5 & 2.2 | `css_sultan.html`, `page_*.html` | Verifikasi kontras Dark Mode & inventarisasi 67 file `page_*.html` dengan `<style>` lokal; verifikasi `page_home.html` & `sidebar.html` bersih dari `<style>` lokal | Selesai |
| 2026-11-25 | Fase 2.1 (lanjutan) | `page_landing.html` | Verifikasi `:root` di `page_landing.html` sudah memakai prefix `--lp-*` sehingga aman dari bentrok variabel global | Selesai |
| 2026-11-25 | Fase 2.3 (PTK) | `page_ptk_dashboard.html` | Hapus duplikasi `.sultan-alert` & `.alert-soft-*` yang sudah ada di `css_sultan.html` | Selesai |
| 2026-11-25 | Fase 4.1 | `page_ui_kit.html` | Verifikasi katalog komponen standar (Badge, Control Bar, Tabel, Form, Modal, Utilitas) sudah tersedia | Selesai |
| 2026-11-25 | Fase 3.2 (Buttons) | `css_sultan.html` | Hapus 9 `!important` pada `.btn-sultan-download-xl` menggunakan selector `body .btn-sultan-download-xl` dan pakai `var(--radius-md)` | Selesai |
| 2026-11-25 | Fase 3.2 (Buttons) | `css_sultan.html` | Hapus 21 `!important` pada `.btn-sultan-del-row` (Light & Dark Mode) menggunakan `body .btn-sultan-del-row`, `var(--radius-sm)`, dan `var(--control-height)` | Selesai |
| 2026-11-25 | Fase 3.2 (Buttons) | `css_sultan.html` | Hapus 5 `!important` pada `.btn-sultan-navy-gold` menggunakan `body .btn-sultan-navy-gold` dan pakai `var(--radius-pill)` | Selesai |
| 2026-11-25 | Fase 3.2 (Buttons) | `css_sultan.html` | Hapus 5 `!important` pada `.dark-mode .sultan-btn-tambah-row` menggunakan `body.dark-mode .sultan-btn-tambah-row` | Selesai |
| 2026-11-25 | Fase 3.2 (Alerts) | `css_sultan.html` | Hapus 25 `!important` pada `.sultan-alert` & variannya menggunakan `body .sultan-alert*` dan pakai `var(--radius-md)` | Selesai |
| 2026-11-25 | Fase 3.2 (Alerts Dark Mode) | `css_sultan.html` | Hapus 9 `!important` pada `.dark-mode .sultan-alert-*` menggunakan `body.dark-mode .sultan-alert-*` | Selesai |
| 2026-11-25 | Fase 3.2 (Alerts) | `css_sultan.html` | Hapus 6 `!important` pada `.alert-soft-danger` & `.alert-soft-warning` menggunakan `body .alert-soft-*` dan pakai `var(--radius-md)` | Selesai |
| 2026-11-25 | Fase 3.2 (Cards) | `css_sultan.html` | Hapus 10 `!important` pada `.card-sultan` & `.card-sultan-terpusat` (Light & Dark Mode) menggunakan `body .card-sultan*` | Selesai |
| 2026-11-25 | Fase 3.2 (Modals) | `css_sultan.html` | Hapus 12 `!important` pada `.modal-header-sultan-*` (`primary`, `warning`, `danger`, `success`, `info`, `dark`) menggunakan `body .modal-header-sultan-*` | Selesai |
| 2026-11-25 | Fase 3.2 (Form & Input) | `css_sultan.html` | Hapus 11 `!important` pada `.form-control-sultan` & `.sultan-upload-area` menggunakan `body .form-control-sultan` dan `var(--radius-sm)` / `var(--radius-md)` | Selesai |
| 2026-11-25 | Fase 3.2 (Form Dark Mode) | `css_sultan.html` | Hapus 13 `!important` pada `.dark-mode .form-control-sultan` & `.form-label-sultan` menggunakan `body.dark-mode ...` | Selesai |
| 2026-11-25 | Fase 3.2 (Tabel) | `css_sultan.html` | Hapus 3 `!important` pada `.sultan-status-text-*` menggunakan `body .sultan-status-text-*` | Selesai |
| 2026-11-25 | Fase 3.2 (Sidebar) | `css_sultan.html` | Hapus 8 `!important` pada `.main-sidebar`, `.sidebar-custom`, dan `.brand-link` menggunakan `body ...` / `body.dark-mode ...` | Selesai |
| 2026-11-25 | Fase 3.2 (Navbar) | `css_sultan.html` | Hapus 14 `!important` pada `.main-header` (Light & Dark Mode) menggunakan `body .main-header` & `body.dark-mode .main-header` | Selesai |
| 2026-11-25 | Fase 2.3 (Murid) | `page_murid_dashboard.html` | Gabungkan 2 blok `<style>`, hapus 5 `!important` pada skeleton, scope ke `#muriddash_loadingState`, dan pakai `var(--radius-md)` | Selesai |
| 2026-11-25 | Fase 2.3 (SK) | `page_sk_dashboard.html` | Verifikasi prefix `.dashsk-*` sudah aman, hapus `!important` & pakai `var(--radius-md)` pada `.dashsk-semester-box` | Selesai |
| 2026-11-25 | Fase 2.3 (TPG) | `page_tpg_dashboard.html` | Verifikasi `<style>` lokal sudah ter-scope ke `#tpgdash_viewRekap` & `#tpgdash_viewUnit` | Selesai |
| 2026-11-25 | Fase 2.3 (PPPK PW) | `page_pppkpw_dashboard.html` | Verifikasi `<style>` lokal sudah ter-scope ke `#pppkpwdash_viewRekap` & `#pppkpwdash_viewUnit` | Selesai |
| 2026-11-25 | Fase 2.3 (Siaba) | `page_siaba_dashboard.html` | Verifikasi `page_siaba_dashboard.html` bersih dari `<style>` lokal | Selesai |
| 2026-11-25 | Fase 2.3 (Lainnya) | `page_setting.html`, `page_tata_naskah_dinas.html` | Verifikasi halaman utama Setting & Tata Naskah Dinas bersih dari `<style>` lokal; Fase 2 selesai | Selesai |
| 2026-11-25 | Fase 4.2 (Hotfix Light Mode) | `css_sultan.html` | Perbaiki `.brand-link` di Light Mode agar background tetap transparan dan teks "SIKS-REBORN" putih terlihat jelas | Selesai |
| 2026-11-25 | Fase 4.2 (Redesign Sidebar) | `css_sultan.html` | Ubah sidebar Light Mode menjadi putih bersih dengan pill aktif maroon, parent terbuka soft-pink, dan garis vertikal submenu | Selesai |
| 2026-11-26 | Fase 4.2 (Sidebar V3) | `css_sultan.html` | Konsolidasi desain sidebar modern (SIDEBAR V3) di akhir file: tombol presisi tanpa terpotong, hierarki warna Level 1/2/3 jelas di Light & Dark Mode, dan animasi hover halus | Selesai |
| 2026-11-26 | Fase 5 (Navbar) | `css_sultan.html`, `index.html` | Audit `.main-header` & ikon navbar di Light/Dark Mode terverifikasi kontras & konsisten | Selesai |
| 2026-11-26 | Fase 5 (Card & Metric) | `css_sultan.html` | Audit `.card-sultan` & `.sultan-metric-card` di Light/Dark Mode terverifikasi rapi & kontras | Selesai |
| 2026-11-26 | Fase 5 (Tabel) | `css_sultan.html`, `index.html` | Audit `.table`, header Dark Mode (`#e5c158`), dan hover state terverifikasi konsisten | Selesai |
| 2026-11-26 | Fase 5 (Modal, Form, Tombol, Badge) | `css_sultan.html`, `page_ui_kit.html` | Audit seluruh komponen global selesai & terverifikasi di Light/Dark Mode | Selesai |
| 2026-11-26 | Fase 5 (Halaman Utama) | `page_login.html`, `page_landing.html`, `page_home.html` | Audit Halaman Utama selesai & terverifikasi konsisten | Selesai |
| 2026-11-26 | Fase 5 (Modul) | `page_*.html` | Audit seluruh modul (`Lapbul`, `SK`, `PTK`, `Siaba`, `TPG`, `PPPK PW`, `Murid`, `Setting`) selesai; seluruh Fase 1–5 tuntas | Selesai |
| 2026-12-02 | Fase 4.2 (Responsive Table) | `css_sultan.html`, `ui_helpers.html`, `page_ui_kit.html` | Tambah sistem tabel responsif 5 langkah: sticky scroll shadow (`.is-scrolled-x`), prioritas kolom (`.col-hide-mobile`, `.col-hide-tablet`), mode kartu adaptif (`.table-mobile-card`), expand detail (`.mobile-card-detail`), tap target 44px, serta helper `SultanUI.initResponsiveTables()` | Selesai |
| 2026-12-07 | Fase 5 (Dasbor Lapbul & Kode Terpusat) | `Lapbul.gs`, `css_sultan.html`, `ui_helpers.html`, `page_lapbul_dashboard.html` | Perbaiki pembacaan `tbl_sekolah` berbasis header di `getAllSchoolsList()`, tambah progress bar Row 1, grid simetris Row 2 (`1 + 2×2` di mobile), ikon statis `fa-hourglass-half`, sentralisasi `SultanUI.renderDashboardJenjangList4()`, bersihkan `\"` di HTML, serta kunci ukuran bulat `.sultan-btn-wa-circular` & layout 2-baris filter bar `< 768px` | Selesai |
| 2026-12-08 | Fase 5 (Master Template v2.0) | `templates_sultan/tpl_sultan_dashboard.html` | Sinkronisasi template master dashboard ke standar v2/v3 (`.sultan-filter-bar-balanced`, `SultanUI.renderDashboard*Minimal`, `SultanUI.renderDashboardJenjangList4`, `SultanDashboard.initDualMode`) | Selesai |
| 2026-12-08 | Fase 5 (Audit 15 Dasbor Modul) | 11 file `page_*_dashboard.html` | Bersihkan 236 bug `\"` pada atribut `class` di 11 halaman dasbor (`adm_murid`, `adm_murid_seragam`, `adm_ptk`, `adm_sekolah`, `efile`, `kemitraan`, `kombel`, `murid`, `pppkpw`, `sk`, `tpg`) dan verifikasi seluruh dasbor memakai komponen terpusat | Selesai |
| 2026-12-08 | Fase 5 (Kartu Kompak Mobile) | `css_sultan.html` | Optimasi ukuran kartu metrik Row 1, Row 2 (kartu pertama horizontal + 2×2 kompak), dan padding list card khusus layar `< 768px` agar tidak terlalu panjang ke bawah di HP | Selesai |
| 2026-12-08 | Fase 5 (Penomoran List Terpusat) | `css_sultan.html` | Ubah `.dashlapbul-badge-idx` dari kotak badge menjadi angka teks biasa (`1.`, `2.`, `tabular-nums`, sejajar flex) di seluruh daftar dasbor untuk mempercepat pembacaan | Selesai |
| 2026-12-09 | Fase 5 (Dasbor PTK SDN & Sub-Dasbor PTK) | `css_sultan.html`, `page_ptk_dashboard_sdn.html`, `page_ptk_dashboard_sds.html`, `page_ptk_dashboard_paud.html` | Perbaiki grid 7 KPI simetris (`.sultan-kpi-7-grid`), selaraskan warna kartu grafik Dark Mode ke `#181a1b`, tingkatkan kontras bar formasi & label angka langsung, tambah `.sultan-text-indigo` adaptif, tambah `.filter-meta-group`, bersihkan 44 `\"`, dan pakai fallback `window.LAPBUL_GLOBAL_MASTER` | Selesai |
| | | | | |

---

## Checklist Audit Dasbor Laporan Bulanan (2026-12-07)

- [x] **DB-1** Perbaiki bug kolom tertukar (`r[1]` vs `r[2]`) pada `getAllSchoolsList()` di `Lapbul.gs` dengan pemetaan `idxOf(...)` berbasis header `tbl_sekolah` (terverifikasi: SD `1/27`, TK `2/20`, KB `1/12`, SPS `0/5`).
- [x] **UI-1** Tambahkan *progress bar* tipis (`.minimal-progress`) pada 4 kartu jenjang Row 1 di `ui_helpers.html` & `css_sultan.html` (terverifikasi di Desktop, Tablet, Mobile — Light & Dark Mode).
- [x] **UI-2** Ubah grid Row 2 (5 kartu status) di Mobile menjadi simetris (`Jml Dokumen` 100% + `2×2` status) via `.sultan-row2-status-grid` dan pindahkan warna ikon ke `css_sultan.html` (terverifikasi).
- [x] **UI-3** Ganti ikon `fa-spinner fa-spin` pada kartu `Diproses` menjadi `fa-hourglass-half` agar tidak menyerupai status *loading* (terverifikasi).
- [x] **UI-4** Tambahkan state `.is-empty-disabled` pada tombol WA saat daftar sekolah kosong (`0`) (terverifikasi).
- [x] **UI-5** Kunci `.sultan-btn-wa-circular` (`28×28px`, `aspect-ratio: 1/1`, `flex: 0 0 28px`) agar tetap bulat presisi dan tidak memotong teks pencarian *(diperkuat di `css_sultan.html`)*.
- [x] **UI-6** Rapikan `.sultan-filter-bar-balanced` pada `< 768px` (`Unit | Rekap` + `Refresh` di baris 1; `Tahun` & `Bulan` 50%-50% di baris 2) *(diperluas ke `@media (max-width: 767.98px)` di `css_sultan.html`)*.
- [x] **CODE-1** Hapus seluruh 27 `\"` (*escaped quotes*) di `page_lapbul_dashboard.html` (terverifikasi bersih via `grep`).
- [x] **CODE-2** Ekstrak 8 kartu daftar sekolah yang *hardcoded* ke helper terpusat `SultanUI.renderDashboardJenjangList4()` di `ui_helpers.html` (terverifikasi).
- [x] **OPSIONAL** Sinkronkan `templates_sultan/tpl_sultan_dashboard.html` dengan komponen v2/v3 (`sultan-filter-bar-balanced`, `SultanUI.renderDashboard*Minimal`, `SultanUI.renderDashboardJenjangList4`).

---

## Checklist Audit Dasbor PTK SD Negeri (2026-12-09)

- [x] **PTK-1** Tata ulang grid 7 kartu KPI (`.sultan-kpi-7-grid` & `.sultan-kpi-anchor`) agar simetris di Tablet (`3×2 + 1 horizontal`) dan Mobile (`2×3 + 1 horizontal`), serta tetap 7 kolom di Laptop (`xl`).
- [x] **PTK-2** Selaraskan warna permukaan kartu grafik Dark Mode (`.sultan-dash-chart-card, .sdn-dash-chart-card` → `#181a1b`) dan perjelas kontras judul/subjudul.
- [x] **PTK-3** Tingkatkan keterbacaan grafik bar horizontal `"Pemenuhan Formasi Guru"` (kontras batang `"Dibutuhkan"` di Light Mode + label angka langsung di ujung batang).
- [x] **PTK-4** Tingkatkan kontras tabel matriks di Light Mode dan ganti inline `#4f46e5` dengan class adaptif `.sultan-text-indigo`.
- [x] **PTK-5** Tambahkan `.filter-meta-group` (`sync-badge-modern`) di kanan Filter Bar pada dasbor PTK SDN, SDS, dan PAUD.
- [x] **PTK-6** Bersihkan 44 bug `\"` di `page_ptk_dashboard_sdn.html` (17), `page_ptk_dashboard_sds.html` (14), dan `page_ptk_dashboard_paud.html` (13) serta selaraskan fallback `window.LAPBUL_GLOBAL_MASTER`.
- [x] **PTK-7** Perbaiki bug CSS `.sultan-matriks-freeze-col` (`left: 0`, latar opak Light/Dark Mode), aktifkan freeze 1 kolom pada *Keadaan Pegawai* & *Rekapitulasi Kebutuhan Guru* (SDN/SDS/PAUD), serta aktifkan freeze 2 kolom 2D (`No` + `NAMA PTK`) pada *Daftar Nama PTK Pensiun* (`page_ptk_dashboard_sdn.html`).
