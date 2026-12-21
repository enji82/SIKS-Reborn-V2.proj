# Checklist Audit Kode & UI per Halaman — SIKS Reborn

Dokumen ini berisi daftar seluruh halaman (`page_*.html`) beserta kriteria pemeriksaan untuk setiap halaman.

## Kriteria Pemeriksaan per Halaman
1. **Terpusat & Hemat Kode:** Menggunakan helper terpusat (`ui_helpers.html` / `.gs` bersama), tidak ada kode mati/berulang.
2. **Tanpa Duplikasi:** Tidak ada fungsi JS/GS atau blok `<style>` yang menyalin kode halaman lain.
3. **Bebas Error:** Tidak ada syntax error, semua `google.script.run` valid & memiliki `.withFailureHandler(...)`.
4. **UI Identik:** Menggunakan class CSS standar (minim inline `style="..."`), struktur header/tabel/tombol/modal seragam.
5. **Role Admin vs User:** Pengecekan role & filter data (NPSN/jenjang) divalidasi di server (`.gs`) dan UI menyesuaikan role.
6. **Standar GAS:** Tidak ada objek `Date` mentah di return `google.script.run`, pencegahan *double submit* (loading/disable), penggunaan `CacheService`/`LockService` jika relevan, serta kompatibel dengan *iframe* GAS.

**Total Halaman:** 117

## Daftar Checklist per Halaman

| No | Nama File | Terpusat & Hemat | Tanpa Duplikasi | Bebas Error | UI Identik | Role Admin/User | Standar GAS | Status | Catatan |
|---:|-----------|:---:|:---:|:---:|:---:|:---:|:---:|--------|---------|
| 1 | `page_adm_murid_arsip_ijazah.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 2 | `page_adm_murid_arsip_tka.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 3 | `page_adm_murid_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 4 | `page_adm_murid_ijazah.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 5 | `page_adm_murid_seragam_ba.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 6 | `page_adm_murid_seragam_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 7 | `page_adm_murid_seragam_data.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 8 | `page_adm_murid_seragam_distribusi.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 9 | `page_adm_murid_seragam_distribusi_penyerahan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 10 | `page_adm_murid_seragam_laporan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 11 | `page_adm_murid_seragam_penyerahan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 12 | `page_adm_murid_seragam_rekap.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 13 | `page_adm_murid_spmb.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 14 | `page_adm_ptk_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 15 | `page_adm_ptk_kelola.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 16 | `page_adm_ptk_master.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 17 | `page_adm_ptk_viewer.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 18 | `page_adm_sekolah_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 19 | `page_adm_sekolah_kelola.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.313 baris, tanpa `<style>` lokal, 37 inline style, 0 `innerHTML`, 6 pemanggilan `google.script.run`, role dicek. |
| 20 | `page_adm_sekolah_master.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 21 | `page_adm_sekolah_viewer.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 22 | `page_aduan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 23 | `page_aduan_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 24 | `page_aduan_kelola.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 25 | `page_efile_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 26 | `page_efile_kelola.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 27 | `page_efile_master.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 28 | `page_efile_viewer.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 640 baris, tanpa `<style>` lokal, 36 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 29 | `page_emading.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 30 | `page_emading_tulis.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 31 | `page_home.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 32 | `page_kemitraan_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 33 | `page_kemitraan_kelola.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 34 | `page_kemitraan_master.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 35 | `page_kombel_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 36 | `page_kombel_info.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 37 | `page_kombel_kelola.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 38 | `page_kombel_master.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 39 | `page_landing.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 40 | `page_lapbul_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 41 | `page_lapbul_format.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 42 | `page_lapbul_kelola.html` | [ ] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Masih tersisa 24 pemanggilan `google.script.run` langsung. |
| 43 | `page_lapbul_status.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 522 baris, tanpa `<style>` lokal, hanya 4 inline style, 0 `innerHTML`, 1 pemanggilan `google.script.run`, role dicek. |
| 44 | `page_login.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 45 | `page_monitoring.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 46 | `page_murid_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 47 | `page_murid_paud_jenis_kelamin.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 48 | `page_murid_paud_rombel.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 49 | `page_murid_peraturan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 50 | `page_murid_sd_agama.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 51 | `page_murid_sd_kelas.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 52 | `page_murid_sd_rombel.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 53 | `page_pppkpw_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 54 | `page_pppkpw_emeterai.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 55 | `page_pppkpw_spmt.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 56 | `page_pppkpw_unggah.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 57 | `page_ptk_bezetting_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 58 | `page_ptk_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 59 | `page_ptk_dashboard_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 933 baris, tanpa `<style>` lokal, 59 inline style, 0 `innerHTML`, 1 pemanggilan `google.script.run`, role dicek. |
| 60 | `page_ptk_dashboard_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.824 baris, tanpa `<style>` lokal, 89 inline style, 0 `innerHTML`, 3 pemanggilan `google.script.run`, role dicek. |
| 61 | `page_ptk_dashboard_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.157 baris, tanpa `<style>` lokal, 64 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 62 | `page_ptk_keadaan_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 517 baris, tanpa `<style>` lokal, 45 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 63 | `page_ptk_keadaan_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 64 | `page_ptk_keadaan_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 65 | `page_ptk_kebutuhan_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 66 | `page_ptk_kebutuhan_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 536 baris, tanpa `<style>` lokal, hanya 6 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 67 | `page_ptk_kelola_paud.html` | [ ] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Tersisa 10 pemanggilan `google.script.run` langsung. |
| 68 | `page_ptk_kelola_sdn.html` | [ ] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Tersisa 11 pemanggilan `google.script.run` langsung. |
| 69 | `page_ptk_kelola_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.396 baris, tanpa `<style>` lokal, 21 inline style, 0 `innerHTML`, 9 pemanggilan `google.script.run`, role dicek. |
| 70 | `page_ptk_mutasi_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.353 baris, tanpa `<style>` lokal, 28 inline style, 0 `innerHTML`, 7 pemanggilan `google.script.run`, role dicek. |
| 71 | `page_ptk_mutasi_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.240 baris, tanpa `<style>` lokal, 28 inline style, 0 `innerHTML`, 7 pemanggilan `google.script.run`, role dicek. |
| 72 | `page_ptk_mutasi_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.313 baris, tanpa `<style>` lokal, 28 inline style, 0 `innerHTML`, 7 pemanggilan `google.script.run`, role dicek. |
| 73 | `page_ptk_riwayat_pembaruan.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 74 | `page_ptk_riwayat_pembaruan_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 75 | `page_ptk_riwayat_pembaruan_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 76 | `page_ptk_validasi_koreksi_ktp_sdn.html` | [x] | [x] | [x] | [x] | [ ] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Masih perlu pengecekan role Admin. |
| 77 | `page_setting.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 78 | `page_siaba_cuti_data.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 79 | `page_siaba_cuti_informasi.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 80 | `page_siaba_cuti_peraturan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 81 | `page_siaba_cuti_rekap.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 82 | `page_siaba_cuti_sisa.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 83 | `page_siaba_cuti_unggah.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 84 | `page_siaba_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 85 | `page_siaba_dinas_cek.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 86 | `page_siaba_dinas_edit.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 87 | `page_siaba_dinas_unduh.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 88 | `page_siaba_dinas_unggah.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 89 | `page_siaba_format_panduan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 90 | `page_siaba_import_presensi.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 91 | `page_siaba_konfig_jadwal.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 92 | `page_siaba_lokasi_upacara.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 93 | `page_siaba_menu.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 94 | `page_siaba_perjalanan_dinas.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 95 | `page_siaba_presensi_apel.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 96 | `page_siaba_presensi_arsip.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 97 | `page_siaba_presensi_harian.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 98 | `page_siaba_presensi_lupa.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 99 | `page_siaba_presensi_pulang.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 100 | `page_siaba_presensi_salah.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 101 | `page_siaba_presensi_terlambat.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 102 | `page_siaba_presensi_tidak.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 103 | `page_siaba_presensi_unduh.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 104 | `page_sk_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 105 | `page_sk_data.html` | [ ] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Tersisa 10 pemanggilan `google.script.run` langsung. |
| 106 | `page_sk_status.html` | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 513 baris, tanpa `<style>` lokal, hanya 5 inline style, 0 `innerHTML`, 3 pemanggilan `google.script.run`, role dicek. |
| 107 | `page_tata_naskah_dinas.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 108 | `page_tata_naskah_dinas_klasifikasi.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 109 | `page_tata_naskah_dinas_kode_sdn.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 110 | `page_tata_naskah_dinas_template.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 111 | `page_tpg_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 112 | `page_tpg_peraturan.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 113 | `page_tpg_perbaikan_gaji.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 114 | `page_tte_cara_aktivasi.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 115 | `page_tte_dashboard.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 116 | `page_tte_data_user.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
| 117 | `page_ui_kit.html` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | Belum Dicek | - |
