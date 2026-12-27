# Panduan Standar V3 Dashboard (SIKS-Reborn)

Referensi utama: `page_adm_sekolah_dashboard.html` & `css_v3.html`.

---

## 1. Filter Bar & Tombol Informasi `[i]`
Gunakan `sultan-filter-bar-balanced` dengan struktur 2 bagian di dalamnya:
1. Baris atas: `<div class="d-flex justify-content-between align-items-center w-100 flex-wrap" style="gap: 12px;">` berisi `.filter-controls-group` (`style="flex: 1 1 auto;"`) dan tombol `[i]` (`flex-shrink-0`).
2. Baris bawah: `<div class="collapse w-100" id="<prefix>_infoCollapse">` dengan `<div class="pt-3 mt-3 border-top" style="font-size: 0.8125rem; color: var(--sr-text-muted); min-height: 24px;">`.

```html
<div class="sultan-filter-bar-balanced mb-4 sultan-page-transition d-none" id="<prefix>_filterBar">
  <div class="d-flex justify-content-between align-items-center w-100 flex-wrap" style="gap: 12px;">
    <div class="filter-controls-group" style="flex: 1 1 auto;">
      <!-- Segmented Switch (Unit / Rekap), Dropdown Filter, dan Tombol Refresh -->
      <button type="button" id="<prefix>_btnRefresh" class="sr-btn sr-btn-outline" style="width: 36px; height: 36px; padding: 0;" title="Refresh Data">
        <i class="fas fa-sync-alt"></i>
      </button>
    </div>

    <!-- Tombol Informasi [i] -->
    <button type="button" class="sr-btn sr-btn-outline flex-shrink-0" style="width: 36px; height: 36px; padding: 0; color: #6366f1;" data-toggle="collapse" data-target="#<prefix>_infoCollapse" title="Informasi">
      <i class="fas fa-info"></i>
    </button>
  </div>

  <div class="collapse w-100" id="<prefix>_infoCollapse">
    <div class="pt-3 mt-3 border-top" style="font-size: 0.8125rem; color: var(--sr-text-muted); min-height: 24px;">
      <!-- Isi informasi (bullet list atau teks) -->
    </div>
  </div>
</div>
```

---

## 2. Wrapper Utama Konten Dashboard
Seluruh konten dashboard **wajib** dibungkus dengan `class="sr-dash-compact"` agar jarak antar card, tinggi card, dan gaya baris daftar sekolah mengikuti Standar V3.

```html
<div id="<prefix>_dashboardState" class="sr-dash-compact" style="display: none;">
  <div id="<prefix>_metricRow1"></div>
  <div id="<prefix>_metricRow2"></div>
  <!-- Section Daftar Unggahan / Tabel -->
</div>
```

---

## 3. Komponen Terpusat `SultanUI`
Gunakan fungsi terpusat agar struktur HTML dan style seragam di semua halaman dashboard:

- **Row 1 (4 Card Metrik Utama + Progress Bar):**
  `SultanUI.renderDashboardRow1Minimal('<prefix>', { totalLabel, sudahLabel, belumLabel, progressLabel, subTotal, subSudah, subBelum })`
  - **Penting (Bar Prosentase):** Jangan mengisi `subProgress` agar `SultanUI` merender progress bar `#<prefix>_progressBar`. Saat data dimuat, wajib update lebarnya: `$('#<prefix>_progressBar').css('width', percentage + '%');`.
- **Row 2 (5 Card Ringkasan Status):**
  `SultanUI.renderDashboardRow2Minimal('<prefix>', { totalLabel, diprosesLabel, disetujuiLabel, revisiLabel, ditolakLabel })`
- **Row 3 (4 Card Daftar Unggahan - Mode Unit & Rekap):**
  - Placeholder input pencarian: `Cari sekolah...` (bukan `Cari nama sekolah...`).
  - Format baris nama sekolah: gunakan `d-flex align-items-start` dengan `gap: 6px`, nomor di `<span class="flex-shrink-0" style="min-width:22px;">${idxNum}.</span>` dan nama di `<span class="school-name flex-grow-1" style="word-break:break-word;">${nama}</span>` (tanpa `text-truncate`) agar baris ke-2 nama sekolah sejajar lurus dengan baris ke-1 (tidak menjorok ke bawah nomor).
  - Mode Unit: `SultanUI.renderDashboardStatusCards4('<prefix>_unit', { placeholderCari: 'Cari dokumen...', emptyText: 'PILIH SEKOLAH' })`

---

## 4. Checklist Verifikasi Cepat
1. Judul halaman menggunakan **Title Case** (bukan ALL CAPS) di `index.html`.
2. Tidak ada teks label ekstra (seperti `Data ...`) di dalam filter bar.
3. Tombol `[i]` berada di **ujung kanan** filter bar dalam **1 baris** yang sama, dan `#<prefix>_infoCollapse` berada di dalam `.sultan-filter-bar-balanced`.
4. Wrapper utama memiliki `class="sr-dash-compact"`.
5. Mode terang dan mode gelap sama-sama terbaca jelas.

---

## 5. Standar V3 Halaman Tabel (DataTable)
1. **Tombol `+ Tambah Data`**: Diletakkan **sebaris dengan judul halaman** (`#app-page-header .sr-page-header`), bukan di dalam toolbar DataTable.
2. **DataTable `dom`**: `<'d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2'<'d-flex align-items-center gap-2'lf><'sr-dt-actions'>>r<'sr-table-wrap't><'d-flex flex-wrap justify-content-between align-items-center mt-2 gap-2'ip>` (dropdown jumlah baris `l` + pencarian `f` di kiri atas; info `i` + pagination `p` di bawah).
3. **DataTable `language.info`**: Wajib `"Menampilkan _START_ - _END_ dari _TOTAL_"`.
