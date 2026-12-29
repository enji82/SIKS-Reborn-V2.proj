# Panduan Standar V3 — SIKS Reborn

Dokumen ini menjadi acuan standar UI/UX Standar V3 (`css_v3.html`) untuk seluruh halaman Dasbor, CRUD, dan Viewer di SIKS Reborn.

---

## 1. Baris Header Halaman & Tombol Tambah Data
- Tombol aksi utama (**+ Tambah Data**, **+ Unggah**, dll.) diletakkan di **baris header halaman** (`#app-page-header .sr-page-header`), bukan di dalam toolbar DataTable.
- Gunakan `.sr-page-header-left` untuk judul/breadcrumb, dan `.sr-btn.sr-btn-primary` untuk tombol tambah.

---

## 2. Filter Bar & Tombol Informasi `[i]`
- Tombol `[i]` menggunakan:
  ```html
  <button type="button" class="sr-btn sr-btn-outline ml-auto flex-shrink-0"
          style="width: 36px; height: 36px; padding: 0; color: #6366f1;"
          data-toggle="collapse" data-target="#<prefix>_infoCollapse" title="Informasi">
    <i class="fas fa-info"></i>
  </button>
  ```
- Panel informasi (`#<prefix>_infoCollapse`) diletakkan **di dalam kontainer bar filter** (`.sr-filter-bar`) dengan `class="collapse w-100"` dan isi `pt-3 mt-3 border-top`, `font-size: 0.8125rem; color: var(--sr-text-muted);`.
- Jika bar filter dirender oleh `SultanUI.renderFilterBar(...)`, suntikkan tombol `[i]` dan `#<prefix>_infoCollapse` ke `$('#<prefix>_filterBarArea').children().first()`.
- **Opsi Dropdown Filter**: Tidak menggunakan tanda hubung (`- Semua ... -`), melainkan `Semua ...` (misal: `Semua Lembaga`, `Semua Status`, `Semua Jabatan`, `Semua Jenis Seragam`).

---

## 3. Halaman Dasbor
- **KPI Cards**: Gunakan `sr-dash-compact` pada `<section>` dan grid 1 baris (`col-xl-2 col-lg-2` untuk 6 card, atau grid 7 kolom untuk 7 card).
- **Card Grafik & Konten**:
  - Gunakan `.card.sr-card.p-3` (atau `.card.sr-card.p-3.h-100`).
  - Header card standar: judul `font-size: 13.5px;` (`font-weight-bold`), subjudul `font-size: 11.5px;` (`text-muted`), dan garis pemisah `border-bottom: 1px solid var(--dx-border, rgba(148,163,184,0.18));`.
  - **Legenda Grafik Donat**: Wajib menampilkan indikator titik warna (`display: inline-block; width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;`) sesuai warna segmen grafik.
  - **Grafik Batang (Chart.js)**: Gunakan pembungkus dengan tinggi tetap (misal `height: 250px;`) tanpa `flex-grow-1` agar tidak memicu *infinite resize loop*.
  - **Card Tahun (Proyeksi Pensiun)**: Tambahkan `cursor: pointer !important;` saat *hover*.

---

## 4. Tabel & DataTable
- Bungkus tabel dengan `.sr-table-wrap` dan gunakan kelas `.sr-table` pada `<table>`.
- **DataTable `dom`**:
  `"<'d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2'f<'sr-dt-actions'>>r<'sr-table-wrap't><'d-flex flex-wrap justify-content-between align-items-center mt-2 gap-2'lip>"`
- **Bahasa DataTable**:
  - `searchPlaceholder`: `"Cari..."`
  - `info`: `"Menampilkan _START_ - _END_ dari _TOTAL_"`
  - `infoEmpty`: `"0 dari 0"`
  - `lengthMenu`: `"_MENU_ entri"`
  - `paginate`: `{ "previous": "<<", "next": ">>" }`
- **Baris `JUMLAH` / `TOTAL` (`tfoot`)**:
  - Tanpa garis vertikal/kotak (`border-left: none !important; border-right: none !important; border-bottom: none !important;`).
  - Gunakan garis atas tipis `border-top: 1px solid var(--dx-border, rgba(148,163,184,0.18)) !important;`.
- **Detail Akordeon**: Hilangkan garis kotak berlebih (`border: none !important; box-shadow: none !important;`).
- **Scrollbar**: Tipis (`6px`) melalui `.sr-table-wrap::-webkit-scrollbar`.

---

## 5. Aturan Kolom Tabel (CRUD)
- **Kolom `NAMA PTK`** (Terpusat di `css_v3.html` via kelas `.sr-col-ptk`: `min-width: 220px; max-width: 260px; white-space: normal`):
  - Baris 1: Nama PTK (`.sr-cell-main font-weight-bold`, tanpa `text-nowrap` agar nama panjang turun ke bawah)
  - Baris 2: NIP / NIK / identitas (`.sr-cell-sub`)
  - Baris 3: Unit Kerja / Sekolah (`.sr-cell-sub text-muted`)
- **Kolom `STATUS`**: Gunakan badge status standar.
- **Kolom `AKTIVITAS`**: Format tanggal `dd-mm-yyyy hh:mm:ss`.
- **Kolom `AKSI`**:
  - Gunakan `sultan-btn-aksi` (`sultan-btn-aksi-warning` dengan `<i class="fas fa-edit"></i>` untuk Edit, `sultan-btn-aksi-maroon` / `sultan-btn-aksi-danger` dengan `<i class="fas fa-trash-alt"></i>` untuk Hapus).
  - Tombol Edit dan Hapus **nonaktif** saat status `Disetujui`.

---

## 6. Modal (Tambah, Edit, Hapus, Verifikasi)
- Gunakan `.sr-btn` pada tombol footer modal:
  - `Batal`: `sr-btn sr-btn-outline`
  - `Simpan` (Tambah): `sr-btn sr-btn-primary`
  - `Perbarui` (Edit): `sr-btn sr-btn-warning`
  - `Hapus`: `sr-btn sr-btn-danger`
  - `Verifikasi`: `sr-btn sr-btn-success`
- **Penulisan Teks Tombol**: Wajib **Title Case** (`Batal`, `Simpan`, `Perbarui`, `Hapus`, `Verifikasi`), **tidak boleh huruf kapital semua**.
- **Modal Hapus**: Detail data ditampilkan rapi dalam tata letak 2 kolom.

---

## 7. Status Halaman (`page_*.html`)

### Sudah Memakai Komponen Standar V3 (`sr-*`)
Sebanyak **111 halaman** sudah memiliki kelas Standar V3 (`.sr-card`, `.sr-table`, `.sr-btn`, atau `sr-dash-compact`):
- **Administrasi Murid & Seragam**: `page_adm_murid_dashboard.html`, `page_adm_murid_spmb.html`, `page_adm_murid_ijazah.html`, `page_adm_murid_arsip_ijazah.html`, `page_adm_murid_arsip_tka.html`, `page_adm_murid_seragam_dashboard.html`, `page_adm_murid_seragam_data.html`, `page_adm_murid_seragam_rekap.html`, `page_adm_murid_seragam_laporan.html`, `page_adm_murid_seragam_distribusi.html`, `page_adm_murid_seragam_penyerahan.html`, `page_adm_murid_seragam_distribusi_penyerahan.html`, `page_adm_murid_seragam_ba.html`
- **Administrasi PTK & Sekolah**: `page_adm_ptk_dashboard.html`, `page_adm_ptk_kelola.html`, `page_adm_ptk_viewer.html`, `page_adm_ptk_master.html`, `page_adm_sekolah_dashboard.html`, `page_adm_sekolah_kelola.html`, `page_adm_sekolah_viewer.html`, `page_adm_sekolah_master.html`
- **E-File, KomBel, Kemitraan**: `page_efile_dashboard.html`, `page_efile_kelola.html`, `page_efile_viewer.html`, `page_efile_master.html`, `page_kombel_dashboard.html`, `page_kombel_info.html`, `page_kombel_kelola.html`, `page_kombel_master.html`, `page_kemitraan_dashboard.html`, `page_kemitraan_kelola.html`, `page_kemitraan_master.html`
- **Data PTK**: `page_ptk_dashboard.html`, `page_ptk_dashboard_sdn.html`, `page_ptk_dashboard_sds.html`, `page_ptk_dashboard_paud.html`, `page_ptk_kelola_paud.html`, `page_ptk_kelola_sdn.html`, `page_ptk_kelola_sds.html`, `page_ptk_keadaan_paud.html`, `page_ptk_keadaan_sdn.html`, `page_ptk_keadaan_sds.html`, `page_ptk_kebutuhan_sdn.html`, `page_ptk_kebutuhan_sds.html`, `page_ptk_bezetting_sdn.html`, `page_ptk_mutasi_paud.html`, `page_ptk_mutasi_sdn.html`, `page_ptk_mutasi_sds.html`, `page_ptk_riwayat_pembaruan.html`, `page_ptk_riwayat_pembaruan_paud.html`, `page_ptk_riwayat_pembaruan_sds.html`, `page_ptk_validasi_koreksi_ktp_sdn.html`
- **Lainnya**: `page_home.html`, `page_monitoring.html`, `page_setting.html`, `page_aduan*.html`, `page_emading_tulis.html`, `page_lapbul_*.html`, `page_murid_*.html`, `page_pppkpw_*.html`, `page_siaba_*` (kecuali 4 halaman di bawah), `page_sk_*.html`, `page_tata_naskah_dinas*.html`, `page_tpg_*.html`, `page_tte_*.html`

### Belum Memakai Komponen Standar V3 (`sr-*`)
Sebanyak **8 halaman** belum memiliki kelas Standar V3:
- [ ] `page_emading.html`
- [ ] `page_landing.html`
- [ ] `page_login.html`
- [ ] `page_siaba_dinas_edit.html`
- [ ] `page_siaba_dinas_unduh.html`
- [ ] `page_siaba_dinas_unggah.html`
- [ ] `page_siaba_menu.html`
- [ ] `page_ui_kit.html`
