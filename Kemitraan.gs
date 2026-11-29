/* ======================================================================
   MODUL: KEMITRAAN & KERJA SAMA (KEMITRAAN)
   Penyimpanan dokumen & berkas Kemitraan & Kerja Sama per sekolah.
   ====================================================================== */

const KONFIG_KEMITRAAN = {
  DB_KEY: "KEMITRAAN_DB",
  get FOLDER_ID() { return FOLDER_CONFIG.KEMITRAAN_DOCS || FOLDER_CONFIG.KOMBEL_DOCS; }
};

function getOrCreateSheetKemitraan(sheetName) {
  if (typeof USE_CENTRAL_LAYANAN_DB !== "undefined" && USE_CENTRAL_LAYANAN_DB) {
    if (sheetName === "Database_Dokumen") {
      var central = getLayananCentralSheet("tbl_kemitraan");
      if (central) return central;
    }
  }
  var ss = getDB(KONFIG_KEMITRAAN.DB_KEY);
  var sName = "Kemitraan_" + sheetName;
  var sheet = ss.getSheetByName(sName);
  if (!sheet) {
    sheet = ss.insertSheet(sName);
    if (sheetName === "Master_Kategori") {
      sheet.appendRow([
        "ID_Kategori", "Nama_Dokumen", "Jenjang", "Jenis_Periode",
        "Format_File", "Ukuran_File", "Status", "Keterangan",
        "Integrasi_Dashboard"
      ]);
    } else if (sheetName === "Database_Dokumen") {
      sheet.appendRow([
        "Timestamp", "NPSN", "Nama_Sekolah", "ID_Kategori", "Nama_Kategori",
        "Tahun", "Nama_File", "URL_File", "ID_File",
        "Uploader", "Status_Verifikasi", "Catatan", "Tgl_Verif", "Verifikator",
        "Tgl_Edit", "User_Edit"
      ]);
    }
  }
  return sheet;
}

function invalidateKemitraanDashboardCache() {
  try { CacheService.getScriptCache().remove("KEMITRAAN_DASHBOARD_CACHE"); } catch(e) {}
}

/* ---------------------------------------------------------------------- */
function getKemitraanMasterData(npsnFilter) {
  try {
    var shKat = getOrCreateSheetKemitraan("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var resKat = [];
    for (var i = 1; i < dataKat.length; i++) {
      if (String(dataKat[i][0]).trim() !== "") {
        var rawAktif = String(dataKat[i][6] || "TRUE").trim().toUpperCase();
        var isAktif  = (rawAktif !== "FALSE" && rawAktif !== "NONAKTIF" && rawAktif !== "0");
        resKat.push({
          idKat             : dataKat[i][0],
          namaKat           : dataKat[i][1],
          jenjang           : String(dataKat[i][2] || "SEMUA").trim().toUpperCase(),
          jenisPeriode      : dataKat[i][3] ? String(dataKat[i][3]).trim().toUpperCase() : "TAHUNAN_KALENDER",
          format            : dataKat[i][4] ? String(dataKat[i][4]).trim().toUpperCase() : "PDF",
          ukuran            : dataKat[i][5] ? String(dataKat[i][5]).trim() : "2",
          status            : isAktif ? "Aktif" : "Nonaktif",
          isAktif           : isAktif,
          keterangan        : dataKat[i][7] ? String(dataKat[i][7]).trim() : "",
          integrasiDashboard: dataKat[i][8] ? String(dataKat[i][8]).trim().toUpperCase() : "TRUE"
        });
      }
    }
    var masterSekolah = getMasterSekolah();
    var resSekolah = [];
    for (var j = 0; j < masterSekolah.length; j++) {
      var sek = masterSekolah[j];
      var rNpsn = String(sek.npsn || "").trim();
      if (rNpsn !== "") {
        resSekolah.push({
          npsn: rNpsn, nama: String(sek.nama || sek.nama_sekolah || "").trim(),
          jenjang: sek.jenjang || "", status: sek.status || "", kecamatan: sek.kecamatan || ""
        });
      }
    }
    return JSON.stringify({ success: true, kategori: resKat, sekolah: resSekolah });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function simpanKemitraanMaster(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKemitraan("Master_Kategori");
    var data  = sheet.getDataRange().getValues();
    var idKategori = String(payload.idKat || "").trim();
    if (!idKategori) return JSON.stringify({ success: false, message: "ID Dokumen tidak boleh kosong." });
    var valJenjang = String(payload.jenjang || "SEMUA").trim().toUpperCase();
    var isUpdate = false;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toUpperCase() === idKategori.toUpperCase()) {
        sheet.getRange(i+1,2).setValue(payload.namaKat);
        sheet.getRange(i+1,3).setValue(valJenjang);
        sheet.getRange(i+1,4).setValue(payload.jenisPeriode);
        sheet.getRange(i+1,5).setValue(payload.format);
        sheet.getRange(i+1,6).setValue(payload.ukuran);
        sheet.getRange(i+1,7).setValue(payload.status);
        sheet.getRange(i+1,8).setValue(payload.keterangan);
        sheet.getRange(i+1,9).setValue(payload.integrasi);
        isUpdate = true; break;
      }
    }
    if (!isUpdate) {
      sheet.appendRow([idKategori, payload.namaKat, valJenjang, payload.jenisPeriode,
        payload.format, payload.ukuran, payload.status, payload.keterangan, payload.integrasi]);
    }
    SpreadsheetApp.flush();
    invalidateKemitraanDashboardCache();
    return JSON.stringify({ success: true, message: "Kategori Kemitraan berhasil disimpan." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function hapusKemitraanMaster(idKategori) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKemitraan("Master_Kategori");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(idKategori).trim()) {
        sheet.deleteRow(i+1); SpreadsheetApp.flush(); invalidateKemitraanDashboardCache();
        return JSON.stringify({ success: true, message: "Kategori berhasil dihapus." });
      }
    }
    return JSON.stringify({ success: false, message: "Kategori tidak ditemukan." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

/* ---------------------------------------------------------------------- */
function getKemitraanData(npsnFilter) {
  try {
    var masterSekolah = getMasterSekolah();
    var sekolahMap = {}, nameToNpsnMap = {};
    for (var j = 0; j < masterSekolah.length; j++) {
      var sek = masterSekolah[j];
      var npsn = String(sek.npsn || "").trim();
      var sNama = String(sek.nama || sek.nama_sekolah || "").trim();
      if (npsn) {
        sekolahMap[npsn] = { nama: sNama, jenjang: sek.jenjang || "", status: sek.status || "" };
        if (sNama) nameToNpsnMap[sNama.toUpperCase()] = npsn;
      }
    }
    var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var data = sheet.getDataRange().getDisplayValues();
    var result = [];
    var rawTarget = String(npsnFilter || "").trim().toUpperCase();
    var targetNpsn = "", targetNama = "";
    if (rawTarget && rawTarget !== "SEMUA") {
      if (sekolahMap[rawTarget]) {
        targetNpsn = rawTarget;
        targetNama = (sekolahMap[rawTarget].nama || "").toUpperCase();
      } else if (nameToNpsnMap[rawTarget]) {
        targetNpsn = nameToNpsnMap[rawTarget];
        targetNama = rawTarget;
      } else {
        targetNpsn = rawTarget;
        targetNama = rawTarget;
      }
    }
    for (var i = 1; i < data.length; i++) {
      var colNpsn = String(data[i][1] || "").trim();
      var colNama = String(data[i][2] || "").trim();
      if (!colNpsn && !colNama) continue;

      var rNpsn = colNpsn.toUpperCase();
      var rNama = colNama.toUpperCase();

      var resolvedNpsn = colNpsn;
      var infoSekolah = null;
      if (sekolahMap[rNpsn]) {
        infoSekolah = sekolahMap[rNpsn];
        resolvedNpsn = rNpsn;
      } else if (nameToNpsnMap[rNpsn]) {
        resolvedNpsn = nameToNpsnMap[rNpsn];
        infoSekolah = sekolahMap[resolvedNpsn];
      } else if (nameToNpsnMap[rNama]) {
        resolvedNpsn = nameToNpsnMap[rNama];
        infoSekolah = sekolahMap[resolvedNpsn];
      }

      var displayNama = infoSekolah ? infoSekolah.nama : (colNama || colNpsn);

      var isMatch = false;
      if (!targetNpsn || targetNpsn === "SEMUA") {
        isMatch = true;
      } else {
        if (rNpsn === targetNpsn || rNpsn === targetNama) isMatch = true;
        else if (rNama === targetNama || rNama === targetNpsn) isMatch = true;
        else if (resolvedNpsn.toUpperCase() === targetNpsn || resolvedNpsn.toUpperCase() === targetNama) isMatch = true;
      }

      if (isMatch) {
        result.push({
          rowId: i+1, timestamp: data[i][0], npsn: resolvedNpsn,
          nama_sekolah: displayNama, id_kategori: data[i][3],
          nama_kategori: data[i][4], tahun: data[i][5],
          file_name: data[i][6], url: data[i][7],
          status: data[i][10] || "Diproses", catatan: data[i][11] || "",
          tgl_upload: data[i][0], uploader: data[i][9] || "-",
          tgl_verif: data[i][12] || "-", verifikator: data[i][13] || "-",
          tgl_edit: data[i][14] || "-", user_edit: data[i][15] || "-"
        });
      }
    }
    result.sort(function(a,b){return b.rowId-a.rowId;});
    return JSON.stringify({ success: true, data: result });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function getOrCreateSubFolderKemitraan(parentFolderId, namaDokumen, tahun) {
  var parentFolder = DriveApp.getFolderById(parentFolderId);
  var folderName = String(namaDokumen || "Dokumen").trim() + " - " + String(tahun || "").trim();
  folderName = folderName.replace(/[\/\\:*?"<>|]/g, "_").trim();
  var folders = parentFolder.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  } else {
    var newFolder = parentFolder.createFolder(folderName);
    newFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return newFolder;
  }
}

function uploadKemitraanDokumen(payload, fileDataBase64, fileName, mimeType) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var cek = kemitraanCheckDuplikat(sheet, payload.npsn, payload.idKat, payload.tahun||"");
    if (cek.ada && cek.status === "Diproses") return JSON.stringify({ success: false, message: "Dokumen sudah ada dan sedang Diproses. Tunggu verifikasi atau hubungi admin." });
    
    var subFolder = getOrCreateSubFolderKemitraan(KONFIG_KEMITRAAN.FOLDER_ID, payload.namaKat, payload.tahun);
    var blob = Utilities.newBlob(Utilities.base64Decode(fileDataBase64), mimeType, fileName);
    var file = subFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var now = new Date();
    var timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
    var user = payload.uploader || Session.getActiveUser().getEmail() || "Anonim";
    var namaSekolah = "";
    try {
      var masterSek = getMasterSekolah();
      var targetP = String(payload.npsn || "").trim().toUpperCase();
      for (var s = 0; s < masterSek.length; s++) {
        var sNpsn = String(masterSek[s].npsn || "").trim().toUpperCase();
        var sNamaRaw = String(masterSek[s].nama || masterSek[s].nama_sekolah || "").trim();
        if (sNpsn === targetP || sNamaRaw.toUpperCase() === targetP) {
          payload.npsn = String(masterSek[s].npsn || "").trim();
          namaSekolah = sNamaRaw;
          break;
        }
      }
    } catch(e2) {}
    sheet.appendRow([timestamp, payload.npsn, namaSekolah, payload.idKat, payload.namaKat,
      payload.tahun||"",
      file.getName(), file.getUrl(), file.getId(), user,
      "Diproses", "", "", "", "", ""]);
    SpreadsheetApp.flush(); invalidateKemitraanDashboardCache();
    return JSON.stringify({ success: true, message: "Dokumen Kemitraan berhasil diunggah." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function kemitraanCheckDuplikat(sheet, npsn, idKategori, tahun) {
  var data = sheet.getDataRange().getDisplayValues();
  for (var i=1;i<data.length;i++) {
    if (String(data[i][1]).trim()===String(npsn).trim() && String(data[i][3]).trim()===String(idKategori).trim() &&
        String(data[i][5]).trim()===String(tahun).trim()) {
      return { ada: true, status: String(data[i][10]).trim() };
    }
  }
  return { ada: false };
}

function verifikasiKemitraanDokumen(rowId, statusBaru, catatan, verifikator) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
    var verif = verifikator || Session.getActiveUser().getEmail() || "Admin";
    sheet.getRange(rowId,11).setValue(statusBaru); sheet.getRange(rowId,12).setValue(catatan||"");
    sheet.getRange(rowId,13).setValue(timestamp); sheet.getRange(rowId,14).setValue(verif);

    // Reset status baca User agar notifikasi verifikasi baru muncul bagi User
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead > -1) {
      sheet.getRange(rowId, idxRead + 1).setValue("Admin");
    }

    SpreadsheetApp.flush(); invalidateKemitraanDashboardCache();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("kemitraan", "", "");
    return JSON.stringify({ success: true, message: "Verifikasi berhasil." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function perbaikiKemitraanDokumen(rowId, tahun, fileDataBase64, fileName, mimeType, userEdit) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var row = sheet.getRange(rowId,1,1,16).getValues()[0];
    var tNow = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
    var user = userEdit || Session.getActiveUser().getEmail() || "User";
    var valTahun = tahun || String(row[5]||"").trim();
    var namaKat = String(row[4]||"Dokumen").trim();
    if (tahun) sheet.getRange(rowId,6).setValue(tahun);
    if (fileDataBase64 && fileName && mimeType) {
      try { var oldId=String(row[8]||"").trim(); if(oldId) DriveApp.getFileById(oldId).setTrashed(true); } catch(e2) {}
      var subFolder = getOrCreateSubFolderKemitraan(KONFIG_KEMITRAAN.FOLDER_ID, namaKat, valTahun);
      var blob = Utilities.newBlob(Utilities.base64Decode(fileDataBase64), mimeType, fileName);
      var nf = subFolder.createFile(blob); nf.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      sheet.getRange(rowId,7).setValue(nf.getName()); sheet.getRange(rowId,8).setValue(nf.getUrl()); sheet.getRange(rowId,9).setValue(nf.getId());
    }
    sheet.getRange(rowId,11).setValue("Diproses"); sheet.getRange(rowId,12).setValue(""); sheet.getRange(rowId,13).setValue(""); sheet.getRange(rowId,14).setValue("");
    sheet.getRange(rowId,15).setValue(tNow); sheet.getRange(rowId,16).setValue(user);

    // Reset status baca agar notifikasi data yang diedit/diajukan ulang muncul bagi Admin
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead > -1) {
      sheet.getRange(rowId, idxRead + 1).setValue("User");
    }

    SpreadsheetApp.flush(); invalidateKemitraanDashboardCache();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("kemitraan", "", "");
    return JSON.stringify({ success: true, message: "Dokumen berhasil diperbarui." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function hapusKemitraanDokumen(rowId) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    
    var rIdx = parseInt(rowId, 10);
    if (isNaN(rIdx) || rIdx <= 1 || rIdx > sheet.getLastRow()) {
      return JSON.stringify({ success: false, message: "Baris data tidak valid atau sudah tidak ada." });
    }

    try {
      var row = sheet.getRange(rIdx, 1, 1, 16).getValues()[0];
      var fid = String(row[8] || "").trim();
      if (fid && fid.length > 5) {
        DriveApp.getFileById(fid).setTrashed(true);
      }
    } catch(e2) {}

    sheet.deleteRow(rIdx);
    SpreadsheetApp.flush();
    invalidateKemitraanDashboardCache();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("kemitraan", "", "");
    return JSON.stringify({ success: true, message: "Dokumen berhasil dihapus." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message || "Gagal menghapus dokumen." });
  } finally {
    try { lock.releaseLock(); } catch(eLock) {}
  }
}

function getKemitraanDashboardData(idKategori, forceRefresh) {
  try {
    var masterSekolah = getMasterSekolah();
    var sekolahMap = {}, allSekolah = [];
    for (var j = 0; j < masterSekolah.length; j++) {
      var sek = masterSekolah[j];
      var npsn = String(sek.npsn || "").trim();
      var sNama = String(sek.nama || sek.nama_sekolah || "").trim();
      var jjg = String(sek.jenjang || "").trim().toUpperCase();
      if (npsn) { sekolahMap[npsn] = { nama: sNama, jenjang: jjg }; allSekolah.push({ npsn: npsn, nama: sNama, jenjang: jjg }); }
    }
    var shKat = getOrCreateSheetKemitraan("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var katMap={}, katDashboard=[];
    for (var k=1;k<dataKat.length;k++) {
      if (String(dataKat[k][0]).trim()==="") continue;
      var rawInteg=String(dataKat[k][8]||"TRUE").trim().toUpperCase();
      var rawAkt2=String(dataKat[k][6]||"TRUE").trim().toUpperCase();
      var isAkt2=(rawAkt2!=="FALSE"&&rawAkt2!=="NONAKTIF"&&rawAkt2!=="0");
      katMap[dataKat[k][0]]={namaKat:dataKat[k][1],jenjang:dataKat[k][2],jenisPeriode:String(dataKat[k][3]||"TAHUNAN_KALENDER").trim().toUpperCase(),integrasiDashboard:(rawInteg!=="FALSE"),isAktif:isAkt2};
      if (rawInteg!=="FALSE"&&isAkt2) katDashboard.push({idKat:dataKat[k][0],namaKat:dataKat[k][1],jenisPeriode:String(dataKat[k][3]||"TAHUNAN_KALENDER").trim().toUpperCase()});
    }
    if (!idKategori||!katMap[idKategori]) return JSON.stringify({success:false,message:"Kategori tidak ditemukan."});
    var katInfo=katMap[idKategori];
    var sheet=getOrCreateSheetKemitraan("Database_Dokumen");
    var dataDok=sheet?sheet.getDataRange().getDisplayValues():[];
    var rekap=[], belum=[], npsnHadUpload={};
    for (var i=1;i<dataDok.length;i++) {
      if (String(dataDok[i][3]).trim()!==idKategori) continue;
      var rNpsn=String(dataDok[i][1]).trim(); var info=sekolahMap[rNpsn]||{nama:rNpsn,jenjang:"-"};
      rekap.push({npsn:rNpsn,nama:info.nama,jenjang:info.jenjang,tahun:String(dataDok[i][5]||"").trim(),status:String(dataDok[i][10]||"Diproses").trim(),catatan:String(dataDok[i][11]||"").trim()});
      if (!npsnHadUpload[rNpsn]) npsnHadUpload[rNpsn]=[];
      npsnHadUpload[rNpsn].push(String(dataDok[i][10]||"Diproses").trim());
    }
    var jenjangKat = String(katInfo.jenjang || "SEMUA").trim().toUpperCase();
    allSekolah.forEach(function(sk){
      var skJenjang = String(sk.jenjang || "").trim().toUpperCase();
      var isMatch = (jenjangKat === "SEMUA" || jenjangKat === "" ||
        skJenjang === jenjangKat ||
        skJenjang.indexOf(jenjangKat) !== -1 ||
        jenjangKat.indexOf(skJenjang) !== -1 ||
        (jenjangKat === "SD" && (skJenjang === "SDN" || skJenjang === "SDS")) ||
        (jenjangKat === "SMP" && (skJenjang === "SMPN" || skJenjang === "SMPS")));
      if (!isMatch) return;
      if (!npsnHadUpload[sk.npsn]) belum.push({npsn:sk.npsn,nama:sk.nama,jenjang:sk.jenjang});
    });
    return JSON.stringify({success:true,rekap:rekap,belum:belum,jenisPeriode:katInfo.jenisPeriode,kategori:katDashboard,sekolah:allSekolah});
  } catch(e) { return JSON.stringify({success:false,message:e.message}); }
}

/* ----------------------------------------------------------------------
   NOTIFIKASI KEMITRAAN & KERJA SAMA
   ---------------------------------------------------------------------- */
function getNotifikasiKemitraan(role, unit) {
  try {
    var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
    if (!sheet) return { count: 0, recent: [] };
    var data = sheet.getDataRange().getDisplayValues();
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var uName = String(unit || "").trim().toUpperCase();
    var notifList = []; var unreadCount = 0;

    var headers = data.length > 0 ? data[0].map(function(h) { return String(h).toLowerCase().trim(); }) : [];
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var docNpsn = String(row[1] || "").trim().toUpperCase();
      var uploader = String(row[9] || "").trim().toUpperCase();
      var status = String(row[10] || "Diproses").trim();
      var isDiproses = (status === "Diproses" || status === "Pending" || status === "");

      var isTarget = false;
      if (isAdmin) {
        isTarget = isDiproses;
      } else {
        isTarget = (docNpsn === uName || uploader === uName) && !isDiproses;
      }

      if (isTarget) {
        var isRead = false;
        if (idxRead > -1) {
          var readByStr = String(row[idxRead] || "").trim();
          var readByList = readByStr ? readByStr.split(",") : [];
          if (isAdmin && readByList.indexOf("Admin") > -1) isRead = true;
          if (!isAdmin && readByList.indexOf("User") > -1) isRead = true;
        }

        var stLower = status.toLowerCase();
        var isDisetujui = stLower.includes("ok") || stLower.includes("setuju") || stLower.includes("valid") || stLower.includes("selesai");

        if (isRead) {
          // Lewati counter jika sudah dibaca
        } else if (!isAdmin && isDisetujui && isRead) {
          // Lewati counter untuk user jika sudah disetujui & dibaca
        } else {
          unreadCount++;
        }

        notifList.push({
          rowId: i + 1,
          source: "Kemitraan",
          nama: row[4] || "Dokumen Kemitraan",
          berkas: row[6] || "Dokumen Kemitraan",
          status: status,
          waktu: row[0] || "",
          isRead: isRead
        });
      }
    }

    return { count: unreadCount, recent: notifList.slice(0, 5) };
  } catch (e) { return { count: 0, recent: [] }; }
}

function tandaiNotifKemitraanDibaca(rowId, role) {
  try {
    var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
    if (!sheet) return;
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead === -1) {
      sheet.getRange(1, lastCol + 1).setValue("dibaca oleh");
      idxRead = lastCol;
    }
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var mark = isAdmin ? "Admin" : "User";
    var cur = String(sheet.getRange(rowId, idxRead + 1).getValue() || "").trim();
    var list = cur ? cur.split(",") : [];
    if (list.indexOf(mark) === -1) {
      list.push(mark);
      sheet.getRange(rowId, idxRead + 1).setValue(list.join(","));
    }
  } catch(e) {}
}

function tandaiSemuaNotifKemitraanDibaca(role, unit) {
  try {
    var notifData = getNotifikasiKemitraan(role, unit);
    if (notifData && notifData.recent && notifData.recent.length > 0) {
      var sheet = getOrCreateSheetKemitraan("Database_Dokumen");
      if (!sheet) return;
      var lastCol = sheet.getLastColumn();
      var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
      var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
      if (idxRead === -1) {
        sheet.getRange(1, lastCol + 1).setValue("dibaca oleh");
        idxRead = lastCol;
      }
      var rLower = String(role || "").toLowerCase();
      var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
      var mark = isAdmin ? "Admin" : "User";

      notifData.recent.forEach(function(item) {
        if (!item.isRead && item.rowId) {
          var cur = String(sheet.getRange(item.rowId, idxRead + 1).getValue() || "").trim();
          var list = cur ? cur.split(",") : [];
          if (list.indexOf(mark) === -1) {
            list.push(mark);
            sheet.getRange(item.rowId, idxRead + 1).setValue(list.join(","));
          }
        }
      });
    }
  } catch(e) {}
}

