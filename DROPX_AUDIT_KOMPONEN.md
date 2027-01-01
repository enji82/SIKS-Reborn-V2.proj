# Audit & Inventaris Komponen UI: SIKS-Reborn V3 vs DropX

Dokumen ini mencatat definisi detail seluruh komponen/elemen UI di SIKS-Reborn (`css_v3.html`, `index.html`, `ui_helpers.html`, `sidebar.html`, `page_*.html`) dan perbandingannya dengan desain referensi **DropX** (`DropX/app/globals.css`, `DropX/app/layout.tsx`).

---

## 1. Tipografi & Font

| Aspek | SIKS-Reborn V3 (`css_v3.html`) | DropX (`app/layout.tsx` & `globals.css`) | Selisih / Catatan |
| :--- | :--- | :--- | :--- |
| **Font Sans** | `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` | `Geist` (`--font-geist-sans`) | Perlu memuat Google Font `Geist` di `index.html` dan memperbarui `--sr-font-sans`. |
| **Font Mono** | Belum didefinisikan sebagai variabel | `Geist_Mono` (`--font-geist-mono`) | Perlu ditambahkan untuk angka tabular/kode/NIP/NPSN jika diperlukan. |
| **Ukuran Body** | `--sr-font-body: 0.875rem` (`14px`) | `14px` (`0.875rem`) | Sudah sama (`14px`). |
| **Teks Terkecil** | `11px` (`font-size: 11px`) | `--text-2xs: 0.6875rem` (`11px`, `line-height: 1rem`) | Sudah sama (`11px`). |

---

## 2. Palet Warna (Mode Terang & Mode Gelap)

### A. Mode Terang (Light Mode)
| Token / Elemen | SIKS-Reborn V3 (`:root`) | DropX (`:root`) | Selisih |
| :--- | :--- | :--- | :--- |
| **Background Halaman** | `#f4f6f9` | `#f9fafb` | V3 sedikit lebih abu-abu kebiruan; DropX lebih bersih/terang (`#f9fafb`). |
| **Background Card** | `#ffffff` | `#ffffff` | Sama. |
| **Background Subtle/Muted** | `#f8fafc` | `#f3f4f6` | DropX memakai `#f3f4f6`. |
| **Border** | `rgba(15, 23, 42, 0.08)` | `#e5e7eb` | DropX memakai solid `#e5e7eb`. |
| **Teks Utama** | `#1e293b` | `#111827` | DropX lebih pekat (`#111827`). |
| **Teks Muted** | `#64748b` | `#6b7280` | Sedikit berbeda tone. |
| **Primary** | `#4f46e5` (hover `#4338ca`) | `#6366f1` (`--color-primary-600: #4f46e5`) | DropX memakai `#6366f1` sebagai primary utama. |
| **Success / Warning / Danger / Info** | `#10b981` / `#f59e0b` / `#ef4444` / `#3b82f6` | `#10b981` / `#f59e0b` / `#ef4444` / `#3b82f6` | Sama. |

### B. Mode Gelap (Dark Mode)
| Token / Elemen | SIKS-Reborn V3 (`body.dark-mode`) | DropX (`.dark`) | Selisih |
| :--- | :--- | :--- | :--- |
| **Background Halaman** | `#0f1117` | `#0f172a` | V3 abu-abu gelap netral; DropX slate navy (`#0f172a`). |
| **Background Card** | `#1b1f2a` | `#1e293b` | DropX memakai slate `#1e293b`. |
| **Background Subtle/Muted** | `#151821` | `#1e293b` | DropX memakai `#1e293b`. |
| **Background Hover** | `#232836` | `#334155` | DropX memakai `#334155`. |
| **Border** | `rgba(255, 255, 255, 0.1)` | `#334155` | DropX memakai solid `#334155`. |
| **Teks Utama** | `#f1f5f9` | `#f1f5f9` | Sama. |
| **Teks Muted** | `#94a3b8` | `#94a3b8` | Sama. |
| **Primary / Ring** | `#6366f1` | `#818cf8` (ring) | DropX memakai `#818cf8` untuk ring/aksen gelap. |
| **Sidebar** | Mengikuti dark-mode custom | `--sidebar: #1e293b`, `--sidebar-foreground: #cbd5e1`, `--sidebar-border: #334155` | Perlu diselaraskan agar sidebar identik. |

---

## 3. Radius, Shadow, & Surface

| Aspek | SIKS-Reborn V3 | DropX | Selisih |
| :--- | :--- | :--- | :--- |
| **Radius Card** | `--sr-radius: 12px` | `--radius-xl: 0.75rem` (`12px`) | Sama. |
| **Radius Tombol/Input** | `--sr-radius-sm: 8px` | `--radius-lg: 0.5rem` (`8px`) | Sama. |
| **Radius Badge/Chip** | `6px` / `999px` | `--radius-md: 0.375rem` (`6px`) | Sama. |
| **Shadow Card** | `0 2px 8px rgba(15, 23, 42, 0.05)` | `0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)` | DropX lebih tipis/halus. |

---

## 4. Daftar Komponen UI SIKS-Reborn

1. **Shell & Navigasi** (`index.html`, `sidebar.html`, `css_v3.html`):
   - Sidebar (`.main-sidebar`, `.nav-sidebar`, `.nav-link.active` saat ini memakai `linear-gradient(135deg, #4f46e5, #4338ca)`).
   - Topbar / Navbar (`.main-header`, toggle dark mode, profil user).
   - Page Header (`#app-page-header`: breadcrumb, judul `h1`, subjudul, dan `#app-page-actions` untuk tombol `+ Tambah Data`).
2. **Card & Filter Bar** (`css_v3.html`, `ui_helpers.html`):
   - `.sr-card`, `.sr-card-header`, `.sr-card-body`.
   - `.sr-filter-card` + `SultanUI.renderFilterBar(...)`: dropdown `.sr-filter-item`, `.divider-vertical`, `.sr-btn-refresh`, `.sr-btn-info`, dan panel `.collapse`.
3. **Tabel & DataTables** (`css_v3.html`, `ui_helpers.html`, `STANDAR_V3_UI.md`):
   - `.sr-table`, `thead th`, `.col-sticky-left`, `tfoot` (`TOTAL KESELURUHAN`).
   - Toolbar atas (`lengthMenu`, `search`, `.sr-dt-actions`).
   - Sel isi: identitas 2–3 baris, badge status (`SultanUI.renderBadgeStatus`), tombol dokumen (`.sr-btn-pdf`), audit trail (`AKTIVITAS`), tombol aksi (`.sr-btn-aksi` + varian warna).
   - Pagination (`‹`, `›`, nomor halaman) & Mobile Cards (`.sr-table--mobile-cards`).
4. **Form, Input, Modal, & Alert** (`css_v3.html`, `page_*.html`):
   - `.form-control`, Select2, `.sr-btn`, `.modal-content`, `.sr-alert`.

---

## 5. Langkah Selanjutnya
Setelah dokumen inventaris ini disetujui, kita dapat menyusun **Plan Penyelarasan DropX** secara bertahap (mulai dari Font `Geist` + Token Warna di `index.html` & `css_v3.html`, lalu Sidebar/Header, Card/Filter, dan Tabel/Form).
