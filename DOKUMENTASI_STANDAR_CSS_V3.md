# Dokumentasi Standar Terpusat `css_v3.html` (SIKS-Reborn V3)

Dokumen ini menjadi acuan standar desain dan implementasi CSS terpusat untuk seluruh halaman SIKS-Reborn agar bebas dari AdminLTE/`css_sultan.html` serta otomatis adaptif di mode terang dan gelap.

## 1. Prinsip Utama
- **Satu sumber kebenaran**: Semua gaya komponen, tipografi, warna, dan adaptasi mode gelap/terang diatur terpusat di `css_v3.html`.
- **Bebas CSS lama**: Tidak bergantung pada `adminlte.min.css` maupun `css_sultan.html`.
- **Gunakan bank komponen `sr-*`**: Saat merapikan HTML, ganti class lama (`sultan-*`, `btn-outline-* rounded-pill`, dll.) ke class `sr-*`.

## 2. Variabel CSS Terpusat (`:root`)
- **Tipografi isi & tabel**: `--sr-font-body: 0.875rem;` (`14px`). Mengubah nilai ini di `:root` akan mengubah ukuran teks isi dan tabel di seluruh halaman.
- **Permukaan & garis**: `--sr-bg`, `--sr-surface`, `--sr-border`, `--sr-text`, `--sr-text-muted`, `--sr-shadow`.

## 3. Bank Komponen `css_v3`
- **Card**: `.sr-card`, `.sr-info-card` (radius `12px`, border `1px solid var(--sr-border)`).
- **Tombol**: `.sr-btn` + `.sr-btn-primary`, `.sr-btn-outline`, `.sr-btn-secondary`, `.sr-btn-warning`, `.sr-btn-destructive`, `.sr-btn-sm`, `.sr-btn-icon` (radius `8px`, tinggi `36px`, teks **Title Case** — dilarang menggunakan huruf kapital semua / *ALL CAPS*).
- **Tombol Aksi Tabel**: `.sr-btn-action` (`30×30px`, radius `6px`) + `.sr-btn-action-primary`, `.sr-btn-action-warning`, `.sr-btn-action-danger`.
- **Badge**: `.sr-badge` + `.sr-badge-neutral`, `.sr-badge-default`, `.sr-badge-success`, `.sr-badge-warning`, `.sr-badge-info`, `.sr-badge-danger` (soft-tinted, radius `6px`).
- **Tabel**: `.sr-table` (tanpa garis kiri/kanan/kotak luar, garis antar baris `1px solid var(--sr-border)`, header solid agar tidak tembus saat sticky/freeze, tanda panah sorting disembunyikan).
- **Modal**: `.modal-content`, `.modal-header`, `.modal-footer` (tombol rata kanan), standar font modal (Judul `1.0625rem`, Keterangan `0.8125rem`, Label `0.8125rem`, Input/Placeholder `0.875rem`).

## 4. Aturan Adaptif Mode Gelap & Terang
- Semua komponen `sr-*` dan `.input-group-text` memakai variabel CSS (`--sr-bg`, `--sr-surface`, `--sr-text`, `--sr-border`).
- Class statis Bootstrap (`.bg-white`, `.bg-light`, `.text-dark`, `.btn-light`, `.alert-info`, `.thead-light`, `.table-light`) sudah di-override terpusat di `css_v3.html` untuk `body.dark-mode`.

## 5. Metode Audit Halaman
1. **Audit statis (`grep`)**: Cek sisa class statis (`bg-white`, `bg-light`, `sultan-*`) dan inline `style="..."` warna tetap.
2. **Verifikasi visual**: Uji halaman dan modal di mode terang dan mode gelap setelah `clasp push`.


## Standar Ikon Kolom AKSI (Tabel V3)
- **Lihat / Detail**: `fas fa-eye` (Indigo)
- **Verifikasi**: `fas fa-clipboard-check` (Indigo)
- **Edit / Ubah**: `fas fa-edit` (Amber / Kuning — ikon kotak dengan pensil)
- **Hapus**: `fas fa-trash-alt` (Merah / Danger)

## Standar Dasbor V3 (Jarak Antar Card)
- Gunakan class `.sr-dash-compact` pada container utama dasbor (misal `#dashlapbul_dashboardStateRekap`).
- Mengurangi jarak vertikal antar baris card (`.mb-4` menjadi `0.75rem`) dan gutter horizontal antar card daftar sekolah (`12px` total / `6px` kiri-kanan) agar tampilan lebih padat dan proporsional (~50% lebih rapat dari default Bootstrap).
- Untuk container daftar sekolah pada halaman dasbor lain, tambahkan class `.sr-dash-list` pada wrapper-nya.
- Untuk baris daftar sekolah pada card dasbor, gunakan class `.sr-dash-list-item` pada `<li>` dan `.sr-dash-list-idx` pada `<span>` nomor urut agar padding kiri-kanan ringkas (`0.5rem`), kolom nomor urut sempit (`min-width: 18px`), dan tipografi nomor urut seragam dengan nama sekolah (`12px`, `font-weight: 600`).

## Standar Ikon Status V3 (Tabel, Card Jumlah, & Daftar Sekolah)
- **Diproses**: `fas fa-hourglass-half` (`text-info` / `#3b82f6`)
- **Disetujui**: `fas fa-check-circle` (`text-success` / `#10b981`)
- **Revisi**: `fas fa-exclamation-triangle` (`text-warning` / `#f59e0b`)
- **Ditolak**: `fas fa-ban` (`text-danger` / `#ef4444`)
- Pada card daftar sekolah (seperti **Revisi / Ditolak**), tampilkan **ikon saja tanpa teks** dengan atribut `title` sebagai tooltip agar baris tetap ringkas.

## Standar Pewarnaan Tombol Eksekusi (V3)
- **Tambah / Simpan Baru**: Indigo (`sr-btn-primary`, `#4f46e5`)
- **Edit / Perbarui**: Amber / Kuning (`sr-btn-warning`, `#f59e0b`)
- **Hapus**: Merah (`sr-btn-danger`, `#ef4444`)
- **Verifikasi / Setujui**: Hijau / Indigo (`sr-btn-success` / `sr-btn-primary`)
- **Batal / Tutup**: Netral / Outline (`sr-btn-outline`)
- Semua label tombol wajib menggunakan **Title Case** (bukan huruf kapital semua).

## Standar Kolom NAMA PTK (Tabel V3)
- Header kolom wajib bernama **NAMA PTK** (jika sebelumnya `NAMA ASN` atau `NAMA PEGAWAI`, rename menjadi `NAMA PTK`).
- Susunan 3 baris:
  1. **NAMA PTK** (bold, uppercase)
  2. NIP (teks biasa, ukuran font sama dengan baris 3)
  3. NAMA SEKOLAH (khusus admin, uppercase, ukuran font sama dengan baris 2)

## Standar V3 Viewer
- **Card Filter**: Pencarian / filter di kiri, tombol Refresh (`sr-btn sr-btn-outline`, `36x36px`), dan tombol `[i]` (`color: #6366f1`) di pojok kanan dengan collapse informasi.
- **Panel Pratinjau Dokumen**: Header dan body panel pratinjau wajib adaptif di mode terang dan gelap (`background: var(--sr-surface)` / `var(--sr-bg)`, `color: var(--sr-text-main)`, `border-bottom: 1px solid var(--sr-border)`), tidak boleh memakai `bg-dark` statis.
- **Tombol Aksi Viewer**: `Unduh` dan `Tab Baru` menggunakan `sr-btn sr-btn-outline sr-btn-sm` (Title Case).

## Standar V3 Explorer (File Explorer)
- **Toolbar Navigasi**: Tombol **Home** (`fa-home`), **Back** (`fa-level-up-alt`), dan **Refresh** (`fa-sync-alt`) menggunakan `sr-btn sr-btn-outline` (`36x36px`), diikuti breadcrumb nama folder aktif.
- **Pojok Kanan Toolbar**: Menampilkan badge `Total Item` dan tombol **`[i]`** (`sr-btn sr-btn-outline`, `color: #6366f1`) dengan collapse informasi.
- **Tabel Explorer**: Menggunakan `.sr-table` standar V3 (`[10]` & `[Cari...]` di kiri atas, `Menampilkan ...` di kiri bawah).
