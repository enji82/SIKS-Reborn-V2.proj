/* ======================================================================
   MODUL: TPG - PERBAIKAN GAJI POKOK
   ====================================================================== */

const TPG_PG_CONFIG = {
  DB_KEY: "TPG_PERBAIKAN_DB",
  SHEET_NAME: "Perbaikan Gaji",
  FOLDER_KEY: "TPG_PERBAIKAN_DOCS"
};

function getTpgPgSheet_() {
  if (typeof USE_CENTRAL_LAYANAN_DB !== "undefined" && USE_CENTRAL_LAYANAN_DB) {
    var central = getLayananCentralSheet("tbl_tpg_perbaikan");
    if (central) return central;
  }
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS[TPG_PG_CONFIG.DB_KEY]);
  return ss.getSheetByName(TPG_PG_CONFIG.SHEET_NAME);
}

// 1. Setup Sheet
function tpgPg_ensureSheet() {
  if (typeof USE_CENTRAL_LAYANAN_DB !== "undefined" && USE_CENTRAL_LAYANAN_DB) {
    var central = getLayananCentralSheet("tbl_tpg_perbaikan");
    if (central) return central;
  }
  var ss = SpreadsheetApp.openById(SPREADSHEET_IDS[TPG_PG_CONFIG.DB_KEY]);
  var sheet = ss.getSheetByName(TPG_PG_CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(TPG_PG_CONFIG.SHEET_NAME);
    var headers = [
      "ID", "Unit Kerja", "Nama ASN", "NIP", "Status Pegawai", "NUPTK", 
      "Jenis SK", "TMT", "Gaji Pokok", "Nomor SKTPG", "Bulan Pembayaran TPG Terakhir", "Nilai Salur Bruto", "Dokumen", "Status", "Verifikasi Oleh", 
      "Waktu Verifikasi", "Keterangan", "Upload Oleh", "Waktu Upload", 
      "Edit Oleh", "Waktu Edit"
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#d3d3d3");
    sheet.setFrozenRows(1);
  }
  // Pastikan header kolom tambahan (V: Read By, W-Y: Data INFOGTK) tersedia
  try {
    if (sheet.getMaxColumns() < 25) sheet.insertColumnsAfter(sheet.getMaxColumns(), 25 - sheet.getMaxColumns());
    var extraHeaders = ["Read By", "Gaji Pokok Infogtk", "Bulan Pembayaran Terakhir", "Dokumen Infogtk"];
    var hdr = sheet.getRange(1, 22, 1, 4).getValues()[0];
    var needSet = false;
    for (var h = 0; h < extraHeaders.length; h++) {
      if (!String(hdr[h] || "").trim()) { hdr[h] = extraHeaders[h]; needSet = true; }
    }
    if (needSet) sheet.getRange(1, 22, 1, 4).setValues([hdr]).setFontWeight("bold").setBackground("#d3d3d3");
  } catch (eHdr) {}
  return sheet;
}

// Status otomatis "Done" bila Gapok SK = Gapok Infogtk = Nilai Salur Bruto
function tpgPg_isDone(gajiPokok, gajiInfogtk, nilaiSalur) {
  var g = Number(gajiPokok || 0), i = Number(gajiInfogtk || 0), b = Number(nilaiSalur || 0);
  return g > 0 && g === i && g === b;
}

// 2. Fetch ASN Data
function tpg_getGuruOptions(unitKerja) {
  try {
    // 1. Ambil dari Master Data Pegawai Terpadu
    try {
      if (typeof getMasterPegawaiUnified === "function") {
        var listGuru = getMasterPegawaiUnified({ filterUnit: unitKerja, jenisPegawai: "GURU_TPG" });
        if (Array.isArray(listGuru) && listGuru.length > 0) {
          var resUnified = listGuru.map(function(g) {
            return {
              nama: g.nama,
              nip: g.nip,
              statusPegawai: g.status,
              nuptk: g.nuptk
            };
          });
          resUnified.sort(function(a, b) { return a.nama.localeCompare(b.nama); });
          return { status: 'success', data: resUnified };
        }
      }
    } catch (eUnified) {
      Logger.log("tpg_getGuruOptions unified warning: " + eUnified.message);
    }

    // 2. Fallback jika pembacaan helper belum tersedia
    var ss = SpreadsheetApp.openById(SPREADSHEET_IDS.PTK_DB);
    var sheet = ss.getSheetByName("Master Data GTK");
    if (!sheet) return { status: 'error', message: 'Sheet Master Data GTK tidak ditemukan' };
    
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return { status: 'success', data: [] };
    
    var data = sheet.getRange(2, 1, lastRow - 1, 30).getValues();
    var allowedStatus = ["CPNS", "PNS", "PPPK", "PPPK Paruh Waktu"];
    var result = [];
    
    for (var i = 0; i < data.length; i++) {
      var rowUnit = String(data[i][2]).trim();
      var rowStatus = String(data[i][19]).trim(); // T = 19
      
      if (rowUnit === unitKerja && allowedStatus.indexOf(rowStatus) !== -1) {
        result.push({
          nama: String(data[i][6]).trim(), // G = 6
          nip: String(data[i][7]).trim(),  // H = 7
          statusPegawai: rowStatus,
          nuptk: String(data[i][26]).trim() // AA = 26
        });
      }
    }
    
    result.sort(function(a, b) {
      if (a.nama < b.nama) return -1;
      if (a.nama > b.nama) return 1;
      return 0;
    });
    
    return { status: 'success', data: result };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

// 3. Read Data
function tpg_getPerbaikanData(unitKerja, isAdmin) {
  try {
    var sheet = tpgPg_ensureSheet();
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return { status: 'success', data: [] };
    
    var data = sheet.getRange(2, 1, lastRow - 1, 25).getValues();
    var result = [];
    var tz = Session.getScriptTimeZone();
    
    for (var i = 0; i < data.length; i++) {
      var rowUnit = data[i][1];
      
      // Jika bukan admin, hanya ambil data milik unit kerjanya saja
      if (!isAdmin && String(rowUnit).trim().toLowerCase() !== String(unitKerja).trim().toLowerCase()) {
        continue;
      }
      
      result.push({
        id: String(data[i][0] || ""),
        unitKerja: String(rowUnit || ""),
        namaAsn: String(data[i][2] || ""),
        nip: String(data[i][3] || ""),
        statusPegawai: String(data[i][4] || ""),
        nuptk: String(data[i][5] || ""),
        jenisSK: String(data[i][6] || ""),
        tmt: data[i][7] ? Utilities.formatDate(new Date(data[i][7]), tz, "yyyy-MM-dd") : "",
        gajiPokok: data[i][8] || 0,
        noSktpg: String(data[i][9] || ""),
        bulanTpg: (data[i][10] instanceof Date) ? Utilities.formatDate(data[i][10], tz, "MMMM yyyy") : String(data[i][10] || ""),
        nilaiSalur: data[i][11] || 0,
        dokumenUrl: String(data[i][12] || ""),
        gajiInfogtk: data[i][22] || 0,
        bulanBayar: (data[i][23] instanceof Date) ? Utilities.formatDate(data[i][23], tz, "MMMM yyyy") : String(data[i][23] || ""),
        dokumenInfogtkUrl: String(data[i][24] || ""),
        status: (String(data[i][13] || "").trim().toLowerCase() === "perlu update") 
          ? "Perlu Update" 
          : (tpgPg_isDone(data[i][8], data[i][22], data[i][11]) ? "Done" : String(data[i][13] || "Diproses")),
        verifikasiOleh: String(data[i][14] || ""),
        waktuVerifikasi: data[i][15] ? Utilities.formatDate(new Date(data[i][15]), tz, "yyyy-MM-dd'T'HH:mm:ss") : "",
        keterangan: String(data[i][16] || ""),
        uploadOleh: String(data[i][17] || ""),
        waktuUpload: data[i][18] ? Utilities.formatDate(new Date(data[i][18]), tz, "yyyy-MM-dd'T'HH:mm:ss") : "",
        editOleh: String(data[i][19] || ""),
        waktuEdit: data[i][20] ? Utilities.formatDate(new Date(data[i][20]), tz, "yyyy-MM-dd'T'HH:mm:ss") : ""
      });
    }
    
    result.reverse();
    var isAddOpen = true;
    var isEditOpen = true;
    try {
      var props = PropertiesService.getScriptProperties();
      var addStatus = props.getProperty('TPG_PG_IS_ADD_OPEN');
      var editStatus = props.getProperty('TPG_PG_IS_EDIT_OPEN');
      isAddOpen = (addStatus === null ? true : (addStatus === 'true'));
      isEditOpen = (editStatus === null ? true : (editStatus === 'true'));
    } catch(e) {}

    return { status: 'success', data: result, isAddOpen: isAddOpen, isEditOpen: isEditOpen };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function tpgPg_toggleAccess(isAdmin, type, currentStatus) {
  if (!isAdmin) return { status: 'error', message: 'Akses ditolak.' };
  try {
    var props = PropertiesService.getScriptProperties();
    var newStatus = !currentStatus;
    if (type === 'add') {
      props.setProperty('TPG_PG_IS_ADD_OPEN', newStatus.toString());
    } else if (type === 'edit') {
      props.setProperty('TPG_PG_IS_EDIT_OPEN', newStatus.toString());
    }
    return { status: 'success', newStatus: newStatus, type: type };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

// 4. Create
function tpg_savePerbaikan(formData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    
    var props = PropertiesService.getScriptProperties();
    var status = props.getProperty('TPG_PG_IS_ADD_OPEN');
    var isAddOpen = (status === null ? true : (status === 'true'));
    if (!isAddOpen && !formData.isAdmin) {
       return { status: 'error', message: 'Penambahan data saat ini sedang ditutup oleh Admin.' };
    }

    var currentUser = formData.userLogin || "Unknown";
    
    var sheet = tpgPg_ensureSheet();
    var newId = "TPG-PG-" + new Date().getTime();
    var tmtDate = formData.tmt ? String(formData.tmt).trim() : "";
    var now = new Date();
    
    var docUrl = "";
    if (formData.fileData) {
      var folder = DriveApp.getFolderById(FOLDER_CONFIG[TPG_PG_CONFIG.FOLDER_KEY]);
      var blob = Utilities.newBlob(Utilities.base64Decode(formData.fileData), formData.fileMimeType, formData.fileName);
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      docUrl = file.getUrl();
    }
    
    // Cek duplikasi data
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var data = sheet.getRange(2, 1, lastRow - 1, 8).getValues(); // Ambil sampai kolom TMT (H=8)
      var tz = Session.getScriptTimeZone();
      for (var i = 0; i < data.length; i++) {
        var existingNip = String(data[i][3]).trim();
        var existingJenis = String(data[i][6]).trim();
        var existingTmt = data[i][7] ? Utilities.formatDate(new Date(data[i][7]), tz, "yyyy-MM-dd") : "";
        
        if (existingNip === String(formData.nip).trim() && 
            existingJenis.toLowerCase() === String(formData.jenisSK).trim().toLowerCase() && 
            existingTmt === String(formData.tmt).trim()) {
          return { status: 'error', message: 'Data Pengajuan Ganda: ASN ini sudah memiliki pengajuan untuk Jenis SK dan TMT yang sama.' };
        }
      }
    }
    
    var docInfogtkUrl = "";
    if (formData.fileInfogtkData) {
      var folderI = DriveApp.getFolderById(FOLDER_CONFIG[TPG_PG_CONFIG.FOLDER_KEY]);
      var blobI = Utilities.newBlob(Utilities.base64Decode(formData.fileInfogtkData), formData.fileInfogtkMimeType, formData.fileInfogtkName);
      var fileI = folderI.createFile(blobI);
      fileI.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      docInfogtkUrl = fileI.getUrl();
    }
    var newStatus = tpgPg_isDone(formData.gajiPokok, formData.gajiInfogtk, formData.nilaiSalur) ? "Done" : "Diproses";

    sheet.appendRow([
      newId,
      formData.unitKerja,
      formData.namaAsn,
      formData.nip ? "'" + formData.nip : "",
      formData.statusPegawai,
      formData.nuptk ? "'" + formData.nuptk : "",
      formData.jenisSK,
      tmtDate,
      formData.gajiPokok,
      formData.noSktpg,
      formData.bulanTpg,
      formData.nilaiSalur,
      docUrl,
      newStatus,
      "", "", "", // verifikasi
      currentUser,
      now,
      "", "", // edit
      "", // read by
      formData.gajiInfogtk,
      formData.bulanBayar,
      docInfogtkUrl
    ]);
    var savedData = {
      id: newId,
      unitKerja: formData.unitKerja,
      namaAsn: formData.namaAsn,
      nip: formData.nip,
      statusPegawai: formData.statusPegawai,
      nuptk: formData.nuptk,
      jenisSK: formData.jenisSK,
      tmt: formData.tmt || "",
      gajiPokok: formData.gajiPokok,
      noSktpg: formData.noSktpg,
      bulanTpg: formData.bulanTpg,
      nilaiSalur: formData.nilaiSalur,
      gajiInfogtk: formData.gajiInfogtk,
      bulanBayar: formData.bulanBayar,
      dokumenInfogtkUrl: docInfogtkUrl,
      dokumenUrl: docUrl,
      status: newStatus,
      verifikasiOleh: "",
      waktuVerifikasi: "",
      keterangan: "",
      uploadOleh: currentUser,
      waktuUpload: now ? Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss") : "",
      editOleh: "",
      waktuEdit: ""
    };
    
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("perbaikan_gaji", "", "");
    return { status: 'success', message: 'Data berhasil disimpan.', data: savedData };
  } catch (e) {
    return { status: 'error', message: e.message };
  } finally {
    lock.releaseLock();
  }
}

// 5. Update
function tpg_updatePerbaikan(formData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var currentUser = formData.userLogin || "Unknown";
    var now = new Date();
    
    var props = PropertiesService.getScriptProperties();
    var editStatus = props.getProperty('TPG_PG_IS_EDIT_OPEN');
    var isEditOpen = (editStatus === null ? true : (editStatus === 'true'));
    if (!isEditOpen && !formData.isAdmin) {
       return { status: 'error', message: 'Perubahan data saat ini sedang ditutup oleh Admin.' };
    }

    var sheet = tpgPg_ensureSheet();
    var data = sheet.getDataRange().getValues();
    var rowIndex = -1;
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == formData.id) {
        rowIndex = i + 1;
        break;
      }
    }
    
    if (rowIndex === -1) return { status: 'error', message: 'Data tidak ditemukan.' };
    
    var docUrl = data[rowIndex - 1][12];
    if (formData.ubahDokumen && formData.fileData) {
      var folder = DriveApp.getFolderById(FOLDER_CONFIG[TPG_PG_CONFIG.FOLDER_KEY]);
      var blob = Utilities.newBlob(Utilities.base64Decode(formData.fileData), formData.fileMimeType, formData.fileName);
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      docUrl = file.getUrl();
    }
    
    var docInfogtkUrl = data[rowIndex - 1][24] || "";
    if (formData.fileInfogtkData) {
      var folderI = DriveApp.getFolderById(FOLDER_CONFIG[TPG_PG_CONFIG.FOLDER_KEY]);
      var blobI = Utilities.newBlob(Utilities.base64Decode(formData.fileInfogtkData), formData.fileInfogtkMimeType, formData.fileInfogtkName);
      var fileI = folderI.createFile(blobI);
      fileI.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      docInfogtkUrl = fileI.getUrl();
    }
    var newStatus = tpgPg_isDone(formData.gajiPokok, formData.gajiInfogtk, formData.nilaiSalur) ? "Done" : "Diproses";

    var tmtDate = formData.tmt ? String(formData.tmt).trim() : "";
    
    sheet.getRange(rowIndex, 23, 1, 3).setValues([[formData.gajiInfogtk, formData.bulanBayar, docInfogtkUrl]]);
    sheet.getRange(rowIndex, 2).setValue(formData.unitKerja);
    sheet.getRange(rowIndex, 3).setValue(formData.namaAsn);
    sheet.getRange(rowIndex, 4).setValue(formData.nip ? "'" + formData.nip : "");
    sheet.getRange(rowIndex, 5).setValue(formData.statusPegawai);
    sheet.getRange(rowIndex, 6).setValue(formData.nuptk ? "'" + formData.nuptk : "");
    sheet.getRange(rowIndex, 7).setValue(formData.jenisSK);
    sheet.getRange(rowIndex, 8).setValue(tmtDate);
    sheet.getRange(rowIndex, 9).setValue(formData.gajiPokok);
    sheet.getRange(rowIndex, 10).setValue(formData.noSktpg);
    sheet.getRange(rowIndex, 11).setValue(formData.bulanTpg);
    sheet.getRange(rowIndex, 12).setValue(formData.nilaiSalur);
    sheet.getRange(rowIndex, 13).setValue(docUrl);
    
    // Semua kondisi status: setiap perubahan data kembali ke Diproses (atau Done otomatis)
    sheet.getRange(rowIndex, 14).setValue(newStatus);
    sheet.getRange(rowIndex, 22).setValue(""); // reset read by notifikasi
    sheet.getRange(rowIndex, 15).setValue(""); // clear verifikator
    sheet.getRange(rowIndex, 16).setValue(""); // clear waktu verif
    sheet.getRange(rowIndex, 17).setValue(""); // clear keterangan
    sheet.getRange(rowIndex, 20).setValue(currentUser); // edit oleh
    sheet.getRange(rowIndex, 21).setValue(now); // waktu edit
    
    var tz = Session.getScriptTimeZone();
    var updatedData = {
      id: formData.id,
      unitKerja: formData.unitKerja,
      namaAsn: formData.namaAsn,
      nip: formData.nip,
      statusPegawai: formData.statusPegawai,
      nuptk: formData.nuptk,
      jenisSK: formData.jenisSK,
      tmt: formData.tmt || "",
      gajiPokok: formData.gajiPokok,
      noSktpg: formData.noSktpg,
      bulanTpg: formData.bulanTpg,
      nilaiSalur: formData.nilaiSalur,
      gajiInfogtk: formData.gajiInfogtk,
      bulanBayar: formData.bulanBayar,
      dokumenInfogtkUrl: docInfogtkUrl,
      dokumenUrl: docUrl,
      status: newStatus,
      verifikasiOleh: "",
      waktuVerifikasi: "",
      keterangan: "",
      uploadOleh: data[rowIndex - 1][17],
      waktuUpload: data[rowIndex - 1][18] ? Utilities.formatDate(new Date(data[rowIndex - 1][18]), tz, "yyyy-MM-dd'T'HH:mm:ss") : "",
      editOleh: currentUser,
      waktuEdit: now ? Utilities.formatDate(now, tz, "yyyy-MM-dd'T'HH:mm:ss") : ""
    };

    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("perbaikan_gaji", "", "");
    return { status: 'success', message: 'Data berhasil diperbarui.', data: updatedData };
  } catch (e) {
    return { status: 'error', message: e.message };
  } finally {
    lock.releaseLock();
  }
}

// 6. Delete
function tpg_deletePerbaikan(id) {
  try {
    var sheet = tpgPg_ensureSheet();
    var data = sheet.getDataRange().getValues();
    var rowIndex = -1;
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == id) {
        rowIndex = i + 1;
        break;
      }
    }
    
    if (rowIndex !== -1) {
      sheet.deleteRow(rowIndex);
      SpreadsheetApp.flush();
      if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("perbaikan_gaji", "", "");
      return { status: 'success', message: 'Data berhasil dihapus.' };
    } else {
      return { status: 'error', message: 'Data tidak ditemukan.' };
    }
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

// 7. Verify
function tpg_verifikasiPerbaikan(id, status, notes, userLogin) {
  try {
    var verifikator = userLogin || "Unknown";
    var now = new Date();
    
    var sheet = tpgPg_ensureSheet();
    var data = sheet.getDataRange().getValues();
    var rowIndex = -1;
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == id) {
        rowIndex = i + 1;
        break;
      }
    }
    
    if (rowIndex === -1) return { status: 'error', message: 'Data tidak ditemukan.' };
    
    sheet.getRange(rowIndex, 14).setValue(status);
    sheet.getRange(rowIndex, 15).setValue(verifikator);
    sheet.getRange(rowIndex, 16).setValue(now);
    sheet.getRange(rowIndex, 17).setValue(notes);
    
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("perbaikan_gaji", "", "");
    return { status: 'success', message: 'Verifikasi berhasil.', data: { status: status, keterangan: notes, verifikasiOleh: verifikator, waktuVerifikasi: Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss") } };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

// Mendapatkan Daftar Unit Kerja (hanya untuk admin)
function tpg_getDaftarUnit() {
  try {
    return getAllSchoolsList(); // Menggunakan helper dari file Lapbul.gs atau Siaba_helper.gs
  } catch (e) {
    throw new Error("Gagal mengambil daftar unit: " + e.message);
  }
}



// ======================================================================
// NOTIFIKASI TPG PERBAIKAN GAJI
// ======================================================================
function getNotifikasiPerbaikanGaji(role, unit) {
  try {
    var sheet = getTpgPgSheet_();
    if (!sheet) return { count: 0, recent: [] };

    var data = sheet.getDataRange().getValues();
    if (data.length < 2) return { count: 0, recent: [] };

    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1 || rLower.indexOf('tpg') > -1);
    
    var notifList = [];
    var unreadCount = 0;

    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        if (!row[0]) continue;
        
        var id = row[0];
        var unitData = String(row[1] || "").trim();
        var namaData = String(row[2] || "").trim();
        var jenisSk = String(row[6] || "").trim();
        var status = String(row[13] || "").trim();
        var wktKirim = row[20] || row[18] || ""; // 19: Waktu Upload, 21: Waktu Edit
        var wktVerif = row[15] || ""; // 16: Waktu Verifikasi

        var isDiproses = (status === "Diproses" || status === "Menunggu" || status === "");
        var isTarget = false;
        
        if (isAdmin) {
            isTarget = isDiproses;
        } else {
            isTarget = (unitData.toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
        }
        
        if (isTarget) {
            var isRead = false;
            var readBy = String(row[21] || ""); // Kolom ke-22 untuk Read By
            var readByList = readBy.split(",");
            if (isAdmin && readByList.indexOf("Admin") > -1) isRead = true;
            if (!isAdmin && readByList.indexOf("User") > -1) isRead = true;
            
            var stLower = status.toLowerCase();
            var isSelesai = stLower.includes("setuju") || stLower.includes("usul") || stLower.includes("done") || stLower.includes("ok") || stLower.includes("valid") || stLower.includes("selesai");
            
            if (isAdmin) {
                unreadCount++;
            } else {
                if (isSelesai && isRead) {
                    // skip
                } else {
                    unreadCount++;
                }
            }
            
            if (!isAdmin && isSelesai && isRead) {
               // skip
            } else {
                notifList.push({
                    rowId: i + 1,
                    source: "TPG_PG",
                    nama: namaData,
                    jenis: jenisSk,
                    status: status || "Diproses",
                    waktu: wktVerif && !isDiproses ? wktVerif : (wktKirim || new Date()),
                    isRead: isRead
                });
            }
        }
    }
    
    // Sort
    try {
      notifList.sort(function(a, b) {
          if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
          return parseSiabaDateTime(b.waktu) - parseSiabaDateTime(a.waktu);
      });
    } catch (e) { Logger.log("TPG_PG sort error: " + e.message); }
    
    return { count: unreadCount, recent: notifList.slice(0, 5) };
  } catch (e) {
    Logger.log("TPG_PG getNotifikasiPerbaikanGaji error: " + e.message);
    return { count: 0, recent: [] };
  }
}

function tandaiSemuaNotifPerbaikanGajiDibaca(role, unit) {
  try {
    var sheet = getTpgPgSheet_();
    if (!sheet) return;
    var data = sheet.getDataRange().getValues();
    if (data.length < 2) return;
    
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1 || rLower.indexOf('tpg') > -1);
    
    var updates = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var status = String(row[10] || "").trim();
      var unitData = String(row[1] || "").trim();
      var isDiproses = (status === "Diproses" || status === "Menunggu" || status === "");
      
      var isTarget = false;
      if (isAdmin) { isTarget = isDiproses; } 
      else { isTarget = (unitData.toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses); }
      
      if (isTarget) {
        var readBy = String(row[21] || "");
        var readByList = readBy.split(",").filter(function(x){ return x; });
        var changed = false;
        if (isAdmin && readByList.indexOf("Admin") === -1) { readByList.push("Admin"); changed = true; }
        if (!isAdmin && readByList.indexOf("User") === -1) { readByList.push("User"); changed = true; }
        
        if (changed) {
          updates.push({ row: i + 1, val: readByList.join(",") });
        }
      }
    }
    
    if (updates.length > 0) {
      updates.forEach(function(u) {
        sheet.getRange(u.row, 22).setValue(u.val);
      });
      SpreadsheetApp.flush();
    }
  } catch (e) {
    Logger.log("SULTAN Error TPG Read: " + e.message);
  }
}

function tandaiNotifPerbaikanGajiDibaca(rowId, role) {
  try {
    var sheet = getTpgPgSheet_();
    if (!sheet) return;
    
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1 || rLower.indexOf('tpg') > -1);
    
    var readBy = String(sheet.getRange(rowId, 22).getValue() || "");
    var readByList = readBy.split(",").filter(function(x){ return x; });
    var targetRole = isAdmin ? "Admin" : "User";
    
    if (readByList.indexOf(targetRole) === -1) {
      readByList.push(targetRole);
      sheet.getRange(rowId, 22).setValue(readByList.join(","));
      SpreadsheetApp.flush();
    }
  } catch (e) {
    Logger.log("SULTAN Error tandaiNotifPerbaikanGajiDibaca: " + e.message);
  }
}

/**
 * Mendapatkan data terstruktur untuk Dasbor TPG Dual-Mode (Unit & Rekap)
 */
function tpg_getDashboardData(unitFilter, forceRefresh) {
  try {
    var rawRes = tpg_getPerbaikanData("", true);
    if (!rawRes || rawRes.status !== 'success') {
      return JSON.stringify({ success: false, message: rawRes ? rawRes.message : "Gagal mengambil data TPG" });
    }

    var listData = rawRes.data || [];

    // Map data sekolah untuk NPSN & Jenjang dari SIKS_DB_MASTER (tbl_sekolah)
    var npsnMap = {};
    var jenjangMap = {};
    try {
      var listSek = getMasterSekolah();
      for (var s = 0; s < listSek.length; s++) {
        var sNpsn = String(listSek[s].npsn || "").trim();
        var sJenj = String(listSek[s].jenjang || "").trim().toUpperCase();
        var sNama = String(listSek[s].nama || "").trim();
        if (sNama) {
          if (sNpsn) npsnMap[sNama] = sNpsn;
          if (sJenj) jenjangMap[sNama] = sJenj;
        }
      }
    } catch (eSek) {
      Logger.log("tpg_getDashboardData sekolah map warning: " + eSek.message);
    }

    // Kelompokkan per Unit Kerja
    var unitMap = {};

    listData.forEach(function(row) {
      var unit = String(row.unitKerja || "Tidak Diketahui").trim();
      var st = String(row.status || "Diproses").trim();
      var stNorm = st.toLowerCase();

      if (!unitMap[unit]) {
        unitMap[unit] = {
          unit: unit,
          npsn: npsnMap[unit] || "",
          namaSekolah: unit,
          jenjang: jenjangMap[unit] || "",
          total: 0,
          sudah: 0,
          belum: 0,
          diverifikasi: 0,
          diproses: 0,
          ditolak: 0,
          revisi: 0,
          listSudah: [],
          listBelum: []
        };
      }

      unitMap[unit].total++;
      unitMap[unit].sudah++;

      var itemData = {
        nama: row.namaAsn,
        nip: row.nip,
        jenisSK: row.jenisSK,
        status: st
      };

      unitMap[unit].listSudah.push(itemData);

      if (stNorm.indexOf("setuju") !== -1 || stNorm.indexOf("usul") !== -1 || stNorm.indexOf("done") !== -1 || stNorm.indexOf("verifikasi") !== -1) {
        unitMap[unit].diverifikasi++;
      } else if (stNorm.indexOf("revisi") !== -1) {
        unitMap[unit].revisi++;
      } else if (stNorm.indexOf("tolak") !== -1) {
        unitMap[unit].ditolak++;
      } else {
        unitMap[unit].diproses++;
      }
    });

    var detailUnit = Object.keys(unitMap).map(function(k) { return unitMap[k]; });
    detailUnit.sort(function(a, b) { return a.unit.localeCompare(b.unit); });

    var totalPegawai = listData.length;
    var totalSudah = listData.length;
    var totalBelum = 0;
    var totalDiverifikasi = 0;
    var totalDiproses = 0;
    var totalRevisi = 0;
    var totalDitolak = 0;

    detailUnit.forEach(function(u) {
      totalDiverifikasi += u.diverifikasi;
      totalDiproses += u.diproses;
      totalRevisi += u.revisi;
      totalDitolak += u.ditolak;
    });

    return JSON.stringify({
      success: true,
      status: "success",
      totalPegawai: totalPegawai,
      totalSudah: totalSudah,
      totalBelum: totalBelum,
      totalDiverifikasi: totalDiverifikasi,
      totalDisetujui: totalDiverifikasi,
      totalDiproses: totalDiproses,
      totalRevisi: totalRevisi,
      totalDitolak: totalDitolak,
      detailUnit: detailUnit,
      data: listData
    });
  } catch (e) {
    return JSON.stringify({ success: false, status: "error", message: e.message });
  }
}

