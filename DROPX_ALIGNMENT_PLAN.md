# Plan Penyelarasan Tampilan SIKS-Reborn V3 agar Identik dengan DropX

Plan ini disusun berdasarkan hasil audit di [DROPX_AUDIT_KOMPONEN.md](file:///Users/macbookpro/Documents/GitHub/SIKS-Reborn-V2.proj/DROPX_AUDIT_KOMPONEN.md).

---

## Fase 1: Tipografi (Geist) & Token Warna Global
**Target File:** `index.html`, `css_v3.html`
1. **Font Geist**: Tambahkan Google Font `Geist` dan `Geist Mono` di `index.html`, lalu perbarui `--sr-font-sans` di `css_v3.html` menjadi `'Geist', -apple-system, BlinkMacSystemFont, sans-serif`.
2. **Token Warna Mode Terang (`:root`)**:
   - `--sr-bg-page`: `#f9fafb`
   - `--sr-bg-card`: `#ffffff`
   - `--sr-bg-subtle`: `#f3f4f6`
   - `--sr-border`: `#e5e7eb`
   - `--sr-text-main`: `#111827`
   - `--sr-text-muted`: `#6b7280`
   - `--sr-primary`: `#6366f1` (hover: `#4f46e5`)
3. **Token Warna Mode Gelap (`body.dark-mode`)**:
   - `--sr-bg-page`: `#0f172a`
   - `--sr-bg-card`: `#1e293b`
   - `--sr-bg-subtle`: `#1e293b`
   - `--sr-bg-hover`: `#334155`
   - `--sr-border`: `#334155`
   - `--sr-primary`: `#6366f1` / ring `#818cf8`
4. **Shadow Card**: Perbarui `--sr-shadow` menjadi `0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)`.

---

## Fase 2: Shell, Sidebar, & Header
**Target File:** `css_v3.html`
1. Selaraskan background, border, dan warna teks sidebar (mode terang: `#ffffff` / `#374151` / `#e5e7eb`; mode gelap: `#1e293b` / `#cbd5e1` / `#334155`).
2. Selaraskan item menu aktif/hover pada sidebar agar sesuai dengan aksen DropX (`#6366f1` / `#eef2ff` / `#334155`).
3. Selaraskan topbar/navbar agar menyatu dengan warna surface DropX.

---

## Fase 3: Card, Filter Bar, & Tombol
**Target File:** `css_v3.html`, `ui_helpers.html`
1. Pastikan `.sr-card`, `.sr-filter-card`, dan `.sr-filter-item` menggunakan token border `#e5e7eb` / `#334155` dan background `#f9fafb` / `#1e293b`.
2. Selaraskan tombol utama (`.sr-btn-primary`, `+ Tambah Data`) ke `#6366f1` (hover `#4f46e5`).

---

## Fase 4: Tabel, Badge, Modal, & Form
**Target File:** `css_v3.html`
1. Pastikan header tabel (`thead`), hover baris, sticky column, dan `tfoot` menggunakan token slate DropX di mode gelap (`#0f172a` / `#1e293b` / `#334155`) dan mode terang (`#f3f4f6` / `#e5e7eb`).
2. Pastikan modal, input, dan badge mengikuti radius (`8px` / `12px` / `6px`) dan font `Geist`.

---

## Verifikasi
- Deploy setiap fase dengan `clasp push` dan cek tampilan pada mode terang & mode gelap.
