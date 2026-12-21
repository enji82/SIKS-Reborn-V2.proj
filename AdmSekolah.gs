/* ======================================================================
   MODUL: ADMINISTRASI SEKOLAH (ARSIP DIGITAL ELEKTRONIK SEKOLAH)
   ====================================================================== */

const KONFIG_ADM_SEKOLAH = {
  DB_KEY: "ADM_SEKOLAH_DB",
  get FOLDER_ID() { return FOLDER_CONFIG.ADM_SEKOLAH_DOCS; }
};

function getOrCreateSheetAdmSekolah(sheetName) {
  if (typeof USE_CENTRAL_LAYANAN_DB !== "undefined" && USE_CENTRAL_LAYANAN_DB) {
    if (sheetName === "Database_Dokumen") {
      var central = getLayananCentralSheet("tbl_adm_sekolah");
      if (central) return central;
    }
  }
  var ss = getDB(KONFIG_ADM_SEKOLAH.DB_KEY);
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    if (sheetName === "Master_Kategori") {
      sheet.appendRow(["ID_Kategori", "Nama_Dokumen", "Format_File", "Ukuran_File", "Jenis_Periode", "Keterangan", "Status", "Integrasi_Dashboard", "Jenjang"]);
    } else if (sheetName === "Database_Dokumen") {
      sheet.appendRow(["ID_Dokumen", "Timestamp", "ID_Kategori", "Bulan", "Tahun", "TMT", "Nama_File", "URL_File", "ID_File", "Uploader", "Status_Verifikasi", "Catatan"]);
    }
  } else if (sheetName === "Master_Kategori") {
    // Migrasi aman: tambahkan header Jenjang di Kolom 9 jika belum ada
    if (sheet.getLastColumn() < 9) {
      sheet.getRange(1, 9).setValue("Jenjang");
    }
  }
  return sheet;
}

function getSekolahRowsAdmSekolah_() {
  if (typeof getMasterSekolah === "function") {
    var list = getMasterSekolah();
    if (list && list.length > 0) {
      var rows = [["NPSN", "Jenjang", "Nama Sekolah", "Status", "Kecamatan"]];
      list.forEach(function(ms) {
        var npsn = String(ms.npsn || "").replace(/'/g, "").trim();
        var nama = String(ms.nama_sekolah || ms.unit || "").trim();
        if (npsn || nama) {
          rows.push([npsn, String(ms.jenjang || "").trim(), nama, String(ms.status_sekolah || ms.status || "").trim(), String(ms.kecamatan || "").trim()]);
        }
      });
      return rows;
    }
  }
  var shSekolah = getSheet("USER_DB", "Data_Sekolah");
  return shSekolah ? shSekolah.getDataRange().getDisplayValues() : [];
}


/* ----------------------------------------------------------------------
   1. MASTER KATEGORI
   ---------------------------------------------------------------------- */
function getAdmSekolahMasterData(npsnFilter) {
  try {
    var shKat = getOrCreateSheetAdmSekolah("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var resKat = [];
    for(var i=1; i<dataKat.length; i++) {
        if(String(dataKat[i][0]).trim() !== "") {
            var rawAktif = String(dataKat[i][6] || "TRUE").trim().toUpperCase();
            var isAktif = (rawAktif !== "FALSE" && rawAktif !== "NONAKTIF" && rawAktif !== "0");
            var rawJenjang = String(dataKat[i][8] || "SEMUA").trim().toUpperCase();
            if (!rawJenjang) rawJenjang = "SEMUA";

            resKat.push({ 
                idKat: dataKat[i][0], 
                namaKat: dataKat[i][1], 
                format: dataKat[i][2] ? String(dataKat[i][2]).trim().toUpperCase() : "PDF",
                ukuran: dataKat[i][3] ? String(dataKat[i][3]).trim() : "2",
                jenisPeriode: dataKat[i][4] ? String(dataKat[i][4]).trim().toUpperCase() : "",
                keterangan: dataKat[i][5] ? String(dataKat[i][5]).trim() : "",
                status: isAktif ? "Aktif" : "Nonaktif",
                isAktif: isAktif,
                integrasiDashboard: dataKat[i][7] ? String(dataKat[i][7]).trim().toUpperCase() : "TRUE",
                jenjang: rawJenjang
            });
        }
    }
    
    // Ambil Data Sekolah dari USER_DB -> Data_Sekolah (Sesuai kesepakatan menggunakan database sekolah Lapbul)
    var dataSekolah = getSekolahRowsAdmSekolah_();
    var resSekolah = [];
    
    for(var j=1; j<dataSekolah.length; j++) {
        var rNpsn = String(dataSekolah[j][0]).trim(); 
        var rNama = String(dataSekolah[j][2]).trim(); 
        if(rNpsn !== "") {
            resSekolah.push({ 
                npsn: rNpsn, 
                nama: rNama, 
                jenjang: dataSekolah[j][1], 
                status: dataSekolah[j][3],
                kecamatan: dataSekolah[j][4]
            });
        }
    }
    return JSON.stringify({ success: true, kategori: resKat, sekolah: resSekolah });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function simpanAdmSekolahMaster(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetAdmSekolah("Master_Kategori");
    
    var data = sheet.getDataRange().getValues();
    var idKategori = String(payload.idKat || "").trim();
    if (!idKategori) return JSON.stringify({ success: false, message: "ID Kategori tidak boleh kosong." });
    
    var valJenjang = String(payload.jenjang || "SEMUA").trim().toUpperCase();
    if (!valJenjang) valJenjang = "SEMUA";

    var isUpdate = false;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toUpperCase() === idKategori.toUpperCase()) {
        sheet.getRange(i + 1, 2).setValue(payload.namaKat);
        sheet.getRange(i + 1, 3).setValue(payload.format);
        sheet.getRange(i + 1, 4).setValue(payload.ukuran);
        sheet.getRange(i + 1, 5).setValue(payload.jenisPeriode);
        sheet.getRange(i + 1, 6).setValue(payload.keterangan);
        sheet.getRange(i + 1, 7).setValue(payload.status);
        sheet.getRange(i + 1, 8).setValue(payload.integrasi);
        sheet.getRange(i + 1, 9).setValue(valJenjang);
        isUpdate = true;
        break;
      }
    }
    
    if (!isUpdate) {
      sheet.appendRow([
        idKategori, 
        payload.namaKat, 
        payload.format, 
        payload.ukuran, 
        payload.jenisPeriode, 
        payload.keterangan, 
        payload.status,
        payload.integrasi,
        valJenjang
      ]);
    }
    
    SpreadsheetApp.flush();
    invalidateAdmSekolahDashboardCache();
    return JSON.stringify({ success: true, message: "Kategori berhasil disimpan." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); } finally { lock.releaseLock(); }
}

function hapusAdmSekolahMaster(idKategori) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetAdmSekolah("Master_Kategori");
    if(!sheet) return JSON.stringify({ success: false, message: "Sheet Master_Kategori tidak ditemukan." });
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(idKategori).trim()) {
        sheet.deleteRow(i + 1);
        SpreadsheetApp.flush();
        invalidateAdmSekolahDashboardCache();
        return JSON.stringify({ success: true, message: "Kategori berhasil dihapus." });
      }
    }
    return JSON.stringify({ success: false, message: "Kategori tidak ditemukan." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); } finally { lock.releaseLock(); }
}


/* ----------------------------------------------------------------------
   2. KELOLA DOKUMEN (CRUD)
   ---------------------------------------------------------------------- */
function getAdmSekolahData(npsnFilter) {
  try {
    // 1. Load Data_Sekolah untuk lookup
    var dataSekolah = getSekolahRowsAdmSekolah_();
    var sekolahMap = {}; 
    var nameToNpsnMap = {};
    for(var j=1; j<dataSekolah.length; j++) {
        var npsn = String(dataSekolah[j][0]).trim();
        var sNama = String(dataSekolah[j][2]).trim();
        if(npsn) {
            sekolahMap[npsn] = {
                nama: sNama,
                jenjang: dataSekolah[j][1],
                status: dataSekolah[j][3]
            };
            if(sNama) {
                nameToNpsnMap[sNama.toUpperCase()] = npsn;
            }
        }
    }
    
    // 2. Load Database_Dokumen
    var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen");
    if(!sheet) return JSON.stringify({ success: false, message: "Sheet Database_Dokumen tidak ditemukan." });
    
    var data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) return JSON.stringify({ success: true, data: [] });

    var headers = data[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var findCol = function(nameList, defaultIdx) {
      for (var k = 0; k < nameList.length; k++) {
        var idx = headers.indexOf(nameList[k]);
        if (idx > -1) return idx;
      }
      return defaultIdx;
    };

    var colMap = {
      npsn: findCol(["npsn"], 0),
      id_kategori: findCol(["id_kategori", "id kategori", "kategori_id"], 1),
      nama_kategori: findCol(["nama_kategori", "nama kategori", "kategori"], 2),
      tahun: findCol(["tahun", "tahun ajaran"], 3),
      file_name: findCol(["file_name", "nama file", "file"], 4),
      url: findCol(["url", "file_url", "link"], 5),
      status: findCol(["status", "status_verifikasi"], 6),
      catatan: findCol(["catatan", "keterangan"], 7),
      tgl_upload: findCol(["tgl_upload", "tanggal upload", "tgl_kirim"], 8),
      uploader: findCol(["uploader", "pengunggah", "user_upload"], 9),
      tgl_verif: findCol(["tgl_verif", "tanggal verifikasi", "tgl_verifikasi"], 10),
      verifikator: findCol(["verifikator", "user_verif"], 11),
      periode: findCol(["periode", "semester"], 12),
      tgl_edit: findCol(["tgl_edit", "tanggal edit"], 13),
      user_edit: findCol(["user_edit", "pengedit"], 14)
    };

    var result = [];
    var rawTarget = String(npsnFilter || "").trim().toUpperCase();
    var targetNpsn = "";
    var targetNama = "";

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
    
    for(var i=1; i<data.length; i++) {
        var rNpsn = String(data[i][colMap.npsn] || "").trim().toUpperCase();
        var infoSekolah = sekolahMap[rNpsn] || { nama: (nameToNpsnMap[rNpsn] ? rNpsn : "Unknown"), jenjang: "-", status: "-" };
        var rSekolahNama = (infoSekolah.nama || "").toUpperCase();
        
        var isMatch = false;
        if (!targetNpsn || targetNpsn === "SEMUA") {
            isMatch = true;
        } else if (rNpsn === targetNpsn || (targetNama && rNpsn === targetNama) || (targetNama && rSekolahNama === targetNama) || (targetNpsn && rSekolahNama === targetNpsn)) {
            isMatch = true;
        }

        if (isMatch) {
            result.push({
                rowId: i + 1, 
                npsn: (infoSekolah.nama !== "Unknown" && sekolahMap[rNpsn]) ? rNpsn : (nameToNpsnMap[rNpsn] || rNpsn),
                nama_sekolah: infoSekolah.nama !== "Unknown" ? infoSekolah.nama : rNpsn,
                id_kategori: data[i][colMap.id_kategori] || "", 
                nama_kategori: data[i][colMap.nama_kategori] || "",
                tahun: data[i][colMap.tahun] || "", 
                file_name: data[i][colMap.file_name] || "", 
                url: data[i][colMap.url] || "", 
                status: data[i][colMap.status] || "", 
                catatan: data[i][colMap.catatan] || "",
                tgl_upload: data[i][colMap.tgl_upload] || "", 
                uploader: data[i][colMap.uploader] || "", 
                tgl_verif: data[i][colMap.tgl_verif] || "-", 
                verifikator: data[i][colMap.verifikator] || "-",
                periode: data[i][colMap.periode] || "-",
                tgl_edit: data[i][colMap.tgl_edit] || "-",
                user_edit: data[i][colMap.user_edit] || "-"
            });
        }
    }
    function parseAdmSekolahTs(str) {
      var s = String(str || "").replace(/^'/, "").trim();
      if (!s || s === "-") return 0;
      var m = s.match(/^(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{2}):(\d{2}):(\d{2}))?$/);
      if (m) {
        return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0)).getTime();
      }
      var t = Date.parse(s);
      return isNaN(t) ? 0 : t;
    }
    function getLastActivityTs(item) {
      return Math.max(
        parseAdmSekolahTs(item.tgl_upload),
        parseAdmSekolahTs(item.tgl_verif),
        parseAdmSekolahTs(item.tgl_edit)
      );
    }
    result.sort(function(a, b) {
      var diff = getLastActivityTs(b) - getLastActivityTs(a);
      return diff !== 0 ? diff : (b.rowId - a.rowId);
    });
    return JSON.stringify({ success: true, data: result });
  } catch(e) {
    Logger.log("Error pada getAdmSekolahData: " + e.toString() + "\n" + (e.stack || ""));
    return JSON.stringify({ success: false, message: e.message }); 
  }
}

function admSekolahCheckDuplikat(sheet, npsn, idKategori, tahun, periode) {
  var data = sheet.getDataRange().getDisplayValues();
  for (var i = 1; i < data.length; i++) {
    var rNpsn = String(data[i][0]).trim();
    var rKat = String(data[i][1]).trim();
    var rTahun = String(data[i][3]).trim();
    var rPeriode = String(data[i][12] || "-").trim();
    
    if (rNpsn === String(npsn).trim() && rKat === String(idKategori).trim() && rTahun === String(tahun).trim() && rPeriode === String(periode).trim()) {
      return { ada: true, status: String(data[i][6]).trim() };
    }
  }
  return { ada: false };
}

function simpanAdmSekolahBatch(batchData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen");
    if (!sheet) {
      sheet = ss.insertSheet("Database_Dokumen");
      sheet.appendRow(["NPSN", "ID_Kategori", "Nama_Kategori", "Tahun", "File_Name", "URL", "Status", "Catatan", "Tgl_Upload", "Uploader", "Tgl_Verif", "Verifikator", "Periode", "Tgl_Edit", "User_Edit"]);
    }

    var now = Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    var pFolder = DriveApp.getFolderById(KONFIG_ADM_SEKOLAH.FOLDER_ID);
    var rowsToAppend = [];
    var laporan = [];
    var berhasilCount = 0;
    var skipCount = 0;

    for (var i = 0; i < batchData.length; i++) {
      var item = batchData[i];
      var periodeItem = String(item.periode || "-").trim();

      // PROTEKSI DUPLIKAT
      var duplikat = admSekolahCheckDuplikat(sheet, item.npsn, item.id_kategori, item.tahun, periodeItem);
      if (duplikat.ada) {
        var alasan = (duplikat.status.toLowerCase().includes('setuju') || duplikat.status.toLowerCase().includes('ok'))
          ? "Sudah Disetujui, tidak dapat diubah lagi."
          : "Sudah ada dengan status '" + duplikat.status + "'. Gunakan tombol Edit (✏️).";
        laporan.push({ nama_kategori: item.nama_kategori, tahun: item.tahun, periode: periodeItem, result: "SKIP", alasan: alasan });
        skipCount++;
        continue;
      }

      var fileUrl = "";
      if (item.fileBase64) {
        var folderKatName = (item.nama_kategori || "Dokumen") + " - " + (item.tahun || "Umum");
        var idFolderKat = pFolder.getFoldersByName(folderKatName);
        var fKat = idFolderKat.hasNext() ? idFolderKat.next() : pFolder.createFolder(folderKatName);
        
        var unitName = item.nama_sekolah || item.npsn;
        var idFolderUnit = fKat.getFoldersByName(unitName);
        var fUnit = idFolderUnit.hasNext() ? idFolderUnit.next() : fKat.createFolder(unitName);
        
        var blob = Utilities.newBlob(Utilities.base64Decode(item.fileBase64), item.mimeType, item.nama_file);
        var file = fUnit.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        fileUrl = file.getUrl();
      } else {
        laporan.push({ nama_kategori: item.nama_kategori, tahun: item.tahun, periode: periodeItem, result: "ERROR", alasan: "File tidak valid atau kosong." });
        skipCount++;
        continue;
      }

      rowsToAppend.push([
        item.npsn, item.id_kategori, item.nama_kategori,
        item.tahun, item.nama_file, fileUrl, "Diproses", "", "'" + now,
        item.user_login, "", "", periodeItem, "", ""
      ]);
      laporan.push({ nama_kategori: item.nama_kategori, tahun: item.tahun, periode: periodeItem, result: "OK", alasan: "" });
      berhasilCount++;
    }

    if (rowsToAppend.length > 0) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, rowsToAppend[0].length).setValues(rowsToAppend);
    }
    SpreadsheetApp.flush();
    invalidateAdmSekolahDashboardCache();

    var msg;
    if (berhasilCount > 0 && skipCount === 0) {
      msg = berhasilCount + " dokumen berhasil diunggah.";
    } else if (berhasilCount > 0 && skipCount > 0) {
      msg = berhasilCount + " dokumen berhasil, " + skipCount + " dilewati.";
    } else {
      msg = "Tidak ada dokumen yang berhasil diunggah. " + skipCount + " dokumen dilewati.";
    }

    return JSON.stringify({
      success: berhasilCount > 0,
      message: msg,
      berhasil: berhasilCount,
      skip: skipCount,
      laporan: laporan
    });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally {
    lock.releaseLock();
  }
}

function perbaikiAdmSekolahData(payload, fileData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen"); var r = parseInt(payload.rowId);
    var oldUrl = sheet.getRange(r, 6).getValue(); var newFileUrl = oldUrl; 

    // Jika user mengunggah file baru
    if (fileData && fileData.data) {
        if(oldUrl && oldUrl.includes('drive.google.com')) {
            try { var match = oldUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || oldUrl.match(/id=([a-zA-Z0-9_-]+)/); if(match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true); } catch(ex){} 
        }
        var pFolder = DriveApp.getFolderById(KONFIG_ADM_SEKOLAH.FOLDER_ID);
        var namaKategori = sheet.getRange(r, 3).getValue() || "Dokumen";
        
        var folderKatName = namaKategori + " - " + (payload.tahun || "Umum");
        var idFolderKat = pFolder.getFoldersByName(folderKatName);
        var fKat = idFolderKat.hasNext() ? idFolderKat.next() : pFolder.createFolder(folderKatName);
        
        var unitName = payload.nama_sekolah || payload.npsn;
        var idFolderUnit = fKat.getFoldersByName(unitName);
        var fUnit = idFolderUnit.hasNext() ? idFolderUnit.next() : fKat.createFolder(unitName);

        var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), fileData.mimeType, payload.nama_file);
        var file = fUnit.createFile(blob); file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        newFileUrl = file.getUrl();
    }
    
    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");

    sheet.getRange(r, 4).setValue(payload.tahun);        // Tahun
    if (payload.nama_file) {
      sheet.getRange(r, 5).setValue(payload.nama_file);  // Nama File
    }
    sheet.getRange(r, 6).setValue(newFileUrl);           // URL
    sheet.getRange(r, 7).setValue("Diproses");           // Status
    sheet.getRange(r, 8).setValue("");                   // Catatan
    sheet.getRange(r, 11).setValue("");                  // Tgl Verifikasi
    sheet.getRange(r, 12).setValue("");                  // User Verifikasi
    sheet.getRange(r, 13).setValue(payload.periode);     // Periode
    sheet.getRange(r, 14).setValue(now);                 // Tgl_Edit
    sheet.getRange(r, 15).setValue(payload.user_login);  // User_Edit

    // Reset status baca agar notifikasi data yang diedit/diajukan ulang muncul bagi Admin
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead > -1) {
      sheet.getRange(r, idxRead + 1).setValue("User");
    }

    SpreadsheetApp.flush();
    invalidateAdmSekolahDashboardCache();

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("adm_sekolah", "", "");
    return JSON.stringify({ success: true, message: "Perbaikan dokumen berhasil disimpan." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); } finally { lock.releaseLock(); }
}

function perbaruiAdmSekolah(payload, fileData) {
  var p = payload || {};
  var f = fileData;
  if (!f && p.file) {
    f = {
      data: p.file.fileBase64,
      mimeType: p.file.mimeType
    };
    p.nama_file = p.file.nama_file;
  }
  return perbaikiAdmSekolahData(p, f);
}

function hapusAdmSekolahData(rowId, securityCode) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = new Date(); var kd = d.getFullYear()+""+String(d.getMonth()+1).padStart(2,'0')+""+String(d.getDate()).padStart(2,'0');
    if (String(securityCode).trim() !== kd) return JSON.stringify({ success: false, message: "Kode Keamanan Salah!" });
    var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen"); var r = parseInt(rowId);
    var urlDrive = sheet.getRange(r, 6).getValue();
    if(urlDrive && urlDrive.includes('drive.google.com')) {
        try { var match = urlDrive.match(/\/d\/([a-zA-Z0-9_-]+)/) || urlDrive.match(/id=([a-zA-Z0-9_-]+)/); if(match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true); } catch(ex){}
    }
    sheet.deleteRow(r); 
    SpreadsheetApp.flush();
    invalidateAdmSekolahDashboardCache();

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("adm_sekolah", "", "");
    return JSON.stringify({ success: true, message: "Dokumen berhasil dihapus permanen." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); } finally { lock.releaseLock(); }
}

function verifikasiAdmSekolahData(rowId, status, catatan, adminName) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen"); var r = parseInt(rowId);
    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    sheet.getRange(r, 7).setValue(status); sheet.getRange(r, 8).setValue(catatan);
    sheet.getRange(r, 11).setValue(now); sheet.getRange(r, 12).setValue(adminName); 

    // Reset status baca User agar notifikasi verifikasi baru muncul bagi User
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead > -1) {
      sheet.getRange(r, idxRead + 1).setValue("Admin");
    }

    SpreadsheetApp.flush();
    invalidateAdmSekolahDashboardCache();

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("adm_sekolah", "", "");
    return JSON.stringify({ success: true, message: "Dokumen berhasil di-" + status });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); } finally { lock.releaseLock(); }
}


/* ----------------------------------------------------------------------
   3. DASHBOARD ADMINISTRASI SEKOLAH
   ---------------------------------------------------------------------- */
function getAdmSekolahDashboardInit(npsnFilter) {
  try {
    var shKat = getOrCreateSheetAdmSekolah("Master_Kategori");
    if(!shKat) return JSON.stringify({ success: false, message: "Sheet Master_Kategori tidak ditemukan." });
    
    var dataKat = shKat.getDataRange().getDisplayValues();
    var listKategori = [];
    for(var i=1; i<dataKat.length; i++) {
        if(String(dataKat[i][0]).trim() !== "") {
            var showDash = String(dataKat[i][7] || "TRUE").trim().toUpperCase() !== "FALSE";
            if (showDash) {
                listKategori.push({
                    idKat: dataKat[i][0],
                    namaKategori: dataKat[i][1]
                });
            }
        }
    }
    
    var dataSekolah = getSekolahRowsAdmSekolah_();
    var myUnit = "";
    
    if (npsnFilter && npsnFilter !== "SEMUA") {
        for(var j=1; j<dataSekolah.length; j++) {
            var rNpsn = String(dataSekolah[j][0]).trim().toUpperCase(); 
            if (rNpsn === String(npsnFilter).trim().toUpperCase()) { myUnit = dataSekolah[j][1]; break; }
        }
    }

    return JSON.stringify({ success: true, kategori: listKategori, myUnit: myUnit });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function getAdmSekolahDashboardData(idKategori, forceRefresh) {
  try {
    var cacheKey = "ADM_SEKOLAH_DASH_" + idKategori;
    if (!forceRefresh) {
        var cached = CacheService.getScriptCache().get(cacheKey);
        if (cached) return cached;
    }

    var shKat = getOrCreateSheetAdmSekolah("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var jPeriode = "TAHUNAN_TAPEL"; // default: tahunan tahun pelajaran
    var katJenjang = "SEMUA";
    for (var i = 1; i < dataKat.length; i++) {
      if (String(dataKat[i][0]).trim() === String(idKategori).trim()) {
        var jpVal = String(dataKat[i][4] || "").toUpperCase().trim();
        katJenjang = String(dataKat[i][8] || "SEMUA").toUpperCase().trim();
        if (!katJenjang) katJenjang = "SEMUA";

        if (jpVal.includes("PERMANEN")) jPeriode = "PERMANEN";
        else if (jpVal.includes("TMT")) jPeriode = "TMT";
        else if (jpVal.includes("BULANAN")) jPeriode = "BULANAN";
        else if (jpVal.includes("SEMESTER") && (jpVal.includes("PELAJARAN") || jpVal.includes("TAPEL"))) jPeriode = "SEMESTER_TAPEL";
        else if (jpVal.includes("SEMESTER") && jpVal.includes("KALENDER")) jPeriode = "SEMESTER_KALENDER";
        else if (jpVal.includes("SEMESTER")) jPeriode = "SEMESTER_TAPEL"; // default semester → tapel
        else if (jpVal.includes("TRIWULAN")) jPeriode = "TRIWULAN";
        else if (jpVal.includes("PERIODE") || jpVal.includes("BEBAS")) jPeriode = "PERIODE";
        else if (jpVal.includes("TAHUNAN") && jpVal.includes("KALENDER")) jPeriode = "TAHUNAN_KALENDER";
        else if (jpVal.includes("TAHUNAN") || jpVal === "TAHUNAN_TAPEL") jPeriode = "TAHUNAN_TAPEL";
        else jPeriode = "TAHUNAN_TAPEL"; // fallback: tapel
        break;
      }
    }
    
    var dataSekolah = getSekolahRowsAdmSekolah_();
    var sekolahList = [];
    
    for (var j = 1; j < dataSekolah.length; j++) {
      var npsn = String(dataSekolah[j][0]).trim();
      var jenjang = String(dataSekolah[j][1]).trim();
      var nama = String(dataSekolah[j][2]).trim();
      if (!npsn || !nama) continue;

      // Filter sekolah sesuai jenjang kategori jika tidak bernilai "SEMUA"
      var sJjg = jenjang.toUpperCase();
      var isSd = sJjg === "SD" || sJjg.includes("SD");
      var isPaud = sJjg === "TK" || sJjg === "KB" || sJjg === "SPS" || sJjg === "TPA" || sJjg.includes("PAUD");
      
      if (katJenjang !== "SEMUA") {
        if (katJenjang === "SD" && !isSd) continue;
        if (katJenjang === "PAUD" && !isPaud) continue;
      }

      sekolahList.push({ npsn: npsn, nama: nama, jenjang: jenjang });
    }
    
    var shDoc = getOrCreateSheetAdmSekolah("Database_Dokumen");
    var dataDoc = shDoc ? shDoc.getDataRange().getDisplayValues() : [];
    
    var docMap = {};
    var periodsSet = new Set();
    
    var curYear = new Date().getFullYear();
    var curTapel = curYear + "/" + (curYear + 1);
    var prevTapel = (curYear - 1) + "/" + curYear;
    var prevPrevTapel = (curYear - 2) + "/" + (curYear - 1);
    
    // Kunci universal untuk PERMANEN & TMT (dokumen berlaku lintas tahun)
    var PKEY_PERMANEN = JSON.stringify({tahun: "PERMANEN", periode: "-"});
    
    // Pre-fill periods scaffold berdasarkan jenis periode
    if (jPeriode === "BULANAN") {
      var bulans = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      bulans.forEach(function(b) {
        periodsSet.add(JSON.stringify({tahun: String(curYear), periode: b}));
        periodsSet.add(JSON.stringify({tahun: String(curYear - 1), periode: b}));
      });
    } else if (jPeriode === "SEMESTER_TAPEL") {
      periodsSet.add(JSON.stringify({tahun: curTapel, periode: "Semester 1"}));
      periodsSet.add(JSON.stringify({tahun: curTapel, periode: "Semester 2"}));
      periodsSet.add(JSON.stringify({tahun: prevTapel, periode: "Semester 1"}));
      periodsSet.add(JSON.stringify({tahun: prevTapel, periode: "Semester 2"}));
    } else if (jPeriode === "SEMESTER_KALENDER") {
      periodsSet.add(JSON.stringify({tahun: String(curYear), periode: "Semester 1"}));
      periodsSet.add(JSON.stringify({tahun: String(curYear), periode: "Semester 2"}));
      periodsSet.add(JSON.stringify({tahun: String(curYear - 1), periode: "Semester 1"}));
      periodsSet.add(JSON.stringify({tahun: String(curYear - 1), periode: "Semester 2"}));
    } else if (jPeriode === "TRIWULAN") {
      [1, 2, 3, 4].forEach(function(t) {
        periodsSet.add(JSON.stringify({tahun: String(curYear), periode: "Triwulan " + t}));
        periodsSet.add(JSON.stringify({tahun: String(curYear - 1), periode: "Triwulan " + t}));
      });
    } else if (jPeriode === "PERMANEN" || jPeriode === "TMT") {
      // Dokumen berlaku lintas tahun — satu kunci universal untuk semua sekolah
      periodsSet.add(PKEY_PERMANEN);
    } else if (jPeriode === "TAHUNAN_TAPEL") {
      periodsSet.add(JSON.stringify({tahun: curTapel, periode: "-"}));
      periodsSet.add(JSON.stringify({tahun: prevTapel, periode: "-"}));
      periodsSet.add(JSON.stringify({tahun: prevPrevTapel, periode: "-"}));
    } else if (jPeriode === "TAHUNAN_KALENDER") {
      periodsSet.add(JSON.stringify({tahun: String(curYear), periode: "-"}));
      periodsSet.add(JSON.stringify({tahun: String(curYear - 1), periode: "-"}));
      periodsSet.add(JSON.stringify({tahun: String(curYear - 2), periode: "-"}));
    } else {
      // Fallback: tahunan kalender
      periodsSet.add(JSON.stringify({tahun: String(curYear), periode: "-"}));
      periodsSet.add(JSON.stringify({tahun: String(curYear - 1), periode: "-"}));
      periodsSet.add(JSON.stringify({tahun: String(curYear - 2), periode: "-"}));
    }
    
    // docMapMeta: untuk PERMANEN/TMT menyimpan tahun upload terakhir per NPSN
    var docMapMeta = {};
    
    for (var k = 1; k < dataDoc.length; k++) {
      var eNpsn = String(dataDoc[k][0]).trim();
      var eKat = String(dataDoc[k][1]).trim();
      var eThn = String(dataDoc[k][3]).trim(); 
      var ePeriode = String(dataDoc[k][12] || "").trim(); 
      var eStatus = String(dataDoc[k][6]).trim();
      
      if (eKat === String(idKategori).trim() && eNpsn) {
        if (jPeriode === "PERMANEN" || jPeriode === "TMT") {
          // Semua upload apapun tahunnya → kunci universal
          periodsSet.add(PKEY_PERMANEN);
          if (!docMap[eNpsn]) docMap[eNpsn] = {};
          // Simpan status terbaik (prioritas: Disetujui > Diproses > lainnya)
          var existSt = String(docMap[eNpsn][PKEY_PERMANEN] || "").toLowerCase();
          var newSt = String(eStatus).toLowerCase();
          var existGood = existSt.includes("setuju") || existSt.includes("valid");
          var newGood = newSt.includes("setuju") || newSt.includes("valid");
          if (!docMap[eNpsn][PKEY_PERMANEN] || newGood || (!existGood && newSt.includes("proses"))) {
            docMap[eNpsn][PKEY_PERMANEN] = eStatus;
            docMapMeta[eNpsn] = { thnUpload: eThn };
          }
        } else {
          var targetTahun = eThn;
          var targetPeriode = ePeriode && ePeriode !== "-" ? ePeriode : "-";
          if (jPeriode === "TAHUNAN_TAPEL" || jPeriode === "TAHUNAN_KALENDER") {
            targetPeriode = "-";
          }
          if (targetTahun) {
            var pKey = JSON.stringify({tahun: targetTahun, periode: targetPeriode});
            periodsSet.add(pKey);
            if (!docMap[eNpsn]) docMap[eNpsn] = {};
            docMap[eNpsn][pKey] = eStatus;
          }
        }
      }
    }
    
    var sortedPeriods = Array.from(periodsSet).map(function(s) { return JSON.parse(s); });
    
    // Sort primarily by tahun, then by periode
    var mapBulan = {"Jan":1, "Feb":2, "Mar":3, "Apr":4, "Mei":5, "Jun":6, "Jul":7, "Agu":8, "Sep":9, "Okt":10, "Nov":11, "Des":12};
    sortedPeriods.sort(function(a, b) {
      var ta = String(a.tahun), tb = String(b.tahun);
      var pa = String(a.periode), pb = String(b.periode);
      if (ta !== tb) return tb.localeCompare(ta); // descending year
      
      if (mapBulan[pa] && mapBulan[pb]) {
        return mapBulan[pb] - mapBulan[pa]; // descending month
      }
      return pb.localeCompare(pa); // descending period (e.g. Semester 2 before Semester 1)
    });
    
    var arrRekap = [];
    var arrBelum = [];
    
    sortedPeriods.forEach(function(pObj) {
      var pKey = JSON.stringify(pObj);
      sekolahList.forEach(function(sek) {
        var npsn = sek.npsn;
        var unitName = sek.nama;
        
        var status = docMap[npsn] ? docMap[npsn][pKey] : null;
        var statusVal = status ? String(status).trim() : "";
        // Tahun upload asli untuk PERMANEN/TMT (Option B)
        var thnUpload = (jPeriode === "PERMANEN" || jPeriode === "TMT") && docMapMeta[npsn] ? docMapMeta[npsn].thnUpload : "";
        
        var isUploaded = false;
        if (statusVal) {
          var stLower = statusVal.toLowerCase();
          if (stLower.includes("setuju") || stLower.includes("ok") || stLower.includes("proses") || stLower.includes("valid")) {
            isUploaded = true;
          }
        }
        
        if (isUploaded) {
          arrRekap.push({ npsn: npsn, unit: unitName, tahun: pObj.tahun, periode: pObj.periode, jml: 1, sudah: 1, belum: 0, jenjang: sek.jenjang, status: statusVal, thnUpload: thnUpload });
        } else {
          arrRekap.push({ npsn: npsn, unit: unitName, tahun: pObj.tahun, periode: pObj.periode, jml: 1, sudah: 0, belum: 1, jenjang: sek.jenjang, status: statusVal, thnUpload: thnUpload });
          arrBelum.push({ npsn: npsn, unit: unitName, tahun: pObj.tahun, periode: pObj.periode, jenjang: sek.jenjang });
        }
      });
    });
    
    var responseString = JSON.stringify({ success: true, rekap: arrRekap, belum: arrBelum, jenisPeriode: jPeriode });
    try { CacheService.getScriptCache().put(cacheKey, responseString, 1800); } catch(ce) { Logger.log("Cache error: " + ce.message); }
    return responseString;
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function invalidateAdmSekolahDashboardCache() {
  try {
    var cache = CacheService.getScriptCache();
    var shKat = getOrCreateSheetAdmSekolah("Master_Kategori");
    if (shKat) {
      var dataKat = shKat.getDataRange().getDisplayValues();
      for(var i=1; i<dataKat.length; i++) {
        if(String(dataKat[i][0]).trim() !== "") {
          cache.remove("ADM_SEKOLAH_DASH_" + dataKat[i][0]);
        }
      }
    }
  } catch(e) {}
}

/**
 * DEBUG: Jalankan fungsi ini dari Apps Script Editor untuk melihat 
 * nilai aktual Jenis_Periode di spreadsheet dan membersihkan cache.
 * Hasilnya akan muncul di Logs (Ctrl+Enter / View > Logs).
 */
function debugAdmSekolahKategori() {
  try {
    var cache = CacheService.getScriptCache();
    var shKat = getOrCreateSheetAdmSekolah("Master_Kategori");
    if (!shKat) { Logger.log("ERROR: Sheet Master_Kategori tidak ditemukan!"); return; }
    
    var dataKat = shKat.getDataRange().getDisplayValues();
    Logger.log("=== DEBUG Master_Kategori ===");
    Logger.log("Total baris (termasuk header): " + dataKat.length);
    Logger.log("Header: " + JSON.stringify(dataKat[0]));
    
    for (var i = 1; i < dataKat.length; i++) {
      var idKat    = String(dataKat[i][0]).trim();
      var namaKat  = String(dataKat[i][1]).trim();
      var jpRaw    = String(dataKat[i][4] || "").trim();
      var jpUpper  = jpRaw.toUpperCase();
      var cacheKey = "ADM_SEKOLAH_DASH_" + idKat;
      var hasCached = cache.get(cacheKey) ? "YA (cache ada)" : "TIDAK (tidak ada cache)";
      
      // Parsing jenis periode
      var jPeriode;
      if (jpUpper.includes("PERMANEN")) jPeriode = "PERMANEN";
      else if (jpUpper.includes("BULANAN")) jPeriode = "BULANAN";
      else if (jpUpper.includes("SEMESTER (TAHUN PELAJARAN)") || jpUpper.includes("SEMESTER_TAPEL") || jpUpper === "SEMESTER TAPEL") jPeriode = "SEMESTER_TAPEL";
      else if (jpUpper.includes("SEMESTER (TAHUN KALENDER)") || jpUpper.includes("SEMESTER_KALENDER") || jpUpper === "SEMESTER") jPeriode = "SEMESTER_KALENDER";
      else if (jpUpper.includes("TRIWULAN")) jPeriode = "TRIWULAN";
      else if (jpUpper.includes("PERIODE") || jpUpper.includes("BEBAS")) jPeriode = "PERIODE";
      else if (jpUpper.includes("TMT")) jPeriode = "TMT";
      else jPeriode = "TAHUNAN";
      
      Logger.log("Baris " + i + " | ID: " + idKat + " | Nama: " + namaKat + " | Jenis_Periode RAW: [" + jpRaw + "] | Parsed: " + jPeriode + " | Cache: " + hasCached);
      
      // Hapus cache agar bersih
      if (idKat) cache.remove(cacheKey);
    }
    Logger.log("=== Semua cache sudah dihapus ===");
    } catch(e) {
    Logger.log("ERROR: " + e.message);
  }
}

function getAdmSekolahViewerInit(npsnFilter) {
  try {
    var shKat = getOrCreateSheetAdmSekolah("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var categories = [];
    for(var i=1; i<dataKat.length; i++) {
      if(String(dataKat[i][0]).trim() !== "") {
        var isAktif = String(dataKat[i][6] || "TRUE").trim().toUpperCase() !== "FALSE";
        if (!isAktif) continue;
        categories.push({ 
          idKat: dataKat[i][0], 
          namaKat: dataKat[i][1],
          jenisPeriode: dataKat[i][4] ? String(dataKat[i][4]).trim().toUpperCase() : "",
          jenjang: dataKat[i][8] ? String(dataKat[i][8]).trim().toUpperCase() : "SEMUA"
        });
      }
    }
    
    var dataSekolah = getSekolahRowsAdmSekolah_();
    var schools = [];
    
    // Kembalikan semua daftar master sekolah agar resolusi nama/NPSN di sisi client selalu akurat
    for(var j=1; j<dataSekolah.length; j++) {
      var rNpsn = String(dataSekolah[j][0]).trim();
      var rNama = String(dataSekolah[j][2]).trim();
      var rJenjang = String(dataSekolah[j][1]).trim().toUpperCase();
      if (rNpsn !== "") {
        schools.push({ 
          npsn: rNpsn, 
          nama: rNama, 
          jenjang: rJenjang 
        });
      }
    }
    return JSON.stringify({ success: true, categories: categories, schools: schools });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function getAdmSekolahViewerData(npsn, npsnFilter) {
  try {
    function normalizeAdmKey(str) {
      return String(str || "").replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    }

    var targetKey = String(npsn || "").trim();
    var targetKeyNorm = normalizeAdmKey(targetKey);
    var cleanFilter = String(npsnFilter || "").trim();
    var cleanFilterNorm = normalizeAdmKey(cleanFilter);
    
    var dataSekolah = getSekolahRowsAdmSekolah_();
    var schoolInfo = null;
    var resolvedNpsn = "";
    
    for (var j = 1; j < dataSekolah.length; j++) {
      var sNpsn = String(dataSekolah[j][0]).trim();
      var sNama = String(dataSekolah[j][2]).trim();
      var sNpsnNorm = normalizeAdmKey(sNpsn);
      var sNamaNorm = normalizeAdmKey(sNama);
      
      if (sNpsnNorm === targetKeyNorm || sNamaNorm === targetKeyNorm || 
          (targetKeyNorm && (sNamaNorm.includes(targetKeyNorm) || targetKeyNorm.includes(sNamaNorm)))) {
        schoolInfo = {
          npsn: sNpsn,
          nama: sNama,
          jenjang: dataSekolah[j][1]
        };
        resolvedNpsn = sNpsn;
        break;
      }
    }
    
    if (!schoolInfo) {
      // Fallback jika tidak terdaftar di Data_Sekolah
      schoolInfo = {
        npsn: npsn,
        nama: npsn,
        jenjang: "SD"
      };
      resolvedNpsn = targetKey;
    }
    
    // Keamanan Akses: jika filter dipasang dan tidak cocok
    if (cleanFilterNorm && cleanFilterNorm !== "SEMUA" && cleanFilterNorm !== "") {
      var filterMatch = (normalizeAdmKey(resolvedNpsn) === cleanFilterNorm || 
                         targetKeyNorm === cleanFilterNorm || 
                         normalizeAdmKey(schoolInfo.nama) === cleanFilterNorm || 
                         normalizeAdmKey(schoolInfo.nama).includes(cleanFilterNorm) ||
                         cleanFilterNorm.includes(normalizeAdmKey(resolvedNpsn)));
      if (!filterMatch) {
        return JSON.stringify({ success: false, message: "Anda tidak memiliki akses ke data sekolah tersebut." });
      }
    }

    var shKat = getOrCreateSheetAdmSekolah("Master_Kategori");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var categories = [];
    var sJjg = String(schoolInfo.jenjang || "").toUpperCase();
    var isSd = sJjg === "SD" || sJjg.includes("SD");
    var isPaud = sJjg === "TK" || sJjg === "KB" || sJjg === "SPS" || sJjg === "TPA" || sJjg.includes("PAUD");

    for (var i = 1; i < dataKat.length; i++) {
      if (String(dataKat[i][0]).trim() !== "") {
        var isAktif = String(dataKat[i][6] || "TRUE").trim().toUpperCase() !== "FALSE";
        if (!isAktif) continue;
        var katJenjang = String(dataKat[i][8] || "SEMUA").trim().toUpperCase();
        if (!katJenjang) katJenjang = "SEMUA";

        // Filter sesuai jenjang sekolah
        if (katJenjang !== "SEMUA") {
          if (isSd && !katJenjang.includes("SD")) continue;
          if (isPaud && !katJenjang.includes("PAUD") && !katJenjang.includes("TK") && !katJenjang.includes("KB")) continue;
        }

        categories.push({ 
          idKat: dataKat[i][0], 
          namaKat: dataKat[i][1],
          jenisPeriode: dataKat[i][4] ? String(dataKat[i][4]).trim().toUpperCase() : "",
          jenjang: katJenjang
        });
      }
    }

    var shDoc = getOrCreateSheetAdmSekolah("Database_Dokumen");
    var dataDoc = shDoc ? shDoc.getDataRange().getDisplayValues() : [];
    var files = [];
    
    var resNpsnNorm = normalizeAdmKey(resolvedNpsn);
    var schoolNamaNorm = schoolInfo ? normalizeAdmKey(schoolInfo.nama) : "";
    var schoolNpsnNorm = schoolInfo ? normalizeAdmKey(schoolInfo.npsn) : "";

    for (var f = 1; f < dataDoc.length; f++) {
      var docNpsn = String(dataDoc[f][0]).trim();
      var docNpsnNorm = normalizeAdmKey(docNpsn);
      
      var isMatch = (docNpsnNorm === resNpsnNorm || 
                     docNpsnNorm === targetKeyNorm || 
                     (schoolNamaNorm && docNpsnNorm === schoolNamaNorm) ||
                     (schoolNpsnNorm && docNpsnNorm === schoolNpsnNorm) ||
                     (schoolNamaNorm && (docNpsnNorm.includes(schoolNamaNorm) || schoolNamaNorm.includes(docNpsnNorm))));
      if (isMatch) {
        var docName = dataDoc[f][4];
        var docUrl = dataDoc[f][5];
        var docStatus = dataDoc[f][6] || "-";
        var docTahun = dataDoc[f][3] || "";
        var docPeriode = dataDoc[f][12] || "";
        
        var displayLabel = docName;
        if (docTahun) {
          displayLabel += " (" + docTahun + (docPeriode && docPeriode !== "-" ? " " + docPeriode : "") + ")";
        }
        
        files.push({
          id_kategori: dataDoc[f][1],
          tahun: docTahun,
          periode: docPeriode,
          file_name: displayLabel,
          url: docUrl,
          status: docStatus
        });
      }
    }
    
    // Sort files by year descending, then period descending
    files.sort(function(a, b) {
      if (a.tahun !== b.tahun) return parseInt(b.tahun || 0) - parseInt(a.tahun || 0);
      return String(b.periode).localeCompare(String(a.periode));
    });

    return JSON.stringify({ success: true, school: schoolInfo, categories: categories, files: files });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

/* ----------------------------------------------------------------------
   NOTIFIKASI ADMINISTRASI SEKOLAH
   ---------------------------------------------------------------------- */
function getNotifikasiAdmSekolah(role, unit) {
  try {
    var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen");
    if (!sheet) return { count: 0, recent: [] };
    var data = sheet.getDataRange().getDisplayValues();
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var uName = String(unit || "").trim().toUpperCase();
    var notifList = []; var unreadCount = 0;

    // Load Data_Sekolah untuk mapping NPSN -> Nama Sekolah
    var dataSekolah = getSekolahRowsAdmSekolah_();
    var sekolahMap = {};
    for (var j = 1; j < dataSekolah.length; j++) {
      var npsn = String(dataSekolah[j][0] || "").trim();
      var sNama = String(dataSekolah[j][2] || "").trim();
      if (npsn && sNama) {
        sekolahMap[npsn] = sNama;
        sekolahMap[npsn.toUpperCase()] = sNama;
      }
    }

    var headers = data.length > 0 ? data[0].map(function(h) { return String(h).toLowerCase().trim(); }) : [];
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var docNpsn = String(row[0] || "").trim().toUpperCase();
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

        var namaSekolah = sekolahMap[docNpsn] || sekolahMap[row[0]] || row[0] || row[9] || "Dokumen Sekolah";

        notifList.push({
          rowId: i + 1,
          source: "AdmSekolah",
          nama: namaSekolah,
          berkas: row[4] || row[2] || "Administrasi Sekolah",
          status: status,
          waktu: row[8] || row[10] || "",
          isRead: isRead
        });
      }
    }

    return { count: unreadCount, recent: notifList.slice(0, 5) };
  } catch (e) { return { count: 0, recent: [] }; }
}

function tandaiNotifAdmSekolahDibaca(rowId, role) {
  try {
    var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen");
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

function tandaiSemuaNotifAdmSekolahDibaca(role, unit) {
  try {
    var notifData = getNotifikasiAdmSekolah(role, unit);
    if (notifData && notifData.recent && notifData.recent.length > 0) {
      var sheet = getOrCreateSheetAdmSekolah("Database_Dokumen");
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

/**
 * Fungsi migrasi satu kali untuk memperbaiki kolom A (NPSN) di sheet Database_Dokumen
 * yang masih berisi Nama Sekolah menjadi kode NPSN resmi dari USER_DB -> Data_Sekolah.
 * Jalankan manual dari editor Apps Script.
 */
function migrasiNpsnDatabaseDokumen() {
  var shSekolah = getSheet("USER_DB", "Data_Sekolah");
  if (!shSekolah) {
    Logger.log("Sheet Data_Sekolah tidak ditemukan.");
    return "Sheet Data_Sekolah tidak ditemukan.";
  }
  var dataSekolah = shSekolah.getDataRange().getDisplayValues();
  var mapNamaToNpsn = {};
  for (var j = 1; j < dataSekolah.length; j++) {
    var rNpsn = String(dataSekolah[j][0]).trim();
    var rNama = String(dataSekolah[j][2]).trim().toUpperCase();
    if (rNpsn && rNama) {
      mapNamaToNpsn[rNama] = rNpsn;
    }
  }

  var shDoc = getOrCreateSheetAdmSekolah("Database_Dokumen");
  if (!shDoc) {
    Logger.log("Sheet Database_Dokumen tidak ditemukan.");
    return "Sheet Database_Dokumen tidak ditemukan.";
  }

  var lastRow = shDoc.getLastRow();
  if (lastRow < 2) return "Tidak ada data di Database_Dokumen.";

  var colARange = shDoc.getRange(2, 1, lastRow - 1, 1);
  var colAValues = colARange.getDisplayValues();
  var updatedCount = 0;
  var notFound = [];

  for (var i = 0; i < colAValues.length; i++) {
    var val = String(colAValues[i][0]).trim();
    if (!val) continue;
    // Jika bukan angka NPSN (misal berisi huruf / nama sekolah)
    if (!/^\d{8}$/.test(val)) {
      var npsnResmi = mapNamaToNpsn[val.toUpperCase()];
      if (npsnResmi) {
        colAValues[i][0] = npsnResmi;
        updatedCount++;
      } else {
        notFound.push("Baris " + (i + 2) + ": " + val);
      }
    }
  }

  if (updatedCount > 0) {
    colARange.setValues(colAValues);
    SpreadsheetApp.flush();
    invalidateAdmSekolahDashboardCache();
  }

  var summary = "Migrasi selesai. Diperbarui: " + updatedCount + " baris. Tidak ditemukan di master: " + notFound.length + " baris.";
  Logger.log(summary);
  if (notFound.length > 0) Logger.log("Daftar tidak ditemukan:\n" + notFound.join("\n"));
  return summary;
}


