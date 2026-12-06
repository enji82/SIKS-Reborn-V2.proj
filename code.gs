/* ======================================================================
   CODE.GS - KONFIGURASI GLOBAL & SISTEM UTAMA
   Berisi: ID Database, ID Folder, Login, & Routing Halaman
   ====================================================================== */

// 1. DATABASE CONFIG (Digunakan oleh semua file .gs lainnya)
const SPREADSHEET_IDS = {
  USER_DB: "1wiDKez4rL5UYnpP2-OZjYowvmt1nRx-fIMy9trJlhBA",
  SIABA_KONFIG_DB: "177ZPhTuD5lXBDdAWWVpG6bfq6Lz0MDHNvvuwkQFKVYk",
  SHEET_USER_NAME: "Data User",
  SK_DATA_DB: "1AmvOJAhOfdx09eT54x62flWzBZ1xNQ8Sy5lzvT9zJA4", // ID Database SK
  SK_DATA: "1AmvOJAhOfdx09eT54x62flWzBZ1xNQ8Sy5lzvT9zJA4", // Alias
  
  // ID Lainnya
  DROPDOWN_DATA: "1wiDKez4rL5UYnpP2-OZjYowvmt1nRx-fIMy9trJlhBA", 
  PAUD_DATA: "1an0oQQPdMh6wrUJIAzTGYk3DKFvYprK5SU7RmRXjIgs",
  LAPBUL_PAUD_DB: "1an0oQQPdMh6wrUJIAzTGYk3DKFvYprK5SU7RmRXjIgs", // Alias
  SD_DATA: "1u4tNL3uqt5xHITXYwHnytK6Kul9Siam-vNYuzmdZB4s",
  LAPBUL_SD_DB: "1u4tNL3uqt5xHITXYwHnytK6Kul9Siam-vNYuzmdZB4s", // Alias
  LAPBUL_GABUNGAN: "1aKEIkhKApmONrCg-QQbMhXyeGDJBjCZrhR-fvXZFtJU",
  PTK_PAUD_DB: "1XetGkBymmN2NZQlXpzZ2MQyG0nhhZ0sXEPcNsLffhEU",
  PTK_SD_DB: "1t0-Lmy0YD_GxHzimFWJGh5R5x6RhGL13uqKeVwWoCYE",
  PTK_DB: "1t0-Lmy0YD_GxHzimFWJGh5R5x6RhGL13uqKeVwWoCYE", // Alias
  DATA_SEKOLAH: "1qeOYVfqFQdoTpysy55UIdKwAJv3VHo4df3g6u6m72Bs",   
  EFILE_DB: "1HzE0EEfIJBTX39oxJpoRDgP04aD9fY-zi2Dln7FbFPQ", // Database E-File
  FORM_OPTIONS_DB: "1prqqKQBYzkCNFmuzblNAZE41ag9rZTCiY2a0WvZCTvU",
  SIABA_DB: "1sfbvyIZurU04gictep8hI-NnvicGs0wrDqANssVXt6o",
  ARSIP_SIABA_DB: "1sMLUihDFeHufn5kWFG9Sj0G8xSHHOUi8usoeL4EgjqU",
  SIABA_TA_PA: "1tQsQY1-Ny1ie66GOZPTLtvZ7BiYCgFdNrX-AVGCtaHA",
  SIABA_SALAH_DB: "1TZGrMiTuyvh2Xbo44RhJuWlQnOC5LzClsgIoNKtRFkY",
  SIABA_LUPA_DB: "160IjN8aiDAgDYXjgDLStS4nCZLKn3Ny-dq3BOFAfDrU",
  SIABA_DINAS_DB: "1I_2yUFGXnBJTCSW6oaT3D482YCs8TIRkKgQVBbvpa1M",
  SIABA_CUTI_DB: "1UYG80gGxuC19ieaVBzJaUV8bhlS2q5gExr0-Yl7upKo",
  SIABA_REKAP_HELPER: "1wiDKez4rL5UYnpP2-OZjYowvmt1nRx-fIMy9trJlhBA",
  SIABA_SKP_SOURCE: "1ReJt2qoDE2f_8LeR8DXJbROB9EAHK8qP2kYp-ZZ3V9w", 
  SIABA_SKP_DB: "1T-AQ0jYJ_jXYEPxzu_KZauOlRTTforVtFEZ_1UrWHwk",
  SIABA_PNS_DB: "1wiDKez4rL5UYnpP2-OZjYowvmt1nRx-fIMy9trJlhBA",
  SIABA_PAK_DB: "1mAXwf7cHaOqIj2uf51Fup5tyyBzijTeIxVS8uO1E4dM",
  SIABA_LOOKUP_DB: "1wiDKez4rL5UYnpP2-OZjYowvmt1nRx-fIMy9trJlhBA",
  TATA_NASKAH_DINAS_DB: "1yvRXr-tyWv42nJfJLedELp-_R_WEo5gDxwCRIQTUVtk",
  TPG_PERBAIKAN_DB: "1ABwt8Uy5ghb8y5FaZREQFVgWEjqpUK5Nz4UqAuJCVW8",
  ADM_SEKOLAH_DB: "1Qdrk7-FLCz7VSHMF08Lw4CynqeGbrAHJkCT9iAZ0PJY",
  ADM_PTK_DB: "1upUTFyD97ylynU1ekUQ9VVJphTrh-kfSvu89dwqEPUw",
  ADUAN_DB: "1P9ZMeR5J2X7HWty9uli0htnh957Rq-aqlM8_KywEH00",
  ADM_MURID_DB: "1gmH7vZ27eIO4XovlkPFpAKTsCQWcRYGAzW_89-6UO8w",
  SERAGAM_GRATIS_DB: "1o_883fpui4Yow4Rz5DiwDciBxQo5SJIz23iimaBOn80",
  SIABA_LOKASI_UPACARA_DB: "1xEwfMDAuTZiEcEglJWfHYiG89mpstSRmoaracj_tgVs",
  PPPK_PW_DB: "1uIcRgqDbozFoI6_Lf24Ijlq0QbrQFwmcLTMYRzqTNrg",
  EMADING_DB: "1OUIfYXgcI3aK6bz4woyQohG26cKJMK-KikLBr13Tbwk",
  KOMBEL_DB: "1YhanZZ_AGcxh1_tH_EJuvX0R2Hq6Dn9L7-cq9HWyAfI", // Database Komunitas Belajar
  KEMITRAAN_DB: "1b0yyl-PuZPX1z7oi_OyLu8aX6_-Ke_Ch6c9TwICBJHU", // Database Kemitraan & Kerja Sama

  // DATABASE TERPUSAT BARU (FASE 1+)
  SIKS_DB_MASTER: "1o_CpA5GbOI0IYuE9gscSEpk7eEUIeg-wJ_dl6vR_VqU",
  SIKS_DB_SIABA: "1WmQMlHWk-H5lr5fDvK_WhT7UtW7iGj4NnzrU1waYj5U",
  SIKS_DB_LAYANAN: "1D_i4CH23wtXWWS9jhtKDRxeQkebqsw8jGT4Lqi_120U",
};

// Saklar (Feature Flag) Cutover Fase 4: ubah ke `true` saat siap mengarahkan Login ke SIKS_DB_MASTER
const USE_CENTRAL_USERS_DB = true;
const USE_CENTRAL_PTK_DB = true;
const USE_CENTRAL_SIABA_DB = true;
const USE_CENTRAL_LAYANAN_DB = true;

// 2. FOLDER CONFIG (Digunakan oleh semua file .gs lainnya)
const FOLDER_CONFIG = {
  MAIN_SK: "1GwIow8B4O1OWoq3nhpzDbMO53LXJJUKs", // Folder Utama SK
  TRASH_SK: "1OB2Mxa_zvpYl7Vru9NEddYmBlU5SfYHL", // Folder Sampah SK
  
  // Folder Lainnya
  LAPBUL_KB: "18CxRT-eledBGRtHW1lFd2AZ8Bub6q5ra",
  LAPBUL_TK: "1WUNz_BSFmcwRVlrG67D2afm9oJ-bVI9H",
  LAPBUL_SD: "1I8DRQYpBbTt1mJwtD1WXVD6UK51TC8El",
  SIABA_LUPA: "10kwGuGfwO5uFreEt7zBJZUaDx1fUSXo9",
  SIABA_DINAS: "1uPeOU7F_mgjZVyOLSsj-3LXGdq9rmmWl",
  SIABA_CUTI_DOCS: "1fAmqJXpmGIfEHoUeVm4LjnWvnwVwOfNM",
  SIABA_REKAP_ARCHIVE: "1MoGuseJNrOIMnkZNoqkKcK282jZpUkAm",
  SIABA_SKP_DOCS: "1DGYC8AtJFCpCZ0ou2ae9-5fc2-bWl20G",
  SIABA_PAK_DOCS: "1cvn-pOufs-OIbFQfqhmxc3fcmFuox4Sc",
  SIABA_ARSIP_ROOT: "1D0rwRT_tIj9QZTPPG3cRk4NRcbhMzDHm",
  EFILE_DOCS: "1BUHkoCanHu24ApTnfwhbBCgOEFxBAmAo", // Folder E-File Documents
  TPG_PERBAIKAN_DOCS: "1BEcqcHJ9Vp3u3OfbFsxSebFzgO6BZKh1",
  ADM_SEKOLAH_DOCS: "1BgEoySj3Y52BReV8LMi6T58A9SkE8jBE",
  ADM_PTK_DOCS: "1oAHVo-cX9SyglDZtF2fiQWArBZr-PygB",
  ADUAN_DOCS: "1NaSpDrIl9dgG0pJrcPYL-50QQ9RGqkSz",
  ADM_MURID_SPMB_DOCS: "1l3ZGP4_uXoSB040kxBYdpPQLBuP8HjDj",
  ADM_MURID_IJAZAH_DOCS: "1MZNgZ3rS_c70z0H0eFbyuLEsbxtVZTsO",
  ADM_MURID_TRANSKRIP_DOCS: "1Pc-CiwiA3itXhujCIpivkb4xL6gO_anc",
  ARSIP_IJAZAH_DOCS: "1m5nawYGlFGrgVW61QJxywmXow1vVkEub",
  ARSIP_TRANSKRIP_DOCS: "1rqHvgwpm0--4UfGrkSciGnWSsJG5FTCH",
  ARSIP_TKA_DOCS: "1esyKVqKarT7OMX30_4UNPbuGA8axto6-",
  SERAGAM_BA_DOCS: "1qHsve9vlbrgBo40PhqgTCF2TWqbr_Cjw",
  SERAGAM_DOKUMENTASI_DOCS: "1k7RpcKk9wkZepwBfRePlZVtfHdq3-OC0",
  SERAGAM_LAPORAN_DOCS: "1os1lZK5Nf4AgnP8ZxzT_9nJxDfFb0LAd",
  SERAGAM_LAPORAN_PENYERAHAN_DOCS: "1S0VtdV7X7qvIqrRSkrW0q9FG3Z6b2BiB",
  SERAGAM_DOKUMENTASI_PENYERAHAN_DOCS: "1ZWHb-7x1jZMjN5jFyB9rSRH_Kil3IttZ",
  PPPK_PW_DOCS: "1u5tjw-muhroXrPGwlDyQvPmzAhviRpYT",
  PPPK_PW_EMETERAI: "1DttLjGkQxQhB8BgM1wOYTPhEh2NYY6ln",
  EMADING_DOCS: "1bo3ni66ZZ7ybAgzVT8oMhkg0MXKOb9Dq",
  KOMBEL_DOCS: "1qqKITNC5i82yNJoaOu05R0CpRtRt2oCi", // Folder Dokumen Komunitas Belajar
  KEMITRAAN_DOCS: "1LXzQEa54X0BeE15fX2F9VcXKrAr1Zmnp", // Folder Dokumen Kemitraan & Kerja Sama
};

// ==========================================
// 2. CORE WEB APP (DoGet & Routing)
// ==========================================
function doGet(e) {
  var template = HtmlService.createTemplateFromFile('index');
  return template.evaluate()
      .setTitle('SIKS - REBORN')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getScriptUrl() {
  return ScriptApp.getService().getUrl();
}

// Routing Halaman (KEMBALI KE NAMA ASLI 'getHalaman')
function getHalaman(namaFile) {
  try {
    const prefix = "page_";
    var targetFile = namaFile;
    if (String(namaFile).indexOf("kombel_info_") === 0) {
      targetFile = "kombel_info";
    }
    const realName = targetFile.startsWith(prefix) ? targetFile : prefix + targetFile;
    return HtmlService.createTemplateFromFile(realName).evaluate().getContent();
  } catch (err) {
    return '<div class="alert alert-danger p-3">Halaman <b>' + namaFile + '</b> belum dibuat atau nama file salah.</div>';
  }
}

// ==========================================
// UTILITIES & SECURITY FUNCTIONS
// ==========================================

// Fungsi untuk hash password (SHA-256 dengan salt)
function hashPassword(password) {
  const salt = "SIKS_SALT_2024";
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password + salt)
    .map(function(byte) { return ('0' + (byte & 0xFF).toString(16)).slice(-2); })
    .join('');
}

/** Normalisasi nilai password dari sel Sheet (trim, buang apostrof pembuka). */
function normalizeStoredPassword(stored) {
  return String(stored || "").trim().replace(/^'/, "");
}

/** Deteksi password yang sudah di-hash SHA-256 (64 karakter hex). */
function isPasswordHashed(stored) {
  return /^[a-f0-9]{64}$/i.test(normalizeStoredPassword(stored));
}

/**
 * Verifikasi login: cocokkan dengan format di sheet (plain ATAU hash).
 * Jangan hapus cabang plain-text sebelum semua baris di sheet sudah hash.
 */
function verifyPassword(inputPassword, storedRaw) {
  var stored = normalizeStoredPassword(storedRaw);
  if (!stored) return false;
  var input = String(inputPassword).trim();
  if (isPasswordHashed(stored)) {
    return hashPassword(input) === stored.toLowerCase();
  }
  return input === stored;
}

/** Simpan password baru ke sheet: selalu hash (kecuali sudah berupa hash valid). */
function preparePasswordForStorage(plainPassword) {
  var p = normalizeStoredPassword(plainPassword);
  if (!p) return "";
  if (isPasswordHashed(p)) return p.toLowerCase();
  return hashPassword(p);
}

/**
 * Setelah login sukses dengan password plain di sheet, tulis hash ke kolom B
 * (migrasi malas — user tidak perlu reset password).
 */
function upgradePasswordHashIfPlain(sheetUser, rowIndex, inputPassword, storedRaw) {
  try {
    var stored = normalizeStoredPassword(storedRaw);
    if (isPasswordHashed(stored)) return;
    if (String(inputPassword).trim() !== stored) return;
    sheetUser.getRange(rowIndex, 2).setValue(hashPassword(inputPassword));
  } catch (e) {
    Logger.log("upgradePasswordHashIfPlain: " + e.message);
  }
}

/**
 * Migrasi batch plain-text → hash (jalankan sekali dari editor script sebagai Admin).
 * @param {boolean} dryRun true = hanya log, tidak menulis sheet
 * @return {Object} ringkasan { updated, skipped, dryRun }
 */
function migrateAllPasswordsToHash(dryRun) {
  dryRun = dryRun !== false;
  var sheet = getSheet("USER_DB", SPREADSHEET_IDS.SHEET_USER_NAME);
  var data = sheet.getDataRange().getValues();
  var updated = 0;
  var skipped = 0;
  for (var i = 1; i < data.length; i++) {
    var user = String(data[i][0] || "").trim();
    if (!user) { skipped++; continue; }
    var stored = normalizeStoredPassword(data[i][1]);
    if (!stored || isPasswordHashed(stored)) { skipped++; continue; }
    if (!dryRun) {
      sheet.getRange(i + 1, 2).setValue(hashPassword(stored));
    }
    updated++;
  }
  if (!dryRun) SpreadsheetApp.flush();
  return { dryRun: dryRun, updated: updated, skipped: skipped };
}

// Fungsi untuk validasi input
function validateInput(input, type) {
  if (!input) return false;

  switch(type) {
    case 'username':
      return String(input).trim().length >= 3;
    case 'password':
      return String(input).trim().length >= 1; // Batasan 6 karakter telah dihapus
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(input));
    default:
      return String(input).trim().length > 0;
  }
}

// Fungsi untuk sanitasi input
function sanitizeInput(input, type) {
  const cleaned = String(input).trim();
  switch(type) {
    case 'filename':
      return cleaned.replace(/[^a-zA-Z0-9._-]/g, '_');
    case 'text':
      return cleaned.substring(0, 255);
    default:
      return cleaned;
  }
}

// Alias untuk loadPage (jaga-jaga jika ada script lain yang memanggil)
function loadPage(namaFile) { return getHalaman(namaFile); }

// ==========================================
// 3. AUTH SYSTEM (MANUAL LOGIN)
// ==========================================

// A. PROSES CEK PASSWORD (SAAT TOMBOL LOGIN DITEKAN)
function processLogin(formObj) {
  try {
    var inputUser = "";
    var inputPass = "";
    
    if (typeof formObj === 'object' && formObj.username) {
      inputUser = String(formObj.username).trim();
      inputPass = String(formObj.password).trim();
    } else {
      inputUser = String(arguments[0]).trim();
      inputPass = String(arguments[1]).trim();
    }

    // Validasi input
    if (!validateInput(inputUser, 'username') || !validateInput(inputPass, 'password')) {
      return { status: 'error', message: 'Username minimal 3 karakter dan password tidak boleh kosong.' };
    }

    var sheet = USE_CENTRAL_USERS_DB
      ? SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER).getSheetByName("tbl_users")
      : getSheet("USER_DB", SPREADSHEET_IDS.SHEET_USER_NAME);
    var data = sheet.getDataRange().getValues();

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      // Kolom A=Username, B=Password Biasa, C=Nama Lengkap, D=Role, E=Foto/Unit
      var storedPass = String(row[1]).trim();
      if (String(row[0]).trim().toLowerCase() === inputUser.toLowerCase() &&
          verifyPassword(inputPass, storedPass)) {

        upgradePasswordHashIfPlain(sheet, i + 1, inputPass, storedPass);

        var realName = String(row[2] || "").trim(); // Nama dari Excel
        
        // JIKA NAMA KOSONG DI EXCEL, PAKAI USERNAME AGAR TIDAK ERROR
        if (!realName || realName === "") realName = String(row[0] || "").trim();

        var userObj = {
          username: String(row[0] || "").trim(),
          nama_lengkap: realName,
          nama: realName,
          role: String(row[3] || "").trim(),
          photo: row[4] ? String(row[4]).trim() : "",
          unit: row[5] ? String(row[5]).trim() : "",
          isLoggedIn: true,
          aksesMenu: getAksesMenuUser(row[0]) // Sertakan whitelist hak akses
        };
        
        return { 
          status: 'success', 
          message: 'Login Berhasil',
          userData: userObj 
        };
      }
    }
    return { status: 'error', message: 'Username atau Password Salah.' };
  } catch (e) {
    Logger.log('Login error: ' + e.message);
    return { status: 'error', message: 'Terjadi kesalahan sistem. Silakan coba lagi.' };
  }
}


function processLogout() {
  return { status: 'success' };
}

// ==========================================
// 4. MANAJEMEN USER & HAK AKSES
// ==========================================

function getHakAksesSheet_() {
  var ss = typeof getMasterSpreadsheet_ === "function"
    ? getMasterSpreadsheet_()
    : SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var sheet = ss.getSheetByName("tbl_hak_akses");
  if (!sheet) {
    sheet = ss.insertSheet("tbl_hak_akses");
    sheet.getRange(1, 1, 1, 3).setValues([["Username", "Menu_Diizinkan", "Diperbarui"]]).setFontWeight("bold");
    try {
      var oldSheet = getSheet("USER_DB", "Hak_Akses");
      if (oldSheet && oldSheet.getLastRow() >= 2) {
        var oldData = oldSheet.getRange(2, 1, oldSheet.getLastRow() - 1, 3).getValues();
        if (oldData.length > 0) {
          sheet.getRange(2, 1, oldData.length, 3).setValues(oldData);
        }
      }
    } catch (eMig) { Logger.log("Auto-seed tbl_hak_akses warning: " + eMig.message); }
  }
  return sheet;
}

function getSettingSheet_() {
  var ss = typeof getMasterSpreadsheet_ === "function"
    ? getMasterSpreadsheet_()
    : SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var sheet = ss.getSheetByName("tbl_setting");
  if (!sheet) {
    sheet = ss.insertSheet("tbl_setting");
    var seeded = false;
    try {
      var oldSheet = getSheet("USER_DB", "SETTING");
      if (oldSheet && oldSheet.getLastRow() >= 1) {
        var oldData = oldSheet.getDataRange().getValues();
        if (oldData.length > 0 && oldData[0].length > 0) {
          sheet.getRange(1, 1, oldData.length, oldData[0].length).setValues(oldData);
          seeded = true;
        }
      }
    } catch (eMig) { Logger.log("Auto-seed tbl_setting warning: " + eMig.message); }
    if (!seeded) {
      sheet.getRange("A1:B2").setValues([["PENGUMUMAN_TEXT", ""], ["PENGUMUMAN_AKTIF", "1"]]);
    }
  }
  return sheet;
}

function initSheetHakAkses() {
  try {
    return !!getHakAksesSheet_();
  } catch (e) { return false; }
}

function getAksesMenuUser(username) {
  try {
    var sheet = getHakAksesSheet_();
    if (!sheet) return [];
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(username).trim()) {
        var raw = String(data[i][1] || "").trim();
        return raw ? JSON.parse(raw) : [];
      }
    }
    return [];
  } catch (e) { return []; }
}

function getDaftarUser() {
  try {
    var sheet = USE_CENTRAL_USERS_DB
      ? SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER).getSheetByName("tbl_users")
      : getSheet("USER_DB", SPREADSHEET_IDS.SHEET_USER_NAME);
    if (!sheet) return JSON.stringify([]);
    var data = sheet.getDataRange().getValues();
    var result = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[0] || String(row[0]).trim() === "") continue;
      result.push({
        username: String(row[0]).trim(),
        nama: String(row[2] || row[0]).trim(),
        role: String(row[3] || "user").trim(),
        unit: String(row[5] || "").trim()
      });
    }
    return JSON.stringify(result);
  } catch (e) { return JSON.stringify({ error: e.message }); }
}

function getDetailUser(username) {
  try {
    if (typeof USE_CENTRAL_USERS_DB !== "undefined" && USE_CENTRAL_USERS_DB && typeof getMasterUserByUsername === "function") {
      var u = getMasterUserByUsername(username);
      if (u) {
        var pw = String(u.password_hash || "").trim();
        return JSON.stringify({
          username: String(u.username || "").trim(),
          password: "",
          passwordIsHashed: isPasswordHashed(pw),
          nama: String(u.nama_lengkap || "").trim(),
          role: String(u.role || "user").trim(),
          photo: "",
          unit: String(u.npsn || "").trim(),
          aksesMenu: getAksesMenuUser(username)
        });
      }
    }
    var sheetUser = getSheet("USER_DB", SPREADSHEET_IDS.SHEET_USER_NAME);
    var data = sheetUser.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(username).trim()) {
        return JSON.stringify({
          username: String(data[i][0]).trim(),
          password: "",
          passwordIsHashed: isPasswordHashed(data[i][1]),
          nama: String(data[i][2] || "").trim(),
          role: String(data[i][3] || "user").trim(),
          photo: String(data[i][4] || "").trim(),
          unit: String(data[i][5] || "").trim(),
          aksesMenu: getAksesMenuUser(username)
        });
      }
    }
    return JSON.stringify({ error: "User tidak ditemukan." });
  } catch (e) { return JSON.stringify({ error: e.message }); }
}

function simpanUser(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheetUser = getSheet("USER_DB", SPREADSHEET_IDS.SHEET_USER_NAME);
    var data = sheetUser.getDataRange().getValues();
    var username = String(payload.username || "").trim();
    if (!username) return JSON.stringify({ error: "Username tidak boleh kosong." });

    var existingRow = -1;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === username) { existingRow = i + 1; break; }
    }

    var passRaw = String(payload.password || "").trim();
    var keepExisting = payload.keepPassword === true ||
      passRaw === "__KEEP_EXISTING__" ||
      (existingRow > 0 && !passRaw);

    var passwordCol;
    if (keepExisting && existingRow > 0) {
      passwordCol = normalizeStoredPassword(data[existingRow - 1][1]);
      if (isPasswordHashed(passwordCol)) {
        passwordCol = passwordCol.toLowerCase();
      }
    } else if (!passRaw && existingRow < 0) {
      return JSON.stringify({ error: "Password wajib diisi untuk user baru." });
    } else {
      passwordCol = preparePasswordForStorage(passRaw);
    }

    var rowData = [
      username,
      passwordCol,
      String(payload.nama || username).trim(),
      String(payload.role || "user").trim(),
      String(payload.photo || "").trim(),
      String(payload.unit || "").trim()
    ];

    if (existingRow > 0) {
      sheetUser.getRange(existingRow, 1, 1, 6).setValues([rowData]);
    } else {
      sheetUser.appendRow(rowData);
    }

    // Sinkronkan ke SIKS_DB_MASTER (tbl_users)
    try {
      var tblUsers = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER).getSheetByName("tbl_users");
      if (tblUsers) {
        var uData = tblUsers.getDataRange().getValues();
        var uRow = -1;
        for (var ui = 1; ui < uData.length; ui++) {
          if (String(uData[ui][0]).trim() === username) { uRow = ui + 1; break; }
        }
        var nowIso = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
        var masterRow = [username, passwordCol, String(payload.nama || "").trim(), String(payload.role || "user").trim(), String(payload.unit || "").trim(), "", "Aktif", nowIso];
        if (uRow > 0) {
          tblUsers.getRange(uRow, 1, 1, 8).setValues([masterRow]);
        } else {
          tblUsers.appendRow(masterRow);
        }
      }
    } catch (eSync) {
      Logger.log("simpanUser sync tbl_users warning: " + eSync.message);
    }

    // Simpan hak akses jika disertakan
    if (payload.aksesMenu !== undefined) {
      simpanAksesMenuUser(username, payload.aksesMenu);
    }

    SpreadsheetApp.flush();
    return JSON.stringify({ status: "Sukses" });
  } catch (e) {
    return JSON.stringify({ error: e.message });
  } finally { lock.releaseLock(); }
}

function simpanAksesMenuUser(username, arrayMenu) {
  try {
    var sheet = getHakAksesSheet_();
    var data = sheet.getDataRange().getValues();
    var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm");
    var jsonMenu = JSON.stringify(arrayMenu || []);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(username).trim()) {
        sheet.getRange(i + 1, 2, 1, 2).setValues([[jsonMenu, now]]);
        return;
      }
    }
    sheet.appendRow([username, jsonMenu, now]);
  } catch (e) { Logger.log("simpanAksesMenuUser error: " + e.message); }
}

function hapusUser(username) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (!username || String(username).trim() === "") return JSON.stringify({ error: "Username kosong." });
    var ss = getDB("USER_DB");
    
    // Hapus dari Data User
    var sheetUser = ss.getSheetByName(SPREADSHEET_IDS.SHEET_USER_NAME);
    var data = sheetUser.getDataRange().getValues();
    for (var i = data.length - 1; i >= 1; i--) {
      if (String(data[i][0]).trim() === String(username).trim()) {
        sheetUser.deleteRow(i + 1); break;
      }
    }
    // Hapus dari tbl_hak_akses (SIKS_DB_MASTER)
    try {
      var sheetAksesCentral = getHakAksesSheet_();
      if (sheetAksesCentral) {
        var dataAksesC = sheetAksesCentral.getDataRange().getValues();
        for (var jc = dataAksesC.length - 1; jc >= 1; jc--) {
          if (String(dataAksesC[jc][0]).trim() === String(username).trim()) {
            sheetAksesCentral.deleteRow(jc + 1); break;
          }
        }
      }
    } catch (eHakDel) {}
    // Hapus dari Hak_Akses (USER_DB lama jika ada)
    var sheetAkses = ss.getSheetByName("Hak_Akses");
    if (sheetAkses) {
      var dataAkses = sheetAkses.getDataRange().getValues();
      for (var j = dataAkses.length - 1; j >= 1; j--) {
        if (String(dataAkses[j][0]).trim() === String(username).trim()) {
          sheetAkses.deleteRow(j + 1); break;
        }
      }
    }
    // Hapus dari tbl_users (SIKS_DB_MASTER)
    try {
      var tblUsers = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER).getSheetByName("tbl_users");
      if (tblUsers) {
        var uData = tblUsers.getDataRange().getValues();
        for (var ui = uData.length - 1; ui >= 1; ui--) {
          if (String(uData[ui][0]).trim() === String(username).trim()) {
            tblUsers.deleteRow(ui + 1); break;
          }
        }
      }
    } catch (eSyncDel) {
      Logger.log("hapusUser sync tbl_users warning: " + eSyncDel.message);
    }
    SpreadsheetApp.flush();
    return JSON.stringify({ status: "Sukses" });
  } catch (e) {
    return JSON.stringify({ error: e.message });
  } finally { lock.releaseLock(); }
}

// ==========================================
// DEBUG FUNCTION (HAPUS SETELAH SELESAI)
// ==========================================
function debugLogAccess() {
  try {
    var ss = getDB("USER_DB");
    var sheetLog = ss.getSheetByName("LOG_ACCESS");
    if (!sheetLog) return JSON.stringify({ error: "Sheet LOG_ACCESS tidak ada" });
    
    var lastRow = sheetLog.getLastRow();
    if (lastRow < 2) return JSON.stringify({ error: "Sheet LOG_ACCESS kosong" });
    
    var logs = sheetLog.getRange(2, 1, lastRow - 1, 7).getValues();
    var now = new Date();
    var todayStr = Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM-dd");
    var currentMonth = Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM");
    var currentWeek = Utilities.formatDate(now, "Asia/Jakarta", "w");
    
    var totalRows = logs.length;
    var parsedDates = 0;
    var matchMonth = 0;
    var matchWeek = 0;
    var matchToday = 0;
    var sdCount = 0;
    var paudCount = 0;
    var skippedInvalidDate = 0;
    var skippedNotUnit = 0;
    
    var samples = [];
    
    for (var i = 0; i < logs.length; i++) {
      var row = logs[i];
      var rawTime = row[0];
      
      var rowDate;
      if (rawTime instanceof Date) {
        rowDate = rawTime;
      } else {
        var str = String(rawTime || "");
        var parts = str.split(' ');
        var dateParts = parts[0].split('/');
        if (dateParts.length === 3) {
          var timeParts = parts[1] ? parts[1].split(':') : [0, 0, 0];
          rowDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0], timeParts[0] || 0, timeParts[1] || 0, timeParts[2] || 0);
        } else {
          rowDate = new Date(str);
        }
      }
      
      if (!rowDate || isNaN(rowDate.getTime())) {
        skippedInvalidDate++;
        continue;
      }
      
      parsedDates++;
      
      var rowTimeStr = Utilities.formatDate(rowDate, "Asia/Jakarta", "yyyy-MM-dd");
      var rowMonth = Utilities.formatDate(rowDate, "Asia/Jakarta", "yyyy-MM");
      var rowUnit = String(row[6] || "").toUpperCase();
      
      if (!rowUnit || rowUnit === "LAINNYA") {
        var rowName = String(row[3] || "").toUpperCase();
        if (rowName.includes("SD")) rowUnit = "SD";
        else if (rowName.includes("PAUD") || rowName.includes("TK") || rowName.includes("KB")) rowUnit = "PAUD";
      }
      
      var isSD = (rowUnit === "SD");
      var isPAUD = (rowUnit === "PAUD");
      
      if (!isSD && !isPAUD) {
        skippedNotUnit++;
        continue;
      }
      
      if (isSD) sdCount++;
      if (isPAUD) paudCount++;
      
      if (rowMonth === currentMonth) {
        matchMonth++;
      }
      var rowWeek = Utilities.formatDate(rowDate, "Asia/Jakarta", "w");
      if (rowWeek === currentWeek && rowMonth === currentMonth) {
        matchWeek++;
      }
      if (rowTimeStr === todayStr) {
        matchToday++;
      }
      
      // Simpan 3 baris terakhir yang COCOK sebagai sampel
      if (samples.length < 3 && rowMonth === currentMonth) {
        samples.push({
          idx: i + 2,
          rawTime: rawTime instanceof Date ? rawTime.toString() : rawTime,
          parsedTime: rowTimeStr,
          rowUnit: rowUnit,
          rowName: row[3],
          rowRole: row[4]
        });
      }
    }
    
    var sheetLama = ss.getSheetByName("LOG_ACCESS_LAMA");
    var lamaRow = sheetLama ? sheetLama.getLastRow() : 0;
    
    return JSON.stringify({
      target_today: todayStr,
      target_month: currentMonth,
      target_week: currentWeek,
      total_rows: totalRows,
      lama_rows: lamaRow,
      parsed_dates: parsedDates,
      skipped_invalid_date: skippedInvalidDate,
      skipped_not_unit: skippedNotUnit,
      sd_total_matched: sdCount,
      paud_total_matched: paudCount,
      match_month: matchMonth,
      match_week: matchWeek,
      match_today: matchToday,
      samples: samples
    });
  } catch(e) {
    return JSON.stringify({ error: e.toString() });
  }
}

// Fungsi satu kali untuk reset LAST_LOG_MONTH ke bulan berjalan
// (Panggil sekali dari Apps Script Editor jika log stuck)
function resetLogMonth() {
  var props = PropertiesService.getScriptProperties();
  var now = new Date();
  var blnOnly = Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM");
  props.setProperty('LAST_LOG_MONTH', blnOnly);
  console.log("LAST_LOG_MONTH reset ke: " + blnOnly);
}

// ==========================================
// 5. VISITOR COUNTER & SETTING
// ==========================================
function getVisitorStats() {
  var props = PropertiesService.getScriptProperties();
  var onlineSD = Number(props.getProperty('ONLINE_COUNT_SD')) || 0;
  var onlinePAUD = Number(props.getProperty('ONLINE_COUNT_PAUD')) || 0;

  var stats = {
    sd_month: 0,
    paud_month: 0,
    sd_week: 0,
    paud_week: 0,
    sd_today: 0,
    paud_today: 0,
    online_sd: onlineSD,
    online_paud: onlinePAUD,
    users: 0,
    info: "Selamat Datang di SIKS-REBORN"
  };

  try {
    var cache = CacheService.getScriptCache();
    var cachedStats = cache.get("visitor_stats_cache_v4");
    if (cachedStats != null) {
      var parsed = JSON.parse(cachedStats);
      // Timpa dengan data online terbaru karena realtime
      parsed.online_sd = onlineSD;
      parsed.online_paud = onlinePAUD;
      return parsed;
    }

    var ss = getDB("USER_DB");

    // Hitung User Terdaftar
    var sheetUser = (typeof USE_CENTRAL_USERS_DB !== "undefined" && USE_CENTRAL_USERS_DB && typeof getMasterSpreadsheet_ === "function")
      ? getMasterSpreadsheet_().getSheetByName("tbl_users")
      : ss.getSheetByName(SPREADSHEET_IDS.SHEET_USER_NAME);
    if(sheetUser) stats.users = sheetUser.getLastRow() - 1;
    
    // Ambil Running Text dari tbl_setting (SIKS_DB_MASTER)
    var sheetSetting = getSettingSheet_();
    if (sheetSetting) stats.info = sheetSetting.getRange("B1").getValue();

    // Hitung Kunjungan dari LOG_ACCESS
    var sheetLog = ss.getSheetByName("LOG_ACCESS");
    if (sheetLog && sheetLog.getLastRow() > 1) {
      var logs = sheetLog.getRange(2, 1, sheetLog.getLastRow() - 1, 7).getValues();
      var now = new Date();
      var todayStr = Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM-dd");
      var currentMonth = Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM");
      var currentWeek = Utilities.formatDate(now, "Asia/Jakarta", "w");

      for (var i = 0; i < logs.length; i++) {
        var row = logs[i];
        
        // Parse tanggal secara aman baik berupa Date object maupun string "dd/MM/yyyy HH:mm:ss"
        var rowDate;
        if (row[0] instanceof Date) {
          rowDate = row[0];
        } else {
          var str = String(row[0] || "");
          var parts = str.split(' ');
          var dateParts = parts[0].split('/');
          if (dateParts.length === 3) {
            var timeParts = parts[1] ? parts[1].split(':') : [0, 0, 0];
            rowDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0], timeParts[0] || 0, timeParts[1] || 0, timeParts[2] || 0);
          } else {
            rowDate = new Date(str);
          }
        }

        if (!rowDate || isNaN(rowDate.getTime())) continue;

        var rowTimeStr = Utilities.formatDate(rowDate, "Asia/Jakarta", "yyyy-MM-dd");
        var rowMonth = Utilities.formatDate(rowDate, "Asia/Jakarta", "yyyy-MM");
        var rowUnit = String(row[6] || "").toUpperCase(); // Unit di kolom G
        
        // Fallback untuk log lama yang belum punya kolom G
        if (!rowUnit || rowUnit === "LAINNYA") {
          var rowName = String(row[3] || "").toUpperCase();
          if (rowName.includes("SD")) rowUnit = "SD";
          else if (rowName.includes("PAUD") || rowName.includes("TK") || rowName.includes("KB")) rowUnit = "PAUD";
        }

        // Skip jika bukan unit yang dicari
        var isSD = (rowUnit === "SD");
        var isPAUD = (rowUnit === "PAUD");
        if (!isSD && !isPAUD) continue;

        // 1. Hitung Bulanan (Bulan ini)
        if (rowMonth === currentMonth) {
          if (isSD) stats.sd_month++;
          if (isPAUD) stats.paud_month++;
        }

        // 2. Hitung Mingguan (Minggu ini)
        var rowWeek = Utilities.formatDate(rowDate, "Asia/Jakarta", "w");
        if (rowWeek === currentWeek && rowMonth === currentMonth) {
          if (isSD) stats.sd_week++;
          if (isPAUD) stats.paud_week++;
        }

        // 3. Hitung Harian (Hari ini)
        if (rowTimeStr === todayStr) {
          if (isSD) stats.sd_today++;
          if (isPAUD) stats.paud_today++;
        }
      }
    }
    
    // Simpan ke cache selama 5 menit (300 detik)
    cache.put("visitor_stats_cache_v4", JSON.stringify(stats), 300);
  } catch (e) {
    stats.info = "Maintenance Mode";
    console.log("Error getVisitorStats: " + e.message);
  }

  return stats;
}

function saveRunningText(textBaru, statusAktif) {
  try {
    var sheet = getSettingSheet_();
    sheet.getRange("A1").setValue("PENGUMUMAN_TEXT");
    sheet.getRange("B1").setValue(textBaru || "");
    
    // Status aktif: '1' (aktif) atau '0' (tidak aktif)
    var aktifVal = (statusAktif === true || statusAktif === '1' || statusAktif === 1 || statusAktif === 'true') ? '1' : '0';
    sheet.getRange("A2").setValue("PENGUMUMAN_AKTIF");
    sheet.getRange("B2").setValue(aktifVal);
    
    // Hapus cache pengumuman agar langsung ter-refresh
    var cache = CacheService.getScriptCache();
    cache.remove("visitor_stats_cache");
    cache.remove("pengumuman_text_cache");
    cache.remove("pengumuman_setting_cache");
    
    return { status: 'success', message: 'Konfigurasi Informasi & Pengumuman berhasil disimpan!' };
  } catch (e) {
    return { status: 'error', message: 'Gagal: ' + e.message };
  }
}

// Untuk memuat halaman Setting di Sidebar
function loadPageSetting() {
  return HtmlService.createTemplateFromFile('page_setting').evaluate().getContent();
}

// Fungsi ringan khusus untuk memuat data pengumuman beserta status aktifnya (Untuk halaman Pengaturan)
function getPengumumanSetting() {
  try {
    var cache = CacheService.getScriptCache();
    var cached = cache.get("pengumuman_setting_cache");
    if (cached != null) return JSON.parse(cached);

    var sheetSetting = getSettingSheet_();
    var info = "";
    var aktif = "1"; // Default aktif

    if (sheetSetting) {
      info = sheetSetting.getRange("B1").getValue() || "";
      var valAktif = sheetSetting.getRange("B2").getValue();
      if (valAktif !== "" && valAktif !== null && valAktif !== undefined) {
        aktif = String(valAktif);
      }
    }

    var result = {
      info: info,
      aktif: (aktif === "1" || aktif === "true" || aktif === true)
    };

    cache.put("pengumuman_setting_cache", JSON.stringify(result), 1800);
    return result;
  } catch (e) {
    return { info: "", aktif: false, error: e.message };
  }
}

// Fungsi ringan khusus untuk memuat Pengumuman secara instan ke Beranda (dengan cek status aktif)
function getPengumumanInfo() {
  try {
    var cache = CacheService.getScriptCache();
    var cached = cache.get("pengumuman_text_cache");
    if (cached != null) return JSON.parse(cached);
    
    var sheetSetting = getSettingSheet_();
    var info = "";
    var aktif = "1";
    if (sheetSetting) {
      info = sheetSetting.getRange("B1").getValue() || "";
      var valAktif = sheetSetting.getRange("B2").getValue();
      if (valAktif !== "" && valAktif !== null && valAktif !== undefined) {
        aktif = String(valAktif);
      }
    }
    
    var isAktif = (aktif === "1" || aktif === "true" || aktif === true);
    var res = {
      show: isAktif && (info.trim() !== ""),
      info: info
    };
    
    cache.put("pengumuman_text_cache", JSON.stringify(res), 1800); // Cache 30 menit
    return res;
  } catch(e) {
    return { show: false, info: "" };
  }
}

/* ======================================================================
   MODUL: MONITORING AKTIVITAS (TURBO SPLIT)
   ====================================================================== */

// JALUR 1: STATISTIK & GRAFIK (Cepat)
function getMonitoring_Charts() {
  try {
    var cache = CacheService.getScriptCache();
    var cached = cache.get("monitoring_charts_v4");
    if (cached != null) return cached;

    var ss = getDB("USER_DB");
    var sheetLog = ss.getSheetByName("LOG_ACCESS");
    if (!sheetLog) return JSON.stringify({ error: "Sheet LOG_ACCESS tidak ditemukan" });

    var data = [];

    // Ambil data dari LOG_ACCESS_LAMA jika ada (Maksimal 10.000 baris terbaru agar tidak crash memori)
    var sheetLama = ss.getSheetByName("LOG_ACCESS_LAMA");
    if (sheetLama && sheetLama.getLastRow() > 1) {
      var lastRowLama = sheetLama.getLastRow();
      var numRowsLama = Math.min(10000, lastRowLama - 1);
      var startRowLama = lastRowLama - numRowsLama + 1;
      var dataLama = sheetLama.getRange(startRowLama, 1, numRowsLama, 6).getValues();
      data = data.concat(dataLama);
    }

    // Ambil Data: Kolom A (Timestamp) & F (Jenis Hari)
    if (sheetLog && sheetLog.getLastRow() > 1) {
      var dataBaru = sheetLog.getRange(2, 1, sheetLog.getLastRow() - 1, 6).getValues();
      data = data.concat(dataBaru);
    }
    
    if (data.length === 0) return JSON.stringify({ empty: true });

    var stats = {
      total: data.length, kerja: 0, libur: 0,
      daily: {}, weekly: {}, monthly: {}
    };

    var months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

    for (var i = 0; i < data.length; i++) {
      var row = data[i];
      var rawTime = row[0]; // Timestamp
      var jenis = String(row[5] || "").toLowerCase(); // Jenis Hari

      // 1. Hitung Kerja vs Libur
      if (jenis.includes("libur") || jenis.includes("minggu") || jenis.includes("sabtu")) {
        stats.libur++;
      } else {
        stats.kerja++;
      }

      // 2. Olah Tanggal secara aman
      var d;
      if (rawTime instanceof Date) {
        d = rawTime;
      } else {
        var str = String(rawTime || "");
        var parts = str.split(' ');
        var dateParts = parts[0].split('/');
        if (dateParts.length === 3) {
          var timeParts = parts[1] ? parts[1].split(':') : [0, 0, 0];
          d = new Date(dateParts[2], dateParts[1] - 1, dateParts[0], timeParts[0] || 0, timeParts[1] || 0, timeParts[2] || 0);
        } else {
          d = new Date(str);
        }
      }

      if (!d || isNaN(d.getTime())) continue; // Skip jika tanggal error

      // Harian (yyyy-mm-dd)
      var tglKey = Utilities.formatDate(d, "Asia/Jakarta", "yyyy-MM-dd");
      stats.daily[tglKey] = (stats.daily[tglKey] || 0) + 1;

      // Bulanan (Nama Bulan)
      var blnKey = months[d.getMonth()] + " " + d.getFullYear();
      stats.monthly[blnKey] = (stats.monthly[blnKey] || 0) + 1;

      // Mingguan (Week Number)
      var weekNum = Utilities.formatDate(d, "Asia/Jakarta", "w");
      var weekKey = "Minggu " + weekNum;
      stats.weekly[weekKey] = (stats.weekly[weekKey] || 0) + 1;
    }

    var result = JSON.stringify(stats);
    cache.put("monitoring_charts_v4", result, 300);
    return result;

  } catch (e) { return JSON.stringify({ error: e.toString() }); }
}

// JALUR 2: ANALISA USER (Ranking & Pasif)
function getMonitoring_Users() {
  try {
    var cache = CacheService.getScriptCache();
    var cached = cache.get("monitoring_users_v2");
    if (cached != null) return cached;

    var ss = getDB("USER_DB");
    
    // 1. Ambil Log User (Kolom D = Nama User)
    var sheetLog = ss.getSheetByName("LOG_ACCESS");
    var userActivityMap = {}; // Menghitung frekuensi login
    var dataLogAll = [];
    
    var sheetLama = ss.getSheetByName("LOG_ACCESS_LAMA");
    if (sheetLama && sheetLama.getLastRow() > 1) {
      var dataLama = sheetLama.getRange(2, 4, sheetLama.getLastRow() - 1, 1).getValues();
      dataLogAll = dataLogAll.concat(dataLama);
    }

    if (sheetLog && sheetLog.getLastRow() > 1) {
      // Ambil hanya kolom D (Index 4)
      var dataBaru = sheetLog.getRange(2, 4, sheetLog.getLastRow() - 1, 1).getValues();
      dataLogAll = dataLogAll.concat(dataBaru);
    }
    
    if (dataLogAll.length > 0) {
      for (var i = 0; i < dataLogAll.length; i++) {
        var uName = String(dataLogAll[i][0]).trim();
        if (uName) {
          userActivityMap[uName] = (userActivityMap[uName] || 0) + 1;
        }
      }
    }

    // 2. Hitung Top 10
    var ranking = [];
    for (var key in userActivityMap) {
      ranking.push({ name: key, count: userActivityMap[key] });
    }
    // Sort Descending
    ranking.sort(function(a, b) { return b.count - a.count; });
    var top10 = ranking.slice(0, 10);

    // 3. Cari User Pasif (Bandingkan dengan Database User)
    var userPasif = [];
    var sheetUser = ss.getSheetByName(SPREADSHEET_IDS.SHEET_USER_NAME);
    if (sheetUser && sheetUser.getLastRow() > 1) {
      // Asumsi Nama User ada di Kolom C (Index 3) di sheet Data User
      var dataUser = sheetUser.getRange(2, 3, sheetUser.getLastRow() - 1, 1).getValues();
      
      // Buat set nama yang sudah log-in dengan lowercase + trim untuk case-insensitive matching
      var loggedInLower = {};
      for (var key in userActivityMap) {
        loggedInLower[key.toLowerCase().trim()] = true;
      }
      
      for (var j = 0; j < dataUser.length; j++) {
        var dbName = String(dataUser[j][0]).trim();
        if (dbName) {
          var dbNameLower = dbName.toLowerCase();
          if (!loggedInLower[dbNameLower]) {
             userPasif.push(dbName);
          }
        }
      }
    }

    var result = JSON.stringify({
      topUsers: top10,
      passiveUsers: userPasif
    });
    cache.put("monitoring_users_v2", result, 300);
    return result;

  } catch (e) { return JSON.stringify({ error: e.toString() }); }
}

/* ======================================================================
   MODUL: LOGGER PENGUNJUNG (REQUIRED FOR HOME & MONITORING)
   ====================================================================== */
// (Fungsi logUserVisit yang pertama dihapus karena duplikat dengan versi di bawah yang lebih lengkap)


/* ======================================================================
   MODUL: LOGGER PENGUNJUNG & ONLINE TRACKER (WAJIB ADA)
   ====================================================================== */

// 1. UPDATE STATUS ONLINE (Untuk menghitung User Online Realtime per Unit Kerja)
function updateOnlineStatus(username, unitStr, roleStr) {
  try {
    var props = PropertiesService.getScriptProperties();
    var now = new Date().getTime();
    var cutoff = now - (10 * 60 * 1000); // Batas aktif: 10 Menit terakhir
    
    // Ambil database user online dari memori script
    var json = props.getProperty('ONLINE_USERS_DB_V2');
    var activeUsers = json ? JSON.parse(json) : {};
    
    // Tentukan kategori unit
    var unit = String(unitStr || "").trim().toUpperCase();
    var unitCat = "LAINNYA";
    if (unit.includes("SD")) {
      unitCat = "SD";
    } else if (unit.includes("PAUD") || unit.includes("TK") || unit.includes("KB")) {
      unitCat = "PAUD";
    }
    
    // Masukkan user ini (Update waktu terakhir akses dan unit kerjanya)
    if (username) {
      activeUsers[username] = {
        time: now,
        unit: unitCat,
        role: roleStr || ""
      };
    }
    
    // Bersihkan user yang sudah offline (lebih dari 10 menit tidak aktif)
    var cleanList = {};
    var countSD = 0;
    var countPAUD = 0;
    
    for (var u in activeUsers) {
      var item = activeUsers[u];
      // Backward compatibility jika data masih bertipe angka timestamp
      var userTime = typeof item === 'object' ? item.time : item;
      var userUnit = typeof item === 'object' ? item.unit : "LAINNYA";
      var userRole = typeof item === 'object' && item.role ? item.role : "";
      
      if (userTime > cutoff) {
        cleanList[u] = { time: userTime, unit: userUnit, role: userRole };
        
        var uName = String(u).toLowerCase();
        var uRoleLower = String(userRole).toLowerCase();
        
        // JANGAN hitung akun admin/pengawas ke dalam statistik SD/PAUD di Beranda (agar sinkron dengan Navbar)
        if (uName.indexOf('admin') === -1 && uRoleLower.indexOf('admin') === -1 && uRoleLower.indexOf('pengawas') === -1) {
          if (userUnit === "SD") {
            countSD++;
          } else if (userUnit === "PAUD") {
            countPAUD++;
          }
        }
      }
    }
    
    // Simpan Kembali ke Properti Script
    props.setProperty('ONLINE_USERS_DB_V2', JSON.stringify(cleanList));
    props.setProperty('ONLINE_COUNT_SD', countSD.toString());
    props.setProperty('ONLINE_COUNT_PAUD', countPAUD.toString());
    
  } catch (e) {
    console.log("Online Tracker Error: " + e.message);
  }
}

// 2. MENDAPATKAN DAFTAR USER ONLINE (KHUSUS ADMIN)
function getActiveUsersList() {
  try {
    var props = PropertiesService.getScriptProperties();
    var json = props.getProperty('ONLINE_USERS_DB_V2');
    if (!json) return [];
    
    var activeUsers = JSON.parse(json);
    var now = new Date().getTime();
    var cutoff = now - (10 * 60 * 1000); 
    
    // Siapkan mapping dari USER_DB agar jika yang terekam NPSN, otomatis berubah ke Nama Sekolah
    var nameMap = {};
    try {
      var sheetUser = getSheet("USER_DB", SPREADSHEET_IDS.SHEET_USER_NAME);
      if (sheetUser) {
        var dataUser = sheetUser.getDataRange().getValues();
        for (var i = 1; i < dataUser.length; i++) {
          var un = String(dataUser[i][0]).trim();
          var realName = String(dataUser[i][2]).trim();
          if (un && realName) {
            nameMap[un] = realName;
          }
        }
      }
    } catch(err) {}
    
    var result = [];
    for (var u in activeUsers) {
      var item = activeUsers[u];
      var userTime = typeof item === 'object' ? item.time : item;
      var userUnit = typeof item === 'object' ? item.unit : "LAINNYA";
      var userRole = typeof item === 'object' && item.role ? item.role : "";
      
      if (userTime > cutoff) {
        var displayName = nameMap[u] || u;
        var uRoleLower = String(userRole).toLowerCase();
        
        // Sembunyikan user yang mengandung kata admin / pengawas
        if (displayName.toLowerCase().indexOf('admin') === -1 && u.toLowerCase().indexOf('admin') === -1 && uRoleLower.indexOf('admin') === -1 && uRoleLower.indexOf('pengawas') === -1) {
          result.push({
            username: displayName,
            unit: userUnit,
            time: userTime
          });
        }
      }
    }
    // Urutkan berdasarkan yang paling baru aktif
    result.sort(function(a, b) { return b.time - a.time; });
    return result;
  } catch (e) {
    return [];
  }
}

// 3. LOG VISITOR KE SPREADSHEET (Untuk Data Historis & Grafik)
function logUserVisit(userData) {
  // Cegah error jika data user kosong
  if (!userData) return;
  
  // A. Update Status Online (Realtime)
  updateOnlineStatus(userData.nama_lengkap || userData.nama || userData.username, userData.unit, userData.role);

  // B. Simpan Log Permanen ke Spreadsheet
  try {
    var ss = getDB("USER_DB");
    var sheet = ss.getSheetByName("LOG_ACCESS");
    
    // Jika sheet belum ada, buat baru otomatis
    if (!sheet) {
        sheet = ss.insertSheet("LOG_ACCESS");
        sheet.appendRow(["TIMESTAMP", "TANGGAL", "BULAN", "NAMA_USER", "ROLE", "JENIS_HARI", ""]);
    }
    
    var now = new Date();
    var blnOnly = Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM");
    var tgalOnly = Utilities.formatDate(now, "Asia/Jakarta", "yyyy-MM-dd");
    
    // Cek Hari Libur (Sabtu/Minggu)
    var dayIndex = now.getDay();
    var jenisHari = "Hari Efektif";
    var ketHari = "Reguler";
    if (dayIndex === 0 || dayIndex === 6) {
      jenisHari = "Hari Libur";
      ketHari = (dayIndex === 0) ? "Minggu" : "Sabtu";
    }

    // Cek Kalender Libur
    var sheetLibur = ss.getSheetByName("DATA_LIBUR");
    if (sheetLibur && sheetLibur.getLastRow() > 1) {
      var dataLibur = sheetLibur.getRange(2, 1, sheetLibur.getLastRow()-1, 2).getValues();
      for (var i = 0; i < dataLibur.length; i++) {
        var tglLibur = Utilities.formatDate(new Date(dataLibur[i][0]), "Asia/Jakarta", "yyyy-MM-dd");
        if (tglLibur === tgalOnly) {
          jenisHari = "Hari Libur";
          ketHari = dataLibur[i][1];
          break;
        }
      }
    }

    // Deteksi Unit Kerja User (SD, PAUD, TK, dll.)
    var userUnit = String(userData.unit || "").trim().toUpperCase();
    var kategoriUnit = "LAINNYA";
    if (userUnit.includes("SD")) {
      kategoriUnit = "SD";
    } else if (userUnit.includes("PAUD") || userUnit.includes("TK") || userUnit.includes("KB")) {
      kategoriUnit = "PAUD";
    } else {
      var userRole = String(userData.role || "").trim().toUpperCase();
      if (userRole.includes("ADMIN") || userRole.includes("PENGAWAS")) kategoriUnit = "ADMIN";
    }

    // ===== TULIS LOG BARU DULU (PRIORITAS UTAMA) =====
    sheet.appendRow([
        now,           // Kolom A: Timestamp sebagai Date Object (agar mudah di-filter)
        now,           // Kolom B: Tanggal
        now,           // Kolom C: Bulan
        userData.nama || userData.username, 
        userData.role, 
        jenisHari + " (" + ketHari + ")",
        kategoriUnit
    ]);

    // ===== ARSIPKAN DATA BULAN LALU (SETELAH LOG BERHASIL) =====
    if (sheet.getLastRow() > 2) { 
      var firstRowDate = sheet.getRange(2, 1).getValue();
      var firstRowMonth = "";
      if (firstRowDate instanceof Date) {
        firstRowMonth = Utilities.formatDate(firstRowDate, "Asia/Jakarta", "yyyy-MM");
      } else {
        var str = String(firstRowDate || "");
        var parts = str.split(' ');
        var dateParts = parts[0].split('/');
        if (dateParts.length === 3) {
          firstRowMonth = dateParts[2] + "-" + (dateParts[1].length === 1 ? "0" + dateParts[1] : dateParts[1]);
        } else {
          var dTmp = new Date(str);
          if (!isNaN(dTmp.getTime())) {
            firstRowMonth = Utilities.formatDate(dTmp, "Asia/Jakarta", "yyyy-MM");
          }
        }
      }
      
      if (firstRowMonth && firstRowMonth !== blnOnly) {
        try {
          archiveLastMonthLog(ss, sheet, firstRowMonth);
        } catch(archiveErr) {
          console.log("Archive error (non-fatal): " + archiveErr.message);
        }
      }
    }
    
  } catch (e) {
    console.log("Log Error: " + e.message);
  }
}

// Fungsi arsip terpisah agar bisa timeout tanpa merusak log
function archiveLastMonthLog(ss, sheetLog, oldMonth) {
  var dataCount = sheetLog.getLastRow() - 1;
  if (dataCount < 1) return;
  
  // Ambil semua data (tanpa baris header) dari LOG_ACCESS
  var numCols = sheetLog.getLastColumn();
  var allData = sheetLog.getRange(2, 1, dataCount, numCols).getValues();
  
  // Filter: pisahkan yang bulan lama vs bulan baru
  var dataLama = [];
  var dataBaru = [];
  for (var i = 0; i < allData.length; i++) {
    var rowDate = allData[i][0]; // Kolom A: Timestamp
    var rowMonth = "";
    if (rowDate instanceof Date) {
      rowMonth = Utilities.formatDate(rowDate, "Asia/Jakarta", "yyyy-MM");
    }
    if (rowMonth === oldMonth) {
      dataLama.push(allData[i]);
    } else {
      dataBaru.push(allData[i]);
    }
  }
  
  // Jika tidak ada data lama, tidak perlu arsip
  if (dataLama.length === 0) return;
  
  // Simpan ke sheet LOG_ACCESS_LAMA
  var sheetLama = ss.getSheetByName("LOG_ACCESS_LAMA");
  if (!sheetLama) {
    sheetLama = ss.insertSheet("LOG_ACCESS_LAMA");
    sheetLama.appendRow(["TIMESTAMP", "TANGGAL", "BULAN", "NAMA_USER", "ROLE", "JENIS_HARI", "KATEGORI_UNIT"]);
    sheetLama.setFrozenRows(1);
  }
  
  var targetStart = sheetLama.getLastRow() + 1;
  var needed = targetStart + dataLama.length - 1;
  if (sheetLama.getMaxRows() < needed) {
    sheetLama.insertRowsAfter(sheetLama.getMaxRows(), needed - sheetLama.getMaxRows());
  }
  sheetLama.getRange(targetStart, 1, dataLama.length, dataLama[0].length).setValues(dataLama);
  
  // Tulis ulang LOG_ACCESS hanya dengan data bulan baru
  // Hapus semua data (sisakan header baris 1)
  if (sheetLog.getLastRow() > 1) {
    sheetLog.deleteRows(2, sheetLog.getLastRow() - 1);
  }
  if (dataBaru.length > 0) {
    sheetLog.getRange(2, 1, dataBaru.length, dataBaru[0].length).setValues(dataBaru);
  }
  
  // Bersihkan cache monitoring
  var cache = CacheService.getScriptCache();
  cache.remove("monitoring_charts_v4");
  cache.remove("monitoring_users_v3"); // Note: users_v3 can stay as v3 or we can update it if we want.
  cache.remove("visitor_stats_cache_v4");
}

/* ======================================================================
   MODUL: SELF-HEALING USER DATA (FIX NAMA "USER WEB")
   ====================================================================== */

function getUserProfileByName(username) {
  try {
    var sheet = getSheet("USER_DB", "Data User");
    var data = sheet.getDataRange().getValues();

    // Loop cari username (Kolom A / Index 0)
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toLowerCase() === String(username).trim().toLowerCase()) {
        // Asumsi Struktur Kolom Database User:
        // A=Username, B=Password, C=Nama Lengkap, D=Role, E=Foto, F=Unit
        return {
          found: true,
          username: String(data[i][0] || "").trim(),
          nama_lengkap: String(data[i][2] || "").trim(), // Kolom C
          role: String(data[i][3] || "").trim(),         // Kolom D
          photo: data[i][4] ? String(data[i][4]).trim() : "",  // Kolom E
          unit: data[i][5] ? String(data[i][5]).trim() : ""    // Kolom F
        };
      }
    }
    return { found: false };
  } catch (e) {
    return { found: false, error: e.toString() };
  }
}

/**
 * MENGAMBIL TIMELINE AKTIVITAS USER LOGIN
 * Menggabungkan Log Access dan Log Aktivitas Modul
 */
function getUserActivityTimeline(username, displayName) {
  try {
    var activities = [];
    var uName = String(username || "").trim().toLowerCase();
    var dName = String(displayName || "").trim().toLowerCase();
    if (!uName && !dName) return [];

    // 1. Ambil dari LOG_ACCESS (Login/Access) dan LOG_ACCESS_LAMA
    var dataLogAll = [];
    var sheetLama = getSheet("USER_DB", "LOG_ACCESS_LAMA");
    if (sheetLama && sheetLama.getLastRow() > 1) {
      dataLogAll = dataLogAll.concat(sheetLama.getDataRange().getValues().slice(1));
    }
    var sheetLog = getSheet("USER_DB", "LOG_ACCESS");
    if (sheetLog && sheetLog.getLastRow() > 1) {
      dataLogAll = dataLogAll.concat(sheetLog.getDataRange().getValues().slice(1));
    }

    if (dataLogAll.length > 0) {
      for (var i = dataLogAll.length - 1; i >= 0; i--) {
        var row = dataLogAll[i];
        var logUser = String(row[3] || "").trim().toLowerCase();
        
        var isMatch = false;
        if (uName && (logUser === uName || logUser.includes(uName))) isMatch = true;
        if (dName && (logUser === dName || logUser.includes(dName) || dName.includes(logUser))) isMatch = true;
        
        if (isMatch) {
          activities.push({
            type: 'login',
            title: 'Sesi Login',
            desc: 'Berhasil masuk ke sistem (' + (row[5] || 'Reguler') + ')',
            time: row[0],
            icon: 'fa-sign-in-alt',
            color: 'primary'
          });
        }
        if (activities.length >= 20) break; // Batasi pencarian awal
      }
    }

    // 2. Ambil dari SK_DATA (Jika ada aktivitas unggah/edit)
    try {
      var sheetSK = getSheet("SK_DATA_DB", "Unggah_SK");
      if (sheetSK) {
        var dataSK = sheetSK.getDataRange().getValues();
        var skCount = 0;
        for (var j = dataSK.length - 1; j >= 1; j--) {
          var rowSK = dataSK[j];
          var userInput = String(rowSK[8] || "").trim().toLowerCase();
          var userUpdate = String(rowSK[11] || "").trim().toLowerCase();
          
          var matchInput = false;
          if (uName && (userInput === uName || userInput.includes(uName))) matchInput = true;
          if (dName && (userInput === dName || userInput.includes(dName) || dName.includes(userInput))) matchInput = true;

          var matchUpdate = false;
          if (uName && (userUpdate === uName || userUpdate.includes(uName))) matchUpdate = true;
          if (dName && (userUpdate === dName || userUpdate.includes(dName) || dName.includes(userUpdate))) matchUpdate = true;
          
          if (matchInput || matchUpdate) {
            activities.push({
              type: 'sk',
              title: 'Kelola SK',
              desc: 'Mengunggah/Memperbarui SK: ' + (rowSK[4] || '-'),
              time: rowSK[10] || rowSK[0],
              icon: 'fa-file-signature',
              color: 'success'
            });
            skCount++;
          }
          if (skCount >= 5) break; 
        }
      }
    } catch (e) { Logger.log("Timeline SK Error: " + e); }

    // 3. Sorting Berdasarkan Waktu (Terbaru di Atas)
    activities.sort(function(a, b) {
      return parseSiabaDateTime(b.time) - parseSiabaDateTime(a.time);
    });

    // Ambil 10 Terakhir
    return activities.slice(0, 10);

  } catch (e) {
    Logger.log("getUserActivityTimeline Error: " + e);
    return [];
  }
}

// ==========================================
// 8. MENU PERATURAN (SK PEMBAGIAN TUGAS)
// ==========================================
function getPeraturanFiles() {
  try {
    var folderId = '1hM00HXNzuEvrnS_hxH6tapfcFhcQS4NG';
    var folder = DriveApp.getFolderById(folderId);
    var files = folder.getFiles();
    var fileList = [];
    
    while (files.hasNext()) {
      var file = files.next();
      fileList.push({
        id: file.getId(),
        name: file.getName(),
        url: file.getUrl()
      });
    }
    
    // Sort files alphabetically by name
    fileList.sort(function(a, b) {
      return a.name.localeCompare(b.name);
    });
    
    return JSON.stringify({ status: 'success', data: fileList });
  } catch (e) {
    return JSON.stringify({ status: 'error', message: e.message });
  }
}

// ==========================================
// 9. MENU PERATURAN (TPG)
// ==========================================
function tpg_getPeraturanFiles() {
  try {
    var folderId = '1Omi82S1UHtzWOndDvAInD59R04CfqNnb';
    var folder = DriveApp.getFolderById(folderId);
    var files = folder.getFiles();
    var fileList = [];
    
    while (files.hasNext()) {
      var file = files.next();
      fileList.push({
        id: file.getId(),
        name: file.getName(),
        url: file.getUrl()
      });
    }
    
    // Sort files alphabetically by name
    fileList.sort(function(a, b) {
      return a.name.localeCompare(b.name);
    });
    
    return JSON.stringify({ status: 'success', data: fileList });
  } catch (e) {
    return JSON.stringify({ status: 'error', message: e.message });
  }
}

function verifikasiAdmSekolah(payload) {
  try {
    return verifikasiAdmSekolahData(payload.rowId, payload.status, payload.catatan, payload.verifikator);
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

function hapusAdmSekolah(rowId, securityCode) {
  try {
    return hapusAdmSekolahData(rowId, securityCode);
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

/* ======================================================================
   HELPER UTAMA CACHING DATA BESAR TERPUSAT (CHUNKING CacheService)
   Mendukung data string berukuran > 100KB tanpa batas bawaan Gas
   ====================================================================== */
function putLargeCache(cacheKey, dataString, ttlSeconds) {
  if (!cacheKey || typeof dataString !== 'string') return;
  var ttl = ttlSeconds || 1800;
  var cache = CacheService.getScriptCache();
  var chunkSize = 85000;

  if (dataString.length <= chunkSize) {
    try {
      cache.put(cacheKey, dataString, ttl);
      cache.remove(cacheKey + "_meta");
    } catch(e) {
      Logger.log("putLargeCache single put error: " + e.message);
    }
    return;
  }

  var numChunks = Math.ceil(dataString.length / chunkSize);
  var chunksMap = {};
  chunksMap[cacheKey + "_meta"] = JSON.stringify({ count: numChunks, len: dataString.length });
  for (var i = 0; i < numChunks; i++) {
    chunksMap[cacheKey + "_chunk_" + i] = dataString.substring(i * chunkSize, (i + 1) * chunkSize);
  }

  try {
    cache.putAll(chunksMap, ttl);
    cache.remove(cacheKey);
  } catch(e) {
    Logger.log("putLargeCache chunk putAll error: " + e.message);
  }
}

function getLargeCache(cacheKey) {
  if (!cacheKey) return null;
  var cache = CacheService.getScriptCache();
  var metaStr = cache.get(cacheKey + "_meta");
  if (metaStr) {
    try {
      var meta = JSON.parse(metaStr);
      var chunkKeys = [];
      for (var i = 0; i < meta.count; i++) {
        chunkKeys.push(cacheKey + "_chunk_" + i);
      }
      var chunks = cache.getAll(chunkKeys);
      var result = "";
      for (var j = 0; j < meta.count; j++) {
        var part = chunks[cacheKey + "_chunk_" + j];
        if (!part) return null;
        result += part;
      }
      return result;
    } catch(e) {
      Logger.log("getLargeCache error: " + e.message);
    }
  }
  return cache.get(cacheKey);
}

function removeLargeCache(cacheKey) {
  if (!cacheKey) return;
  var cache = CacheService.getScriptCache();
  try {
    var metaStr = cache.get(cacheKey + "_meta");
    if (metaStr) {
      var meta = JSON.parse(metaStr);
      var keysToRemove = [cacheKey, cacheKey + "_meta"];
      for (var i = 0; i < meta.count; i++) {
        keysToRemove.push(cacheKey + "_chunk_" + i);
      }
      cache.removeAll(keysToRemove);
    } else {
      cache.remove(cacheKey);
    }
  } catch(e) {
    cache.remove(cacheKey);
  }
}