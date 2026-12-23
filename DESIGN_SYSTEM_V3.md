# Design System V3 — SIKS Reborn

Dokumen ini adalah acuan standar elemen UI terpusat (`css_v3.html`) yang dirumuskan dari halaman percontohan **Kelola Data Laporan Bulan** (`page_lapbul_kelola.html`). Halaman lain wajib menggunakan class `.sr-*` di bawah ini agar tampilan seragam di seluruh website.

---

## 1. Warna, Tipografi & Tema (*Design Tokens*)
- **Font Standar:** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (ukuran tabel `13px`, header tabel `11px`, badge `12px`).
- **Warna Utama (Primary):** Indigo Modern (`#4f46e5` di mode terang, `#6366f1` di *dark mode*).
- **Radius Standar:**
  - Card & Modal: `12px` (`--sr-radius`)
  - Tombol, Input, Select: `8px` (`--sr-radius-sm`)
  - Badge Status: `999px` (*pill* penuh)
  - Tombol Aksi Ikon: `50%` (bulat penuh)

---

## 2. Daftar Elemen & Class Standar

| Elemen | Kegunaan | Class CSS | Ukuran / Keterangan |
|--------|----------|-----------|---------------------|
| **Card Utama** | Pembungkus tabel/konten | `.sr-card`, `.sr-card-header`, `.sr-card-body` | Radius `12px`, border halus `1px` |
| **Filter Bar** | Baris filter & tombol tambah | `.sr-filter-bar` | Flex wrap, gap `0.65rem` |
| **Tombol Utama (Tambah)** | `+ Tambah`, `Ajukan`, `Simpan` (data baru) | `.sr-btn .sr-btn-primary` | Tinggi `34px`, radius `8px`, ikon + teks |
| **Tombol Unduh Format** | Download template langsung dari Drive | `.sr-btn .sr-btn-secondary` | Tinggi `34px`, radius `8px`, ikon file + teks |
| **Tombol Export Tabel** | Export `Excel` / `PDF` (dari tampilan tabel) | `.sr-btn .sr-btn-secondary .sr-btn-square` | **Hanya ikon** (kotak `34px`, radius `8px`, tanpa teks), ikon `text-success` (Excel) / `text-danger` (PDF) + tooltip |
| **Tombol Sekunder** | `Batal`, `Tutup`, `Reset` | `.sr-btn .sr-btn-secondary` | Tinggi `38px`, radius `8px`, outline |
| **Tombol Ikon Tabel** | `Edit`, `Hapus`, `Refresh` | `.sr-btn .sr-btn-icon` | **Bulat penuh** `32px × 32px` (`50%`) |
| **Tombol Mini** | `Lihat PDF`, `Baca Catatan` | `.sr-btn .sr-btn-mini` | Tinggi `28px`, radius `6px` |
| **Input & Select** | Textbox cari, dropdown filter | `.sr-input`, `.sr-select` | Tinggi `38px`, radius `8px` |
| **Badge Status** | `Disetujui`, `Diproses`, `Revisi` | `.sr-badge` + `.sr-badge-success` / `warning` / `danger` / `info` / `neutral` | Pill `999px`, *soft background* |
| **Tabel Data** | Daftar data biasa | `.sr-table-wrap` > `.sr-table` | Tanpa border vertikal (hanya garis horizontal) |
| **Tabel Angka** | Tabel penjumlahan/rekap | `.sr-table .sr-table--bordered` | Border vertikal & horizontal |
| **Tabel Mobile** | Tampilan kartu di HP | `.sr-table .sr-table--mobile-cards` | Otomatis berubah menjadi kartu di `< 768px` |
| **Info Card Collapsible** | Panel informasi buka/tutup | `.sr-info-card` | Radius `12px`, border halus `1px` |
| **Modal** | Dialog tambah/edit/lihat data | `.sr-modal-content`, `.sr-modal-header`, `.sr-modal-footer` | Radius `12px`, header/footer subtle |
| **Tabs / Stepper Form** | Navigasi langkah di dalam modal | `.sr-tabs`, `.sr-tab-link` (+ `.active`) | Radius `8px`, highlight warna primary soft |
| **Alert / Peringatan** | Kotak info/peringatan di form | `.sr-alert` + `.sr-alert-info` / `warning` / `danger` | Radius `8px`, *soft background* |
| **Input Angka Mikro** | Input angka kecil di tabel form | `.sr-input-micro` | Tinggi `30px`, radius `6px`, rata tengah |
| **Card Pilihan Jenjang** | Kartu pilihan SD / PAUD | `.sr-choice-card` | Radius `12px`, efek hover border primary |
| **Dokumen Viewer** | Preview PDF di dalam modal | `.sr-modal-content` + `iframe` penuh | Tinggi penuh di modal (`global-modal-preview`) |
| **Tabel Viewer** | Tabel angka/rekap di dalam modal | `.sr-table .sr-table--bordered` | Border vertikal & horizontal untuk angka |
| **Notifikasi / Konfirmasi** | Toast sukses/error & dialog hapus | `SultanUI.toast` / `Swal.fire` | Terpusat di `ui_helpers.html` |

---

## 3. Catatan Pengembangan Halaman Lain & Transisi AdminLTE
- Jika di halaman lain ditemukan elemen baru yang belum ada di daftar ini (misalnya *tab*, *stepper*, atau *progress bar*), tambahkan class baru dengan prefix `.sr-*` ke `css_v3.html` dan catat di dokumen ini.
- **Catatan Transisi AdminLTE:** Selama AdminLTE masih dimuat di `index.html` untuk halaman yang belum dimigrasi, beberapa aturan bawaan AdminLTE (seperti garis vertikal tipis pada tabel DataTables di *dark mode*) masih ikut aktif. Setelah seluruh halaman selesai dimigrasi ke `css_v3.html`, AdminLTE dapat dihapus total dari `index.html`.

## 4. Template Struktur Halaman Standar V3 (Acuan Cepat)
Gunakan urutan struktur berikut saat memigrasi halaman lain:
1. **Info Card:** `<div class="sr-info-card">...</div>`
2. **Filter Bar:** `<div id="..._filterBarArea"></div>` (hanya dropdown filter + tombol reload)
3. **Card Tabel & DataTables:**
   - Pembungkus: `<div class="sr-card"><div class="card-body py-2 px-3">...</div></div>`
   - Tabel: `<table class="sr-table sr-table--sticky-first sr-table--mobile-cards table-mobile-card mb-0 w-100">`
   - Opsi DataTables:
     - `dom`: `"<'d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2'f<'sr-dt-actions'>>r<'sr-table-wrap't><'d-flex flex-wrap justify-content-between align-items-center mt-2 gap-2'lip>"`
     - `language`: `info: "_START_ - _END_ dari _TOTAL_"`, `lengthMenu: "_MENU_ entri"`, `paginate: { previous: "<<", next: ">>" }`
     - `numbers_length = 5`, `order: []`, `autoWidth: false`
4. **Modal:** `<div class="modal-content sr-modal-content ...">`

### Judul Tabel (Halaman Multi-Tabel)
- Jika halaman memiliki lebih dari satu tabel dan membutuhkan nama/judul pembeda, letakkan judul di **atas/luar** `.sr-card` sebagai teks biasa (`<h6 class="font-weight-bold text-dark mb-2">...</h6>`) **tanpa hiasan** (tanpa ikon, border kiri, atau background).

### Segmented View Toggle (Peralihan Mode Tabel)
- **Fungsi:** Tombol toggle (*segmented switch*, misalnya `Jabatan | Status` atau `Matriks | Rekap`) untuk beralih antar tabel/tampilan.
- **Penempatan:**
  - **Di dalam Filter Bar (paling kiri, sebelum dropdown filter)** jika toggle mengubah mode tampilan/dataset utama yang dipengaruhi oleh filter halaman.
  - **Di atas card tabel (sejajar dengan `.sr-table-title`)** jika toggle hanya untuk membuka/menutup tabel sekunder/tambahan.
