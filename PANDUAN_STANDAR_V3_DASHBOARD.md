# Panduan Standar V3 Dashboard (SIKS-Reborn)

Referensi utama: `page_lapbul_dashboard.html` & `css_v3.html`.

---

## 1. Filter Bar & Tombol Informasi `[i]`
Gunakan wrapper `sr-filter-bar` (atau `sultan-filter-bar-balanced` dengan `d-flex align-items-center justify-content-between`) tanpa `width: 100%` pada grup kontrolnya agar tombol `[i]` selalu berada di ujung kanan pada baris yang sama.

```html
<div class="sr-filter-bar mb-3" id="<prefix>_filterBar">
  <div class="d-flex align-items-center justify-content-between w-100">
    <div class="d-flex align-items-center flex-wrap" style="gap: 8px;">
      <!-- Segmented Switch (Unit / Rekap), Dropdown Filter, dan Tombol Refresh -->
    </div>

    <!-- Tombol [i] di ujung kanan -->
    <button type="button" class="sr-btn sr-btn-outline flex-shrink-0"
      style="width: 36px; height: 36px; padding: 0; color: #6366f1;"
      data-toggle="collapse" data-target="#<prefix>_infoCollapse" title="Informasi">
      <i class="fas fa-info"></i>
    </button>
  </div>

  <!-- Panel Informasi (Collapse di dalam card filter bar) -->
  <div class="collapse" id="<prefix>_infoCollapse">
    <div class="mt-2 pt-2" style="border-top: 1px solid var(--dx-border, rgba(148,163,184,0.18));">
      <ul class="mb-0 pl-3 small text-muted" style="line-height: 1.6;">
        <li>Dasbor ini menampilkan rekapitulasi dan statistik dokumen ...</li>
        <li>Gunakan toggle <strong>Unit | Rekap</strong> untuk melihat rincian per sekolah atau ringkasan keseluruhan.</li>
      </ul>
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
  ```javascript
  SultanUI.renderDashboardRow1Minimal('<prefix>', {
    totalLabel: 'TARGET SASARAN',
    sudahLabel: 'SUDAH UNGGAH',
    belumLabel: 'BELUM UNGGAH',
    progressLabel: 'CAPAIAN PROGRES',
    subTotal: 'Total Sekolah Wajib Unggah',
    subSudah: 'Sekolah Telah Mengunggah',
    subBelum: 'Sekolah Belum Mengunggah',
    subProgress: 'Tingkat Kepatuhan'
  });
  ```
- **Row 2 (5 Card Ringkasan Status):**
  ```javascript
  SultanUI.renderDashboardRow2Minimal('<prefix>', {
    totalLabel: 'JML DOKUMEN',
    diprosesLabel: 'DIPROSES',
    disetujuiLabel: 'DISETUJUI',
    revisiLabel: 'REVISI',
    ditolakLabel: 'DITOLAK'
  });
  ```
- **Row 3 (4 Card Daftar Unggahan - Mode Unit/Rekap):**
  ```javascript
  SultanUI.renderDashboardStatusCards4('<prefix>_unit', {
    placeholderCari: 'Cari dokumen...',
    emptyText: 'PILIH SEKOLAH'
  });
  ```

---

## 4. Checklist Verifikasi Cepat
1. Judul halaman menggunakan **Title Case** (bukan ALL CAPS) di `index.html`.
2. Tidak ada teks label ekstra (seperti `Data ...`) di dalam filter bar.
3. Tombol `[i]` berada di **ujung kanan** filter bar dalam **1 baris** yang sama.
4. Wrapper utama memiliki `class="sr-dash-compact"`.
5. Mode terang dan mode gelap sama-sama terbaca jelas tanpa teks gelap di latar gelap.
