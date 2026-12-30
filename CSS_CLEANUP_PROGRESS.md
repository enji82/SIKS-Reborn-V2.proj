# Dokumentasi & Progres Pembersihan CSS Terpusat (SIKS-Reborn V2)

## Tujuan
Menjadikan [css_v3.html](file:///Users/macbookpro/Documents/GitHub/SIKS-Reborn-V2.proj/css_v3.html) sebagai satu sumber kebenaran (*single source of truth*) untuk seluruh styling Standar V3, mengurangi duplikasi inline `style="..."` dan `<style>` lokal di halaman, serta memangkas ketergantungan pada `css_sultan.html`.

---

## Ringkasan Kondisi Awal
- `css_sultan.html`: 11.575 baris
- `css_v3.html`: 3.719 baris
- Halaman `page_*.html`: 117 file
- Halaman dengan `<style>` lokal: 13 file
- Total atribut inline `style="..."`: 4.518 kemunculan

---

## Tahap 1: Sentralisasi Class Berulang & `<style>` Lokal
- [x] Tambah class terpusat `.sr-btn-info` di `css_v3.html`
- [x] Ganti inline `style="width: 36px; height: 36px; padding: 0; color: #6366f1;"` di `page_*.html` menjadi class `sr-btn-info`
- [x] Pindahkan `<style>` lokal dari 13 halaman ke `css_v3.html`:
  - [x] `page_adm_murid_seragam_distribusi.html`
  - [x] `page_adm_murid_seragam_distribusi_penyerahan.html`
  - [x] `page_home.html`
  - [x] `page_ptk_bezetting_sdn.html`
  - [x] `page_ptk_dashboard_paud.html`
  - [x] `page_ptk_dashboard_sdn.html`
  - [x] `page_ptk_dashboard_sds.html`
  - [x] `page_ptk_keadaan_paud.html`
  - [x] `page_ptk_keadaan_sdn.html`
  - [x] `page_ptk_keadaan_sds.html`
  - [x] `page_ptk_kebutuhan_sdn.html`
  - [x] `page_ptk_kebutuhan_sds.html`
  - [x] `page_tata_naskah_dinas_klasifikasi.html`

## Tahap 2: Pengurangan `!important` & Pemangkasan `css_sultan.html`
- [x] Audit sisa class `sultan-*` yang masih dipakai (277 class terdefinisi, 256 dipakai, 107 tidak dipakai)
- [x] Migrasi bertahap class `sultan-*` ke `.sr-*`
  - [x] Batch 1–20: Migrasi 6.041 kemunculan class `sultan-*` ke `.sr-*`
  - [x] Batch Final: Migrasi sisa seluruh class `sultan-*` ke `.sr-*` (0 tersisa di HTML/JS)
- [x] Hapus aturan yang sudah tidak terpakai di `css_sultan.html` (11.575 -> 7.924 baris)

---

## Tahap 3: Konsolidasi `css_sultan.html` ke `css_v3.html`
- [x] Hapus seluruh sisa blok `.sultan-*` yang sudah mati di `css_sultan.html` (7.924 -> ~6.300 baris)
- [x] Audit & pindahkan aturan non-`sultan-*` yang masih dipakai dari `css_sultan.html` ke `css_v3.html` (517 blok CSS untuk 231 class dipindahkan)
- [x] Lepas pemanggilan `css_sultan` di `index.html` dan file terkait (sudah terlepas di `index.html`, 100% menggunakan `css_v3.html`)

---

## Tahap 4: Pembersihan Inline `style="..."` Berulang
- [x] Batch 1: Sentralisasi `.sr-gap-8`, `.sr-gap-12`, `.sr-rounded-16`, `.sr-card-subtext` di `css_v3.html` & migrasi di `page_*.html`
- [x] Batch 2: Sentralisasi 9 utility class skeleton & ukuran (`.sr-skel-*`, `.sr-size-*`, `.sr-pill-h32`, `.sr-h-14`) & migrasi di `page_*.html` (492 kemunculan)

---

## Tahap 5: Deduplikasi & Perapihan `css_v3.html`
- [x] Audit & hapus blok CSS duplikat persis di `css_v3.html` (5 blok duplikat dihapus)
- [x] Hapus file `css_sultan.html` yang sudah tidak terpakai dari repositori
  - [x] Batch 1: `sultan-page-transition` & `sultan-skeleton*` -> `.sr-page-transition` & `.sr-skeleton*` (54 file, 2.086 kemunculan)
  - [x] Batch 2: `sultan-th-title`, `sultan-table-primary/secondary`, `sultan-detail-*` -> `.sr-*` (60 file, 912 kemunculan)
  - [x] Batch 3: `sultan-total-row` & `sultan-btn-aksi*` -> `.sr-total-row` & `.sr-btn-aksi*` (52 file, 458 kemunculan)
  - [x] Batch 4: `sultan-loading-text` & `sultan-btn-wa-circular` -> `.sr-loading-text` & `.sr-btn-wa-circular` (32 file, 114 kemunculan)
  - [x] Batch 5: `sultan-scroll` & `sultan-segmented-btn` -> `.sr-scroll` & `.sr-segmented-btn` (35 file, 154 kemunculan)
  - [x] Batch 6: `sultan-filter-item` -> `.sr-filter-item` (56 file, 190 kemunculan)
  - [x] Batch 7: `sultan-btn`, `sultan-primary/warning/danger/utama/success`, `sultan-cell-k1..k6` -> `.sr-*` (86 file, 865 kemunculan)
  - [x] Batch 8: `sultan-premium` & `sultan-matriks-col-jabatan` -> `.sr-premium` & `.sr-matriks-col-jabatan` (69 file, 160 kemunculan)
  - [x] Batch 9: `sultan-info`, `sultan-dark`, `sultan-detail-container`, `sultan-filter-unit-width` -> `.sr-*` (55 file, 159 kemunculan)
  - [x] Batch 10: `sultan-search-pill-wrapper` & `sultan-badge*` -> `.sr-search-pill-wrapper` & `.sr-badge*` (36 file, 185 kemunculan)
  - [x] Batch 11: `sultan-sticky-col` & `sultan-segmented-switch` -> `.sr-sticky-col` & `.sr-segmented-switch` (25 file, 62 kemunculan)
  - [x] Batch 12: `sultan-filter-pill-container` & `sultan-filter-bar-balanced` -> `.sr-*` (62 file, 67 kemunculan)
  - [x] Batch 13: `sultan-alert*` -> `.sr-alert*` (6 file, 45 kemunculan)
  - [x] Batch 14: `sultan-list-card-modern`, `sultan-aksi-utama`, `sultan-aksi-success` -> `.sr-*` (23 file, 94 kemunculan)
  - [x] Batch 15: `sultan-row2-item`, `sultan-matriks-freeze-col`, `sultan-matriks-total-col`, `sultan-adaptive`, `sultan-upload-area` -> `.sr-*` (21 file, 84 kemunculan)
  - [x] Batch 16: `sultan-status-col`, `sultan-kategori-card`, `sultan-absence-chip`, `sultan-status-card-modern` -> `.sr-*` (10 file, 69 kemunculan)
  - [x] Batch 17: `sultan-metric-card-minimal` -> `.sr-metric-card-minimal` (20 file, 155 kemunculan)
  - [x] Batch 18: `sultan-row2-status-grid`, `sultan-cell-info/success`, `sultan-spinner-icon`, `sultan-filter-auto` -> `.sr-*` (30 file, 55 kemunculan)
  - [x] Batch 19: `sultan-home-hero`, `sultan-metric-card`, `sultan-view-switcher`, `sultan-skel-bar`, `sultan-sidebar-header` -> `.sr-*` (8 file, 71 kemunculan)
  - [x] Batch 20: 31 class `sultan-*` tanpa aturan CSS di `css_sultan.html` -> `.sr-*` (42 file, 74 kemunculan)
- [x] Hapus aturan yang sudah tidak terpakai di `css_sultan.html` (total 464 blok dihapus; 11.575 -> 9.210 baris)
