# Rencana Kerja Finishing Design System V3 (Inspirasi DropX Admin)

Dokumen ini berisi rencana penyempurnaan global **Design System V3** pada SIKS Reborn agar tampilan **Light Mode** dan **Dark Mode** lebih bersih, lega, dan konsisten di seluruh 117 halaman tanpa perlu mengedit file `page_*.html` satu per satu.

---

## 1. Header Halaman: Breadcrumb + Judul Tanpa Card (`index.html` & `css_v3.html`)
- **Breadcrumb Navigasi:** Menampilkan jalur menu di paling atas halaman (`🏠 > Menu > Submenu`) pada semua ukuran layar (desktop & mobile).
- **Judul & Subjudul Polos:** Menghapus pembungkus *card*, ikon kotak, dan *watermark* pada banner judul halaman. Judul dan subjudul ditampilkan langsung di atas kanvas dengan tipografi bersih (judul bold `20px–24px`, subjudul muted `13px`).

## 2. Permukaan, Border & Shadow (`css_v3.html`)
- **Light Mode:** Kanvas *cool off-white* (`#f8fafc`), permukaan card putih bersih (`#ffffff`), dengan **1px hairline border** (`#e2e8f0`) dan shadow sangat minimal.
- **Dark Mode:** Kanvas *deep navy/slate* (`#0f121b`), permukaan card sedikit lebih terang (`#181c28`), dengan **1px hairline border** (`rgba(255, 255, 255, 0.08)`) agar kedalaman elemen terlihat jelas tanpa kontras berlebih.

## 3. Sidebar & Navigasi (`css_v3.html` & `css_sultan.html`)
- **Sidebar Bersih:** Latar putih di Light Mode dan *dark slate* di Dark Mode dengan pemisah 1px border vertikal.
- **Item Menu Aktif:** Menggunakan gaya *soft-tinted pill* Indigo (atau gradien Indigo yang rapi) dengan ikon & teks yang kontras.

## 4. Tabel & Paginasi (`css_v3.html`)
- **Header Tabel:** Warna latar abu-abu lembut (`#f8fafc` di Light Mode, `#1e2433` di Dark Mode) dengan teks uppercase muted yang bersih.
- **Paginasi & Aksen:** Tombol aktif paginasi menggunakan Indigo (`#4f46e5` / `#6366f1`) dengan sudut membulat rapi (`8px`).

## 5. Tahap Pengujian
1. `clasp push` setelah perubahan terpusat di `index.html` dan `css_v3.html`.
2. Uji sampling di **Light Mode** dan **Dark Mode** pada:
   - Halaman Beranda (`page_home.html`)
   - Halaman Tabel Standar (mis. `page_lapbul_kelola.html`)
   - Halaman Tabel Matriks/Rekap (mis. `page_ptk_riwayat_pembaruan_paud.html`)
   - Halaman Dashboard (mis. `page_tpg_dashboard.html`)
3. Verifikasi responsivitas di layar HP (breadcrumb, judul, dan *mobile card* tabel).
