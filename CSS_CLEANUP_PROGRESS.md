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
- [ ] Migrasi bertahap class `sultan-*` ke `.sr-*`
  - [x] Batch 1: `sultan-page-transition` & `sultan-skeleton*` -> `.sr-page-transition` & `.sr-skeleton*` (54 file, 2.086 kemunculan)
  - [x] Batch 2: `sultan-th-title`, `sultan-table-primary/secondary`, `sultan-detail-*` -> `.sr-*` (60 file, 912 kemunculan)
- [x] Hapus aturan yang sudah tidak terpakai di `css_sultan.html` (89 blok single-selector dihapus; 11.575 -> 11.189 baris)
