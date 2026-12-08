/* ====================================================================== */
/* MODUL: PERJALANAN DINAS (SIABA) - FULL BACKEND SULTAN                  */
/* ====================================================================== */

const KONFIG_DINAS = {
  DB_KEY: "SIABA_DINAS_DB", 
  get FOLDER_ID() { return FOLDER_CONFIG.SIABA_CUTI_DOCS; },
  SHEET_MAIN: "Perjalanan_Dinas",
  SHEET_PESERTA: "Perjalanan_Dinas_Peserta"
};

function getDinasSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === KONFIG_DINAS.SHEET_MAIN) {
      var central = getSiabaCentralSheet("tbl_siaba_dinas");
      if (central) return central;
    }
    if (sheetName === KONFIG_DINAS.SHEET_PESERTA) {
      var centralPeserta = getSiabaCentralSheet("tbl_siaba_dinas_peserta");
      if (centralPeserta) return centralPeserta;
    }
  }
  return getSheet(KONFIG_DINAS.DB_KEY, sheetName);
}

/* ----------------------------------------------------------------------
   1. GET DAFTAR DINAS (UNTUK DATATABLES)
   ---------------------------------------------------------------------- */
function getDaftarDinas(tahun, bulan, status) {
  try {
    var sheet = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);

    var data = sheet.getDataRange().getDisplayValues();
    if (!data || data.length <= 1) return JSON.stringify([]);
    
    var headers = data[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var findCol = function(nameList, defaultIdx) {
      for (var k = 0; k < nameList.length; k++) {
        var idx = headers.indexOf(nameList[k]);
        if (idx > -1) return idx;
      }
      return defaultIdx;
    };

    var cJenis = findCol(["jenis", "jenis dinas"], 0);
    var cNoSpt = findCol(["nospt", "no spt", "no_spt"], 1);
    var cTglSpt = findCol(["tglspt", "tgl spt", "tgl_spt"], 2);
    var cTglMulai = findCol(["tglmulai", "tgl mulai", "tgl_mulai"], 3);
    var cTglSelesai = findCol(["tglselesai", "tgl selesai", "tgl_selesai"], 4);
    var cTujuan = findCol(["tujuan", "tujuan dinas"], 5);
    var cKegiatan = findCol(["kegiatan", "nama kegiatan"], 6);
    var cJmlAsn = findCol(["jmlasn", "jml_asn", "jumlah asn"], 7);
    var cDokumen = findCol(["dokumen", "file_url", "bukti"], 8);
    var cStatus = findCol(["status", "status verifikasi"], 9);
    var cJenisDok = findCol(["jenisdok", "jenis_dok"], 10);
    var cTglKirim = findCol(["tglkirim", "tgl_kirim"], 11);
    var cUserKirim = findCol(["userkirim", "user_kirim"], 12);
    var cLastUpdate = findCol(["lastupdate", "last_update"], 13);
    var cLastUser = findCol(["lastuser", "last_user"], 14);
    var cTglVerif = findCol(["tglverif", "tgl_verif"], 15);
    var cVerifikator = findCol(["verifikator", "admin_verif"], 16);
    var cKeterangan = findCol(["keterangan", "ket"], 17);
    var cJabatanTtd = findCol(["jabatan_penandatangan", "jabatan penandatangan"], 19);
    var cNamaTtd = findCol(["nama_penandatangan", "nama penandatangan"], 20);

    var result = [];
    
    var fTahun = (tahun == null) ? "" : String(tahun).trim();
    var fBulan = (bulan == null) ? "" : String(bulan).trim();
    var fStatus = (status == null) ? "" : String(status).trim();

    // Ambil mapping unit sekolah per No SPT dari Sheet Detail Peserta
    var mapUnitSpt = {};
    try {
      var sheetPeserta = getDinasSheet_(KONFIG_DINAS.SHEET_PESERTA);
      if (sheetPeserta) {
        var dataPeserta = sheetPeserta.getDataRange().getDisplayValues();
        for (var p = 1; p < dataPeserta.length; p++) {
          var sNo = String(dataPeserta[p][0] || "").trim().toUpperCase();
          var sUnit = String(dataPeserta[p][3] || "").trim();
          if (sNo && sUnit && !mapUnitSpt[sNo]) {
            mapUnitSpt[sNo] = sUnit;
          }
        }
      }
    } catch(errP) {
      Logger.log("Info mapUnitSpt: " + errP.message);
    }

    // Mapping User -> Unit Kerja dari SIKS_DB_MASTER (tbl_users) dengan fallback USER_DB
    var mapUserUnit = {};
    try {
      var sheetUser = (typeof USE_CENTRAL_USERS_DB !== "undefined" && USE_CENTRAL_USERS_DB && typeof getMasterSpreadsheet_ === "function")
        ? getMasterSpreadsheet_().getSheetByName("tbl_users")
        : getSheet("USER_DB", "Data User");
      if (sheetUser) {
        var dUser = sheetUser.getDataRange().getValues();
        for (var u = 1; u < dUser.length; u++) {
          var uName = String(dUser[u][0] || "").trim().toLowerCase();
          var uFull = String(dUser[u][2] || "").trim().toLowerCase();
          var uUnit = String(dUser[u][4] || dUser[u][5] || "").trim();
          if (uUnit) {
            if (uName) mapUserUnit[uName] = uUnit;
            if (uFull) mapUserUnit[uFull] = uUnit;
          }
        }
      }
    } catch(errU) {
      Logger.log("Info mapUserUnit: " + errU.message);
    }

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (String(row[cNoSpt] || "").trim() === "") continue; 

      var valTgl = row[cTglMulai];
      var rowTahun = "", rowBulan = "";

      var s = String(valTgl || "").replace(/'/g, "").trim();
      var parts = s.split(/[-/]/); 
      if (parts.length === 3) {
         if(parts[2].length === 4) { rowTahun = String(parts[2]); rowBulan = String(parseInt(parts[1], 10)); }
         else if (parts[0].length === 4) { rowTahun = String(parts[0]); rowBulan = String(parseInt(parts[1], 10)); }
      }

      var matchTahun = (fTahun === "") || (rowTahun === fTahun);
      var matchBulan = (fBulan === "") || (rowBulan === fBulan);
      var matchStatus = (fStatus === "") || (String(row[cStatus] || "") == fStatus);
      var isDiproses = (String(row[cStatus] || "").trim() === "Diproses" || String(row[cStatus] || "").trim() === "");

      if ((matchTahun && matchBulan && matchStatus) || isDiproses) {
        var t1 = parseSiabaDateTime(row[cTglKirim]); 
        var t2 = parseSiabaDateTime(row[cLastUpdate]); 
        var t3 = parseSiabaDateTime(row[cTglVerif]); 
        var lastActivity = Math.max(t1, t2, t3);

        var keySpt = String(row[cNoSpt] || "").trim().toUpperCase();
        var pengunggahUser = String(row[cUserKirim] || "").trim().toLowerCase();
        var resolvedSekolah = mapUnitSpt[keySpt] || mapUserUnit[pengunggahUser] || row[cUserKirim] || "-";

        result.push({
          rowBaris: i + 1,
          jenis: row[cJenis] || "", noSpt: row[cNoSpt] || "", tglSpt: cleanDate(row[cTglSpt]), tglMulai: cleanDate(row[cTglMulai]), tglSelesai: cleanDate(row[cTglSelesai]),
          tujuan: row[cTujuan] || "", kegiatan: row[cKegiatan] || "", jmlAsn: row[cJmlAsn] || "", dokumen: row[cDokumen] || "", status: row[cStatus] || "", jenisDok: row[cJenisDok] || "",
          tglKirim: cleanDate(row[cTglKirim]), userKirim: row[cUserKirim] || "", lastUpdate: cleanDate(row[cLastUpdate]), lastUser: row[cLastUser] || "",
          tglVerif: cleanDate(row[cTglVerif]), verifikator: row[cVerifikator] || "", keterangan: row[cKeterangan] || "",
          jabatanPenandatangan: row[cJabatanTtd] || "", namaPenandatangan: row[cNamaTtd] || "",
          sekolah: resolvedSekolah,
          timestamp: lastActivity
        });
      }
    }
    
    result.sort(function(a, b) { return b.timestamp - a.timestamp; });
    return JSON.stringify(result);
  } catch (e) { 
    Logger.log("Error pada getDaftarDinas: " + e.message + "\nStack: " + e.stack);
    return JSON.stringify({error: e.toString()}); 
  } 
}

/* ----------------------------------------------------------------------
   2. SIMPAN & UPDATE SPT (UNIFIED - FULL VACCINE)
   ---------------------------------------------------------------------- */
function simpanSptUnified(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); 
    var sheetMaster = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);
    var sheetDetail = getDinasSheet_(KONFIG_DINAS.SHEET_PESERTA);
    
    if (!sheetDetail) {
      sheetDetail = ss.insertSheet("Perjalanan_Dinas_Peserta");
      sheetDetail.appendRow(["No SPT", "NIP", "Nama", "Unit", "Status", "Keterangan", "Waktu Input"]);
    }

    var now = new Date();
    var sysDateStr = "'" + Utilities.formatDate(now, Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm");
    var userName = payload.user_login || "User Web";

    var tglSptTxt = toTextDate(payload.header.tglSpt);
    var tglMulaiTxt = toTextDate(payload.header.tglMulai);
    var tglSelesaiTxt = toTextDate(payload.header.tglSelesai);

    var fileUrl = "";
    if (payload.fileData && payload.fileName) {
      var folder = DriveApp.getFolderById(KONFIG_DINAS.FOLDER_ID);
      var blob = Utilities.newBlob(Utilities.base64Decode(payload.fileData), payload.mimeType, payload.fileName);
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      fileUrl = file.getUrl();
    }

    // VAKSIN: Backend Source of Truth 
    var dataM = sheetMaster.getDataRange().getDisplayValues();
    var barisKetemu = -1;
    var targetSptLookup = String(payload.originalNoSpt || payload.header.noSpt).trim().toUpperCase();
    var finalNoSpt = String(payload.header.noSpt).trim().toUpperCase();

    for(var j = 1; j < dataM.length; j++){
      if(String(dataM[j][1]).trim().toUpperCase() === targetSptLookup) {
        barisKetemu = j + 1;
        break;
      }
    }

    if (sheetMaster.getLastColumn() < 21) {
      sheetMaster.getRange(1, 20, 1, 2).setValues([["Jabatan_Penandatangan", "Nama_Penandatangan"]]);
    }

    if (barisKetemu === -1) {
      // SPT BARU
      sheetMaster.appendRow([
        payload.header.jenis, payload.header.noSpt, tglSptTxt, tglMulaiTxt, tglSelesaiTxt,
        payload.header.tujuan, payload.header.kegiatan, payload.listPeserta.length, fileUrl, "Diproses", 
        payload.header.jenisDok, sysDateStr, userName, "", "", "", "", "", "",
        payload.header.jabatanPenandatangan || "", payload.header.namaPenandatangan || ""
      ]);
    } else {
      // UPDATE SPT YANG SUDAH ADA
      var r = barisKetemu;
      if(payload.header.noSpt) sheetMaster.getRange(r, 2).setValue(payload.header.noSpt);
      if(payload.header.jenis) sheetMaster.getRange(r, 1).setValue(payload.header.jenis);
      if(payload.header.tglSpt) sheetMaster.getRange(r, 3).setValue(tglSptTxt);
      if(payload.header.tglMulai) sheetMaster.getRange(r, 4).setValue(tglMulaiTxt);
      if(payload.header.tglSelesai) sheetMaster.getRange(r, 5).setValue(tglSelesaiTxt);
      if(payload.header.tujuan) sheetMaster.getRange(r, 6).setValue(payload.header.tujuan);
      if(payload.header.kegiatan) sheetMaster.getRange(r, 7).setValue(payload.header.kegiatan);
      if(fileUrl !== "") sheetMaster.getRange(r, 9).setValue(fileUrl);
      if(payload.header.jenisDok) sheetMaster.getRange(r, 11).setValue(payload.header.jenisDok);
      if(payload.header.jabatanPenandatangan) sheetMaster.getRange(r, 20).setValue(payload.header.jabatanPenandatangan);
      if(payload.header.namaPenandatangan) sheetMaster.getRange(r, 21).setValue(payload.header.namaPenandatangan);

      sheetMaster.getRange(r, 8).setValue(payload.listPeserta.length); // Update sesuai jumlah list baru
      sheetMaster.getRange(r, 14).setValue(sysDateStr); 
      sheetMaster.getRange(r, 15).setValue(userName);   

      // Reset status ke Diproses jika status belum Disetujui ATAU jika ada penambahan peserta baru
      // Catatan, tglVerif, dan verifikator lama sengaja DIPERTAHANKAN
      // agar Admin dapat melihat histori "Verifikasi Sebelumnya" saat memeriksa data hasil perbaikan
      var currentStatus = String(dataM[r - 1][9]).trim();
      var hasNewPeserta = Array.isArray(payload.listPeserta) && payload.listPeserta.some(function(p) {
        return p && p.isNewAdded === true;
      });
      if (currentStatus !== "Disetujui" || hasNewPeserta) {
        sheetMaster.getRange(r, 10).setValue("Diproses");
      }

    // Bersihkan tanda dibaca oleh Admin agar Admin mendapat notifikasi baru
    var curReadBy = String(sheetMaster.getRange(r, 19).getValue() || "").trim();
    if (curReadBy !== "") {
      var list = curReadBy.split(",");
      var idxAdmin = list.indexOf("Admin");
      if (idxAdmin > -1) {
        list.splice(idxAdmin, 1);
        sheetMaster.getRange(r, 19).setValue(list.join(","));
      }
    }
  }

  // Penggabungan Peserta: Jika SPT yang sudah ada, pertahankan status peserta lama (jika ada) atau tambahkan data peserta
  var rowsPeserta = [];
  payload.listPeserta.forEach(function(p){
    var stPeserta = p.status || "Diproses";
    var ketPeserta = p.keterangan || "";
    var tglInput = p.waktuInput || sysDateStr;
    rowsPeserta.push([payload.header.noSpt, p.nip, p.nama, p.unit, stPeserta, ketPeserta, tglInput]);
  });
  removeDetailPesertaBySpt_(sheetDetail, targetSptLookup, rowsPeserta);

    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("perdin", "", "");
    return "Sukses";
  } catch (e) { 
    return (e.message.includes("lock")) ? "Error: Sistem sibuk." : "Error: " + e.toString(); 
  } finally { lock.releaseLock(); }
}

/**
 * Hapus baris peserta satu SPT sekaligus (deleteRows), lalu tambah baris baru.
 */
function removeDetailPesertaBySpt_(sheetDetail, targetSpt, rowsToAppend) {
  var lastRow = sheetDetail.getLastRow();
  if (lastRow < 2 && (!rowsToAppend || rowsToAppend.length === 0)) return;

  var dataP = lastRow >= 2
    ? sheetDetail.getRange(2, 1, lastRow - 1, 7).getValues()
    : [];
  var firstDel = -1;
  var delCount = 0;
  for (var i = 0; i < dataP.length; i++) {
    if (String(dataP[i][0]).trim().toUpperCase() === targetSpt) {
      if (firstDel === -1) firstDel = i + 2;
      delCount++;
    }
  }
  if (delCount > 0) sheetDetail.deleteRows(firstDel, delCount);

  if (rowsToAppend && rowsToAppend.length > 0) {
    var startRow = sheetDetail.getLastRow() + 1;
    sheetDetail.getRange(startRow, 1, rowsToAppend.length, 7).setValues(rowsToAppend);
  }
}

/* ----------------------------------------------------------------------
   3. PENCARIAN & PESERTA
   ---------------------------------------------------------------------- */
function cariPegawaiDatabase(keyword) {
  try {
    var k = String(keyword || "").toLowerCase().trim();
    if (!k) return JSON.stringify([]);

    // 1. Prioritaskan pencarian dari Master Data Pegawai Terpadu (ASN)
    try {
      var allPegawai = getMasterPegawaiUnified({ jenisPegawai: "ASN_ONLY" });
      if (Array.isArray(allPegawai) && allPegawai.length > 0) {
        var resultUnified = [];
        for (var idx = 0; idx < allPegawai.length; idx++) {
          var p = allPegawai[idx];
          var pNama = String(p.nama || "").toLowerCase();
          var pNip = String(p.nip || "").toLowerCase();
          if (pNama.includes(k) || pNip.includes(k)) {
            resultUnified.push({ unit: p.unit, nip: p.nip, nama: p.nama });
            if (resultUnified.length >= 10) break;
          }
        }
        if (resultUnified.length > 0) {
          return JSON.stringify(resultUnified);
        }
      }
    } catch (eUnified) {
      Logger.log("cariPegawaiDatabase unified warning: " + eUnified.message);
    }

    // 2. Fallback ke sheet lokal Database jika belum ada
    var sheet = getSheet(KONFIG_DINAS.DB_KEY, "Database"); 
    if (!sheet) return JSON.stringify([]);

    var data = sheet.getDataRange().getDisplayValues();
    var result = []; 

    for (var i = 1; i < data.length; i++) {
      var nip = String(data[i][1]).toLowerCase(); 
      var nama = String(data[i][2]).toLowerCase();
      
      if (nama.includes(k) || nip.includes(k)) {
        result.push({ unit: data[i][0], nip: data[i][1], nama: data[i][2] });
        if (result.length >= 10) break;
      }
    }
    return JSON.stringify(result);
  } catch(e) { return JSON.stringify([]); }
}

function cekInfoSpt(noSpt) {
  try {
    var sheet = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);
    
    var data = sheet.getDataRange().getDisplayValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][1]).trim().toUpperCase() === String(noSpt).trim().toUpperCase()) {
        return JSON.stringify({
          found: true,
          data: {
            jenis: data[i][0],
            tglSpt: toHtmlDate(data[i][2]),
            tglMulai: toHtmlDate(data[i][3]),
            tglSelesai: toHtmlDate(data[i][4]),
            tujuan: data[i][5],
            kegiatan: data[i][6],
            status: data[i][9],
            jenisDok: data[i][10],
            jabatanPenandatangan: data[i][19] || "",
            namaPenandatangan: data[i][20] || ""
          }
        });
      }
    }
    return JSON.stringify({ found: false });
  } catch(e) { return JSON.stringify({ found: false }); }
}

function getPesertaDinas(noSpt) {
  try {
      var targetSpt = String(noSpt || "").trim().toUpperCase();
      if (!targetSpt) return JSON.stringify([]);
      var sheet = getDinasSheet_(KONFIG_DINAS.SHEET_PESERTA);
      if (!sheet) return JSON.stringify([]);
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return JSON.stringify([]);

      var ranges = sheet.getRange(2, 1, lastRow - 1, 1)
        .createTextFinder(targetSpt)
        .matchCase(false)
        .matchEntireCell(true)
        .findAll();
      var result = [];
      for (var i = 0; i < ranges.length; i++) {
        var r = ranges[i].getRow();
        var rowVals = sheet.getRange(r, 1, 1, 7).getDisplayValues()[0];
        result.push({ 
          nip: rowVals[1] || "", 
          nama: rowVals[2] || "", 
          unit: rowVals[3] || "", 
          status: rowVals[4] || "Diproses",
          keterangan: rowVals[5] || "",
          waktuInput: rowVals[6] || ""
        });
      }
      return JSON.stringify(result);
  } catch(e) { return JSON.stringify([]); }
}

/* ----------------------------------------------------------------------
   4. VERIFIKASI & HAPUS
   ---------------------------------------------------------------------- */
function verifikasiDataDinas(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);
    if (!sheet) return "Error: Sheet Perjalanan Dinas tidak ditemukan.";
    var row = parseInt(payload.recId, 10);
    if (!row || row < 2) return "Error: ID baris tidak valid.";
    var verifikator = payload.user_verif || "Admin";
    var now = new Date();
    var sysDateStr = "'" + Utilities.formatDate(now, Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm");

    sheet.getRange(row, 10).setValue(payload.status);
    sheet.getRange(row, 16).setValue(sysDateStr);   
    sheet.getRange(row, 17).setValue(verifikator);  

    // Catatan diperbarui jika diisi oleh admin.
    // Jika dikosongkan saat Disetujui/Diproses, tidak menghapus catatan revisi sebelumnya kecuali admin sengaja mengisinya.
    if (payload.keterangan !== undefined && payload.keterangan !== null && String(payload.keterangan).trim() !== "") {
        sheet.getRange(row, 18).setValue(String(payload.keterangan).trim());
    }
    
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("perdin", "", "");
    return "Sukses";
  } catch(e) { 
    return (e.message.includes("lock")) ? "Error: Sistem sibuk." : "Error: " + e.toString(); 
  } finally { lock.releaseLock(); }
}

function hapusDataDinas(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = new Date(); var kd = d.getFullYear()+""+String(d.getMonth()+1).padStart(2,'0')+""+String(d.getDate()).padStart(2,'0');
    if (payload.kode !== kd) return "KODE_SALAH";
      
    var sheetMaster = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);
    var sheetPeserta = getDinasSheet_(KONFIG_DINAS.SHEET_PESERTA);
    
    var dataMaster = sheetMaster.getDataRange().getDisplayValues();
    var hintRow = parseInt(payload.recId);
    var targetSpt = payload.noSpt ? String(payload.noSpt).trim().toUpperCase() : "";
    var rowId = -1;

    // 1. Verifikasi baris berdasarkan hint indeks atau kecocokan No SPT
    if (!isNaN(hintRow) && hintRow >= 2 && hintRow <= dataMaster.length) {
      var rowVal = dataMaster[hintRow - 1];
      var sptAtHint = String(rowVal[1] || "").trim().toUpperCase();
      if (targetSpt === "" || sptAtHint === targetSpt) {
        rowId = hintRow;
        if (targetSpt === "") targetSpt = sptAtHint;
      }
    }

    // 2. Jika hintRow bergeser karena baris lain terhapus, lakukan pencarian linier berdasarkan No SPT
    if (rowId === -1 && targetSpt !== "") {
      for (var i = 1; i < dataMaster.length; i++) {
        if (String(dataMaster[i][1] || "").trim().toUpperCase() === targetSpt) {
          rowId = i + 1;
          break;
        }
      }
    }

    if (rowId === -1) {
      return "Data tidak ditemukan atau sudah dihapus sebelumnya.";
    }

    // Hapus relasi detail peserta di Sheet Peserta
    if (sheetPeserta && targetSpt !== "") {
      removeDetailPesertaBySpt_(sheetPeserta, targetSpt, []);
    }

    // Hapus seluruh 1 baris penuh di Sheet Utama (Perjalanan_Dinas)
    sheetMaster.deleteRow(rowId);
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("perdin", "", "");
    return "Sukses";
  } catch(e) { 
    return (e.message.includes("lock")) ? "Error: Sistem sibuk." : "Error: " + e.toString(); 
  } finally { lock.releaseLock(); }
}

/* ----------------------------------------------------------------------
   5. HELPER FORMAT TANGGAL & WAKTU (Aman untuk String)
   ---------------------------------------------------------------------- */
function cleanDate(val) {
  if (!val) return "";
  return String(val).replace(/'/g, "").trim();
}

function toTextDate(htmlDate) {
  if (!htmlDate) return "";
  var p = htmlDate.split("-");
  if (p.length === 3) return "'" + p[2] + "-" + p[1] + "-" + p[0];
  return "'" + htmlDate;
}

function toHtmlDate(textDate) {
  if (!textDate) return "";
  var str = String(textDate).replace(/'/g, "").trim();
  var p = str.split("-");
  if (p.length === 3 && p[0].length === 2) return p[2] + "-" + p[1] + "-" + p[0]; 
  return str;
}

// parseTime → parseSiabaDateTime di Siaba_helper.gs


/* ----------------------------------------------------------------------
   6. NOTIFIKASI PERJADIN (BAB VIII COMPLIANT)
   ---------------------------------------------------------------------- */
function getNotifikasiPerdin(role, unit) {
  try {
    var sheet = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);

    var data = sheet.getDataRange().getDisplayValues();
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var notifList = [];
    var unreadCount = 0;

    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        if (String(row[1] || "").trim() === "") continue; // Skip empty rows
        var status = String(row[9] || "").trim();
        var isDiproses = (status === "Diproses" || status === "");
        var isTarget = false;
        
        // Admin melihat yang "Diproses", User melihat yang sudah direspon (selain Diproses)
        if (isAdmin) {
            isTarget = isDiproses;
        } else {
            // Untuk Perjadin, pengecekan user berdasarkan Nama yang menginput atau peserta?
            // Biasanya berdasarkan user yang menginput (kolom 13 / Index 12)
            isTarget = (String(row[12]).trim().toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
        }
        
        if (isTarget) {
            var isRead = false;
            var readByList = String(row[18] || "").split(","); // Kolom S (Index 18)
            if (isAdmin && readByList.indexOf("Admin") > -1) isRead = true;
            if (!isAdmin && readByList.indexOf("User") > -1) isRead = true;
            
            
            var stLower = String(status || "").toLowerCase();
            var isDisetujui = stLower.includes("ok") || stLower.includes("setuju") || stLower.includes("valid") || stLower.includes("selesai");
            
            if (isAdmin) {
                unreadCount++;
            } else {
                if (isDisetujui && isRead) {
                    // Hilang hitungannya
                } else {
                    unreadCount++;
                }
            }
            
            if (!isAdmin && isDisetujui && isRead) {
                // Jangan dimasukkan ke daftar untuk user jika sudah disetujui dan dibaca
            } else {
                notifList.push({
                    rowId: i + 1,
                    source: "Perjadin",
                    nomor: row[1],
                    tujuan: row[5],
                    status: status || "Diproses",
                    waktu: row[15] && !isDiproses ? row[15] : (row[13] && isDiproses ? row[13] : row[11]),
                    isRead: isRead
                });
            }
        }
    }

    notifList.sort(function(a, b) {
        if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
        return parseSiabaDateTime(b.waktu) - parseSiabaDateTime(a.waktu);
    });

    return {
        count: unreadCount,
        recent: notifList.slice(0, 5)
    };
  } catch (e) {
    return { count: 0, recent: [] };
  }
}

function tandaiNotifPerdinDibaca(rowId, role) {
  try {
    var sheet = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);
    var rIdx = parseInt(rowId);
    if (isNaN(rIdx)) return false;
    
    var currentReadBy = String(sheet.getRange(rIdx, 19).getDisplayValue() || "").trim(); // Kolom S
    var readMark = (role === "Admin") ? "Admin" : "User";
    
    if (currentReadBy === "") {
        sheet.getRange(rIdx, 19).setValue(readMark);
    } else {
        var list = currentReadBy.split(",");
        if (list.indexOf(readMark) === -1) {
            list.push(readMark);
            sheet.getRange(rIdx, 19).setValue(list.join(","));
        }
    }
    return true;
  } catch (e) { return false; }
}

function tandaiSemuaNotifPerdinDibaca(role, unit) {
  try {
    var sheet = getDinasSheet_(KONFIG_DINAS.SHEET_MAIN);
    var data = sheet.getDataRange().getDisplayValues();
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var readMark = isAdmin ? "Admin" : "User";
    
    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        if (String(row[1] || "").trim() === "") continue; // Skip empty rows
        var status = String(row[9] || "").trim();
        var isDiproses = (status === "Diproses" || status === "");
        var isTarget = isAdmin ? isDiproses : (String(row[12]).trim().toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
        
        var currentReadBy = String(row[18] || "").trim();
        if (isTarget && currentReadBy.indexOf(readMark) === -1) {
            var newVal = currentReadBy === "" ? readMark : currentReadBy + "," + readMark;
            sheet.getRange(i + 1, 19).setValue(newVal);
        }
    }
    return true;
  } catch (e) { return false; }
}