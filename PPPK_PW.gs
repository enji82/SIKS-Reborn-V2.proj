/* ======================================================================
   MODUL: PPPK PW — PERJANJIAN KERJA PARUH WAKTU
   DB Key    : PPPK_PW_DB   (Spreadsheet: 1uIcRgqDbozFoI6_Lf24Ijlq0QbrQFwmcLTMYRzqTNrg)
   Folder PK : PPPK_PW_DOCS (Drive: 1u5tjw-muhroXrPGwlDyQvPmzAhviRpYT) — dikelompokkan per Tahun
   Folder EM : PPPK_PW_EMETERAI (Drive: 1rstky-J_TSuRiEbDWnHBUBFKei1qvlEy)

   Sumber Data Pegawai dari Sheet "Master Data GTK" (PTK_DB):
     - Unit Kerja : Kolom C (Index 2)
     - Nama       : Kolom E (Index 4)
     - NIP        : Kolom H (Index 7)
     - Status Peg : Kolom T (Index 19) — filter PPPK Paruh Waktu / PPPK PW
     - Jabatan    : Kolom Z (Index 25)

   Header Penyimpanan Sheet (PPPK_PW_DB):
     [ID, Unit_Kerja, Nama_Pegawai, NIP, Jabatan, Tahun, Nama_File, URL_File,
      Status, Catatan, Tgl_Unggah, Pengunggah, Tgl_Diubah, Pengubah,
      Tgl_Verifikasi, Verifikator, Read_By]
   ====================================================================== */

const KONFIG_PPPK_PW = {
  DB_KEY: "PPPK_PW_DB",
  get FOLDER_DOCS_ID() { return FOLDER_CONFIG.PPPK_PW_DOCS; },
  get FOLDER_EMETERAI_ID() { return FOLDER_CONFIG.PPPK_PW_EMETERAI; },
  SHEET_HEADER: ["ID", "Unit_Kerja", "Nama_Pegawai", "NIP", "Jabatan", "Tahun", "Nama_File",
                 "URL_File", "Status", "Catatan", "Tgl_Unggah", "Pengunggah",
                 "Tgl_Diubah", "Pengubah", "Tgl_Verifikasi", "Verifikator", "Read_By", "Opsi_Emeterai"],
  STATUS_PPPK_PW: ["PPPK PARUH WAKTU", "PPPK PW", "PPPKPW"]
};

/* -----------------------------------------------------------------------
   HELPER INTERNAL
   ----------------------------------------------------------------------- */

function pppkpw_getOrCreateSheet(tahun) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
  var sheetName = tahun || "Data";
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(KONFIG_PPPK_PW.SHEET_HEADER);
    sheet.getRange(1, 1, 1, KONFIG_PPPK_PW.SHEET_HEADER.length).setFontWeight("bold");
  } else {
    // Sinkronisasi header jika kolom belum lengkap
    var headerCur = sheet.getRange(1, 1, 1, sheet.getLastColumn() || 1).getValues()[0];
    if (headerCur.indexOf("Jabatan") === -1 || headerCur.indexOf("Read_By") === -1 || headerCur.indexOf("Opsi_Emeterai") === -1) {
      sheet.getRange(1, 1, 1, KONFIG_PPPK_PW.SHEET_HEADER.length).setValues([KONFIG_PPPK_PW.SHEET_HEADER]).setFontWeight("bold");
    }
  }
  return sheet;
}

function pppkpw_formatFileName(namaPegawai, nip, unitKerja) {
  var namaClean = String(namaPegawai || "").trim().replace(/[\\/:*?"<>|]/g, "");
  var nipClean = String(nip || "").trim().replace(/[\\/:*?"<>|]/g, "");
  var unitClean = String(unitKerja || "").trim().toUpperCase().replace(/[\\/:*?"<>|]/g, "");
  return namaClean + "_" + nipClean + "_" + unitClean + "_SECANG.pdf";
}

function pppkpw_getOrCreateTargetFolder(tahun, unitKerja) {
  var root = DriveApp.getFolderById(KONFIG_PPPK_PW.FOLDER_DOCS_ID);
  var folderYearName = String(tahun || "Lainnya").replace(/\//g, "-");
  var iterYear = root.getFoldersByName(folderYearName);
  var yearFolder = iterYear.hasNext() ? iterYear.next() : root.createFolder(folderYearName);

  var unitFolderName = String(unitKerja || "Lainnya").trim().toUpperCase();
  var iterUnit = yearFolder.getFoldersByName(unitFolderName);
  var unitFolder = iterUnit.hasNext() ? iterUnit.next() : yearFolder.createFolder(unitFolderName);

  return unitFolder;
}

function pppkpw_getOrCreateYearFolder(tahun) {
  var root = DriveApp.getFolderById(KONFIG_PPPK_PW.FOLDER_DOCS_ID);
  var folderName = String(tahun || "Lainnya").replace(/\//g, "-");
  var iter = root.getFoldersByName(folderName);
  return iter.hasNext() ? iter.next() : root.createFolder(folderName);
}

function pppkpw_genId() {
  return "PW" + new Date().getTime() + Math.floor(Math.random() * 1000);
}

function pppkpw_getAvailableTahun() {
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    return ss.getSheets().map(function(s) { return s.getName(); });
  } catch(e) { return []; }
}

function pppkpw_isPppkPw(statusRaw) {
  var s = String(statusRaw || "").trim().toUpperCase().replace(/\s+/g, " ");
  return s === "PPPK PARUH WAKTU" || s === "PPPK PW" || s === "PPPKPW" || s.indexOf("PARUH") !== -1;
}

function pppkpw_normalizeUnitName(str) {
  return String(str || "").trim().toUpperCase().replace(/\s+/g, " ").replace(/\b0+(\d+)\b/g, "$1");
}

/* -----------------------------------------------------------------------
   1. DATA INISIALISASI — Unit, Pegawai, NIP, Jabatan
   ----------------------------------------------------------------------- */

function pppkpw_getInitData(unitFilter) {
  try {
    var unitList = [];
    var pegawaiMap = {};
    var npsnMap = {};
    var jenjangMap = {};
    var sekolahMasterList = [];

    // 0. Ambil Data Sekolah Resmi dari SIKS_DB_MASTER (tbl_sekolah)
    try {
      var listSekolah = getMasterSekolah();
      listSekolah.forEach(function(s) {
        var npsn = String(s.npsn || "").trim();
        var jenjang = String(s.jenjang || "").trim();
        var nama = String(s.nama || "").trim();
        if (nama) {
          if (npsn) npsnMap[nama] = npsn;
          if (jenjang) jenjangMap[nama] = jenjang;
          sekolahMasterList.push({ npsn: npsn, jenjang: jenjang, nama: nama });
        }
      });
    } catch (eSek) {
      Logger.log("pppkpw_getInitData sekolah master error: " + eSek.message);
    }

    // 1. Coba ambil dari Master Data Pegawai Terpadu (PPPK Paruh Waktu)
    var successUnified = false;
    try {
      if (typeof getMasterPegawaiUnified === "function") {
        var listPw = getMasterPegawaiUnified({ jenisPegawai: "PPPK_PW" });
        if (Array.isArray(listPw) && listPw.length > 0) {
          var targetNorm = (unitFilter && unitFilter !== "SEMUA") ? pppkpw_normalizeUnitName(unitFilter) : "";
          listPw.forEach(function(p) {
            var unit = String(p.unit || "").trim();
            var nama = String(p.nama || "").trim();
            var nip  = String(p.nip || "").trim();
            var jabatan = String(p.tugas || p.jabatan || "").trim();
            if (!unit || !nama) return;

            var unitNorm = pppkpw_normalizeUnitName(unit);
            if (targetNorm && unitNorm !== targetNorm) return;

            if (unitList.indexOf(unit) === -1) unitList.push(unit);
            if (!pegawaiMap[unit]) pegawaiMap[unit] = [];
            pegawaiMap[unit].push({ nama: nama, nip: nip, jabatan: jabatan });

            // Lengkapi npsnMap dari data pegawai jika belum ada
            if (p.npsn && !npsnMap[unit]) npsnMap[unit] = String(p.npsn).trim();
          });
          successUnified = unitList.length > 0;
        }
      }
    } catch (eUnified) {
      Logger.log("pppkpw_getInitData unified warning: " + eUnified.message);
    }

    // 2. Fallback langsung ke sheet jika helper terpadu kosong
    if (!successUnified) {
      var sheet = getSheet("PTK_DB", "Master Data GTK");
      if (sheet) {
        var lastRow = sheet.getLastRow();
        if (lastRow >= 2) {
          var data = sheet.getRange(2, 1, lastRow - 1, 26).getDisplayValues();
          var targetNorm2 = (unitFilter && unitFilter !== "SEMUA") ? pppkpw_normalizeUnitName(unitFilter) : "";
          data.forEach(function(row) {
            if (!row[0]) return;
            if (!pppkpw_isPppkPw(row[19])) return; // Kolom T
            var unit    = String(row[2] || "").trim(); // Kolom C
            var nama    = String(row[4] || "").trim(); // Kolom E
            var nip     = String(row[7] || "").trim(); // Kolom H
            var jabatan = String(row[25] || "").trim(); // Kolom Z
            if (!unit || !nama) return;

            var unitNorm = pppkpw_normalizeUnitName(unit);
            if (targetNorm2 && unitNorm !== targetNorm2) return;

            if (unitList.indexOf(unit) === -1) unitList.push(unit);
            if (!pegawaiMap[unit]) pegawaiMap[unit] = [];
            pegawaiMap[unit].push({ nama: nama, nip: nip, jabatan: jabatan });
          });
        }
      }
    }

    // Bangun unitObjects (gabungan unitList dengan jenjang & npsn dari Data_Sekolah)
    var unitObjects = unitList.map(function(u) {
      return {
        nama: u,
        jenjang: jenjangMap[u] || "",
        npsn: npsnMap[u] || ""
      };
    });

    // Ambil daftar unik seluruh jenjang dari sekolahMasterList / unitObjects
    var setJenjangMaster = new Set();
    sekolahMasterList.forEach(function(s) { if (s.jenjang) setJenjangMaster.add(s.jenjang.toUpperCase()); });
    unitObjects.forEach(function(u) { if (u.jenjang) setJenjangMaster.add(u.jenjang.toUpperCase()); });
    var jenjangList = Array.from(setJenjangMaster).sort();

    unitList.sort();
    Object.keys(pegawaiMap).forEach(function(u) {
      pegawaiMap[u].sort(function(a, b) { return a.nama.localeCompare(b.nama); });
    });
    var tahunList = pppkpw_getAvailableTahun();
    return JSON.stringify({
      success: true,
      unitList: unitList,
      unitObjects: unitObjects,
      sekolahMasterList: sekolahMasterList,
      jenjangList: jenjangList,
      npsnMap: npsnMap,
      pegawaiMap: pegawaiMap,
      tahunList: tahunList
    });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

function pppkpw_getDaftarPegawai(unitKerja) {
  try {
    var result = [];

    // 1. Coba dari helper master data terpadu
    try {
      if (typeof getMasterPegawaiUnified === "function") {
        var listPw = getMasterPegawaiUnified({ filterUnit: unitKerja, jenisPegawai: "PPPK_PW" });
        if (Array.isArray(listPw) && listPw.length > 0) {
          result = listPw.map(function(p) {
            return { nama: p.nama, nip: p.nip, jabatan: (p.tugas || p.jabatan || "") };
          });
          result.sort(function(a, b) { return a.nama.localeCompare(b.nama); });
          return JSON.stringify({ success: true, data: result });
        }
      }
    } catch (eUnified) {
      Logger.log("pppkpw_getDaftarPegawai unified warning: " + eUnified.message);
    }

    // 2. Fallback jika helper belum tersedia
    var sheet = getSheet("PTK_DB", "Master Data GTK");
    if (!sheet) return JSON.stringify({ success: true, data: [] });
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return JSON.stringify({ success: true, data: [] });
    var data = sheet.getRange(2, 1, lastRow - 1, 26).getDisplayValues();
    var targetNorm = pppkpw_normalizeUnitName(unitKerja);
    data.forEach(function(row) {
      if (!row[0]) return;
      if (!pppkpw_isPppkPw(row[19])) return; // Kolom T
      var unit    = String(row[2] || "").trim(); // Kolom C
      var unitNorm = pppkpw_normalizeUnitName(unit);
      if (targetNorm && unitNorm !== targetNorm) return;
      var nama    = String(row[4] || "").trim(); // Kolom E
      var nip     = String(row[7] || "").trim(); // Kolom H
      var jabatan = String(row[25] || "").trim(); // Kolom Z
      if (!nama) return;
      result.push({ nama: nama, nip: nip, jabatan: jabatan });
    });
    result.sort(function(a, b) { return a.nama.localeCompare(b.nama); });
    return JSON.stringify({ success: true, data: result });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

/* -----------------------------------------------------------------------
   2. GET DATA — Daftar Berkas
   ----------------------------------------------------------------------- */

function pppkpw_getData(unitFilter, tahun) {
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var sheets = ss.getSheets();
    var result = [];
    var targetUnit = String(unitFilter || "").trim().toUpperCase();
    var targetTahun = String(tahun || "").trim();

    sheets.forEach(function(sheet) {
      var sheetName = sheet.getName();
      if (sheetName.indexOf("SPMT") === 0) return;
      if (targetTahun && targetTahun !== "SEMUA" && sheetName !== targetTahun) return;
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return;
      var data = sheet.getDataRange().getDisplayValues();
      for (var i = 1; i < data.length; i++) {
        if (!data[i][0]) continue;
        var rUnit = String(data[i][1] || "").trim().toUpperCase();
        if (targetUnit && targetUnit !== "SEMUA" && rUnit !== targetUnit) continue;
        result.push({
          rowId: i + 1, sheetName: sheetName,
          id: data[i][0],
          unit_kerja:   data[i][1],
          nama_pegawai: data[i][2],
          nip:          data[i][3],
          jabatan:      data[i][4] || "-",
          tahun:        data[i][5],
          nama_file:    data[i][6],
          url_file:     data[i][7],
          status:       data[i][8] || "Diproses",
          catatan:      data[i][9] || "",
          tgl_unggah:   data[i][10] || "-",
          pengunggah:   data[i][11] || "-",
          tgl_diubah:   data[i][12] || "-",
          pengubah:     data[i][13] || "-",
          tgl_verifikasi: data[i][14] || "-",
          verifikator:  data[i][15] || "-",
          read_by:      data[i][16] || "",
          opsi_emeterai: data[i][17] || "Titip tempel e-meterai kolektif."
        });
      }
    });

    function pppkpw_parseDateTime(dStr) {
      if (!dStr || dStr === "-" || String(dStr).trim() === "") return 0;
      try {
        dStr = String(dStr).replace(/'/g, "").trim();
        var p = dStr.split(" ");
        if (!p[0]) return 0;
        var dateParts = p[0].split(/[-/]/);
        if (dateParts.length < 3) return 0;
        var timeParts = p[1] ? p[1].split(":") : ["00", "00", "00"];
        var year, month, day;
        if (dateParts[0].length === 4) {
          year = parseInt(dateParts[0], 10);
          month = parseInt(dateParts[1], 10) - 1;
          day = parseInt(dateParts[2], 10);
        } else {
          year = parseInt(dateParts[2], 10);
          month = parseInt(dateParts[1], 10) - 1;
          day = parseInt(dateParts[0], 10);
        }
        var hours = parseInt(timeParts[0] || 0, 10);
        var minutes = parseInt(timeParts[1] || 0, 10);
        var seconds = parseInt(timeParts[2] || 0, 10);
        return new Date(year, month, day, hours, minutes, seconds).getTime() || 0;
      } catch(e) {
        return 0;
      }
    }

    result.sort(function(a, b) {
      var actA = Math.max(pppkpw_parseDateTime(a.tgl_unggah), pppkpw_parseDateTime(a.tgl_diubah), pppkpw_parseDateTime(a.tgl_verifikasi));
      var actB = Math.max(pppkpw_parseDateTime(b.tgl_unggah), pppkpw_parseDateTime(b.tgl_diubah), pppkpw_parseDateTime(b.tgl_verifikasi));
      if (actB === actA) {
        return (b.rowId || 0) - (a.rowId || 0);
      }
      return actB - actA;
    });

    return JSON.stringify({ success: true, data: result });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

/* -----------------------------------------------------------------------
   3. SIMPAN
   ----------------------------------------------------------------------- */

function pppkpw_simpan(payload, fileData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    if (!payload.unit_kerja) return JSON.stringify({ success: false, message: "Unit Kerja tidak boleh kosong." });
    if (!payload.nama_pegawai) return JSON.stringify({ success: false, message: "Nama Pegawai tidak boleh kosong." });
    if (!payload.tahun) return JSON.stringify({ success: false, message: "Tahun Kontrak tidak boleh kosong." });
    if (!fileData || !fileData.data) return JSON.stringify({ success: false, message: "File Draft PK wajib diunggah." });

    var estimatedSize = Math.round(fileData.data.length * 0.75);
    if (estimatedSize > 1100000) return JSON.stringify({ success: false, message: "Ukuran file melebihi batas maksimal 1 MB." });

    var sheet = pppkpw_getOrCreateSheet(payload.tahun);
    var existingData = sheet.getDataRange().getDisplayValues();
    for (var i = 1; i < existingData.length; i++) {
      if (String(existingData[i][2] || "").trim().toLowerCase() === String(payload.nama_pegawai).trim().toLowerCase() &&
          String(existingData[i][3] || "").trim() === String(payload.nip || "").trim() &&
          String(existingData[i][5] || "").trim() === String(payload.tahun).trim()) {
        var stDup = String(existingData[i][8] || "").toLowerCase();
        if (stDup === "diverifikasi") return JSON.stringify({ success: false, message: "Dokumen " + payload.nama_pegawai + " sudah Diverifikasi, tidak dapat ditambah ulang." });
        return JSON.stringify({ success: false, message: "Data untuk pegawai ini dan tahun ini sudah ada. Gunakan tombol Edit." });
      }
    }

    var targetFolder = pppkpw_getOrCreateTargetFolder(payload.tahun, payload.unit_kerja);
    var namaFile = pppkpw_formatFileName(payload.nama_pegawai, payload.nip, payload.unit_kerja);
    var iterFile = targetFolder.getFilesByName(namaFile);
    while (iterFile.hasNext()) { try { iterFile.next().setTrashed(true); } catch(ex) {} }

    var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), "application/pdf", namaFile);
    var file = targetFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var fileUrl = file.getUrl();

    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    var pengunggah = String(payload.user_login || "").trim();
    if (!pengunggah || /^\d+$/.test(pengunggah)) {
      pengunggah = payload.unit_kerja || pengunggah || "User";
    }

    sheet.appendRow([
      pppkpw_genId(),
      payload.unit_kerja,
      payload.nama_pegawai,
      payload.nip || "",
      payload.jabatan || "",
      payload.tahun,
      namaFile,
      fileUrl,
      "Diproses",
      "",
      now,
      pengunggah,
      "", "", "", "",
      "User",
      payload.opsi_emeterai || "Titip tempel e-meterai kolektif (Rp. 10.000,-)"
    ]);

    SpreadsheetApp.flush();
    pppkpw_invalidateCache(payload.tahun);
    return JSON.stringify({ success: true, message: "Draft PK berhasil diunggah dan disimpan." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally { lock.releaseLock(); }
}

/* -----------------------------------------------------------------------
   4. PERBAIKI
   ----------------------------------------------------------------------- */

function pppkpw_perbaiki(payload, fileData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var sheet = pppkpw_getOrCreateSheet(payload.sheetName || payload.tahun);
    var r = parseInt(payload.rowId);
    var oldUrl = sheet.getRange(r, 8).getValue(); // Col H: URL_File
    var newFileUrl = oldUrl;
    var namaFile = sheet.getRange(r, 7).getValue(); // Col G: Nama_File

    var currentStatus = String(sheet.getRange(r, 9).getValue() || "").toLowerCase(); // Col I: Status
    if (currentStatus === "diverifikasi") return JSON.stringify({ success: false, message: "Dokumen sudah Diverifikasi, tidak dapat diubah." });

    if (fileData && fileData.data) {
      var estimatedSize = Math.round(fileData.data.length * 0.75);
      if (estimatedSize > 1100000) return JSON.stringify({ success: false, message: "Ukuran file melebihi batas maksimal 1 MB." });

      if (oldUrl && oldUrl.indexOf("drive.google.com") !== -1) {
        try {
          var match = oldUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || oldUrl.match(/id=([a-zA-Z0-9_-]+)/);
          if (match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true);
        } catch(ex) {}
      }
      var unitKerja = payload.unit_kerja || sheet.getRange(r, 2).getValue();
      var namaPegawai = payload.nama_pegawai || sheet.getRange(r, 3).getValue();
      var nip = payload.nip || sheet.getRange(r, 4).getValue();
      var tahun = payload.tahun || payload.sheetName || sheet.getRange(r, 6).getValue();

      var targetFolder = pppkpw_getOrCreateTargetFolder(tahun, unitKerja);
      namaFile = pppkpw_formatFileName(namaPegawai, nip, unitKerja);
      var iterFile = targetFolder.getFilesByName(namaFile);
      while (iterFile.hasNext()) { try { iterFile.next().setTrashed(true); } catch(ex) {} }

      var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), "application/pdf", namaFile);
      var newFile = targetFolder.createFile(blob);
      newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      newFileUrl = newFile.getUrl();
    }

    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    var pengubah = String(payload.user_login || "").trim();
    if (!pengubah || /^\d+$/.test(pengubah)) {
      pengubah = (payload.unit_kerja || sheet.getRange(r, 2).getValue() || pengubah || "User");
    }

    sheet.getRange(r, 5).setValue(payload.jabatan || ""); // Col E: Jabatan
    sheet.getRange(r, 7).setValue(namaFile);              // Col G: Nama_File
    sheet.getRange(r, 8).setValue(newFileUrl);             // Col H: URL_File
    sheet.getRange(r, 9).setValue("Diproses");            // Col I: Status
    sheet.getRange(r, 10).setValue("");                   // Col J: Catatan
    sheet.getRange(r, 13).setValue(now);                  // Col M: Tgl_Diubah
    sheet.getRange(r, 14).setValue(pengubah);             // Col N: Pengubah
    sheet.getRange(r, 15).setValue("");                   // Col O: Tgl_Verif
    sheet.getRange(r, 16).setValue("");                   // Col P: Verifikator
    sheet.getRange(r, 17).setValue("User");               // Col Q: Read_By
    if (payload.opsi_emeterai) {
      sheet.getRange(r, 18).setValue(payload.opsi_emeterai); // Col R: Opsi_Emeterai
    }

    SpreadsheetApp.flush();
    pppkpw_invalidateCache(payload.sheetName || payload.tahun);
    return JSON.stringify({ success: true, message: "Data berhasil diperbarui." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally { lock.releaseLock(); }
}

/* -----------------------------------------------------------------------
   5. HAPUS
   ----------------------------------------------------------------------- */

function pppkpw_hapus(rowId, sheetName, securityCode) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = new Date();
    var kd = d.getFullYear() + "" + String(d.getMonth() + 1).padStart(2, "0") + "" + String(d.getDate()).padStart(2, "0");
    if (String(securityCode).trim() !== kd) return JSON.stringify({ success: false, message: "Kode Keamanan Salah!" });

    var sheet = pppkpw_getOrCreateSheet(sheetName);
    var r = parseInt(rowId);
    var urlDrive = sheet.getRange(r, 8).getValue(); // Col H: URL_File
    if (urlDrive && urlDrive.indexOf("drive.google.com") !== -1) {
      try {
        var match = urlDrive.match(/\/d\/([a-zA-Z0-9_-]+)/) || urlDrive.match(/id=([a-zA-Z0-9_-]+)/);
        if (match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true);
      } catch(ex) {}
    }
    sheet.deleteRow(r);
    SpreadsheetApp.flush();
    pppkpw_invalidateCache(sheetName);
    return JSON.stringify({ success: true, message: "Data berhasil dihapus." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally { lock.releaseLock(); }
}

/* -----------------------------------------------------------------------
   6. VERIFIKASI
   ----------------------------------------------------------------------- */

function pppkpw_verifikasi(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = pppkpw_getOrCreateSheet(payload.sheetName);
    var r = parseInt(payload.rowId);
    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    var verifikator = String(payload.verifikator || "").trim();
    if (!verifikator || /^\d+$/.test(verifikator)) {
      verifikator = "Admin";
    }

    sheet.getRange(r, 9).setValue(payload.status);          // Col I: Status
    sheet.getRange(r, 10).setValue(payload.catatan || "");   // Col J: Catatan
    sheet.getRange(r, 15).setValue(now);                    // Col O: Tgl_Verif
    sheet.getRange(r, 16).setValue(verifikator);            // Col P: Verifikator
    sheet.getRange(r, 17).setValue("Admin");                // Col Q: Read_By

    SpreadsheetApp.flush();
    pppkpw_invalidateCache(payload.sheetName);
    return JSON.stringify({ success: true, message: "Status berhasil diperbarui menjadi " + payload.status + "." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally { lock.releaseLock(); }
}

/* -----------------------------------------------------------------------
   7. DASHBOARD
   ----------------------------------------------------------------------- */

function pppkpw_getAllPegawaiForDash_(unitFilter) {
  var allPegawai = [];
  var targetUnit = String(unitFilter || "").trim().toUpperCase();

  try {
    if (typeof getMasterPegawaiUnified === "function") {
      var listPw = getMasterPegawaiUnified({ jenisPegawai: "PPPK_PW" });
      if (Array.isArray(listPw) && listPw.length > 0) {
        listPw.forEach(function(p) {
          var unit = String(p.unit || "").trim();
          if (targetUnit && targetUnit !== "SEMUA" && unit.toUpperCase() !== targetUnit) return;
          var nama = String(p.nama || "").trim();
          if (!nama) return;
          allPegawai.push({
            unit: unit,
            nama: nama,
            nip: String(p.nip || "").trim(),
            jabatan: String(p.tugas || p.jabatan || "").trim()
          });
        });
        return allPegawai;
      }
    }
  } catch (eUnified) {
    Logger.log("pppkpw_getAllPegawaiForDash_ unified warning: " + eUnified.message);
  }

  var sheet = getSheet("PTK_DB", "Master Data GTK");
  if (sheet && sheet.getLastRow() >= 2) {
    var ptkData = sheet.getRange(2, 1, sheet.getLastRow() - 1, 26).getDisplayValues();
    ptkData.forEach(function(row) {
      if (!row[0] || !pppkpw_isPppkPw(row[19])) return;
      var unit = String(row[2] || "").trim();
      if (targetUnit && targetUnit !== "SEMUA" && unit.toUpperCase() !== targetUnit) return;
      var nama = String(row[4] || "").trim();
      if (!nama) return;
      allPegawai.push({
        unit: unit,
        nama: nama,
        nip: String(row[7] || "").trim(),
        jabatan: String(row[25] || "").trim()
      });
    });
  }
  return allPegawai;
}

function pppkpw_getSekolahMaps_() {
  var npsnMap = {};
  var jenjangMap = {};
  try {
    var listSekolah = getMasterSekolah();
    listSekolah.forEach(function(s) {
      var npsn = String(s.npsn || "").trim();
      var jenjang = String(s.jenjang || "").trim();
      var nama = String(s.nama || "").trim();
      if (nama) {
        if (npsn) npsnMap[nama] = npsn;
        if (jenjang) jenjangMap[nama] = jenjang;
      }
    });
  } catch (esk) {
    Logger.log("pppkpw_getSekolahMaps_ error: " + esk.message);
  }
  return { npsnMap: npsnMap, jenjangMap: jenjangMap };
}

function pppkpw_getDashboardData(unitFilter, tahun, forceRefresh) {
  try {
    var cacheKey = "PPPKPW_DASH_" + (tahun || "ALL") + "_" + (unitFilter || "ALL");
    if (!forceRefresh) {
      var cached = getLargeCache(cacheKey);
      if (cached) return cached;
    }

    var allPegawai = pppkpw_getAllPegawaiForDash_(unitFilter);

    var uploadedMap = {};
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var dbSheets = ss.getSheets();
    dbSheets.forEach(function(s) {
      var sName = s.getName();
      if (sName.indexOf("SPMT") === 0) return;
      if (tahun && tahun !== "SEMUA" && sName !== tahun) return;
      var lr = s.getLastRow();
      if (lr < 2) return;
      var rows = s.getDataRange().getDisplayValues();
      for (var i = 1; i < rows.length; i++) {
        if (!rows[i][0]) continue;
        // Key: nama|nip|tahun
        var key = String(rows[i][2] || "").trim().toLowerCase() + "|" + String(rows[i][3] || "").trim() + "|" + String(rows[i][5] || "").trim();
        uploadedMap[key] = { status: String(rows[i][8] || "Diproses").trim(), tahun: sName };
      }
    });

    // Bangun npsnMap dan jenjangMap dari SIKS_DB_MASTER (tbl_sekolah)
    var sekMaps = pppkpw_getSekolahMaps_();
    var npsnMap = sekMaps.npsnMap;
    var jenjangMap = sekMaps.jenjangMap;

    var unitMap = {};
    allPegawai.forEach(function(p) {
      if (!unitMap[p.unit]) unitMap[p.unit] = { unit: p.unit, total: 0, sudah: 0, belum: 0, diverifikasi: 0, diproses: 0, ditolak: 0, listSudah: [], listBelum: [] };
      var key = p.nama.toLowerCase() + "|" + p.nip + "|" + (tahun && tahun !== "SEMUA" ? tahun : "");
      var foundEntry = uploadedMap[key] || null;

      if (!foundEntry && (!tahun || tahun === "SEMUA")) {
        var prefix = p.nama.toLowerCase() + "|" + p.nip + "|";
        var keys = Object.keys(uploadedMap);
        for (var ki = 0; ki < keys.length; ki++) {
          if (keys[ki].indexOf(prefix) === 0) { foundEntry = uploadedMap[keys[ki]]; break; }
        }
      }

      unitMap[p.unit].total++;
      if (foundEntry) {
        unitMap[p.unit].sudah++;
        var stL = String(foundEntry.status || "Diproses").toLowerCase();
        if (stL === "disetujui" || stL === "diverifikasi") unitMap[p.unit].diverifikasi++;
        else if (stL === "revisi") unitMap[p.unit].revisi = (unitMap[p.unit].revisi || 0) + 1;
        else if (stL === "ditolak") unitMap[p.unit].ditolak++;
        else unitMap[p.unit].diproses++;
        unitMap[p.unit].listSudah.push({ nama: p.nama, nip: p.nip, jabatan: p.jabatan, status: foundEntry.status });
      } else {
        unitMap[p.unit].belum++;
        unitMap[p.unit].listBelum.push({ nama: p.nama, nip: p.nip, jabatan: p.jabatan });
      }
    });

    var detailUnit = [];
    Object.keys(unitMap).forEach(function(k) {
      var item = unitMap[k];
      item.npsn = npsnMap[k] || k;
      item.namaSekolah = k;
      item.jenjang = jenjangMap[k] || "";
      detailUnit.push(item);
    });
    detailUnit.sort(function(a, b) { return a.unit.localeCompare(b.unit); });

    var totPegawai = 0, totSudah = 0, totBelum = 0, totDiverifikasi = 0, totDiproses = 0, totDitolak = 0;
    detailUnit.forEach(function(u) {
      totPegawai += u.total; totSudah += u.sudah; totBelum += u.belum;
      totDiverifikasi += u.diverifikasi; totDiproses += u.diproses; totDitolak += u.ditolak;
    });

    var result = JSON.stringify({
      success: true,
      totalPegawai: totPegawai, totalSudah: totSudah, totalBelum: totBelum,
      totalDiverifikasi: totDiverifikasi, totalDiproses: totDiproses, totalDitolak: totDitolak,
      detailUnit: detailUnit
    });
    try { putLargeCache(cacheKey, result, 900); } catch(ce) {}
    return result;
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

function pppkpw_invalidateCache(tahun, unit) {
  try {
    ["ALL", "SEMUA"].forEach(function(u) {
      removeLargeCache("PPPKPW_DASH_" + (tahun || "ALL") + "_" + u);
      removeLargeCache("PPPKPW_DASH_ALL_" + u);
    });
    if (typeof invalidateNotifCacheForModule === 'function') {
      invalidateNotifCacheForModule("pppkpw", "admin", unit || "");
      invalidateNotifCacheForModule("pppkpw", "user", unit || "");
    }
  } catch(e) {}
}

/* -----------------------------------------------------------------------
   8. NOTIFIKASI
   ----------------------------------------------------------------------- */

function getNotifikasiPPPKPW(role, unit) {
  return _getNotifikasiPPPKPWInternal(role, unit, false);
}

function getNotifikasiPPPKPWSPMT(role, unit) {
  return _getNotifikasiPPPKPWInternal(role, unit, true);
}

function _getNotifikasiPPPKPWInternal(role, unit, isSpmtOnly) {
  try {
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var notifList = [];
    var unreadCount = 0;
    var userUnitNorm = (unit && String(unit).trim() !== "") ? pppkpw_normalizeUnitName(unit) : "";

    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var sheets = ss.getSheets();

    sheets.forEach(function(sheet) {
      var sName = sheet.getName();
      var isSpmtSheet = sName.indexOf("SPMT") === 0;

      // Filter berdasarkan tipe: jika isSpmtOnly=true hanya sheet SPMT, sebaliknya hanya sheet non-SPMT (Draft PK)
      if (isSpmtOnly && !isSpmtSheet) return;
      if (!isSpmtOnly && isSpmtSheet) return;

      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return;
      var data = sheet.getDataRange().getDisplayValues();

      for (var i = 1; i < data.length; i++) {
        var rowId   = String(data[i][0] || "").trim(); // Col A: ID
        var rUnit   = String(data[i][1] || "").trim(); // Col B: Unit_Kerja
        var rNama   = String(data[i][2] || "").trim(); // Col C: Nama_Pegawai
        var rTahun  = String(data[i][5] || "").trim(); // Col F: Tahun
        var status  = String(data[i][8] || "").trim(); // Col I: Status

        // Abaikan baris kosong (ID dan Nama Pegawai kosong)
        if (!rowId && !rNama) continue;

        var stLower = status.toLowerCase();
        // Hanya dianggap "Diproses" jika status eksplisit bernilai proses/pending atau kosong saat data nama ada
        var isDiproses = (stLower === "diproses" || stLower === "proses" || stLower === "pending" || status === "");

        var isTarget = false;
        if (isAdmin) {
          // Admin hanya menerima notifikasi jika statusnya memang belum diverifikasi (masih Diproses)
          isTarget = isDiproses;
        } else {
          // User menerima notifikasi jika unit kerja cocok dan berkas sudah diverifikasi/direspons admin
          var rUnitNorm = pppkpw_normalizeUnitName(rUnit);
          isTarget = (userUnitNorm !== "" && rUnitNorm === userUnitNorm && !isDiproses);
        }

        if (isTarget) {
          var isRead = false;
          var readBy = String(data[i][16] || "").trim(); // Col Q: Read_By
          var readByList = readBy === "" ? [] : readBy.split(",");
          
          if (isAdmin) {
            if (readByList.indexOf("Admin") > -1) isRead = true;
            if (!isRead) unreadCount++;
          } else {
            if (readByList.indexOf("User") > -1) isRead = true;
            if (!isRead) unreadCount++;
          }

          var labelKriteria = isSpmtSheet 
            ? "SPMT " + (rTahun || sName.replace(/^SPMT\s*/i, ""))
            : "Draft PK " + (rTahun || sName);

          notifList.push({
            rowId: i + 1,
            sheetName: sName,
            source: isSpmtSheet ? "PPPK_PW_SPMT" : "PPPK PW",
            nama: rNama,
            namaSd: rUnit,
            kriteria: labelKriteria,
            status: isDiproses ? "Diproses" : status,
            waktu: (data[i][14] && !isDiproses) ? data[i][14] : (data[i][12] && data[i][12] !== "-" ? data[i][12] : data[i][10]),
            isRead: isRead
          });
        }
      }
    });

    // Urutkan notifikasi: yang belum dibaca lebih dulu, lalu berdasarkan row terbaru
    notifList.sort(function(a, b) {
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return (b.rowId || 0) - (a.rowId || 0);
    });

    return {
      count: unreadCount,
      recent: notifList.slice(0, 5)
    };
  } catch(e) {
    Logger.log("Error getNotifikasiPPPKPW: " + e.message);
    return { count: 0, recent: [] };
  }
}

function pppkpw_tandaiNotifDibaca(rowId, sheetName, role) {
  try {
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var readMark = isAdmin ? "Admin" : "User";

    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var sheet = sheetName ? ss.getSheetByName(sheetName) : ss.getSheets()[0];
    if (!sheet) return false;

    var row = parseInt(rowId, 10);
    if (isNaN(row) || row < 2) return false;

    var currentReadBy = String(sheet.getRange(row, 17).getDisplayValue() || "").trim();
    var list = currentReadBy === "" ? [] : currentReadBy.split(",");
    if (list.indexOf(readMark) === -1) {
      list.push(readMark);
      sheet.getRange(row, 17).setValue(list.join(","));
      SpreadsheetApp.flush();
    }
    var isSpmt = sheet.getName().indexOf("SPMT") === 0;
    if (typeof invalidateNotifCacheForModule === 'function') {
      invalidateNotifCacheForModule(isSpmt ? "pppkpw_spmt" : "pppkpw", role, "");
    }
    return true;
  } catch(e) {
    return false;
  }
}

function pppkpw_tandaiSemuaNotifDibaca(role, unit) {
  try {
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var readMark = isAdmin ? "Admin" : "User";
    var userUnitNorm = (unit && String(unit).trim() !== "") ? pppkpw_normalizeUnitName(unit) : "";

    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var sheets = ss.getSheets();

    sheets.forEach(function(sheet) {
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return;
      var data = sheet.getDataRange().getDisplayValues();

      for (var i = 1; i < data.length; i++) {
        var rowId  = String(data[i][0] || "").trim();
        var rUnit  = String(data[i][1] || "").trim();
        var status = String(data[i][8] || "").trim();
        if (!rowId && !data[i][2]) continue;

        var stLower = status.toLowerCase();
        var isDiproses = (stLower === "diproses" || stLower === "proses" || stLower === "pending" || status === "");
        var shouldMark = false;

        if (isAdmin && isDiproses) shouldMark = true;
        if (!isAdmin && userUnitNorm !== "" && pppkpw_normalizeUnitName(rUnit) === userUnitNorm && !isDiproses) shouldMark = true;

        if (shouldMark) {
          var currentReadBy = String(data[i][16] || "").trim();
          var list = currentReadBy === "" ? [] : currentReadBy.split(",");
          if (list.indexOf(readMark) === -1) {
            list.push(readMark);
            sheet.getRange(i + 1, 17).setValue(list.join(","));
          }
        }
      }
    });
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') {
      invalidateNotifCacheForModule("pppkpw", role, unit || "");
    }
    return true;
  } catch(e) {
    return false;
  }
}

/* -----------------------------------------------------------------------
   9. E-METERAI (FILE EXPLORER)
   ----------------------------------------------------------------------- */

function pppkpw_getEMeteraiFiles(folderId) {
  return pppkpw_getEMeteraiExplorer(folderId);
}

function pppkpw_getEMeteraiExplorer(targetFolderId, forceRefresh) {
  try {
    var rootId = KONFIG_PPPK_PW.FOLDER_EMETERAI_ID;
    var currentId = (targetFolderId && String(targetFolderId).trim() !== "" && targetFolderId !== "ROOT") ? targetFolderId : rootId;
    
    var cacheKey = "EMETERAI_FOLDER_V2_" + currentId;
    var cache = CacheService.getScriptCache();
    if (!forceRefresh) {
      var metaRaw = cache.get(cacheKey + "_META");
      if (metaRaw) {
        var chunkCount = parseInt(metaRaw, 10) || 0;
        if (chunkCount > 0) {
          var keys = [];
          for (var k = 0; k < chunkCount; k++) keys.push(cacheKey + "_" + k);
          var chunkMap = cache.getAll(keys);
          var assembled = "";
          var complete = true;
          for (var c = 0; c < chunkCount; c++) {
            if (!chunkMap[cacheKey + "_" + c]) { complete = false; break; }
            assembled += chunkMap[cacheKey + "_" + c];
          }
          if (complete && assembled) return assembled;
        }
      }
    }

    var isRoot = (currentId === rootId);
    var folders = [];
    var files = [];
    var parentId = null;
    var parentName = null;
    var currentName = isRoot ? "Draft E-meterai" : "";
    var usedFastApi = false;

    // Fast path: Drive v3 Advanced Service (1 batch request per 1000 items)
    if (typeof Drive !== 'undefined' && Drive.Files && Drive.Files.list) {
      try {
        if (!isRoot) {
          var meta = Drive.Files.get(currentId, {
            fields: "id, name, parents",
            supportsAllDrives: true
          });
          currentName = (meta && meta.name) ? meta.name : "Folder";
          if (meta && meta.parents && meta.parents.length > 0) {
            parentId = meta.parents[0];
          }
        }

        var pageToken = null;
        do {
          var listOpts = {
            q: "'" + currentId + "' in parents and trashed = false",
            fields: "nextPageToken, files(id, name, mimeType)",
            pageSize: 1000,
            supportsAllDrives: true,
            includeItemsFromAllDrives: true
          };
          if (pageToken) listOpts.pageToken = pageToken;
          var listRes = Drive.Files.list(listOpts);
          var items = (listRes && listRes.files) ? listRes.files : [];
          for (var idx = 0; idx < items.length; idx++) {
            var it = items[idx];
            if (it.mimeType === "application/vnd.google-apps.folder") {
              folders.push({ id: it.id, name: it.name });
            } else {
              files.push({ id: it.id, nama: it.name });
            }
          }
          pageToken = listRes ? listRes.nextPageToken : null;
        } while (pageToken);

        usedFastApi = true;
      } catch (fastErr) {
        folders = [];
        files = [];
        usedFastApi = false;
      }
    }

    // Fallback path: DriveApp
    if (!usedFastApi) {
      var currentFolder = DriveApp.getFolderById(currentId);
      currentName = isRoot ? "Draft E-meterai" : currentFolder.getName();

      var subfolderIter = currentFolder.getFolders();
      while (subfolderIter.hasNext()) {
        var sub = subfolderIter.next();
        folders.push({
          id: sub.getId(),
          name: sub.getName()
        });
      }

      var fileIter = currentFolder.getFiles();
      while (fileIter.hasNext()) {
        var f = fileIter.next();
        files.push({
          id: f.getId(),
          nama: f.getName()
        });
      }

      if (!isRoot) {
        var parents = currentFolder.getParents();
        if (parents.hasNext()) {
          var p = parents.next();
          parentId = p.getId();
          parentName = p.getName();
        }
      }
    }

    folders.sort(function(a, b) { return b.name.localeCompare(a.name); });
    files.sort(function(a, b) { return a.nama.localeCompare(b.nama); });

    var resultObj = {
      success: true,
      currentFolder: {
        id: currentId,
        name: currentName || "Draft E-meterai",
        isRoot: isRoot,
        parentId: parentId,
        parentName: parentName
      },
      folders: folders,
      files: files
    };

    var jsonStr = JSON.stringify(resultObj);
    try {
      var CHUNK_SIZE = 90000;
      var totalChunks = Math.ceil(jsonStr.length / CHUNK_SIZE) || 1;
      var payloadMap = {};
      payloadMap[cacheKey + "_META"] = String(totalChunks);
      for (var i = 0; i < totalChunks; i++) {
        payloadMap[cacheKey + "_" + i] = jsonStr.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      }
      cache.putAll(payloadMap, 900);
    } catch(ce) {}
    return jsonStr;
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

/* =======================================================================
   SUBMODUL: SPMT PPPK PW — SCAN SURAT PERNYATAAN MELAKSANAKAN TUGAS
   ======================================================================= */

function pppkpw_spmt_getOrCreateSheet(tahun) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
  var sheetName = tahun ? ("SPMT " + tahun) : "SPMT Data";
  var sheet = ss.getSheetByName(sheetName);
  var headerSPMT = ["ID", "Unit_Kerja", "Nama_Pegawai", "NIP", "Jabatan", "Tahun", "Nama_File",
                    "URL_File", "Status", "Catatan", "Tgl_Unggah", "Pengunggah",
                    "Tgl_Diubah", "Pengubah", "Tgl_Verifikasi", "Verifikator", "Read_By"];
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(headerSPMT);
    sheet.getRange(1, 1, 1, headerSPMT.length).setFontWeight("bold");
  } else {
    var headerCur = sheet.getRange(1, 1, 1, sheet.getLastColumn() || 1).getValues()[0];
    if (headerCur.indexOf("Jabatan") === -1 || headerCur.indexOf("Read_By") === -1) {
      sheet.getRange(1, 1, 1, headerSPMT.length).setValues([headerSPMT]).setFontWeight("bold");
    }
  }
  return sheet;
}

function pppkpw_spmt_formatFileName(namaPegawai, nip, unitKerja) {
  var namaClean = String(namaPegawai || "").trim().replace(/[\\/:*?"<>|]/g, "");
  var nipClean = String(nip || "").trim().replace(/[\\/:*?"<>|]/g, "");
  var unitClean = String(unitKerja || "").trim().toUpperCase().replace(/[\\/:*?"<>|]/g, "");
  return "SPMT_" + namaClean + "_" + nipClean + "_" + unitClean + "_SECANG.pdf";
}

function pppkpw_spmt_getOrCreateTargetFolder(tahun, unitKerja) {
  var root = DriveApp.getFolderById(KONFIG_PPPK_PW.FOLDER_DOCS_ID);
  var iterSpmt = root.getFoldersByName("SPMT");
  var spmtRootFolder = iterSpmt.hasNext() ? iterSpmt.next() : root.createFolder("SPMT");

  var folderYearName = String(tahun || "Lainnya").replace(/\//g, "-");
  var iterYear = spmtRootFolder.getFoldersByName(folderYearName);
  var yearFolder = iterYear.hasNext() ? iterYear.next() : spmtRootFolder.createFolder(folderYearName);

  var unitFolderName = String(unitKerja || "Lainnya").trim().toUpperCase();
  var iterUnit = yearFolder.getFoldersByName(unitFolderName);
  var unitFolder = iterUnit.hasNext() ? iterUnit.next() : yearFolder.createFolder(unitFolderName);

  return unitFolder;
}

function pppkpw_spmt_getAvailableTahun() {
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var list = [];
    ss.getSheets().forEach(function(s) {
      var sName = s.getName();
      if (sName.indexOf("SPMT ") === 0) {
        list.push(sName.replace("SPMT ", ""));
      }
    });
    return list;
  } catch(e) { return []; }
}

function pppkpw_spmt_getInitData(unitFilter) {
  try {
    var rawInit = pppkpw_getInitData(unitFilter);
    var initObj = typeof rawInit === "string" ? JSON.parse(rawInit) : rawInit;
    if (initObj.success) {
      initObj.tahunList = pppkpw_spmt_getAvailableTahun();
    }
    return JSON.stringify(initObj);
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

function pppkpw_spmt_getData(unitFilter, tahun) {
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var sheets = ss.getSheets();
    var result = [];
    var targetUnit = String(unitFilter || "").trim().toUpperCase();
    var targetTahun = String(tahun || "").trim();

    sheets.forEach(function(sheet) {
      var sheetName = sheet.getName();
      if (sheetName.indexOf("SPMT") !== 0) return; // Hanya sheet SPMT
      var sheetYear = sheetName.replace(/^SPMT\s*/i, "");
      if (targetTahun && targetTahun !== "SEMUA" && sheetYear !== targetTahun && sheetName !== targetTahun) return;
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return;
      var data = sheet.getDataRange().getDisplayValues();
      for (var i = 1; i < data.length; i++) {
        if (!data[i][0]) continue;
        var rUnit = String(data[i][1] || "").trim().toUpperCase();
        if (targetUnit && targetUnit !== "SEMUA" && rUnit !== targetUnit) continue;
        result.push({
          rowId: i + 1, sheetName: sheetName,
          id: data[i][0],
          unit_kerja:   data[i][1],
          nama_pegawai: data[i][2],
          nip:          data[i][3],
          jabatan:      data[i][4] || "-",
          tahun:        data[i][5] || sheetYear,
          nama_file:    data[i][6],
          url_file:     data[i][7],
          status:       data[i][8] || "Diproses",
          catatan:      data[i][9] || "",
          tgl_unggah:   data[i][10] || "-",
          pengunggah:   data[i][11] || "-",
          tgl_diubah:   data[i][12] || "-",
          pengubah:     data[i][13] || "-",
          tgl_verifikasi: data[i][14] || "-",
          verifikator:  data[i][15] || "-",
          read_by:      data[i][16] || ""
        });
      }
    });

    function parseDateTime(dStr) {
      if (!dStr || dStr === "-" || String(dStr).trim() === "") return 0;
      try {
        dStr = String(dStr).replace(/'/g, "").trim();
        var p = dStr.split(" ");
        if (!p[0]) return 0;
        var dateParts = p[0].split(/[-/]/);
        if (dateParts.length < 3) return 0;
        var timeParts = p[1] ? p[1].split(":") : ["00", "00", "00"];
        var year, month, day;
        if (dateParts[0].length === 4) {
          year = parseInt(dateParts[0], 10);
          month = parseInt(dateParts[1], 10) - 1;
          day = parseInt(dateParts[2], 10);
        } else {
          year = parseInt(dateParts[2], 10);
          month = parseInt(dateParts[1], 10) - 1;
          day = parseInt(dateParts[0], 10);
        }
        var hours = parseInt(timeParts[0] || 0, 10);
        var minutes = parseInt(timeParts[1] || 0, 10);
        var seconds = parseInt(timeParts[2] || 0, 10);
        return new Date(year, month, day, hours, minutes, seconds).getTime() || 0;
      } catch(e) { return 0; }
    }

    result.sort(function(a, b) {
      var actA = Math.max(parseDateTime(a.tgl_unggah), parseDateTime(a.tgl_diubah), parseDateTime(a.tgl_verifikasi));
      var actB = Math.max(parseDateTime(b.tgl_unggah), parseDateTime(b.tgl_diubah), parseDateTime(b.tgl_verifikasi));
      if (actB === actA) return (b.rowId || 0) - (a.rowId || 0);
      return actB - actA;
    });

    return JSON.stringify({ success: true, data: result });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

function pppkpw_spmt_simpan(payload, fileData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    if (!payload.unit_kerja) return JSON.stringify({ success: false, message: "Unit Kerja tidak boleh kosong." });
    if (!payload.nama_pegawai) return JSON.stringify({ success: false, message: "Nama Pegawai tidak boleh kosong." });
    if (!payload.tahun) return JSON.stringify({ success: false, message: "Tahun Kontrak tidak boleh kosong." });
    if (!fileData || !fileData.data) return JSON.stringify({ success: false, message: "File Scan SPMT wajib diunggah." });

    var estimatedSize = Math.round(fileData.data.length * 0.75);
    if (estimatedSize > 1100000) return JSON.stringify({ success: false, message: "Ukuran file melebihi batas maksimal 1 MB." });

    var sheet = pppkpw_spmt_getOrCreateSheet(payload.tahun);
    var existingData = sheet.getDataRange().getDisplayValues();
    for (var i = 1; i < existingData.length; i++) {
      if (String(existingData[i][2] || "").trim().toLowerCase() === String(payload.nama_pegawai).trim().toLowerCase() &&
          String(existingData[i][3] || "").trim() === String(payload.nip || "").trim() &&
          String(existingData[i][5] || "").trim() === String(payload.tahun).trim()) {
        var stDup = String(existingData[i][8] || "").toLowerCase();
        if (stDup === "diverifikasi" || stDup === "disetujui") return JSON.stringify({ success: false, message: "Dokumen SPMT " + payload.nama_pegawai + " sudah Diverifikasi, tidak dapat ditambah ulang." });
        return JSON.stringify({ success: false, message: "Data SPMT untuk pegawai ini dan tahun ini sudah ada. Gunakan tombol Edit." });
      }
    }

    var targetFolder = pppkpw_spmt_getOrCreateTargetFolder(payload.tahun, payload.unit_kerja);
    var namaFile = pppkpw_spmt_formatFileName(payload.nama_pegawai, payload.nip, payload.unit_kerja);
    var iterFile = targetFolder.getFilesByName(namaFile);
    while (iterFile.hasNext()) { try { iterFile.next().setTrashed(true); } catch(ex) {} }

    var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), "application/pdf", namaFile);
    var file = targetFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var fileUrl = file.getUrl();

    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    var pengunggah = String(payload.user_login || "").trim();
    if (!pengunggah || /^\d+$/.test(pengunggah)) {
      pengunggah = payload.unit_kerja || pengunggah || "User";
    }

    sheet.appendRow([
      pppkpw_genId(),
      payload.unit_kerja,
      payload.nama_pegawai,
      payload.nip || "",
      payload.jabatan || "",
      payload.tahun,
      namaFile,
      fileUrl,
      "Diproses",
      "",
      now,
      pengunggah,
      "", "", "", "",
      "User"
    ]);

    SpreadsheetApp.flush();
    pppkpw_invalidateCache(payload.tahun);
    return JSON.stringify({ success: true, message: "Scan SPMT berhasil diunggah dan disimpan." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally { lock.releaseLock(); }
}

function pppkpw_spmt_perbaiki(payload, fileData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var sheet = pppkpw_spmt_getOrCreateSheet(payload.tahun || (payload.sheetName ? payload.sheetName.replace(/^SPMT\s*/i, "") : ""));
    var r = parseInt(payload.rowId);
    var oldUrl = sheet.getRange(r, 8).getValue();
    var newFileUrl = oldUrl;
    var namaFile = sheet.getRange(r, 7).getValue();

    var currentStatus = String(sheet.getRange(r, 9).getValue() || "").toLowerCase();
    if (currentStatus === "diverifikasi" || currentStatus === "disetujui") return JSON.stringify({ success: false, message: "Dokumen SPMT sudah Diverifikasi, tidak dapat diubah." });

    if (fileData && fileData.data) {
      var estimatedSize = Math.round(fileData.data.length * 0.75);
      if (estimatedSize > 1100000) return JSON.stringify({ success: false, message: "Ukuran file melebihi batas maksimal 1 MB." });

      if (oldUrl && oldUrl.indexOf("drive.google.com") !== -1) {
        try {
          var match = oldUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || oldUrl.match(/id=([a-zA-Z0-9_-]+)/);
          if (match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true);
        } catch(ex) {}
      }
      var unitKerja = payload.unit_kerja || sheet.getRange(r, 2).getValue();
      var namaPegawai = payload.nama_pegawai || sheet.getRange(r, 3).getValue();
      var nip = payload.nip || sheet.getRange(r, 4).getValue();
      var tahun = payload.tahun || sheet.getRange(r, 6).getValue();

      var targetFolder = pppkpw_spmt_getOrCreateTargetFolder(tahun, unitKerja);
      namaFile = pppkpw_spmt_formatFileName(namaPegawai, nip, unitKerja);
      var iterFile = targetFolder.getFilesByName(namaFile);
      while (iterFile.hasNext()) { try { iterFile.next().setTrashed(true); } catch(ex) {} }

      var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), "application/pdf", namaFile);
      var newFile = targetFolder.createFile(blob);
      newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      newFileUrl = newFile.getUrl();
    }

    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    var pengubah = String(payload.user_login || "").trim();
    if (!pengubah || /^\d+$/.test(pengubah)) {
      pengubah = (payload.unit_kerja || sheet.getRange(r, 2).getValue() || pengubah || "User");
    }

    sheet.getRange(r, 5).setValue(payload.jabatan || "");
    sheet.getRange(r, 7).setValue(namaFile);
    sheet.getRange(r, 8).setValue(newFileUrl);
    sheet.getRange(r, 9).setValue("Diproses");
    sheet.getRange(r, 10).setValue("");
    sheet.getRange(r, 13).setValue(now);
    sheet.getRange(r, 14).setValue(pengubah);
    sheet.getRange(r, 15).setValue("");
    sheet.getRange(r, 16).setValue("");
    sheet.getRange(r, 17).setValue("User");

    SpreadsheetApp.flush();
    pppkpw_invalidateCache(payload.tahun);
    return JSON.stringify({ success: true, message: "Data SPMT berhasil diperbarui." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally { lock.releaseLock(); }
}

function pppkpw_spmt_hapus(rowId, sheetName, securityCode) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = new Date();
    var kd = d.getFullYear() + "" + String(d.getMonth() + 1).padStart(2, "0") + "" + String(d.getDate()).padStart(2, "0");
    if (String(securityCode).trim() !== kd) return JSON.stringify({ success: false, message: "Kode Keamanan Salah!" });

    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet SPMT tidak ditemukan." });

    var r = parseInt(rowId);
    var urlDrive = sheet.getRange(r, 8).getValue();
    if (urlDrive && urlDrive.indexOf("drive.google.com") !== -1) {
      try {
        var match = urlDrive.match(/\/d\/([a-zA-Z0-9_-]+)/) || urlDrive.match(/id=([a-zA-Z0-9_-]+)/);
        if (match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true);
      } catch(ex) {}
    }
    sheet.deleteRow(r);
    SpreadsheetApp.flush();
    pppkpw_invalidateCache(sheetName);
    return JSON.stringify({ success: true, message: "Data SPMT berhasil dihapus." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally { lock.releaseLock(); }
}

function pppkpw_spmt_verifikasi(payload) {
  return pppkpw_verifikasi(payload);
}

function pppkpw_spmt_getDashboardData(unitFilter, tahun, forceRefresh) {
  try {
    var cacheKey = "PPPKPW_SPMT_DASH_" + (tahun || "ALL") + "_" + (unitFilter || "ALL");
    if (!forceRefresh) {
      var cached = CacheService.getScriptCache().get(cacheKey);
      if (cached) return cached;
    }

    var allPegawai = pppkpw_getAllPegawaiForDash_(unitFilter);

    var uploadedMap = {};
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PPPK_PW_DB);
    var dbSheets = ss.getSheets();
    dbSheets.forEach(function(s) {
      var sName = s.getName();
      if (sName.indexOf("SPMT") !== 0) return; // Hanya sheet SPMT
      var sheetYear = sName.replace(/^SPMT\s*/i, "");
      if (tahun && tahun !== "SEMUA" && sheetYear !== tahun && sName !== tahun) return;
      var lr = s.getLastRow();
      if (lr < 2) return;
      var rows = s.getDataRange().getDisplayValues();
      for (var i = 1; i < rows.length; i++) {
        if (!rows[i][0]) continue;
        var key = String(rows[i][2] || "").trim().toLowerCase() + "|" + String(rows[i][3] || "").trim() + "|" + String(rows[i][5] || sheetYear).trim();
        uploadedMap[key] = { status: String(rows[i][8] || "Diproses").trim(), tahun: sName };
      }
    });

    // Bangun npsnMap dan jenjangMap dari SIKS_DB_MASTER (tbl_sekolah)
    var sekMaps2 = pppkpw_getSekolahMaps_();
    var npsnMap = sekMaps2.npsnMap;
    var jenjangMap = sekMaps2.jenjangMap;

    var unitMap = {};
    allPegawai.forEach(function(p) {
      if (!unitMap[p.unit]) unitMap[p.unit] = { unit: p.unit, total: 0, sudah: 0, belum: 0, diverifikasi: 0, diproses: 0, ditolak: 0, listSudah: [], listBelum: [] };
      var key = p.nama.toLowerCase() + "|" + p.nip + "|" + (tahun && tahun !== "SEMUA" ? tahun : "");
      var foundEntry = uploadedMap[key] || null;

      if (!foundEntry && (!tahun || tahun === "SEMUA")) {
        var prefix = p.nama.toLowerCase() + "|" + p.nip + "|";
        var keys = Object.keys(uploadedMap);
        for (var ki = 0; ki < keys.length; ki++) {
          if (keys[ki].indexOf(prefix) === 0) { foundEntry = uploadedMap[keys[ki]]; break; }
        }
      }

      unitMap[p.unit].total++;
      if (foundEntry) {
        unitMap[p.unit].sudah++;
        var stL = String(foundEntry.status || "Diproses").toLowerCase();
        if (stL === "disetujui" || stL === "diverifikasi") unitMap[p.unit].diverifikasi++;
        else if (stL === "revisi") unitMap[p.unit].revisi = (unitMap[p.unit].revisi || 0) + 1;
        else if (stL === "ditolak") unitMap[p.unit].ditolak++;
        else unitMap[p.unit].diproses++;
        unitMap[p.unit].listSudah.push({ nama: p.nama, nip: p.nip, jabatan: p.jabatan, status: foundEntry.status });
      } else {
        unitMap[p.unit].belum++;
        unitMap[p.unit].listBelum.push({ nama: p.nama, nip: p.nip, jabatan: p.jabatan });
      }
    });

    var detailUnit = [];
    Object.keys(unitMap).forEach(function(k) {
      var item = unitMap[k];
      item.npsn = npsnMap[k] || k;
      item.namaSekolah = k;
      item.jenjang = jenjangMap[k] || "";
      detailUnit.push(item);
    });
    detailUnit.sort(function(a, b) { return a.unit.localeCompare(b.unit); });

    var totPegawai = 0, totSudah = 0, totBelum = 0, totDiverifikasi = 0, totDiproses = 0, totDitolak = 0;
    detailUnit.forEach(function(u) {
      totPegawai += u.total; totSudah += u.sudah; totBelum += u.belum;
      totDiverifikasi += u.diverifikasi; totDiproses += u.diproses; totDitolak += u.ditolak;
    });

    var result = JSON.stringify({
      success: true,
      totalPegawai: totPegawai, totalSudah: totSudah, totalBelum: totBelum,
      totalDiverifikasi: totDiverifikasi, totalDiproses: totDiproses, totalDitolak: totDitolak,
      detailUnit: detailUnit
    });
    try { CacheService.getScriptCache().put(cacheKey, result, 900); } catch(ce) {}
    return result;
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

