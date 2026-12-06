/* ======================================================================
   MIGRASI_MASTER.GS - SETUP & SINKRONISASI SIKS_DB_MASTER
   Tujuan:
   1. Membuat struktur 5 sheet standar di SIKS_DB_MASTER tanpa menghapus data lama.
   2. Menyalin/sinkronisasi data dari spreadsheet lama secara otomatis (idempotent).
   
   Cara menjalankan dari Apps Script Editor:
   - Pilih fungsi `setupMasterSheets` lalu klik Run (untuk membuat tab & header).
   - Pilih fungsi `syncMasterUsers` lalu klik Run (untuk menyalin data user).
   ====================================================================== */

const MASTER_SCHEMA = {
  tbl_sekolah: [
    "npsn", "nama_sekolah", "jenjang", "status_sekolah", "alamat",
    "kecamatan", "kabupaten", "kode_pos", "telepon", "email",
    "kepala_sekolah", "nip_kepsek", "updated_at"
  ],
  tbl_ptk: [
    "id_ptk", "nip", "nik", "nuptk", "nama_lengkap", "jenis_kelamin",
    "tempat_lahir", "tanggal_lahir", "jenjang", "npsn", "status_kepegawaian",
    "jabatan", "pangkat_golongan", "no_hp", "email", "status_aktif", "updated_at"
  ],
  tbl_murid: [
    "nisn", "nik", "nama_lengkap", "jenis_kelamin", "tempat_lahir",
    "tanggal_lahir", "npsn", "jenjang", "tingkat_kelas", "rombel",
    "nama_ayah", "nama_ibu", "alamat", "status_aktif", "updated_at"
  ],
  tbl_users: [
    "username", "password_hash", "nama_lengkap", "role", "npsn",
    "nip", "status_aktif", "updated_at"
  ],
  tbl_referensi: [
    "kategori", "kode", "nilai", "keterangan", "urutan", "aktif"
  ]
};

/**
 * Membuat 5 sheet standar di SIKS_DB_MASTER beserta baris header-nya.
 * Aman dijalankan berulang kali (tidak menimpa sheet yang sudah ada).
 */
function setupMasterSheets() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var created = [];
  var existing = [];

  Object.keys(MASTER_SCHEMA).forEach(function (sheetName) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      var headers = MASTER_SCHEMA[sheetName];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
      created.push(sheetName);
    } else {
      existing.push(sheetName);
    }
  });

  Logger.log("Setup selesai. Dibuat: " + created.join(", ") + " | Sudah ada: " + existing.join(", "));
  return { created: created, existing: existing };
}

/**
 * Menyalin data user dari USER_DB (Data User) ke tbl_users di SIKS_DB_MASTER.
 * Aman dijalankan berkali-kali: hanya menambah username yang belum ada.
 */
function syncMasterUsers() {
  var srcSs = SpreadsheetApp.openById(SPREADSHEET_IDS.USER_DB);
  var srcSheet = srcSs.getSheetByName(SPREADSHEET_IDS.SHEET_USER_NAME);
  if (!srcSheet) throw new Error("Sheet sumber 'Data User' tidak ditemukan di USER_DB.");

  var dstSs = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var dstSheet = dstSs.getSheetByName("tbl_users");
  if (!dstSheet) throw new Error("Sheet 'tbl_users' belum ada. Jalankan setupMasterSheets() terlebih dahulu.");

  var srcData = srcSheet.getDataRange().getValues();
  var dstData = dstSheet.getDataRange().getValues();

  var existingUsernames = {};
  for (var i = 1; i < dstData.length; i++) {
    var uname = String(dstData[i][0] || "").trim().toLowerCase();
    if (uname) existingUsernames[uname] = true;
  }

  var now = new Date();
  var toInsert = [];
  for (var r = 1; r < srcData.length; r++) {
    var username = String(srcData[r][0] || "").trim();
    if (!username || existingUsernames[username.toLowerCase()]) continue;

    var passwordHash = String(srcData[r][1] || "");
    var namaLengkap = String(srcData[r][2] || "");
    var role = String(srcData[r][3] || "");
    var npsn = String(srcData[r][4] || "");
    var nip = String(srcData[r][5] || "");

    toInsert.push([
      username,
      passwordHash,
      namaLengkap,
      role,
      npsn,
      nip,
      "AKTIF",
      now
    ]);
    existingUsernames[username.toLowerCase()] = true;
  }

  if (toInsert.length > 0) {
    dstSheet.getRange(dstSheet.getLastRow() + 1, 1, toInsert.length, 8).setValues(toInsert);
  }

  Logger.log("Sync tbl_users selesai. Ditambahkan: " + toInsert.length + " baris.");
  return { inserted: toInsert.length };
}

/**
 * Helper: Mencari indeks kolom berdasarkan beberapa kemungkinan nama header (case-insensitive).
 */
function findColIndex_(headers, candidates) {
  for (var c = 0; c < candidates.length; c++) {
    var target = candidates[c].toLowerCase().trim();
    for (var i = 0; i < headers.length; i++) {
      if (String(headers[i] || "").toLowerCase().trim() === target) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Menyalin data sekolah dari DATA_SEKOLAH (sheet 'Data Sekolah' berformat kolom per jenjang:
 * KB | TK | SD | SD Negeri | SD Swasta | SIABA) ke tbl_sekolah di SIKS_DB_MASTER.
 * Sekaligus mencocokkan NPSN dari tbl_users (jika ada).
 * Aman dijalankan berkali-kali: hanya menambah sekolah yang belum ada.
 */
function syncMasterSekolah() {
  var srcSs = SpreadsheetApp.openById(SPREADSHEET_IDS.DATA_SEKOLAH);
  var srcSheet = srcSs.getSheetByName("Data Sekolah") || srcSs.getSheets()[0];
  if (!srcSheet) throw new Error("Sheet sumber sekolah tidak ditemukan di DATA_SEKOLAH.");

  var dstSs = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var dstSheet = dstSs.getSheetByName("tbl_sekolah");
  if (!dstSheet) throw new Error("Sheet 'tbl_sekolah' belum ada. Jalankan setupMasterSheets() terlebih dahulu.");

  // Ambil mapping nama_sekolah -> npsn dari tbl_users (jika sudah di-sync)
  var npsnByNama = {};
  var userSheet = dstSs.getSheetByName("tbl_users");
  if (userSheet) {
    var userData = userSheet.getDataRange().getValues();
    for (var u = 1; u < userData.length; u++) {
      var uNama = String(userData[u][2] || "").trim().toLowerCase();
      var uNpsn = String(userData[u][4] || "").trim();
      if (uNama && uNpsn && !npsnByNama[uNama]) {
        npsnByNama[uNama] = uNpsn;
      }
    }
  }

  var dstData = dstSheet.getDataRange().getValues();
  var existingKeys = {};
  for (var i = 1; i < dstData.length; i++) {
    var exNpsn = String(dstData[i][0] || "").trim();
    var exNama = String(dstData[i][1] || "").trim().toLowerCase();
    if (exNpsn) existingKeys["npsn:" + exNpsn] = true;
    if (exNama) existingKeys["nama:" + exNama] = true;
  }

  var srcData = srcSheet.getDataRange().getValues();
  if (srcData.length < 2) return { inserted: 0 };

  var headers = srcData[0];
  var now = new Date();
  var toInsert = [];

  for (var col = 0; col < headers.length; col++) {
    var kategori = String(headers[col] || "").trim();
    if (!kategori) continue;

    var jenjang = kategori;
    var statusSekolah = "";
    if (kategori.toLowerCase().indexOf("negeri") > -1) statusSekolah = "Negeri";
    else if (kategori.toLowerCase().indexOf("swasta") > -1) statusSekolah = "Swasta";

    for (var r = 1; r < srcData.length; r++) {
      var namaSekolah = String(srcData[r][col] || "").trim();
      if (!namaSekolah) continue;

      var keyNama = "nama:" + namaSekolah.toLowerCase();
      if (existingKeys[keyNama]) continue;

      var npsnVal = npsnByNama[namaSekolah.toLowerCase()] || "";
      if (npsnVal && existingKeys["npsn:" + npsnVal]) continue;

      toInsert.push([
        npsnVal,          // npsn
        namaSekolah,      // nama_sekolah
        jenjang,          // jenjang
        statusSekolah,    // status_sekolah
        "", "", "", "", "", "", "", "", // alamat s/d nip_kepsek
        now               // updated_at
      ]);

      existingKeys[keyNama] = true;
      if (npsnVal) existingKeys["npsn:" + npsnVal] = true;
    }
  }

  if (toInsert.length > 0) {
    dstSheet.getRange(dstSheet.getLastRow() + 1, 1, toInsert.length, 13).setValues(toInsert);
  }

  Logger.log("Sync tbl_sekolah selesai. Ditambahkan: " + toInsert.length + " baris.");
  return { inserted: toInsert.length };
}

/**
 * Menyalin data PTK dari PTK_SD_DB dan PTK_PAUD_DB ke tbl_ptk di SIKS_DB_MASTER.
 * Aman dijalankan berkali-kali: mencegah duplikasi berdasarkan NIP / NIK / (Nama + Sekolah).
 */
function syncMasterPTK() {
  var dstSs = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var dstSheet = dstSs.getSheetByName("tbl_ptk");
  if (!dstSheet) throw new Error("Sheet 'tbl_ptk' belum ada. Jalankan setupMasterSheets() terlebih dahulu.");

  // Mapping nama sekolah -> npsn dari tbl_sekolah
  var npsnBySekolah = {};
  var sekolahSheet = dstSs.getSheetByName("tbl_sekolah");
  if (sekolahSheet) {
    var sekData = sekolahSheet.getDataRange().getValues();
    for (var s = 1; s < sekData.length; s++) {
      var sNpsn = String(sekData[s][0] || "").trim();
      var sNama = String(sekData[s][1] || "").trim().toLowerCase();
      if (sNama && sNpsn) npsnBySekolah[sNama] = sNpsn;
    }
  }

  var dstData = dstSheet.getDataRange().getValues();
  var existingKeys = {};
  for (var i = 1; i < dstData.length; i++) {
    var exNip = String(dstData[i][1] || "").trim();
    var exNik = String(dstData[i][2] || "").trim();
    var exNama = String(dstData[i][4] || "").trim().toLowerCase();
    var exNpsn = String(dstData[i][9] || "").trim();
    if (exNip) existingKeys["nip:" + exNip] = true;
    if (exNik) existingKeys["nik:" + exNik] = true;
    if (exNama) existingKeys["nama:" + exNama + "|" + exNpsn] = true;
  }

  var sources = [
    { key: "PTK_SD_DB", sheetName: "Master Data GTK", jenjangDefault: "SD Negeri" },
    { key: "PTK_SD_DB", sheetName: "Master Data GTK SDS", jenjangDefault: "SD Swasta" },
    { key: "PTK_PAUD_DB", sheetName: "Master Data GTK PAUD", jenjangDefault: "PAUD" }
  ];

  var now = new Date();
  var toInsert = [];

  sources.forEach(function (src) {
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS[src.key]);
    var sheet = ss.getSheetByName(src.sheetName) || ss.getSheets()[0];
    if (!sheet) {
      Logger.log("Sheet tidak ditemukan: " + src.sheetName);
      return;
    }

    var data = sheet.getDataRange().getValues();
    if (data.length < 2) return;

    // Cari baris header (baris 1-5) yang mengandung kolom Nama
    var headerIdx = -1;
    var idxNama = -1;
    for (var rCheck = 0; rCheck < Math.min(5, data.length); rCheck++) {
      var cIdx = findColIndex_(data[rCheck], ["nama", "nama lengkap", "nama_lengkap", "nama ptk", "nama gtk", "nama guru"]);
      if (cIdx !== -1) {
        headerIdx = rCheck;
        idxNama = cIdx;
        break;
      }
    }
    if (headerIdx === -1) {
      Logger.log("Header Nama tidak ditemukan di " + src.sheetName + ". Baris 1: " + data[0].join(" | "));
      return;
    }

    var h = data[headerIdx];
    var idxNip = findColIndex_(h, ["nip"]);
    var idxNik = findColIndex_(h, ["nik", "no ktp", "no_ktp"]);
    var idxNuptk = findColIndex_(h, ["nuptk"]);
    var idxJk = findColIndex_(h, ["jk", "jenis kelamin", "jenis_kelamin", "l/p"]);
    var idxTmpLahir = findColIndex_(h, ["tempat lahir", "tempat_lahir"]);
    var idxTglLahir = findColIndex_(h, ["tanggal lahir", "tanggal_lahir", "tgl lahir"]);
    var idxSekolah = findColIndex_(h, ["sekolah", "nama sekolah", "nama_sekolah", "unit kerja", "satuan pendidikan"]);
    var idxNpsn = findColIndex_(h, ["npsn"]);
    var idxStatusPeg = findColIndex_(h, ["status kepegawaian", "status_kepegawaian", "status pegawai", "status"]);
    var idxJabatan = findColIndex_(h, ["jabatan", "jenis ptk", "tugas"]);
    var idxPangkat = findColIndex_(h, ["pangkat", "golongan", "pangkat/golongan", "pangkat_golongan"]);
    var idxHp = findColIndex_(h, ["no hp", "no_hp", "hp", "telepon", "wa", "no wa"]);
    var idxEmail = findColIndex_(h, ["email"]);

    for (var r = headerIdx + 1; r < data.length; r++) {
      var row = data[r];
      var nama = String(row[idxNama] || "").trim();
      if (!nama) continue;

      var nip = idxNip > -1 ? String(row[idxNip] || "").trim() : "";
      var nik = idxNik > -1 ? String(row[idxNik] || "").trim() : "";
      var namaSekolah = idxSekolah > -1 ? String(row[idxSekolah] || "").trim() : "";
      var npsn = idxNpsn > -1 ? String(row[idxNpsn] || "").trim() : (npsnBySekolah[namaSekolah.toLowerCase()] || "");

      if (nip && existingKeys["nip:" + nip]) continue;
      if (nik && existingKeys["nik:" + nik]) continue;
      if (existingKeys["nama:" + nama.toLowerCase() + "|" + npsn]) continue;

      var idPtk = nip || nik || ("PTK-" + src.jenjangDefault + "-" + (dstData.length + toInsert.length + 1));

      toInsert.push([
        idPtk,
        nip,
        nik,
        idxNuptk > -1 ? String(row[idxNuptk] || "").trim() : "",
        nama,
        idxJk > -1 ? String(row[idxJk] || "").trim() : "",
        idxTmpLahir > -1 ? String(row[idxTmpLahir] || "").trim() : "",
        idxTglLahir > -1 ? row[idxTglLahir] : "",
        src.jenjangDefault,
        npsn,
        idxStatusPeg > -1 ? String(row[idxStatusPeg] || "").trim() : "",
        idxJabatan > -1 ? String(row[idxJabatan] || "").trim() : "",
        idxPangkat > -1 ? String(row[idxPangkat] || "").trim() : "",
        idxHp > -1 ? String(row[idxHp] || "").trim() : "",
        idxEmail > -1 ? String(row[idxEmail] || "").trim() : "",
        "AKTIF",
        now
      ]);

      if (nip) existingKeys["nip:" + nip] = true;
      if (nik) existingKeys["nik:" + nik] = true;
      existingKeys["nama:" + nama.toLowerCase() + "|" + npsn] = true;
    }
  });

  if (toInsert.length > 0) {
    dstSheet.getRange(dstSheet.getLastRow() + 1, 1, toInsert.length, 17).setValues(toInsert);
  }

  Logger.log("Sync tbl_ptk selesai. Ditambahkan: " + toInsert.length + " baris.");
  return { inserted: toInsert.length };
}

/**
 * Menyalin data murid dari ADM_MURID_DB ke tbl_murid di SIKS_DB_MASTER.
 * Aman dijalankan berkali-kali: mencegah duplikasi berdasarkan NISN / (Nama + Sekolah).
 */
function syncMasterMurid() {
  var dstSs = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var dstSheet = dstSs.getSheetByName("tbl_murid");
  if (!dstSheet) throw new Error("Sheet 'tbl_murid' belum ada. Jalankan setupMasterSheets() terlebih dahulu.");

  // Mapping nama sekolah -> npsn dari tbl_sekolah
  var npsnBySekolah = {};
  var sekolahSheet = dstSs.getSheetByName("tbl_sekolah");
  if (sekolahSheet) {
    var sekData = sekolahSheet.getDataRange().getValues();
    for (var s = 1; s < sekData.length; s++) {
      var sNpsn = String(sekData[s][0] || "").trim();
      var sNama = String(sekData[s][1] || "").trim().toLowerCase();
      if (sNama && sNpsn) npsnBySekolah[sNama] = sNpsn;
    }
  }

  var dstData = dstSheet.getDataRange().getValues();
  var existingKeys = {};
  for (var i = 1; i < dstData.length; i++) {
    var exNisn = String(dstData[i][0] || "").trim();
    var exNama = String(dstData[i][2] || "").trim().toLowerCase();
    var exNpsn = String(dstData[i][6] || "").trim();
    if (exNisn) existingKeys["nisn:" + exNisn] = true;
    if (exNama) existingKeys["nama:" + exNama + "|" + exNpsn] = true;
  }

  var srcSs = SpreadsheetApp.openById(SPREADSHEET_IDS.ADM_MURID_DB);
  var sheet = srcSs.getSheets()[0];
  if (!sheet) throw new Error("Sheet sumber murid tidak ditemukan di ADM_MURID_DB.");

  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return { inserted: 0 };

  var headerIdx = -1;
  var idxNama = -1;
  for (var rCheck = 0; rCheck < Math.min(5, data.length); rCheck++) {
    var cIdx = findColIndex_(data[rCheck], ["nama", "nama murid", "nama siswa", "nama lengkap", "nama_lengkap", "nama peserta didik"]);
    if (cIdx !== -1) {
      headerIdx = rCheck;
      idxNama = cIdx;
      break;
    }
  }
  if (headerIdx === -1) {
    Logger.log("Header Nama Murid tidak ditemukan di '" + sheet.getName() + "'. Baris 1: " + data[0].join(" | "));
    return { inserted: 0 };
  }

  var h = data[headerIdx];
  var idxNisn = findColIndex_(h, ["nisn"]);
  var idxNik = findColIndex_(h, ["nik"]);
  var idxJk = findColIndex_(h, ["jk", "jenis kelamin", "jenis_kelamin", "l/p"]);
  var idxTmpLahir = findColIndex_(h, ["tempat lahir", "tempat_lahir"]);
  var idxTglLahir = findColIndex_(h, ["tanggal lahir", "tanggal_lahir", "tgl lahir"]);
  var idxSekolah = findColIndex_(h, ["sekolah", "nama sekolah", "nama_sekolah", "satuan pendidikan"]);
  var idxNpsn = findColIndex_(h, ["npsn"]);
  var idxJenjang = findColIndex_(h, ["jenjang"]);
  var idxKelas = findColIndex_(h, ["kelas", "tingkat", "tingkat_kelas"]);
  var idxRombel = findColIndex_(h, ["rombel"]);
  var idxAyah = findColIndex_(h, ["nama ayah", "nama_ayah", "ayah"]);
  var idxIbu = findColIndex_(h, ["nama ibu", "nama_ibu", "ibu"]);
  var idxAlamat = findColIndex_(h, ["alamat"]);

  var now = new Date();
  var toInsert = [];
  for (var r = headerIdx + 1; r < data.length; r++) {
    var row = data[r];
    var nama = String(row[idxNama] || "").trim();
    if (!nama) continue;

    var nisn = idxNisn > -1 ? String(row[idxNisn] || "").trim() : "";
    var namaSekolah = idxSekolah > -1 ? String(row[idxSekolah] || "").trim() : "";
    var npsn = idxNpsn > -1 ? String(row[idxNpsn] || "").trim() : (npsnBySekolah[namaSekolah.toLowerCase()] || "");

    if (nisn && existingKeys["nisn:" + nisn]) continue;
    if (existingKeys["nama:" + nama.toLowerCase() + "|" + npsn]) continue;

    toInsert.push([
      nisn,
      idxNik > -1 ? String(row[idxNik] || "").trim() : "",
      nama,
      idxJk > -1 ? String(row[idxJk] || "").trim() : "",
      idxTmpLahir > -1 ? String(row[idxTmpLahir] || "").trim() : "",
      idxTglLahir > -1 ? row[idxTglLahir] : "",
      npsn,
      idxJenjang > -1 ? String(row[idxJenjang] || "").trim() : "",
      idxKelas > -1 ? String(row[idxKelas] || "").trim() : "",
      idxRombel > -1 ? String(row[idxRombel] || "").trim() : "",
      idxAyah > -1 ? String(row[idxAyah] || "").trim() : "",
      idxIbu > -1 ? String(row[idxIbu] || "").trim() : "",
      idxAlamat > -1 ? String(row[idxAlamat] || "").trim() : "",
      "AKTIF",
      now
    ]);

    if (nisn) existingKeys["nisn:" + nisn] = true;
    existingKeys["nama:" + nama.toLowerCase() + "|" + npsn] = true;
  }

  if (toInsert.length > 0) {
    dstSheet.getRange(dstSheet.getLastRow() + 1, 1, toInsert.length, 15).setValues(toInsert);
  }

  Logger.log("Sync tbl_murid selesai. Ditambahkan: " + toInsert.length + " baris.");
  return { inserted: toInsert.length };
}

/**
 * Menjalankan sinkronisasi semua data master sekaligus (User, Sekolah, PTK).
 * Aman dijalankan otomatis oleh trigger harian.
 */
function syncAllMaster() {
  var resUsers = syncMasterUsers();
  var resSekolah = syncMasterSekolah();
  var resPtk = syncMasterPTK();
  Logger.log("syncAllMaster selesai: Users=" + resUsers.inserted + ", Sekolah=" + resSekolah.inserted + ", PTK=" + resPtk.inserted);
  return { users: resUsers.inserted, sekolah: resSekolah.inserted, ptk: resPtk.inserted };
}

/**
 * Memasang jadwal otomatis (Trigger) agar syncAllMaster() berjalan setiap malam pukul 01:00.
 * Cukup dijalankan SEKALI saja dari Apps Script Editor.
 */
function setupMasterSyncTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "syncAllMaster") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("syncAllMaster")
    .timeBased()
    .everyDays(1)
    .atHour(1)
    .create();
  Logger.log("Trigger harian syncAllMaster (pukul 01:00) berhasil dipasang.");
}

/**
 * Menyalin sheet lengkap PTK (SDN, SDS, PAUD, dan sheet pendukungnya)
 * ke SIKS_DB_MASTER dengan mempertahankan seluruh kolom aslinya.
 */
function syncPtkFullToMaster() {
  var dstSs = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var items = [
    { dbKey: "PTK_SD_DB", sheetName: "Master Data GTK" },
    { dbKey: "PTK_SD_DB", sheetName: "Master Data GTK SDS" },
    { dbKey: "PTK_SD_DB", sheetName: "gtk_non_aktif" },
    { dbKey: "PTK_SD_DB", sheetName: "gtk_non_aktif_sds" },
    { dbKey: "PTK_SD_DB", sheetName: "usulan_koreksi_ktp_sdn" },
    { dbKey: "PTK_SD_DB", sheetName: "usulan_mutasi_sdn" },
    { dbKey: "PTK_SD_DB", sheetName: "usul_mutasi_sds" },
    { dbKey: "PTK_SD_DB", sheetName: "isian_jabatan" },
    { dbKey: "PTK_SD_DB", sheetName: "isian_tugas_di_sekolah" },
    { dbKey: "PTK_SD_DB", sheetName: "data_pangkat" },
    { dbKey: "PTK_PAUD_DB", sheetName: "Master Data GTK PAUD" }
  ];

  var res = {};
  items.forEach(function (it) {
    var srcSs = SpreadsheetApp.openById(SPREADSHEET_IDS[it.dbKey]);
    var srcSheet = srcSs.getSheetByName(it.sheetName);
    if (!srcSheet) { res[it.sheetName] = 0; return; }

    var dstSheet = dstSs.getSheetByName(it.sheetName) || dstSs.insertSheet(it.sheetName);
    var srcData = srcSheet.getDataRange().getDisplayValues();
    if (srcData.length < 1) { res[it.sheetName] = 0; return; }

    dstSheet.clearContents();
    dstSheet.getRange(1, 1, srcData.length, srcData[0].length).setValues(srcData);
    dstSheet.getRange(1, 1, 1, srcData[0].length).setFontWeight("bold");
    dstSheet.setFrozenRows(1);
    res[it.sheetName] = Math.max(0, srcData.length - 1);
  });

  Logger.log("syncPtkFullToMaster selesai: " + JSON.stringify(res));
  return res;
}

/**
 * Menyatukan seluruh kolom & baris dari Master Data GTK (SDN), Master Data GTK SDS (SDS),
 * dan Master Data GTK PAUD (PAUD) ke dalam 1 tabel induk tunggal: tbl_ptk di SIKS_DB_MASTER.
 */
function buildUnifiedTblPtk() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var sources = [
    { sheetName: "Master Data GTK", jenjang: "SD Negeri", statusAktif: "AKTIF" },
    { sheetName: "Master Data GTK SDS", jenjang: "SD Swasta", statusAktif: "AKTIF" },
    { sheetName: "Master Data GTK PAUD", jenjang: "PAUD", statusAktif: "AKTIF" },
    { sheetName: "gtk_non_aktif", jenjang: "SD Negeri", statusAktif: "NON_AKTIF" },
    { sheetName: "gtk_non_aktif_sds", jenjang: "SD Swasta", statusAktif: "NON_AKTIF" }
  ];

  var unifiedHeaders = ["id_ptk", "jenjang", "status_aktif"];
  var headerIndexMap = { "id_ptk": 0, "jenjang": 1, "status_aktif": 2 };
  var allSheetsData = [];

  sources.forEach(function (src) {
    var sh = ss.getSheetByName(src.sheetName);
    if (!sh || sh.getLastRow() < 2) return;
    var vals = sh.getDataRange().getDisplayValues();
    var hdrs = vals[0];
    for (var c = 0; c < hdrs.length; c++) {
      var hName = String(hdrs[c] || "").trim();
      if (!hName) continue;
      var hKey = hName.toLowerCase();
      if (headerIndexMap[hKey] === undefined) {
        headerIndexMap[hKey] = unifiedHeaders.length;
        unifiedHeaders.push(hName);
      }
    }
    allSheetsData.push({ jenjang: src.jenjang, statusAktif: src.statusAktif, hdrs: hdrs, rows: vals.slice(1) });
  });

  var outRows = [];
  var counter = 1;
  allSheetsData.forEach(function (sObj) {
    for (var r = 0; r < sObj.rows.length; r++) {
      var row = sObj.rows[r];
      var hasContent = row.some(function (cell) { return String(cell || "").trim() !== ""; });
      if (!hasContent) continue;

      var newRow = new Array(unifiedHeaders.length).fill("");
      newRow[0] = "PTK-" + counter++;
      newRow[1] = sObj.jenjang;
      newRow[2] = sObj.statusAktif || "AKTIF";

      for (var c = 0; c < sObj.hdrs.length; c++) {
        var hKey = String(sObj.hdrs[c] || "").trim().toLowerCase();
        if (hKey && headerIndexMap[hKey] !== undefined) {
          newRow[headerIndexMap[hKey]] = row[c];
        }
      }
      outRows.push(newRow);
    }
  });

  var dstSheet = ss.getSheetByName("tbl_ptk") || ss.insertSheet("tbl_ptk");
  dstSheet.clearContents();
  dstSheet.getRange(1, 1, 1, unifiedHeaders.length).setValues([unifiedHeaders]).setFontWeight("bold");
  dstSheet.setFrozenRows(1);
  if (outRows.length > 0) {
    dstSheet.getRange(2, 1, outRows.length, unifiedHeaders.length).setValues(outRows);
  }

  Logger.log("buildUnifiedTblPtk selesai: " + outRows.length + " baris, " + unifiedHeaders.length + " kolom gabungan.");
  return { rows: outRows.length, cols: unifiedHeaders.length };
}

/**
 * Menghapus kolom-kolom di tbl_ptk yang seluruh isinya (baris 2 ke bawah) kosong melompong,
 * agar tbl_ptk bersih dari kolom sisa yang tidak terpakai.
 */
function bersihkanKolomKosongTblPtk() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var sheet = ss.getSheetByName("tbl_ptk");
  if (!sheet || sheet.getLastRow() < 2) return { deletedCols: 0 };

  var data = sheet.getDataRange().getDisplayValues();
  var numCols = data[0].length;
  var deleted = 0;

  // Iterasi dari kanan ke kiri agar indeks kolom tidak bergeser saat dihapus
  for (var c = numCols - 1; c >= 3; c--) {
    var hasValue = false;
    for (var r = 1; r < data.length; r++) {
      if (String(data[r][c] || "").trim() !== "") {
        hasValue = true;
        break;
      }
    }
    if (!hasValue) {
      sheet.deleteColumn(c + 1);
      deleted++;
    }
  }

  Logger.log("bersihkanKolomKosongTblPtk selesai: " + deleted + " kolom kosong dihapus.");
  return { deletedCols: deleted };
}

/**
 * Melengkapi kolom-kolom kosong di tbl_sekolah (npsn, status_sekolah, alamat,
 * kecamatan, kabupaten, telepon, email, kepala_sekolah, nip_kepsek)
 * dari USER_DB (Data_Sekolah) dan SIKS_DB_MASTER (tbl_ptk).
 * Aman dijalankan berkali-kali.
 */
function lengkapiKolomTblSekolah() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var dstSheet = ss.getSheetByName("tbl_sekolah");
  if (!dstSheet || dstSheet.getLastRow() < 2) return { updated: 0 };

  // 1. Peta dari USER_DB -> Data_Sekolah
  var mapByNpsn = {};
  var mapByNama = {};
  try {
    var userSs = SpreadsheetApp.openById(SPREADSHEET_IDS.USER_DB);
    var shOld = userSs.getSheetByName("Data_Sekolah");
    if (shOld && shOld.getLastRow() >= 2) {
      var oldData = shOld.getDataRange().getDisplayValues();
      for (var i = 1; i < oldData.length; i++) {
        var oNpsn = String(oldData[i][0] || "").trim();
        var oNama = String(oldData[i][2] || "").trim().toUpperCase();
        var info = {
          npsn: oNpsn,
          status: String(oldData[i][3] || "").trim(),
          alamat: String(oldData[i][13] || "").trim(),
          telepon: String(oldData[i][14] || "").trim(),
          email: String(oldData[i][15] || "").trim()
        };
        if (oNpsn) mapByNpsn[oNpsn] = info;
        if (oNama) mapByNama[oNama] = info;
      }
    }
  } catch (eU) {
    Logger.log("lengkapiKolomTblSekolah USER_DB warning: " + eU.message);
  }

  // 2. Peta Kepala Sekolah dari SIKS_DB_MASTER -> tbl_ptk
  var ksByNpsn = {};
  try {
    var ptkSheet = ss.getSheetByName("tbl_ptk");
    if (ptkSheet && ptkSheet.getLastRow() >= 2) {
      var ptkData = ptkSheet.getDataRange().getDisplayValues();
      var pHdr = ptkData[0].map(function(h) { return String(h || "").trim().toLowerCase(); });
      var iPtkNpsn = pHdr.indexOf("npsn");
      var iPtkNama = pHdr.indexOf("nama_lengkap") > -1 ? pHdr.indexOf("nama_lengkap") : pHdr.indexOf("nama");
      var iPtkNip  = pHdr.indexOf("nip");
      var iPtkJab  = pHdr.indexOf("jabatan") > -1 ? pHdr.indexOf("jabatan") : pHdr.indexOf("tugas");
      for (var p = 1; p < ptkData.length; p++) {
        var jab = iPtkJab > -1 ? String(ptkData[p][iPtkJab] || "").toLowerCase() : "";
        if (jab.indexOf("kepala sekolah") > -1 || jab === "ks") {
          var pNpsn = iPtkNpsn > -1 ? String(ptkData[p][iPtkNpsn] || "").trim() : "";
          if (pNpsn && !ksByNpsn[pNpsn]) {
            ksByNpsn[pNpsn] = {
              nama: iPtkNama > -1 ? String(ptkData[p][iPtkNama] || "").trim() : "",
              nip: iPtkNip > -1 ? String(ptkData[p][iPtkNip] || "").trim() : ""
            };
          }
        }
      }
    }
  } catch (eP) {
    Logger.log("lengkapiKolomTblSekolah tbl_ptk warning: " + eP.message);
  }

  // 3. Lengkapi baris-baris tbl_sekolah
  var dstData = dstSheet.getDataRange().getValues();
  var now = new Date();
  var updated = 0;

  for (var r = 1; r < dstData.length; r++) {
    var row = dstData[r];
    var rNpsn = String(row[0] || "").trim();
    var rNama = String(row[1] || "").trim().toUpperCase();
    if (!rNpsn && !rNama) continue;

    var src = (rNpsn && mapByNpsn[rNpsn]) || (rNama && mapByNama[rNama]) || null;
    var changed = false;

    if (src) {
      if (!rNpsn && src.npsn) { row[0] = src.npsn; rNpsn = src.npsn; changed = true; }
      if (!String(row[3] || "").trim() && src.status) { row[3] = src.status; changed = true; }
      if (!String(row[4] || "").trim() && src.alamat) { row[4] = src.alamat; changed = true; }
      if (!String(row[8] || "").trim() && src.telepon) { row[8] = src.telepon; changed = true; }
      if (!String(row[9] || "").trim() && src.email) { row[9] = src.email; changed = true; }
    }
    if (!String(row[5] || "").trim()) { row[5] = "Secang"; changed = true; }
    if (!String(row[6] || "").trim()) { row[6] = "Magelang"; changed = true; }

    var ks = rNpsn ? ksByNpsn[rNpsn] : null;
    if (ks) {
      if (!String(row[10] || "").trim() && ks.nama) { row[10] = ks.nama; changed = true; }
      if (!String(row[11] || "").trim() && ks.nip) { row[11] = ks.nip; changed = true; }
    }

    if (changed) {
      row[12] = now;
      dstSheet.getRange(r + 1, 1, 1, 13).setValues([row]);
      updated++;
    }
  }

  if (typeof invalidateMasterCache === "function") invalidateMasterCache();
  Logger.log("lengkapiKolomTblSekolah selesai: " + updated + " baris diperbarui.");
  return { updated: updated };
}

/**
 * Menyeragamkan nama_sekolah di tbl_sekolah (dan unit di tbl_ptk) agar mengikuti
 * kolom nama_lengkap pada tbl_users untuk akun sekolah (username = nomor NPSN).
 */
function seragamkanNamaSekolahDariTblUsers() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.SIKS_DB_MASTER);
  var userSheet = ss.getSheetByName("tbl_users");
  var sekSheet = ss.getSheetByName("tbl_sekolah");
  if (!userSheet || !sekSheet) throw new Error("tbl_users atau tbl_sekolah tidak ditemukan.");

  var userData = userSheet.getDataRange().getValues();
  var namaResmiByNpsn = {};
  for (var u = 1; u < userData.length; u++) {
    var uname = String(userData[u][0] || "").trim();
    var uNama = String(userData[u][2] || "").trim();
    var uNpsn = String(userData[u][4] || "").trim();
    if (/^\d{6,10}$/.test(uname) && uNama) {
      namaResmiByNpsn[uname] = uNama;
    } else if (uNpsn && /^\d{6,10}$/.test(uNpsn) && uNama && !namaResmiByNpsn[uNpsn]) {
      namaResmiByNpsn[uNpsn] = uNama;
    }
  }

  // 1. Update tbl_sekolah
  var sekData = sekSheet.getDataRange().getValues();
  var now = new Date();
  var updatedSek = 0;
  for (var s = 1; s < sekData.length; s++) {
    var sNpsn = String(sekData[s][0] || "").trim();
    var sNamaLama = String(sekData[s][1] || "").trim();
    var namaResmi = namaResmiByNpsn[sNpsn];
    if (namaResmi && sNamaLama !== namaResmi) {
      sekSheet.getRange(s + 1, 2).setValue(namaResmi);
      sekSheet.getRange(s + 1, 13).setValue(now);
      updatedSek++;
    }
  }

  // 2. Update kolom unit/Unit Kerja di tbl_ptk agar sinkron
  var updatedPtk = 0;
  var ptkSheet = ss.getSheetByName("tbl_ptk");
  if (ptkSheet && ptkSheet.getLastRow() >= 2) {
    var ptkHdr = ptkSheet.getRange(1, 1, 1, ptkSheet.getLastColumn()).getValues()[0].map(function(h) {
      return String(h || "").trim().toLowerCase();
    });
    var iNpsn = ptkHdr.indexOf("npsn");
    var iUnit = ptkHdr.indexOf("unit kerja");
    if (iUnit === -1) iUnit = ptkHdr.indexOf("unit");
    if (iUnit === -1) iUnit = ptkHdr.indexOf("nama sekolah");

    if (iNpsn > -1 && iUnit > -1) {
      var ptkRows = ptkSheet.getRange(2, 1, ptkSheet.getLastRow() - 1, ptkSheet.getLastColumn()).getValues();
      var unitColVals = [];
      for (var p = 0; p < ptkRows.length; p++) {
        var pNpsn = String(ptkRows[p][iNpsn] || "").trim();
        var curUnit = String(ptkRows[p][iUnit] || "").trim();
        var resmi = namaResmiByNpsn[pNpsn];
        if (resmi && curUnit !== resmi) {
          unitColVals.push([resmi]);
          updatedPtk++;
        } else {
          unitColVals.push([ptkRows[p][iUnit]]);
        }
      }
      if (updatedPtk > 0) {
        ptkSheet.getRange(2, iUnit + 1, unitColVals.length, 1).setValues(unitColVals);
      }
    }
  }

  if (typeof invalidateMasterCache === "function") invalidateMasterCache();
  Logger.log("seragamkanNamaSekolahDariTblUsers selesai. tbl_sekolah: " + updatedSek + ", tbl_ptk: " + updatedPtk);
  return { updatedSekolah: updatedSek, updatedPtk: updatedPtk };
}
