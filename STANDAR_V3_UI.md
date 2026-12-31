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

### B. Standar V3 CRUD / Kelola *(Untuk halaman `page_*_kelola.html`, `page_*_unggah.html`, `page_*_edit.html`)*
- Fokus pada *action bar* (tombol Tambah/Unggah/Simpan), *filter bar* `.sr-filter-card`, tabel data interaktif dengan *row actions* (Edit, Hapus, Verifikasi), serta modal formulir yang konsisten.
- Dapat menambahkan *class* khusus tabel/form V3 baru di `css_v3.html` (mis. `.sr-table-v3`, `.sr-action-group-v3`).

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
