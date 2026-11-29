/* ======================================================================
   MODUL: KOMUNITAS BELAJAR (KOMBEL)
   Penyimpanan dokumen & materi komunitas belajar per sekolah.
   Struktur mengikuti pola AdmSekolah untuk konsistensi arsitektur.
   ====================================================================== */

const KONFIG_KOMBEL = {
  DB_KEY: "KOMBEL_DB",
  get FOLDER_ID() { return FOLDER_CONFIG.KOMBEL_DOCS; }
};

function getOrCreateSheetKombel(sheetName) {
  if (typeof USE_CENTRAL_LAYANAN_DB !== "undefined" && USE_CENTRAL_LAYANAN_DB) {
    if (sheetName === "Database_Dokumen") {
      var central = getLayananCentralSheet("tbl_kombel");
      if (central) return central;
    }
  }
  var ss = getDB(KONFIG_KOMBEL.DB_KEY);
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    if (sheetName === "Master_Kategori") {
      sheet.appendRow([
        "ID_Kategori", "Nama_Dokumen", "Jenjang", "Kelas",
        "Format_File", "Ukuran_File", "Jenis_Periode", "Keterangan",
        "Status", "Integrasi_Dashboard"
      ]);
    } else if (sheetName === "Database_Dokumen") {
      sheet.appendRow([
        "Timestamp", "NPSN", "Nama_Sekolah", "ID_Kategori", "Nama_Kategori",
        "Kelas", "Tahun", "Periode", "Nama_File", "URL_File", "ID_File",
        "Uploader", "Status_Verifikasi", "Catatan", "Tgl_Verif", "Verifikator",
        "Tgl_Edit", "User_Edit"
      ]);
    }
  }
  return sheet;
}

function invalidateKombelDashboardCache() {
  try {
    removeLargeCache("KOMBEL_DASHBOARD_CACHE");
    var shKat = getOrCreateSheetKombel("Master_Kategori");
    if (shKat) {
      var dataKat = shKat.getDataRange().getDisplayValues();
      for (var i = 1; i < dataKat.length; i++) {
        var idKat = String(dataKat[i][0]).trim();
        if (idKat) removeLargeCache("KOMBEL_DASH_" + idKat);
      }
    }
  } catch(e) {}
}

/* ---------------------------------------------------------------------- */
function getKombelMasterData(npsnFilter) {
  try {
    var shKat = getOrCreateSheetKombel("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var resKat = [];
    for (var i = 1; i < dataKat.length; i++) {
      if (String(dataKat[i][0]).trim() !== "") {
        var rawAktif = String(dataKat[i][8] || "TRUE").trim().toUpperCase();
        var isAktif  = (rawAktif !== "FALSE" && rawAktif !== "NONAKTIF" && rawAktif !== "0");
        resKat.push({
          idKat             : dataKat[i][0],
          namaKat           : dataKat[i][1],
          jenjang           : String(dataKat[i][2] || "SEMUA").trim().toUpperCase(),
          kelas             : String(dataKat[i][3] || "UMUM").trim(),
          format            : dataKat[i][4] ? String(dataKat[i][4]).trim().toUpperCase() : "PDF",
          ukuran            : dataKat[i][5] ? String(dataKat[i][5]).trim() : "2",
          jenisPeriode      : dataKat[i][6] ? String(dataKat[i][6]).trim().toUpperCase() : "TAHUNAN_TAPEL",
          keterangan        : dataKat[i][7] ? String(dataKat[i][7]).trim() : "",
          status            : isAktif ? "Aktif" : "Nonaktif",
          isAktif           : isAktif,
          integrasiDashboard: dataKat[i][9] ? String(dataKat[i][9]).trim().toUpperCase() : "TRUE"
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

function simpanKombelMaster(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKombel("Master_Kategori");
    var data  = sheet.getDataRange().getValues();
    var idKategori = String(payload.idKat || "").trim();
    if (!idKategori) return JSON.stringify({ success: false, message: "ID Dokumen tidak boleh kosong." });
    var valJenjang = String(payload.jenjang || "SEMUA").trim().toUpperCase();
    var valKelas   = String(payload.kelas   || "UMUM").trim();
    var isUpdate = false;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toUpperCase() === idKategori.toUpperCase()) {
        sheet.getRange(i+1,2).setValue(payload.namaKat);
        sheet.getRange(i+1,3).setValue(valJenjang);
        sheet.getRange(i+1,4).setValue(valKelas);
        sheet.getRange(i+1,5).setValue(payload.format);
        sheet.getRange(i+1,6).setValue(payload.ukuran);
        sheet.getRange(i+1,7).setValue(payload.jenisPeriode);
        sheet.getRange(i+1,8).setValue(payload.keterangan);
        sheet.getRange(i+1,9).setValue(payload.status);
        sheet.getRange(i+1,10).setValue(payload.integrasi);
        isUpdate = true; break;
      }
    }
    if (!isUpdate) {
      sheet.appendRow([idKategori, payload.namaKat, valJenjang, valKelas,
        payload.format, payload.ukuran, payload.jenisPeriode, payload.keterangan,
        payload.status, payload.integrasi]);
    }
    SpreadsheetApp.flush();
    invalidateKombelDashboardCache();
    return JSON.stringify({ success: true, message: "Kategori berhasil disimpan." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function hapusKombelMaster(idKategori) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKombel("Master_Kategori");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(idKategori).trim()) {
        sheet.deleteRow(i+1); SpreadsheetApp.flush(); invalidateKombelDashboardCache();
        return JSON.stringify({ success: true, message: "Kategori berhasil dihapus." });
      }
    }
    return JSON.stringify({ success: false, message: "Kategori tidak ditemukan." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

/* ---------------------------------------------------------------------- */
function getKombelData(npsnFilter) {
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
    var sheet = getOrCreateSheetKombel("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var data = sheet.getDataRange().getDisplayValues();
    var result = [];
    var rawTarget = String(npsnFilter || "").trim().toUpperCase();
    var targetNpsn = "", targetNama = "";
    if (rawTarget && rawTarget !== "SEMUA") {
      if (sekolahMap[rawTarget]) { targetNpsn = rawTarget; targetNama = (sekolahMap[rawTarget].nama || "").toUpperCase(); }
      else if (nameToNpsnMap[rawTarget]) { targetNpsn = nameToNpsnMap[rawTarget]; targetNama = rawTarget; }
      else { targetNpsn = rawTarget; targetNama = rawTarget; }
    }
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][1]).trim() === "") continue;
      var rNpsn = String(data[i][1]).trim().toUpperCase();
      var infoSekolah = sekolahMap[rNpsn] || { nama: data[i][2] || rNpsn, jenjang: "-", status: "-" };
      var rSekolahNama = (infoSekolah.nama || "").toUpperCase();
      var isMatch = (!targetNpsn || targetNpsn === "SEMUA") ||
        (rNpsn === targetNpsn || (targetNama && rSekolahNama === targetNama));
      if (isMatch) {
        result.push({
          rowId: i+1, timestamp: data[i][0], npsn: rNpsn,
          nama_sekolah: infoSekolah.nama, id_kategori: data[i][3],
          nama_kategori: data[i][4], kelas: data[i][5] || "Umum",
          tahun: data[i][6], periode: data[i][7] || "-",
          file_name: data[i][8], url: data[i][9],
          status: data[i][12] || "Diproses", catatan: data[i][13] || "",
          tgl_upload: data[i][0], uploader: data[i][11] || "-",
          tgl_verif: data[i][14] || "-", verifikator: data[i][15] || "-",
          tgl_edit: data[i][16] || "-", user_edit: data[i][17] || "-"
        });
      }
    }
    result.sort(function(a,b){return b.rowId-a.rowId;});
    return JSON.stringify({ success: true, data: result });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function uploadKombelDokumen(payload, fileDataBase64, fileName, mimeType) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getOrCreateSheetKombel("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var cek = kombelCheckDuplikat(sheet, payload.npsn, payload.idKat, payload.kelas||"Umum", payload.tahun||"", payload.periode||"-");
    if (cek.ada && cek.status === "Diproses") return JSON.stringify({ success: false, message: "Dokumen sudah ada dan sedang Diproses. Tunggu verifikasi atau hubungi admin." });
    var folder = DriveApp.getFolderById(KONFIG_KOMBEL.FOLDER_ID);
    var blob = Utilities.newBlob(Utilities.base64Decode(fileDataBase64), mimeType, fileName);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var now = new Date();
    var timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
    var user = payload.uploader || Session.getActiveUser().getEmail() || "Anonim";
    var namaSekolah = "";
    try {
      var sek = typeof getSekolahByNpsn === "function" ? getSekolahByNpsn(payload.npsn) : null;
      if (sek && (sek.nama || sek.nama_sekolah)) namaSekolah = String(sek.nama || sek.nama_sekolah).trim();
    } catch(e2) {}
    sheet.appendRow([timestamp, payload.npsn, namaSekolah, payload.idKat, payload.namaKat,
      payload.kelas||"Umum", payload.tahun||"", payload.periode||"-",
      file.getName(), file.getUrl(), file.getId(), user,
      "Diproses", "", "", "", "", ""]);
    SpreadsheetApp.flush(); invalidateKombelDashboardCache();
    return JSON.stringify({ success: true, message: "Dokumen berhasil diunggah." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function kombelCheckDuplikat(sheet, npsn, idKategori, kelas, tahun, periode) {
  var data = sheet.getDataRange().getDisplayValues();
  for (var i=1;i<data.length;i++) {
    if (String(data[i][1]).trim()===String(npsn).trim() && String(data[i][3]).trim()===String(idKategori).trim() &&
        String(data[i][5]||"").trim()===String(kelas).trim() && String(data[i][6]).trim()===String(tahun).trim() &&
        String(data[i][7]||"-").trim()===String(periode).trim()) {
      return { ada: true, status: String(data[i][12]).trim() };
    }
  }
  return { ada: false };
}

function verifikasiKombelDokumen(rowId, statusBaru, catatan) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKombel("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
    var verif = Session.getActiveUser().getEmail() || "Admin";
    sheet.getRange(rowId,13).setValue(statusBaru); sheet.getRange(rowId,14).setValue(catatan||"");
    sheet.getRange(rowId,15).setValue(timestamp); sheet.getRange(rowId,16).setValue(verif);

    // Reset status baca User agar notifikasi verifikasi baru muncul bagi User
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead > -1) {
      sheet.getRange(rowId, idxRead + 1).setValue("Admin");
    }

    SpreadsheetApp.flush(); invalidateKombelDashboardCache();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("kombel", "", "");
    return JSON.stringify({ success: true, message: "Verifikasi berhasil." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function perbaikiKombelDokumen(rowId, tahun, periode, fileDataBase64, fileName, mimeType, userEdit) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getOrCreateSheetKombel("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var row = sheet.getRange(rowId,1,1,18).getValues()[0];
    var tNow = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
    var user = userEdit || Session.getActiveUser().getEmail() || "User";
    if (tahun)  sheet.getRange(rowId,7).setValue(tahun);
    if (periode) sheet.getRange(rowId,8).setValue(periode);
    if (fileDataBase64 && fileName && mimeType) {
      try { var oldId=String(row[10]||"").trim(); if(oldId) DriveApp.getFileById(oldId).setTrashed(true); } catch(e2) {}
      var folder=DriveApp.getFolderById(KONFIG_KOMBEL.FOLDER_ID);
      var blob=Utilities.newBlob(Utilities.base64Decode(fileDataBase64),mimeType,fileName);
      var nf=folder.createFile(blob); nf.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
      sheet.getRange(rowId,9).setValue(nf.getName()); sheet.getRange(rowId,10).setValue(nf.getUrl()); sheet.getRange(rowId,11).setValue(nf.getId());
    }
    sheet.getRange(rowId,13).setValue("Diproses"); sheet.getRange(rowId,14).setValue(""); sheet.getRange(rowId,15).setValue(""); sheet.getRange(rowId,16).setValue("");
    sheet.getRange(rowId,17).setValue(tNow); sheet.getRange(rowId,18).setValue(user);

    // Reset status baca agar notifikasi data yang diedit/diajukan ulang muncul bagi Admin
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead > -1) {
      sheet.getRange(rowId, idxRead + 1).setValue("User");
    }

    SpreadsheetApp.flush(); invalidateKombelDashboardCache();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("kombel", "", "");
    return JSON.stringify({ success: true, message: "Dokumen berhasil diperbarui." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function hapusKombelDokumen(rowId) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetKombel("Database_Dokumen");
    if (!sheet) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var row = sheet.getRange(rowId,1,1,18).getValues()[0];
    try { var fid=String(row[10]||"").trim(); if(fid) DriveApp.getFileById(fid).setTrashed(true); } catch(e2) {}
    sheet.deleteRow(rowId); SpreadsheetApp.flush(); invalidateKombelDashboardCache();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("kombel", "", "");
    return JSON.stringify({ success: true, message: "Dokumen berhasil dihapus." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
  finally { lock.releaseLock(); }
}

function getKombelDashboardData(idKategori, forceRefresh) {
  try {
    var cacheKey = "KOMBEL_DASH_" + (idKategori || "ALL");
    if (!forceRefresh) {
      var cached = getLargeCache(cacheKey);
      if (cached) return cached;
    }

    var masterSekolah = getMasterSekolah();
    var sekolahMap = {}, allSekolah = [];
    for (var j = 0; j < masterSekolah.length; j++) {
      var sek = masterSekolah[j];
      var npsn = String(sek.npsn || "").trim();
      var sNama = String(sek.nama || sek.nama_sekolah || "").trim();
      var jjg = String(sek.jenjang || "").trim().toUpperCase();
      if (npsn) { sekolahMap[npsn] = { nama: sNama, jenjang: jjg }; allSekolah.push({ npsn: npsn, nama: sNama, jenjang: jjg }); }
    }
    var shKat = getOrCreateSheetKombel("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var katMap={}, katDashboard=[];
    for (var k=1;k<dataKat.length;k++) {
      if (String(dataKat[k][0]).trim()==="") continue;
      var rawInteg=String(dataKat[k][9]||"TRUE").trim().toUpperCase();
      var rawAkt2=String(dataKat[k][8]||"TRUE").trim().toUpperCase();
      var isAkt2=(rawAkt2!=="FALSE"&&rawAkt2!=="NONAKTIF"&&rawAkt2!=="0");
      katMap[dataKat[k][0]]={namaKat:dataKat[k][1],jenjang:dataKat[k][2],kelas:dataKat[k][3],jenisPeriode:String(dataKat[k][6]||"TAHUNAN_TAPEL").trim().toUpperCase(),integrasiDashboard:(rawInteg!=="FALSE"),isAktif:isAkt2};
      if (rawInteg!=="FALSE"&&isAkt2) katDashboard.push({idKat:dataKat[k][0],namaKat:dataKat[k][1],jenisPeriode:String(dataKat[k][6]||"TAHUNAN_TAPEL").trim().toUpperCase()});
    }
    if (!idKategori||!katMap[idKategori]) return JSON.stringify({success:false,message:"Kategori tidak ditemukan."});
    var katInfo=katMap[idKategori];
    var sheet=getOrCreateSheetKombel("Database_Dokumen");
    var dataDok=sheet?sheet.getDataRange().getDisplayValues():[];
    var rekap=[], belum=[], npsnHadUpload={};
    for (var i=1;i<dataDok.length;i++) {
      if (String(dataDok[i][3]).trim()!==idKategori) continue;
      var rNpsn=String(dataDok[i][1]).trim(); var info=sekolahMap[rNpsn]||{nama:rNpsn,jenjang:"-"};
      rekap.push({npsn:rNpsn,nama:info.nama,jenjang:info.jenjang,kelas:String(dataDok[i][5]||"Umum").trim(),tahun:String(dataDok[i][6]||"").trim(),periode:String(dataDok[i][7]||"-").trim(),status:String(dataDok[i][12]||"Diproses").trim()});
      if (!npsnHadUpload[rNpsn]) npsnHadUpload[rNpsn]=[];
      npsnHadUpload[rNpsn].push(String(dataDok[i][12]||"Diproses").trim());
    }
    var jenjangKat=String(katInfo.jenjang||"SEMUA").toUpperCase();
    allSekolah.forEach(function(sk){
      if (jenjangKat!=="SEMUA"&&sk.jenjang.indexOf(jenjangKat)===-1&&jenjangKat!==sk.jenjang) return;
      if (!npsnHadUpload[sk.npsn]) belum.push({npsn:sk.npsn,nama:sk.nama,jenjang:sk.jenjang});
    });
    var resString = JSON.stringify({success:true,rekap:rekap,belum:belum,jenisPeriode:katInfo.jenisPeriode,kategori:katDashboard,sekolah:allSekolah});
    try { putLargeCache(cacheKey, resString, 1800); } catch(ce) {}
    return resString;
  } catch(e) { return JSON.stringify({success:false,message:e.message}); }
}

/* ----------------------------------------------------------------------
   NOTIFIKASI KOMUNITAS BELAJAR (KOMBEL / KKG)
   ---------------------------------------------------------------------- */
function getNotifikasiKombel(role, unit) {
  try {
    var sheet = getOrCreateSheetKombel("Database_Dokumen");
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
      var uploader = String(row[11] || "").trim().toUpperCase();
      var status = String(row[12] || "Diproses").trim();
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
          source: "Kombel",
          nama: row[4] || "Dokumen KKG",
          berkas: row[8] || "Dokumen Kombel",
          status: status,
          waktu: row[0] || "",
          isRead: isRead
        });
      }
    }

    return { count: unreadCount, recent: notifList.slice(0, 5) };
  } catch (e) { return { count: 0, recent: [] }; }
}

function tandaiNotifKombelDibaca(rowId, role) {
  try {
    var sheet = getOrCreateSheetKombel("Database_Dokumen");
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

function tandaiSemuaNotifKombelDibaca(role, unit) {
  try {
    var notifData = getNotifikasiKombel(role, unit);
    if (notifData && notifData.recent && notifData.recent.length > 0) {
      var sheet = getOrCreateSheetKombel("Database_Dokumen");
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

