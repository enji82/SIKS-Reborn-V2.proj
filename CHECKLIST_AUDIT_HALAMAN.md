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

| No | Nama File | Terpusat & Hemat | Tanpa Duplikasi | Bebas Error | UI Identik | Role Admin/User | Standar GAS | Redesign V3 | Status | Catatan |
|---:|-----------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|--------|---------|
| 1 | `page_adm_murid_arsip_ijazah.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1176 baris, 5 google.script.run, 36 inline style, 0 innerHTML. |
| 2 | `page_adm_murid_arsip_tka.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1177 baris, 5 google.script.run, 33 inline style, 0 innerHTML. |
| 3 | `page_adm_murid_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1134 baris, 1 google.script.run, 75 inline style, 0 innerHTML. |
| 4 | `page_adm_murid_ijazah.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (1) | 2601 baris, 8 google.script.run, 115 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 5 | `page_adm_murid_seragam_ba.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1027 baris, 7 google.script.run, 16 inline style, 0 innerHTML. |
| 6 | `page_adm_murid_seragam_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1195 baris, 2 google.script.run, 76 inline style, 0 innerHTML. |
| 7 | `page_adm_murid_seragam_data.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (1) | 317 baris, 2 google.script.run, 9 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 8 | `page_adm_murid_seragam_distribusi.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (1) | 823 baris, 2 google.script.run, 23 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 9 | `page_adm_murid_seragam_distribusi_penyerahan.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 970 baris, 3 google.script.run, 37 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 10 | `page_adm_murid_seragam_laporan.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (2) | 2288 baris, 9 google.script.run, 42 inline style, 0 innerHTML. Catatan: 9 google.script.run, ada <style> lokal. |
| 11 | `page_adm_murid_seragam_penyerahan.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 2349 baris, 12 google.script.run, 42 inline style, 0 innerHTML. Catatan: 12 google.script.run, ada <style> lokal. |
| 12 | `page_adm_murid_seragam_rekap.html` | [x] | [x] | [x] | [ ] | [ ] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (2) | 389 baris, 2 google.script.run, 4 inline style, 0 innerHTML. Catatan: ada <style> lokal, tanpa cek role. |
| 13 | `page_adm_murid_spmb.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1238 baris, 5 google.script.run, 35 inline style, 0 innerHTML. |
| 14 | `page_adm_ptk_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1365 baris, 3 google.script.run, 75 inline style, 0 innerHTML. |
| 15 | `page_adm_ptk_kelola.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1535 baris, 7 google.script.run, 44 inline style, 0 innerHTML. |
| 16 | `page_adm_ptk_master.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 638 baris, 3 google.script.run, 12 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 17 | `page_adm_ptk_viewer.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 328 baris, 2 google.script.run, 31 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 18 | `page_adm_sekolah_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 19 | `page_adm_sekolah_kelola.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.313 baris, tanpa `<style>` lokal, 37 inline style, 0 `innerHTML`, 6 pemanggilan `google.script.run`, role dicek. |
| 20 | `page_adm_sekolah_master.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 21 | `page_adm_sekolah_viewer.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 22 | `page_aduan.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1054 baris, 5 google.script.run, 17 inline style, 0 innerHTML. |
| 23 | `page_aduan_dashboard.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 314 baris, 1 google.script.run, 17 inline style, 1 innerHTML. Catatan: tanpa cek role. |
| 24 | `page_aduan_kelola.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 1068 baris, 5 google.script.run, 21 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 25 | `page_efile_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 26 | `page_efile_kelola.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 27 | `page_efile_master.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 28 | `page_efile_viewer.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 640 baris, tanpa `<style>` lokal, 36 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 29 | `page_emading.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 2585 baris, 9 google.script.run, 72 inline style, 1 innerHTML. Catatan: 9 google.script.run, ada <style> lokal. |
| 30 | `page_emading_tulis.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 890 baris, 1 google.script.run, 8 inline style, 1 innerHTML. Catatan: ada <style> lokal. |
| 31 | `page_home.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 2347 baris, 9 google.script.run, 169 inline style, 7 innerHTML. Catatan: 9 google.script.run, ada <style> lokal. |
| 32 | `page_kemitraan_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1388 baris, 3 google.script.run, 84 inline style, 1 innerHTML. |
| 33 | `page_kemitraan_kelola.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1329 baris, 7 google.script.run, 31 inline style, 0 innerHTML. |
| 34 | `page_kemitraan_master.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 596 baris, 4 google.script.run, 19 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 35 | `page_kombel_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1459 baris, 3 google.script.run, 84 inline style, 1 innerHTML. |
| 36 | `page_kombel_info.html` | [x] | [x] | [x] | [ ] | [ ] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 69 baris, 0 google.script.run, 15 inline style, 0 innerHTML. Catatan: ada <style> lokal, tanpa cek role. |
| 37 | `page_kombel_kelola.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1419 baris, 6 google.script.run, 40 inline style, 0 innerHTML. |
| 38 | `page_kombel_master.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 676 baris, 4 google.script.run, 22 inline style, 0 innerHTML. |
| 39 | `page_landing.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 1398 baris, 2 google.script.run, 133 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 40 | `page_lapbul_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 41 | `page_lapbul_format.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 70 baris, 0 google.script.run, 2 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 42 | `page_lapbul_kelola.html` | [ ] | [x] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Masih tersisa 24 pemanggilan `google.script.run` langsung. |
| 43 | `page_lapbul_status.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 522 baris, tanpa `<style>` lokal, hanya 4 inline style, 0 `innerHTML`, 1 pemanggilan `google.script.run`, role dicek. |
| 44 | `page_login.html` | [x] | [x] | [x] | [ ] | [ ] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 447 baris, 1 google.script.run, 6 inline style, 0 innerHTML. Catatan: ada <style> lokal, tanpa cek role. |
| 45 | `page_monitoring.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Selesai (Perlu Cek Role) | 511 baris, tanpa `<style>` lokal, 14 inline style, 2 `innerHTML`, 2 pemanggilan `google.script.run`. Catatan: tanpa pengecekan role di frontend. |
| 46 | `page_murid_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 892 baris, 2 google.script.run, 41 inline style, 2 innerHTML. |
| 47 | `page_murid_paud_jenis_kelamin.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 631 baris, 2 google.script.run, 5 inline style, 2 innerHTML. |
| 48 | `page_murid_paud_rombel.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 603 baris, 2 google.script.run, 5 inline style, 2 innerHTML. |
| 49 | `page_murid_peraturan.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 170 baris, 1 google.script.run, 25 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 50 | `page_murid_sd_agama.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 1018 baris, 2 google.script.run, 4 inline style, 1 innerHTML. Catatan: ada <style> lokal. |
| 51 | `page_murid_sd_kelas.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 623 baris, 2 google.script.run, 5 inline style, 1 innerHTML. Catatan: ada <style> lokal. |
| 52 | `page_murid_sd_rombel.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 919 baris, 2 google.script.run, 4 inline style, 1 innerHTML. Catatan: ada <style> lokal. |
| 53 | `page_pppkpw_dashboard.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 1223 baris, 1 google.script.run, 95 inline style, 1 innerHTML. Catatan: ada <style> lokal. |
| 54 | `page_pppkpw_emeterai.html` | [x] | [x] | [x] | [ ] | [ ] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 390 baris, 1 google.script.run, 13 inline style, 0 innerHTML. Catatan: ada <style> lokal, tanpa cek role. |
| 55 | `page_pppkpw_spmt.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1362 baris, 7 google.script.run, 27 inline style, 0 innerHTML. |
| 56 | `page_pppkpw_unggah.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1449 baris, 7 google.script.run, 32 inline style, 0 innerHTML. |
| 57 | `page_ptk_bezetting_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 58 | `page_ptk_dashboard.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 1606 baris, 10 google.script.run, 91 inline style, 0 innerHTML. Catatan: 10 google.script.run, ada <style> lokal. |
| 59 | `page_ptk_dashboard_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 933 baris, tanpa `<style>` lokal, 59 inline style, 0 `innerHTML`, 1 pemanggilan `google.script.run`, role dicek. |
| 60 | `page_ptk_dashboard_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1.824 baris, tanpa `<style>` lokal, 89 inline style, 0 `innerHTML`, 3 pemanggilan `google.script.run`, role dicek. |
| 61 | `page_ptk_dashboard_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 1.157 baris, tanpa `<style>` lokal, 64 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 62 | `page_ptk_keadaan_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 517 baris, tanpa `<style>` lokal, 45 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 63 | `page_ptk_keadaan_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 64 | `page_ptk_keadaan_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 65 | `page_ptk_kebutuhan_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 66 | `page_ptk_kebutuhan_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 536 baris, tanpa `<style>` lokal, hanya 6 inline style, 0 `innerHTML`, 2 pemanggilan `google.script.run`, role dicek. |
| 67 | `page_ptk_kelola_paud.html` | [ ] | [x] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Tersisa 10 pemanggilan `google.script.run` langsung. |
| 68 | `page_ptk_kelola_sdn.html` | [ ] | [x] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Tersisa 11 pemanggilan `google.script.run` langsung. |
| 69 | `page_ptk_kelola_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.396 baris, tanpa `<style>` lokal, 21 inline style, 0 `innerHTML`, 9 pemanggilan `google.script.run`, role dicek. |
| 70 | `page_ptk_mutasi_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.353 baris, tanpa `<style>` lokal, 28 inline style, 0 `innerHTML`, 7 pemanggilan `google.script.run`, role dicek. |
| 71 | `page_ptk_mutasi_sdn.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.240 baris, tanpa `<style>` lokal, 28 inline style, 0 `innerHTML`, 7 pemanggilan `google.script.run`, role dicek. |
| 72 | `page_ptk_mutasi_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1.313 baris, tanpa `<style>` lokal, 28 inline style, 0 `innerHTML`, 7 pemanggilan `google.script.run`, role dicek. |
| 73 | `page_ptk_riwayat_pembaruan.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 74 | `page_ptk_riwayat_pembaruan_paud.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 75 | `page_ptk_riwayat_pembaruan_sds.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 76 | `page_ptk_validasi_koreksi_ktp_sdn.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Masih perlu pengecekan role Admin. |
| 77 | `page_setting.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 536 baris, tanpa `<style>` lokal, 22 inline style, 0 `innerHTML`, 7 pemanggilan `google.script.run`, role dicek. |
| 78 | `page_siaba_cuti_data.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1631 baris, 8 google.script.run, 37 inline style, 0 innerHTML. |
| 79 | `page_siaba_cuti_informasi.html` | [x] | [x] | [x] | [ ] | [ ] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 229 baris, 0 google.script.run, 12 inline style, 0 innerHTML. Catatan: ada <style> lokal, tanpa cek role. |
| 80 | `page_siaba_cuti_peraturan.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 174 baris, 1 google.script.run, 25 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 81 | `page_siaba_cuti_rekap.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 441 baris, 3 google.script.run, 6 inline style, 3 innerHTML. Catatan: ada <style> lokal. |
| 82 | `page_siaba_cuti_sisa.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 438 baris, 2 google.script.run, 5 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 83 | `page_siaba_cuti_unggah.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1350 baris, 4 google.script.run, 26 inline style, 0 innerHTML. |
| 84 | `page_siaba_dashboard.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Selesai (Perlu Cek Role) | 1.192 baris, tanpa `<style>` lokal, 49 inline style, 0 `innerHTML`, 4 pemanggilan `google.script.run`. Catatan: tidak ditemukan pengecekan `isAdmin`/`role` di frontend. |
| 85 | `page_siaba_dinas_cek.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 55 baris, 0 google.script.run, 2 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 86 | `page_siaba_dinas_edit.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 152 baris, 0 google.script.run, 2 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 87 | `page_siaba_dinas_unduh.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 22 baris, 0 google.script.run, 3 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 88 | `page_siaba_dinas_unggah.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 144 baris, 0 google.script.run, 2 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 89 | `page_siaba_format_panduan.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 86 baris, 0 google.script.run, 8 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 90 | `page_siaba_import_presensi.html` | [x] | [x] | [x] | [ ] | [ ] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 521 baris, 4 google.script.run, 13 inline style, 0 innerHTML. Catatan: ada <style> lokal, tanpa cek role. |
| 91 | `page_siaba_konfig_jadwal.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 782 baris, 8 google.script.run, 11 inline style, 2 innerHTML. Catatan: ada <style> lokal. |
| 92 | `page_siaba_lokasi_upacara.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 1373 baris, 8 google.script.run, 30 inline style, 0 innerHTML. |
| 93 | `page_siaba_menu.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 54 baris, 0 google.script.run, 12 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 94 | `page_siaba_perjalanan_dinas.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (1) | 1711 baris, 8 google.script.run, 53 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 95 | `page_siaba_presensi_apel.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 731 baris, 3 google.script.run, 4 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 96 | `page_siaba_presensi_arsip.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 1243 baris, 7 google.script.run, 34 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 97 | `page_siaba_presensi_harian.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 1378 baris, 3 google.script.run, 27 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 98 | `page_siaba_presensi_lupa.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (2) | 1679 baris, 10 google.script.run, 36 inline style, 0 innerHTML. Catatan: 10 google.script.run, ada <style> lokal. |
| 99 | `page_siaba_presensi_pulang.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 518 baris, 3 google.script.run, 2 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 100 | `page_siaba_presensi_salah.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (2) | 1456 baris, 10 google.script.run, 32 inline style, 0 innerHTML. Catatan: 10 google.script.run, ada <style> lokal. |
| 101 | `page_siaba_presensi_terlambat.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 518 baris, 3 google.script.run, 2 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 102 | `page_siaba_presensi_tidak.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 660 baris, 3 google.script.run, 6 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 103 | `page_siaba_presensi_unduh.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 514 baris, 1 google.script.run, 17 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 104 | `page_sk_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Sudah Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. |
| 105 | `page_sk_data.html` | [ ] | [x] | [x] | [x] | [x] | [x] | [x] | Sebagian Diperbaiki | Blok `<style>` lokal sudah dipusatkan ke `ui_helpers.html`. Tersisa 10 pemanggilan `google.script.run` langsung. |
| 106 | `page_sk_status.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 513 baris, tanpa `<style>` lokal, hanya 5 inline style, 0 `innerHTML`, 3 pemanggilan `google.script.run`, role dicek. |
| 107 | `page_tata_naskah_dinas.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 187 baris, 1 google.script.run, 9 inline style, 0 innerHTML. |
| 108 | `page_tata_naskah_dinas_klasifikasi.html` | [x] | [x] | [x] | [ ] | [ ] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (2) | 449 baris, 1 google.script.run, 13 inline style, 0 innerHTML. Catatan: ada <style> lokal, tanpa cek role. |
| 109 | `page_tata_naskah_dinas_kode_sdn.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 293 baris, 1 google.script.run, 23 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 110 | `page_tata_naskah_dinas_template.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 119 baris, 1 google.script.run, 4 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 111 | `page_tpg_dashboard.html` | [x] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [ ] | Perlu Perbaikan (1) | 844 baris, 1 google.script.run, 99 inline style, 0 innerHTML. Catatan: ada <style> lokal. |
| 112 | `page_tpg_peraturan.html` | [x] | [x] | [x] | [x] | [ ] | [x] | [ ] | Perlu Perbaikan (1) | 170 baris, 1 google.script.run, 25 inline style, 0 innerHTML. Catatan: tanpa cek role. |
| 113 | `page_tpg_perbaikan_gaji.html` | [ ] | [x] | [x] | [ ] | [x] | Sudah Diperbaiki (CSS Terpusat) | [x] | Perlu Perbaikan (2) | 1957 baris, 9 google.script.run, 41 inline style, 0 innerHTML. Catatan: 9 google.script.run, ada <style> lokal. |
| 114 | `page_tte_cara_aktivasi.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 25 baris (halaman panduan statis), tanpa `<style>` lokal, 2 inline style, 0 `innerHTML`. |
| 115 | `page_tte_dashboard.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 423 baris, tanpa `<style>` lokal, 46 inline style, 0 `innerHTML`, 1 pemanggilan `google.script.run`, role dicek. |
| 116 | `page_tte_data_user.html` | [x] | [x] | [x] | [x] | [x] | [x] | [x] | Lulus Audit | 627 baris, tanpa `<style>` lokal, hanya 9 inline style, 0 `innerHTML`, 3 pemanggilan `google.script.run`, role dicek. |
| 117 | `page_ui_kit.html` | [x] | [x] | [x] | [x] | [x] | [x] | [ ] | Lulus Audit | 270 baris, 0 google.script.run, 15 inline style, 0 innerHTML. |
