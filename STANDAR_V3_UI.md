# Dokumentasi Standar UI V3 (DropX-Inspired) — SIKS-REBORN

Dokumen ini menjadi acuan resmi standar komponen, *class* CSS terpusat di `css_v3.html`, serta daftar status finalisasi halaman berdasarkan kategori polanya.

---

## 1. Status Halaman Final (Acuan Standar V3)

| Halaman | File | Kategori Standar | Status |
| :--- | :--- | :--- | :--- |
| **Beranda** | `page_home.html` | Standar V3 Beranda / Portal | **FINAL** |
| **Dasbor Laporan Bulanan** | `page_lapbul_dashboard.html` | **Standar V3 Dashboard** | **FINAL (Acuan Utama Dashboard)** |
| **Dasbor SK Pembagian Tugas** | `page_sk_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor Administrasi Sekolah** | `page_adm_sekolah_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor E-File PTK** | `page_efile_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dashboard TTE ASN** | `page_tte_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor TPG** | `page_tpg_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor PPPK PW** | `page_pppkpw_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor Administrasi Murid** | `page_adm_murid_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor Seragam Gratis** | `page_adm_murid_seragam_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor Administrasi PTK** | `page_adm_ptk_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor KKG** | `page_kombel_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Dasbor Kemitraan & Kerja Sama** | `page_kemitraan_dashboard.html` | **Standar V3 Dashboard** | **FINAL** |
| **Kelola Data Laporan Bulan** | `page_lapbul_kelola.html` | **Standar V3 CRUD** | **FINAL (Acuan Utama CRUD)** |

---

## 2. Pengelompokan Jenis Standar V3

Setiap kelompok standar berbagi token dasar yang sama (`--sr-surface`, `--sr-border`, `--sr-text-primary`, aksen indigo `#6366f1`, radius kartu `12px`, radius kontrol `8px`, dukungan Light & Dark Mode), namun **diperbolehkan menambah *class* baru** di `css_v3.html` sesuai kebutuhan spesifik masing-masing pola halaman.

### A. Standar V3 Dashboard *(Acuan: `page_lapbul_dashboard.html`)*
Digunakan untuk seluruh halaman dasbor rekapitulasi & statistik (`page_*_dashboard.html`).

**Komponen & Class Baku:**
1. **Card Filter Slim (`.sr-filter-card`)**
   - Wadah: `.sr-card.sr-card-body.sr-filter-card` (`padding: 8px 12px`)
   - Switcher mode: `.sr-segmented-switch` + `.sr-segmented-btn` (tab aktif `.active` bergaya *Soft Indigo Pill* `#eef2ff` / `#4f46e5`)
   - Kontrol filter adaptif: `.sr-filter-item` (`height: 32px`, lebar mengikuti konten)
   - Pemisah vertikal: `.sr-filter-divider` (`1px × 20px`)
   - Tombol Refresh: `.sr-btn-refresh` (`32×32px`)
   - Tombol Info `[i]`: `.sr-btn-info` (`32×32px` di dalam `.sr-filter-card`, otomatis *soft indigo* saat `aria-expanded="true"`), selalu di pojok kanan (atau pojok kanan bawah jika filter *wrap*).
2. **Row 1 — Kartu Persentase / Capaian (`.sr-metric-card-minimal`)**
   - Format 3 baris: Label jenjang/kategori, angka persentase besar + rasio, dan *progress bar* `.minimal-progress`.
3. **Row 2 — Kartu Status Ringkas (`.sr-stat-card`)**
   - Format 2 baris horizontal bergaya DropX: ikon kotak berwarna lembut (`.sr-stat-icon` dengan varian `.sr-stat-indigo`, `.sr-stat-info`, `.sr-stat-success`, `.sr-stat-warning`, `.sr-stat-danger`), label Title Case (`.sr-stat-label`), dan angka tegas (`.sr-stat-value`).
4. **Row 3+ — Daftar / Tabel Kartu 4 Kolom (`.sr-list-card-v3`)**
   - Header seksi: `.sr-section-title-v3` (Title Case + ikon semantik) & `.sr-btn-wa-v3` (`32×32px`).
   - **Header kartu (wajib identik di semua dasbor):** `.card-header-v3` berlatar netral (`#f8fafc`), indikator titik warna `.jenjang-dot` (`8×8px`), judul Title Case `.jenjang-title-v3`, dan badge angka lembut `.badge-count-v3.sr-badge-soft-*` (tanpa kotak pencarian maupun tombol WA per kartu).
   - **Baris daftar (wajib identik di semua dasbor):** `.sr-list-card-v3 .list-group-item` (`padding: 0.45rem 0.9rem`, `font-size: 0.8125rem`, `font-weight: 500`, garis pemisah tipis, dilarang memakai `font-weight-bold`), nomor urut `.list-row-num` (*tabular numerals* rata kanan, warna `#94a3b8`, `font-weight: 600`), dan nama sekolah/PTK di `.school-name`.
5. **Skeleton Loading Standar V3**
   - **Row 1 Skeleton:** 4 kartu (`.sr-skeleton-wrapper`, `border-radius: 12px`) menyerupai `.sr-metric-card-minimal` (label + angka besar + subteks/bar).
   - **Row 2 Skeleton:** 5 kartu horizontal (`.sr-skeleton-wrapper`, `border-radius: 12px`, `padding: 0.75rem 1rem`) menyerupai `.sr-stat-card` (ikon `40×40px` di kiri + 2 baris teks di kanan).
   - **Row 3+ Skeleton:** Judul seksi + 4 kartu (`.sr-skeleton-wrapper`, `border-radius: 12px`) menyerupai `.sr-list-card-v3` (header + daftar baris tanpa kotak pencarian).

---

### B. Standar V3 CRUD / Kelola *(Acuan: `page_lapbul_kelola.html`)*
Digunakan untuk seluruh halaman pengelolaan data (`page_*_kelola.html`, `page_*_unggah.html`, `page_*_edit.html`).

**Komponen Utama Baku:**
1. **Breadcrumb** di bagian paling atas halaman.
2. **Judul Halaman & Keterangan** (Title Case + subteks deskripsi).
3. **Tombol `+ Tambah Data`** sejajar dengan judul halaman di sebelah kanan.
4. **Card Filter Slim (`.sr-filter-card`)** mengikuti aturan baku Standar V3 Dashboard (`.sr-filter-item`, `.sr-filter-divider`, `.sr-btn-refresh`, `.sr-btn-info` di pojok kanan bawah).
5. **Card Tabel (DataTables):**
   - **Kiri atas:** Pilihan jumlah entri (`10`, `25`, dst.) dan kotak pencarian (`Cari...`).
   - **Kanan atas (`.sr-dt-actions`):** Tombol `Unduh Format` (jika ada) dan tombol **Export** (hanya ikon dengan warna sesuai jenis file). Wajib memakai `margin-left: auto` dan pembungkus `.sr-dt-toolbar` (`gap: 10px`) agar saat toolbar penuh dan turun menjadi 2 baris, tombol tetap **rata kanan** dengan jarak vertikal rapi.
   - **Kiri bawah:** Info jumlah data (`Menampilkan 1 - 10 dari ...`).
   - **Kanan bawah:** Paginasi.
6. **Tabel Standar DropX (`.sr-table`):** Header lembut (`#f8fafc`), teks slate (`#64748b`), garis pemisah tipis, *hover* halus, *sticky* kolom pertama di desktop, dan *responsive mobile cards* di `< 768px` (`.sr-table--mobile-cards` / `.table-mobile-card`).
7. **Kolom Nama Sekolah:** Format 2 baris (baris 1: nama sekolah, baris 2: NPSN *muted*).
8. **Kolom Dokumen:** Tombol `Lihat` dengan warna ikon sesuai format file (PDF merah, Excel hijau, Word biru, dll.).
9. **Kolom Status:** *Soft badge* berbentuk **pill** (`border-radius: 999px`), tanpa border & tanpa shadow, `cursor: default` (pasif, tidak ada efek hover).
10. **Tombol di Dalam Tabel (`Murid`, `PTK`, `Lihat`, `Aksi`):** Berbentuk **rounded-square** (`border-radius: 8px`), latar solid netral (`#ffffff` / `rgba(255,255,255,0.06)` di dark mode), border tegas, dan shadow tipis dengan efek hover mengangkat.
11. **Kolom Aktivitas:** Baris 1 format tanggal `dd-mm-yyyy hh:mm:ss`, baris 2 `diunggah:` / `diubah:` / `verif:` + nama user *lowercase*.
12. **Kolom Aksi:** Tombol `Verifikasi`, `Edit`, `Hapus` aktif; jika status `Disetujui`, tombol mutasi (`Edit`/`Hapus`) dinonaktifkan.
13. **Komponen Pendukung CRUD:** Modal Form Tambah/Edit, Modal Verifikasi, Modal Preview Dokumen, dan Konfirmasi Hapus.
14. **Aturan Lebar Kolom Tabel (Fluid-First Standar Internasional):**
    - **Prinsip Utama:** Hindari `width` fix (`px`/`%`) di semua kolom agar tabel tidak "nanggung" (muncul scroll horizontal tipis di layar tablet/laptop).
    - **Kolom Pendek (`No`, `Tahun`, `Jenjang`, `Periode`, `Status`, `Dokumen`, `Aksi`):** Gunakan `width: 1%; white-space: nowrap;` agar kolom hanya selebar isi/tombolnya saja.
    - **Identitas Utama (`Nama Sekolah` / `Nama PTK`) & Teks Panjang (`Rincian`, `Keterangan`):** Biarkan fleksibel (`width: auto`, `text-wrap`, `min-width: 160px–180px`) mengambil sisa ruang dan menyusut proporsional di tablet.
    - **Scroll Horizontal:** Hanya untuk tabel padat (10–16 kolom seperti `Daftar Nama PTK`); tabel 5–8 kolom idealnya selalu muat `100%` di laptop dan tablet.
15. **Aturan Klasifikasi Tipografi Isi Tabel:**
    - **Utama 1:** `13px` (`0.8125rem`), `font-weight: 500`, warna utama (`--sr-text-main`).
    - **Utama 2 (Default Global):** `13px` (`0.8125rem`) soft (`--sr-text-muted`), `font-weight: 400`.
    - **Subtext:** `11px` (`0.6875rem`) soft (`--sr-text-muted`).
    - **Alur Redesign:** Jika menemukan perbedaan kelas pada tabel, samakan dulu seluruhnya menjadi **Utama 2** secara default; modifikasi *by request* (menaikkan ke Utama 1 atau menurunkan ke Subtext) dikerjakan setelah semuanya seragam ke Utama 2.

---

### C. Standar V3 Viewer / Status / Rekap *(Untuk halaman `page_*_viewer.html`, `page_*_status.html`, `page_*_rekap.html`, `page_*_data.html`)*
- Fokus pada tampilan baca/monitoring status, badge status semantik, ekspor/unduh data, dan *filter bar* `.sr-filter-card` tanpa aksi mutasi berat.
- Dapat menambahkan *class* khusus *status timeline*, *summary strip*, atau *export toolbar* V3 di `css_v3.html`.

---

### D. Standar V3 Eksplorer / Direktori *(Untuk halaman referensi, arsip, peraturan, format panduan, template)*
- Fokus pada pencarian cepat, pengelompokan kategori/folder, pratinjau dokumen/file, dan kartu daftar/grid yang ringkas.
- Dapat menambahkan *class* khusus *search bar* eksplorer, *card grid*, atau *preview pane* V3 di `css_v3.html`.

---

### E. Standar V3 Lainnya / Utilitas *(Pengaturan, Monitoring Aktivitas, E-Mading, Aduan)*
- Halaman dengan kebutuhan tata letak khusus (seperti *feed* berita/pengumuman, formulir aduan, atau log aktivitas sistem) yang tetap mengikuti palet warna, tipografi, dan radius Standar V3.


---

## Standar V3 CRUD (Tabel, Filter, Skeleton, & Kolom Standar)

### 1. Card Filter (Single Source of Truth: `SultanUI.renderFilterBar`)
- **Container:** `.sr-card.sr-card-body.sr-filter-card.mb-4` (tinggi slim, bukan `.sr-filter-pill-container`).
- **Urutan Komponen:** `[Pilihan Tab (opsional)]` → `[Filter Dropdown]` → `[Pembatas (.sr-filter-divider)]` → `[Tombol Refresh / Aksi]` → `[Tombol [i] di pojok kanan bawah]`.
- **Lebar Filter:** `width: auto; field-sizing: content; min-width: 0; max-width: 100%;` (menyesuaikan isi konten).
- **Papan Informasi `[i]`:** `.collapse` diletakkan di luar baris flex filter, dan margin/padding (`mt-3 pt-3 border-top`) diletakkan pada `<div>` di dalam `.collapse` agar animasi tutup mulus tanpa *lag*.

### 2. Skeleton Loading CRUD (`SultanUI.renderCrudSkeleton`)
- `SultanUI.showLoading` / `renderSkeletonTable` menggunakan `SultanUI.renderCrudSkeleton(5)`:
  - Toolbar atas: entri + pencarian (kiri), tombol aksi (kanan)
  - Header tabel + 5 baris skeleton + footer info & paginasi bawah.

### 3. Tabel & Paginasi
- **Class Tabel:** `.sr-table.sr-table--sticky-first.sr-table--mobile-cards.table-mobile-card.mb-0.w-100` (tanpa `scrollX: true` pada DataTables agar header tidak dobel).
- **Paginasi:** `paginate: { previous: "‹", next: "›" }`.

### 4. Standar Kolom Tabel
- **Kolom Pertama Sticky (`NAMA SEKOLAH` / `NAMA PTK`):** `col-sticky-left`, fleksibel (*fluid-first*, tanpa `width` fix). Untuk `NAMA PTK`: Baris 1 Nama (`13px`, `font-weight: 500`), Baris 2 NIP (`12px`, `text-muted`, `tabular-nums`), Baris 3 Nama Sekolah (`11px`, `text-muted`, `text-uppercase`).
- **Kolom `DOKUMEN`:** Tombol `btn btn-sm sr-btn-outline` / `sr-btn-pdf`, label **Title Case** (`Lihat`, `ST Final`, `ST Sementara`, `Undangan`, `Infogtk`), `white-space: nowrap`, ikon berwarna sesuai jenis file (`text-danger` untuk PDF, `text-primary` untuk Infogtk/Word, `text-success` untuk Excel).
- **Kolom `STATUS` & Badge:** Pill badge `.sr-badge` (`sr-badge-success`, `sr-badge-warning`, `sr-badge-danger`, `sr-badge-info`, `sr-badge-dicetak`, `sr-badge-secondary`).
- **Kolom `AKTIVITAS`:** `min-width: 148px`, baris 1 format `dd-mm-yyyy hh:mm:ss` (1 baris, zero-padded), baris 2 `diunggah:/diubah:/verif: <user lowercase>`.
- **Kolom `AKSI` (`SultanUI.renderTombolAksi`):**
  - **Verifikasi / Detail (`.sr-btn-aksi-primary`):** Indigo (`#6366f1`), background pastel indigo (mode terang) / `#293548` (mode gelap); ikon `fa-clipboard-check` (aktif) atau `fa-eye` (sudah disetujui).
  - **Edit (`.sr-btn-aksi-warning`):** Amber (`#f59e0b`), background pastel amber (mode terang) / `#293548` (mode gelap); ikon `fa-edit`.
  - **Hapus (`.sr-btn-aksi-maroon` / `.sr-btn-aksi-danger`):** Merah (`#ef4444`), background pastel merah (mode terang) / `#293548` (mode gelap); ikon `fa-trash-alt`.
  - **Nonaktif (`:disabled`, saat status `Disetujui`):** Warna abu-abu (`#94a3b8`), `opacity: 0.5`, `cursor: not-allowed`.
- **Baris `TOTAL KESELURUHAN` (`tfoot`):**
  - Mode terang: background `#f8fafc`, border atas `2px solid #e2e8f0`, teks `#0f172a`, `font-weight: 700`.
  - Mode gelap: background `#1e293b`, border atas `2px solid rgba(255, 255, 255, 0.12)`, teks `#f1f5f9`.
  - Angka menggunakan `font-variant-numeric: tabular-nums`, dan sel pertama ikut `col-sticky-left` jika tabel sticky.
  - **Cetak / Cetak Ulang (`.sr-btn-aksi-purple`):** Ungu (`#8b5cf6`), background pastel ungu (mode terang) / `#293548` (mode gelap); ikon `fa-print`.
