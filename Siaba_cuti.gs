/* ======================================================================
   MODUL: DATA CUTI (SIABA - ENTERPRISE LOCKSERVICE & SULTAN BLUEPRINT)
   ====================================================================== */

const KONFIG_CUTI = {
  DB_KEY: "SIABA_CUTI_DB", 
  get FOLDER_ID() { return FOLDER_CONFIG.SIABA_CUTI_DOCS; },
  SHEET_MAIN: "Form Cuti",
  SHEET_DB: "Database Cuti"
};

function getCutiSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === KONFIG_CUTI.SHEET_MAIN) {
      var centralForm = getSiabaCentralSheet("tbl_siaba_form_cuti");
      if (centralForm) return centralForm;
    }
    if (sheetName === "Sisa CT") return getSiabaCentralSheet("tbl_siaba_sisa_cuti");
    if (sheetName === "Data Atasan") return getSiabaCentralSheet("tbl_siaba_data_atasan");
  }
  return getSheet(KONFIG_CUTI.DB_KEY, sheetName);
}

/* ======================================================================
   0. SISTEM KEAMANAN NPSN & MASTER DATABASE
   ====================================================================== */
// getUnitKerjaByNPSN → Siaba_helper.gs (hindari duplikat nama global)

// (getDatabasePegawai dipindahkan ke Siaba_helper.gs)

function getDatabaseCutiOptions() {
  try {
    // 1. Ambil data dari Master Data Pegawai Terpadu (ASN)
    try {
      var allPegawai = getMasterPegawaiUnified({ jenisPegawai: "ASN_ONLY" });
      if (Array.isArray(allPegawai) && allPegawai.length > 0) {
        var resUnified = allPegawai.map(function(p) {
          return {
            nip: String(p.nip || "").trim(),
            unit: String(p.unit || "").trim(),
            npsn: String(p.npsn || "").trim(),
            jenjang: String(p.jenjang || "").trim(),
            nama: String(p.nama_tanpa_gelar || p.nama || "").trim(),
            nama_tanpa_gelar: String(p.nama_tanpa_gelar || p.nama || "").trim(),
            nama_dengan_gelar: String(p.nama_dengan_gelar || p.nama_lengkap || p.nama || "").trim(),
            status: String(p.status || "PNS/PPPK").trim(),
            alamat: String(p.alamat || "").trim(),
            hp: String(p.hp || "").trim()
          };
        }).filter(function(item) {
          return item.nip && (item.nama || item.nama_dengan_gelar);
        });

        if (resUnified.length > 0) {
          return JSON.stringify(resUnified);
        }
      }
    } catch (eUnified) {
      Logger.log("getDatabaseCutiOptions unified warning: " + eUnified.message);
    }

    // 2. Fallback ke sheet Database Cuti jika terjadi kendala
    var sheet = getSheet(KONFIG_CUTI.DB_KEY, KONFIG_CUTI.SHEET_DB);
    var data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) return JSON.stringify([]);
    
    var headers = data[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxAlamat = headers.findIndex(function(h) { return h.includes("alamat"); });
    if (idxAlamat === -1) idxAlamat = 8; 
    var idxHp = headers.findIndex(function(h) { 
        return h.includes("hp") || h.includes("whatsapp") || h === "wa" || h.includes("telepon") || h.includes("telp") || h.includes("kontak"); 
    });
    if (idxHp === -1) idxHp = 9; 

    var res = [];
    for (var i = 1; i < data.length; i++) { 
      if (data[i][0] && data[i][2]) {
          res.push({ 
              nip: String(data[i][0]), 
              unit: String(data[i][1]), 
              nama: String(data[i][2]), 
              status: String(data[i][3]), 
              alamat: String(data[i][idxAlamat] || ""), 
              hp: String(data[i][idxHp] || "") 
          });
      }
    }
    return JSON.stringify(res);
  } catch (e) { return JSON.stringify([]); }
}

function cuti_findCol(headers, target) {
  if (!headers || !Array.isArray(headers)) return -1;
  var tgt = String(target).toLowerCase().trim();
  for (var i = 0; i < headers.length; i++) {
    var h = String(headers[i]).toLowerCase().trim();
    if (h === tgt || h.indexOf(tgt) !== -1) return i;
  }
  return -1;
}

/* ======================================================================
   1. GET DATA CUTI
   ====================================================================== */
function getDataCuti(tahun, bulan, unitFilter) { 
  try {
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return JSON.stringify([]);
    var dataDisplay = sheet.getRange(1, 1, lastRow, 53).getDisplayValues(); 
    var result = [];
    
    var cUnit = 0;
    var cNama = 1;
    var cNip = 2;
    var cJenis = 3;
    var cMulai = 4;
    var cSelesai = 5;
    var cJumlah = 6;
    var cAlasan = 7;
    var cAlamat = 8;
    var cTelepon = 9;
    var cStatus = 10;
    var cKet = 11;
    var cFileUrl = 12;
    var cTglInput = 13;
    var cUserInput = 14;
    var cTglEdit = 15;
    var cUserEdit = 16;
    var cTglVerif = 17;
    var cVerifikator = 18;
    var cSisaCT = 19;
    var cTanggal = 21;
    var cNpsn = 50;

    var fTahun = tahun ? String(tahun).trim() : "";
    var fBulan = bulan ? String(bulan).toLowerCase().trim() : "";

    // Peta Lookup Sisa Cuti Tahunan Real-Time dari sheet "Sisa CT"
    var mapSisaCT = {};
    try {
      var sheetSisa = getCutiSheet_("Sisa CT");
      if (sheetSisa) {
        var lastSisaRow = sheetSisa.getLastRow();
        if (lastSisaRow > 1) {
          // Ambil kolom NIP (indeks 2 / col 3) dan Sisa CT (indeks 12 / col 13)
          var sisaValues = sheetSisa.getRange(2, 1, lastSisaRow - 1, 13).getDisplayValues();
          for (var s = 0; s < sisaValues.length; s++) {
            var sNip = String(sisaValues[s][2] || "").replace(/['\s]/g, "").trim();
            if (sNip) {
              mapSisaCT[sNip] = String(sisaValues[s][12] || "0").trim();
            }
          }
        }
      }
    } catch (eSisa) {
      Logger.log("Warning lookup Sisa CT: " + eSisa.message);
    }

    for (var i = 1; i < dataDisplay.length; i++) {
      var rowTxt = dataDisplay[i];
      if (!rowTxt[cNama] && !rowTxt[cNip]) continue;
      
      var rawTglMulai = String(rowTxt[cMulai]).replace(/'/g, "").trim().toLowerCase(); 
      var rTahun = "";
      var parts = rawTglMulai.split(/[-/\s]/); 
      
      for(var p=0; p<parts.length; p++) {
         var chunk = parts[p].trim();
         if(chunk.length === 4 && !isNaN(chunk)) {
             rTahun = chunk;
             break;
         }
      }
      
      if (fTahun !== "" && rTahun !== fTahun) continue; 

      var tInput = parseSiabaDateTime(rowTxt[cTglInput]); 
      var tEdit  = parseSiabaDateTime(rowTxt[cTglEdit]); 
      var tVerif = parseSiabaDateTime(rowTxt[cTglVerif]); 
      var lastActivity = Math.max(tInput, tEdit, tVerif);

      var cleanNip = String(rowTxt[cNip] || "").replace(/['\s]/g, "").trim();
      var realSisaCT = (cleanNip && mapSisaCT.hasOwnProperty(cleanNip)) ? mapSisaCT[cleanNip] : (rowTxt[cSisaCT] || "0");

      result.push({
        rowBaris: i + 1,
        unit: rowTxt[cUnit], nama: rowTxt[cNama], nip: rowTxt[cNip], jenis: rowTxt[cJenis],
        tglMulai: rowTxt[cMulai], tglSelesai: rowTxt[cSelesai], jumlah: rowTxt[cJumlah],
        alasan: rowTxt[cAlasan], alamat: rowTxt[cAlamat], telepon: rowTxt[cTelepon],
        status: rowTxt[cStatus], ket: rowTxt[cKet], fileUrl: rowTxt[cFileUrl],
        tglInput: rowTxt[cTglInput], userInput: rowTxt[cUserInput],
        tglEdit: rowTxt[cTglEdit], userEdit: rowTxt[cUserEdit],
        tglVerif: rowTxt[cTglVerif], verifikator: rowTxt[cVerifikator],
        sisaCT: realSisaCT,
        tanggal: rowTxt[cTanggal] || "", 
        npsn: rowTxt[cNpsn] || "", 
        satuan: rowTxt[52] || "",
        timestamp: lastActivity
      });
    }
    
    result.sort(function(a, b) { return b.timestamp - a.timestamp; });
    return JSON.stringify(result);
  } catch(e) { 
    Logger.log("Error getDataCuti: " + e.message);
    return JSON.stringify({ error: "Gagal Server: " + e.message }); 
  }
}

/* ======================================================================
   2. TULIS DATA CUTI
   ====================================================================== */

function simpanPengajuanCuti(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000); 
    var errorBentrok = cekBentrokCuti(payload.nip, payload.tglMulai, payload.tglSelesai, null);
    if (errorBentrok) return errorBentrok;

    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var errorKuota = cekKuotaCutiTahunan_(sheet, payload.nip, payload.jenisCuti, payload.jumlahHari, null);
    if (errorKuota) return errorKuota;
    
    var sysDateStr = "'" + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
    var tglMulaiIndo = formatIndoText(payload.tglMulai);
    var tglSelesaiIndo = formatIndoText(payload.tglSelesai);
    var tglPengajuanFormat = formatTglIndo(payload.tglPengajuan);
    
    var dbData = getDetailPegawaiByNip(payload.nip); 
    var pejabat = lookupPejabatStruktural(payload.jenisCuti, payload.unit, (dbData ? dbData.golongan : ""), (dbData ? dbData.jabatan : ""));
    var pData = setupPdfData(payload, dbData, pejabat, tglPengajuanFormat, tglMulaiIndo, tglSelesaiIndo);
    var linkPdf = generatePdfCuti(pData); 

    var rowData = new Array(53).fill("");
    rowData[0]=payload.unit; rowData[1]=payload.nama; rowData[2]="'"+payload.nip; rowData[3]=payload.jenisCuti;
    rowData[4]=tglMulaiIndo; rowData[5]=tglSelesaiIndo; rowData[6]=payload.jumlahHari; rowData[7]=payload.alasan;
    rowData[8]=payload.alamat; rowData[9]="'"+payload.hp; rowData[10]="Diproses"; rowData[11]=""; rowData[12]=linkPdf;
    rowData[13]=sysDateStr; rowData[14]=payload.userInput; 
    rowData[19]=pData.sisaCT || "0";
    rowData[21]=tglPengajuanFormat; rowData[22]=pData.jabatan; rowData[23]=pData.masa_kerja; rowData[24]=pData.unit;
    rowData[25]=pData.ct; rowData[26]=pData.cb; rowData[27]=pData.cs; rowData[28]=pData.cm; rowData[29]=pData.cap; rowData[30]=pData.cltn;
    rowData[31]=pData["N-2"]; rowData[32]=pData["N-1"]; rowData[33]=pData["N"];
    rowData[34]=pData.jabatan_atasan; rowData[35]=pData.nama_atasan; rowData[36]=pData.nip_atasan;
    rowData[37]=pData.jabatan_setuju; rowData[38]=pData.nama_setuju; rowData[39]=pData.nip_setuju; rowData[40]=pData.kepada;
    rowData[50]=payload.npsn; 
    rowData[52]=payload.satuan || "Hari";

    sheet.appendRow(rowData);
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') { invalidateNotifCacheForModule("cuti", "", ""); invalidateNotifCacheForModule("surat_cuti", "", ""); }
    return "Sukses";
  } catch (e) { return (e.message.includes("lock")) ? "Sistem sibuk memproses dokumen. Coba sebentar lagi." : "Error: " + e.message; } finally { lock.releaseLock(); }
}

function updatePengajuanCuti(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var rowIndex = parseInt(payload.rowBaris);
    var errorBentrok = cekBentrokCuti(payload.nip, payload.tglMulai, payload.tglSelesai, rowIndex);
    if (errorBentrok) return errorBentrok;

    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var errorKuota = cekKuotaCutiTahunan_(sheet, payload.nip, payload.jenisCuti, payload.jumlahHari, rowIndex);
    if (errorKuota) return errorKuota;
    
    var statusLama = String(sheet.getRange(rowIndex, 11).getValue()).toLowerCase();
    if (statusLama.includes("ok") || statusLama.includes("setuju")) return "Gagal: Data sudah Disetujui.";

    var tglEditStr = "'" + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
    var tglMulaiIndo = formatIndoText(payload.tglMulai);
    var tglSelesaiIndo = formatIndoText(payload.tglSelesai);
    var tglPengajuanFormat = formatTglIndo(payload.tglPengajuan);

    var dbData = getDetailPegawaiByNip(payload.nip); 
    var pejabat = lookupPejabatStruktural(payload.jenisCuti, payload.unit, (dbData ? dbData.golongan : ""), (dbData ? dbData.jabatan : ""));
    var pData = setupPdfData(payload, dbData, pejabat, tglPengajuanFormat, tglMulaiIndo, tglSelesaiIndo);
    var linkPdf = generatePdfCuti(pData); 

    sheet.getRange(rowIndex, 1, 1, 10).setValues([[
        payload.unit, payload.nama, "'" + payload.nip, payload.jenisCuti, 
        tglMulaiIndo, tglSelesaiIndo, payload.jumlahHari, payload.alasan, 
        payload.alamat, "'" + payload.hp
    ]]);

    sheet.getRange(rowIndex, 11, 1, 3).setValues([["Diproses", "", linkPdf]]);
    sheet.getRange(rowIndex, 16, 1, 4).setValues([[tglEditStr, payload.userInput, "", ""]]); 
    sheet.getRange(rowIndex, 20).setValue(pData.sisaCT || "0");
    
    sheet.getRange(rowIndex, 22, 1, 20).setValues([[
      tglPengajuanFormat, pData.jabatan, pData.masa_kerja, pData.unit,
      pData.ct, pData.cb, pData.cs, pData.cm, pData.cap, pData.cltn, 
      pData["N-2"], pData["N-1"], pData["N"], 
      pData.jabatan_atasan, pData.nama_atasan, pData.nip_atasan,
      pData.jabatan_setuju, pData.nama_setuju, pData.nip_setuju, pData.kepada       
    ]]);

    sheet.getRange(rowIndex, 51).setValue(payload.npsn);
    sheet.getRange(rowIndex, 53).setValue(payload.satuan || "Hari");
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') { invalidateNotifCacheForModule("cuti", "", ""); invalidateNotifCacheForModule("surat_cuti", "", ""); }
    return "Sukses";
  } catch (e) { return (e.message.includes("lock")) ? "Sistem sibuk memproses PDF." : "Error: " + e.message; } finally { lock.releaseLock(); }
}

function hapusPengajuanCuti(rowBaris, kodeInput, userDelete) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = new Date(); var kd = d.getFullYear()+""+String(d.getMonth()+1).padStart(2,'0')+""+String(d.getDate()).padStart(2,'0');
    if (String(kodeInput).trim() !== kd) return "KODE_SALAH";

    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    sheet.deleteRow(parseInt(rowBaris));
    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') { invalidateNotifCacheForModule("cuti", "", ""); invalidateNotifCacheForModule("surat_cuti", "", ""); }
    return "Sukses";
  } catch (e) { return (e.message.includes("lock")) ? "Sistem sibuk." : "Error: " + e.message; } finally { lock.releaseLock(); }
}

function ajukanBatalCuti(rowBaris, alasan, userName) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var row = parseInt(rowBaris);
    var oldKet = String(sheet.getRange(row, 12).getValue());
    var sysDateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
    
    var newKet = "[Usulan Batal oleh " + (userName || "User") + " pada " + sysDateStr + "] Alasan: " + alasan;
    if (oldKet && oldKet.length > 2 && oldKet !== "null" && oldKet !== "undefined") {
       newKet = oldKet + "\n" + newKet;
    }

    sheet.getRange(row, 11).setValue("Usul Batal");
    sheet.getRange(row, 12).setValue("'" + newKet);
    sheet.getRange(row, 18).setValue("'" + sysDateStr);
    sheet.getRange(row, 19).setValue(userName || "User");

    SpreadsheetApp.flush();
    if (typeof invalidateNotifCacheForModule === 'function') { invalidateNotifCacheForModule("cuti", "", ""); invalidateNotifCacheForModule("surat_cuti", "", ""); }
    return "Sukses";
  } catch (e) { return (e.message.includes("lock")) ? "Sistem sibuk." : "Error: " + e.message; } finally { lock.releaseLock(); }
}

function getDriveFileIdFromUrl_(url) {
  if (!url) return "";
  var m = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).match(/id=([a-zA-Z0-9_-]+)/);
  return (m && m[1]) ? m[1] : "";
}

function regeneratePdfCutiRow_(sheet, row) {
  var rowData = sheet.getRange(row, 1, 1, 52).getDisplayValues()[0];

  var unit = rowData[0];
  var nama = rowData[1];
  var nip = String(rowData[2] || "").replace(/['\s]/g, "").trim();
  var jenisCuti = rowData[3];
  var tglMulai = rowData[4];
  var tglSelesai = rowData[5];
  var jumlahHari = rowData[6];
  var alasan = rowData[7];
  var alamat = rowData[8];
  var hp = rowData[9];
  var oldFileUrl = rowData[12];
  var tglPengajuan = rowData[21] || "";

  var dbData = getDetailPegawaiByNip(nip);
  var pejabat = lookupPejabatStruktural(jenisCuti, unit, (dbData ? dbData.golongan : ""), (dbData ? dbData.jabatan : ""));

  // Normalisasi format tanggal input untuk setupPdfData
  var payloadMock = {
    unit: unit,
    nama: nama,
    nip: nip,
    jenisCuti: jenisCuti,
    jumlahHari: jumlahHari,
    alasan: alasan,
    alamat: alamat,
    hp: hp,
    tglMulai: "",
    tglSelesai: "",
    tglPengajuan: tglPengajuan
  };

  // Ambil tahun dari tglMulai (misal: "14 Agustus 2026")
  var dM = parseDateIndo(tglMulai);
  if (dM && !isNaN(dM.getTime())) {
    payloadMock.tglMulai = dM.getFullYear() + "-" + String(dM.getMonth() + 1).padStart(2, '0') + "-" + String(dM.getDate()).padStart(2, '0');
  } else {
    payloadMock.tglMulai = new Date().getFullYear() + "-01-01";
  }

  var pData = setupPdfData(payloadMock, dbData, pejabat, tglPengajuan || formatTglIndo(payloadMock.tglMulai), tglMulai, tglSelesai);
  var linkPdfBaru = generatePdfCuti(pData);

  if (linkPdfBaru) {
    sheet.getRange(row, 13).setValue(linkPdfBaru);
    var oldId = getDriveFileIdFromUrl_(oldFileUrl);
    var newId = getDriveFileIdFromUrl_(linkPdfBaru);
    if (oldId && newId && oldId !== newId) {
      try {
        DriveApp.getFileById(oldId).setTrashed(true);
      } catch (eTrash) {
        Logger.log("Warning hapus PDF lama (" + oldId + "): " + eTrash.message);
      }
    }
  }
  // Update kolom Sisa CT (kolom 20) dan rincian N-2, N-1, N (kolom 32, 33, 34)
  sheet.getRange(row, 20).setValue(pData.sisaCT || "0");
  sheet.getRange(row, 32, 1, 3).setValues([[pData["N-2"], pData["N-1"], pData["N"]]]);

  return { url: linkPdfBaru, sisaCT: pData.sisaCT || "0" };
}

function regeneratePdfPengajuanCuti(rowBaris) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var row = parseInt(rowBaris);
    var res = regeneratePdfCutiRow_(sheet, row);
    SpreadsheetApp.flush();

    return JSON.stringify({ status: "Sukses", url: res.url, sisaCT: res.sisaCT });
  } catch (e) {
    return JSON.stringify({ error: e.message });
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function verifikasiPengajuan(rowBaris, status, catatan, adminName) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var row = parseInt(rowBaris);
    var rowData = sheet.getRange(row, 1, 1, 52).getDisplayValues()[0];

    sheet.getRange(row, 11).setValue(status);
    sheet.getRange(row, 12).setValue("'" + catatan);
    sheet.getRange(row, 18).setValue("'" + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss"));
    sheet.getRange(row, 19).setValue(adminName || "Admin");
    SpreadsheetApp.flush();

    // Jika Cuti Tahunan disetujui atau dibatalkan, sisa cuti di sheet "Sisa CT" berubah.
    // Regenerate PDF untuk pengajuan Cuti Tahunan lain milik NIP yang sama yang masih pending.
    var stLower = String(status || "").toLowerCase().trim();
    var isSisaBerubah = stLower.includes("setuju") || stLower.includes("acc") || stLower.includes("ok") || stLower.includes("batal");
    var jenisCuti = String(rowData[3] || "").toLowerCase();
    var targetNip = String(rowData[2] || "").replace(/['\s]/g, "").trim();

    if (isSisaBerubah && jenisCuti.includes("tahunan") && targetNip) {
      var lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        var allRows = sheet.getRange(2, 1, lastRow - 1, 11).getDisplayValues();
        var updatedCount = 0;
        for (var i = 0; i < allRows.length; i++) {
          var rNum = i + 2;
          if (rNum === row) continue;
          var rNip = String(allRows[i][2] || "").replace(/['\s]/g, "").trim();
          if (rNip !== targetNip) continue;
          var rJenis = String(allRows[i][3] || "").toLowerCase();
          if (!rJenis.includes("tahunan")) continue;
          var rStatus = String(allRows[i][10] || "").toLowerCase().trim();
          if (rStatus === "" || rStatus.includes("proses") || rStatus.includes("revisi") || rStatus.includes("pending")) {
            regeneratePdfCutiRow_(sheet, rNum);
            updatedCount++;
          }
        }
        if (updatedCount > 0) {
          SpreadsheetApp.flush();
        }
      }
    }
    
    if (typeof invalidateNotifCacheForModule === 'function') { invalidateNotifCacheForModule("cuti", "", ""); invalidateNotifCacheForModule("surat_cuti", "", ""); }
    return "Sukses";
  } catch (e) { 
    return "Error: " + e.message; 
  } finally { 
    try { lock.releaseLock(); } catch(e) {} 
  }
}

/* ======================================================================
   3. HELPERS & GENERATOR PDF
   ====================================================================== */

function getSisaCutiPegawai(targetNip) {
  var result = { n2: "0", n1: "0", n: "0", total: "0", found: false };
  if (!targetNip) return result;
  try {
    var sheet = getCutiSheet_("Sisa CT");
    if (!sheet) return result;
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return result;

    var cleanTarget = String(targetNip).replace(/['\s]/g, "").trim();
    var values = sheet.getRange(2, 1, lastRow - 1, 13).getDisplayValues();
    for (var i = 0; i < values.length; i++) {
      var rowNip = String(values[i][2] || "").replace(/['\s]/g, "").trim();
      if (rowNip === cleanTarget) {
        // c=9: Sisa N-2, c=10: Sisa N-1, c=11: Sisa N, c=12: Sisa CT (Total)
        result.n2 = String(values[i][9] || "0").trim();
        result.n1 = String(values[i][10] || "0").trim();
        result.n = String(values[i][11] || "0").trim();
        result.total = String(values[i][12] || "0").trim();
        result.found = true;
        break;
      }
    }
  } catch (e) {
    Logger.log("Error getSisaCutiPegawai: " + e.message);
  }
  return result;
}

function cekKuotaCutiTahunan_(sheet, nipBaru, jenisCuti, jumlahHariBaru, rowIdPengecualian) {
  if (!String(jenisCuti || "").toLowerCase().includes("tahunan")) return null;
  var hariBaru = parseInt(jumlahHariBaru, 10);
  if (isNaN(hariBaru) || hariBaru <= 0) return null;

  var sisaResmi = getSisaCutiPegawai(nipBaru);
  if (!sisaResmi.found) return null;

  var totalSisa = parseInt(sisaResmi.total, 10);
  if (isNaN(totalSisa)) return null;

  var cleanTarget = String(nipBaru || "").replace(/['\s]/g, "").trim();
  var pendingHari = 0;
  var lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    var rows = sheet.getRange(2, 1, lastRow - 1, 11).getDisplayValues();
    for (var i = 0; i < rows.length; i++) {
      var rNum = i + 2;
      if (rowIdPengecualian && rNum === parseInt(rowIdPengecualian, 10)) continue;
      var rNip = String(rows[i][2] || "").replace(/['\s]/g, "").trim();
      if (rNip !== cleanTarget) continue;
      var rJenis = String(rows[i][3] || "").toLowerCase();
      if (!rJenis.includes("tahunan")) continue;
      var rStatus = String(rows[i][10] || "").toLowerCase().trim();
      if (rStatus === "" || rStatus.includes("proses") || rStatus.includes("revisi") || rStatus.includes("pending")) {
        var rHari = parseInt(rows[i][6], 10) || 0;
        pendingHari += rHari;
      }
    }
  }

  if (hariBaru + pendingHari > totalSisa) {
    return "Gagal: Sisa Cuti Tahunan tidak mencukupi (Sisa resmi: " + totalSisa + " hari" +
      (pendingHari > 0 ? ", sedang diajukan/pending: " + pendingHari + " hari" : "") +
      ", pengajuan ini: " + hariBaru + " hari).";
  }
  return null;
}

function cekBentrokCuti(nipBaru, tglMulaiBaruStr, tglSelesaiBaruStr, rowIdPengecualian) {
  var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
  var data = sheet.getDataRange().getDisplayValues();
  var d1 = new Date(tglMulaiBaruStr); d1.setHours(0,0,0,0);
  var d2 = new Date(tglSelesaiBaruStr); d2.setHours(0,0,0,0);

  // Proteksi: jika tanggal input baru tidak valid, tolak langsung
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) {
    return "Gagal: Format tanggal tidak valid.";
  }

  for (var i = 1; i < data.length; i++) {
    if (rowIdPengecualian && (i + 1) == rowIdPengecualian) continue;
    var st = String(data[i][10]).toLowerCase().trim();

    // Cek bentrok untuk SEMUA pengajuan KECUALI yang sudah Ditolak atau Dibatalkan
    if (st.includes("tolak") || st.includes("batal")) continue;

    var nipRow = String(data[i][2]).replace(/'/g,"").trim();
    if (nipRow !== String(nipBaru).trim()) continue;

    var tM = parseDateIndo(data[i][4]);
    var tS = parseDateIndo(data[i][5]);

    // Proteksi Invalid Date: skip row jika tanggal tidak bisa di-parse
    if (!tM || isNaN(tM.getTime()) || !tS || isNaN(tS.getTime())) continue;

    tM.setHours(0,0,0,0); tS.setHours(0,0,0,0);
    if (d1 <= tS && d2 >= tM) {
      // Sertakan detail row bentrok untuk debugging
      return "Gagal: Tanggal bentrok dengan pengajuan aktif (Baris " + (i + 1) + ": " + data[i][3] + " " + data[i][4] + " s/d " + data[i][5] + ", Status: " + (data[i][10] || "Diproses") + ").";
    }
  }
  return null;
}

function getDetailPegawaiByNip(targetNip) {
  var sheet = getSheet(KONFIG_CUTI.DB_KEY, KONFIG_CUTI.SHEET_DB);
  var data = sheet.getDataRange().getDisplayValues();
  if (data.length < 2) return null;
  
  var headers = data[0].map(function(h) { return String(h).toLowerCase().trim(); });
  var iGol = headers.findIndex(function(h) { return h === "gol" || h === "golongan" || h === "gol/ruang"; });
  var iJab = headers.findIndex(function(h) { return h === "jabatan"; });
  var iUnitLengkap = headers.findIndex(function(h) { return h === "skpd" || h === "unit kerja lengkap" || h === "unit lengkap"; });
  var iMasaKerja = headers.findIndex(function(h) { return h === "masa kerja"; });
  
  // fallback if not found
  if (iGol === -1) iGol = 10;
  if (iJab === -1) iJab = 5;
  if (iUnitLengkap === -1) iUnitLengkap = 6;
  if (iMasaKerja === -1) iMasaKerja = 7;

  for (var i = 1; i < data.length; i++) { 
      if (String(data[i][0]).trim() === String(targetNip).trim()) {
          return { 
              golongan: data[i][iGol] || "", 
              jabatan: data[i][iJab] || "", 
              unitLengkap: data[i][iUnitLengkap] || "", 
              masaKerja: data[i][iMasaKerja] || "", 
              fullRow: data[i] 
          }; 
      }
  }
  return null;
}

function lookupPejabatStruktural(jenisCuti, unitUser, golUser, tugasUser) {
  try {
      var sheet = getCutiSheet_("Data Atasan");
      var data = sheet.getDataRange().getDisplayValues();
      var j = String(jenisCuti).toLowerCase().trim();
      var t = String(tugasUser).toLowerCase().trim();
      var g = String(golUser).toLowerCase().trim();
      var u = String(unitUser).toLowerCase().trim();

      function cleanStr(str) {
          return str.toLowerCase().replace(/kecamatan secang/g, '').replace(/kabupaten magelang/g, '').replace(/\bnegeri\b/g, 'n').replace(/\bsdn\b/g, 'sd n').replace(/\bsmpn\b/g, 'smp n').replace(/[^a-z0-9]/g, ''); 
      }
      
      var cleanU = cleanStr(u);
      var cleanT = cleanStr(t);
      var bestMatch = null;
      var highestScore = -1;

      for (var i = 1; i < data.length; i++) {
          var ruleJ = String(data[i][0]).toLowerCase().trim();
          var ruleT = String(data[i][1]).toLowerCase().trim();
          var ruleG = String(data[i][2]).toLowerCase().trim();
          var ruleU = String(data[i][3]).toLowerCase().trim();

          if (ruleJ === "" && ruleT === "" && ruleG === "" && ruleU === "") continue;

          var isMatch = true;
          var score = 0;

          if (ruleJ !== "") { if (j === ruleJ || j.indexOf(ruleJ) > -1) score += 100; else isMatch = false; }
          if (ruleT !== "") { var cRuleT = cleanStr(ruleT); if (cleanT === cRuleT || cleanT.indexOf(cRuleT) > -1 || cRuleT.indexOf(cleanT) > -1) score += 50; else isMatch = false; }
          if (ruleG !== "") { if (g === ruleG || g.indexOf(ruleG) > -1) score += 50; else isMatch = false; }
          if (ruleU !== "") { var cRuleU = cleanStr(ruleU); if (cleanU === cRuleU || cleanU.indexOf(cRuleU) > -1 || cRuleU.indexOf(cleanU) > -1) score += 10; else isMatch = false; }

          if (isMatch && score > highestScore) {
              highestScore = score;
              bestMatch = { nama_atasan: data[i][4], nip_atasan: data[i][5], jabatan_atasan: data[i][6], nama_setuju: data[i][7], nip_setuju: data[i][8], jabatan_setuju: data[i][9], kepada: data[i][10] };
          }
      }
      return bestMatch;
  } catch (e) { return null; }
}

function setupPdfData(payload, dbData, pejabat, tglPengajuanFormat, tglMulaiIndo, tglSelesaiIndo) {
    var d = { tanggal: tglPengajuanFormat, asn: payload.nama, nip: payload.nip, jabatan: (dbData?dbData.jabatan:"-"), masa_kerja: (dbData?dbData.masaKerja:"-"), unit: (dbData?dbData.unitLengkap:payload.unit), alasan: payload.alasan, jumlah: payload.jumlahHari, tmc: tglMulaiIndo, tsc: tglSelesaiIndo, alamat: payload.alamat, telp: payload.hp, ct:"", cs:"", cap:"", cb:"", cm:"", cltn:"", "N-2":"-", "N-1":"-", "N":"-", jenisCutiRaw: payload.jenisCuti, tglMulaiRaw: payload.tglMulai };
    
    if (pejabat) { 
        d.kepada = pejabat.kepada; d.nama_atasan = pejabat.nama_atasan; d.nip_atasan = pejabat.nip_atasan; d.jabatan_atasan = pejabat.jabatan_atasan; d.nama_setuju = pejabat.nama_setuju; d.nip_setuju = pejabat.nip_setuju; d.jabatan_setuju = pejabat.jabatan_setuju; 
    } else { 
        d.kepada = dbData?dbData.fullRow[19]:""; d.nama_atasan = dbData?dbData.fullRow[13]:""; d.nip_atasan = dbData?dbData.fullRow[14]:""; d.jabatan_atasan = dbData?dbData.fullRow[15]:""; d.nama_setuju = dbData?dbData.fullRow[16]:""; d.nip_setuju = dbData?dbData.fullRow[17]:""; d.jabatan_setuju = dbData?dbData.fullRow[18]:""; 
    }
    
    // 1. Ambil data sisa cuti resmi dari master sheet "Sisa CT" (N, N-1, N-2)
    var sisaResmi = getSisaCutiPegawai(payload.nip);
    d["N-2"] = sisaResmi.n2 || "0";
    d["N-1"] = sisaResmi.n1 || "0";
    d["N"]   = sisaResmi.n   || "0";
    d["sisaCT"] = sisaResmi.total || "0";

    // 2. Fallback: jika di sheet "Sisa CT" tidak ditemukan data (keduanya 0 / strip), gunakan data deret sheet "Database Cuti"
    if ((d["N"] === "0" || d["N"] === "-") && (d["N-1"] === "0" || d["N-1"] === "-") && (d["N-2"] === "0" || d["N-2"] === "-")) {
        var thnMulai = parseInt(payload.tglMulai.split("-")[0]);
        if (dbData) { 
            var tahunDasar = 2023;
            if (thnMulai >= tahunDasar) {
                var selisihTahun = thnMulai - tahunDasar;
                var indexN = 30 + (selisihTahun * 12);
                var indexN1 = indexN - 2;
                var indexN2 = indexN - 4;

                if (indexN < dbData.fullRow.length) {
                    d["N"]   = dbData.fullRow[indexN]   || d["N"];
                    d["N-1"] = dbData.fullRow[indexN1] || d["N-1"];
                    d["N-2"] = dbData.fullRow[indexN2] || d["N-2"];
                }
            }
        }
    }
    
    var j = String(payload.jenisCuti).toLowerCase(); var CK = "✓";
    if(j.includes("sakit")) d.cs=CK; else if(j.includes("penting")) d.cap=CK; else if(j.includes("besar")) d.cb=CK; else if(j.includes("melahirkan")) d.cm=CK; else if(j.includes("luar")||j.includes("tanggungan")) d.cltn=CK; else d.ct=CK;
    return d;
}

function generatePdfCuti(data) {
  var ID_TEMPLATE = "1k5KmEZj5nikuUV-MLnY4c6Tn-jFIhmOMGwhjvqaUSzk"; 
  var ID_IMAGE_CHECK = "1AbFps5ZiyeBH9hVa_XTYvfnoO77DxFle";
  try {
    var pF = DriveApp.getFolderById(KONFIG_CUTI.FOLDER_ID);
    var p = data.tglMulaiRaw.split("-"); 
    var mN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][parseInt(p[1],10)-1];
    var yF = pF.getFoldersByName(p[0]).hasNext() ? pF.getFoldersByName(p[0]).next() : pF.createFolder(p[0]);
    var tF = yF.getFoldersByName(mN).hasNext() ? yF.getFoldersByName(mN).next() : yF.createFolder(mN);
    
    var namaFileMurni = data.jenisCutiRaw + " - " + data.asn + " - " + data.tmc;
    var tempFile = DriveApp.getFileById(ID_TEMPLATE).makeCopy("TEMP_" + namaFileMurni, tF);
    var tDoc = DocumentApp.openById(tempFile.getId());
    var b = tDoc.getBody(); 
    var img = DriveApp.getFileById(ID_IMAGE_CHECK).getBlob();
    
    for (var k in data) {
        if(["ct","cs","cb","cm","cap","cltn"].indexOf(k)>-1) {
            var n=b.findText("{{"+k+"}}"); 
            while(n){
                var el=n.getElement(); 
                el.deleteText(n.getStartOffset(), n.getEndOffsetInclusive()); 
                if(data[k]==="✓") el.getParent().asParagraph().insertInlineImage(n.getStartOffset(), img).setWidth(11).setHeight(11); 
                n=b.findText("{{"+k+"}}");
            }
        } else if(k!=="jenisCutiRaw" && k!=="tglMulaiRaw") { 
            b.replaceText("{{"+k+"}}", (data[k]==null?"":String(data[k]))); 
        }
    }
    tDoc.saveAndClose(); 
    
    Utilities.sleep(3000); 

    var pdfBlob = tempFile.getAs("application/pdf");
    var pdfFile = tF.createFile(pdfBlob).setName(namaFileMurni + ".pdf");
    pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); 
    tempFile.setTrashed(true);

    return pdfFile.getUrl();
  } catch(e) { return ""; }
}

function formatTglIndo(iso) { 
    if(!iso) return ""; 
    var p = iso.split("-"); 
    if (p.length !== 3) return iso;
    var m = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
    return parseInt(p[2], 10) + " " + m[parseInt(p[1], 10)-1] + " " + p[0]; 
}

function formatIndoText(iso) { 
    if(!iso) return ""; 
    var p = iso.split("-"); 
    if (p.length !== 3) return iso;
    var m = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
    return parseInt(p[2], 10) + " " + m[parseInt(p[1], 10)-1] + " " + p[0]; 
}

// parseTime → parseSiabaDateTime di Siaba_helper.gs
function parseDateIndo(str) {
    if(!str) return null; 
    str = String(str).toLowerCase().trim().replace(/,/g, ""); 
    
    // 1. Text format: 14 agustus 2025
    var p = str.split(" "); 
    if (p.length >= 3) { 
        var mIdx = ["januari","februari","maret","april","mei","juni","juli","agustus","september","oktober","november","desember"].indexOf(p[1]); 
        if(mIdx > -1) return new Date(parseInt(p[2], 10), mIdx, parseInt(p[0], 10)); 
    } 
    
    // 2. Slash format: 14/08/2025 or 08/14/2025
    var p2 = str.split("/"); 
    if (p2.length === 3) {
        var d = parseInt(p2[0], 10);
        var m = parseInt(p2[1], 10);
        var y = parseInt(p2[2], 10);
        if (m > 12) { return new Date(y, d - 1, m); } // MM/DD/YYYY
        return new Date(y, m - 1, d); // DD/MM/YYYY
    }
    
    // 3. Dash format: 2025-08-14 or 14-08-2025
    var p3 = str.split("-");
    if (p3.length === 3) {
        if (p3[0].length === 4) return new Date(parseInt(p3[0], 10), parseInt(p3[1], 10) - 1, parseInt(p3[2], 10));
        var d3 = parseInt(p3[0], 10);
        var m3 = parseInt(p3[1], 10);
        var y3 = parseInt(p3[2], 10);
        if (m3 > 12) return new Date(y3, d3 - 1, m3); // MM-DD-YYYY
        return new Date(y3, m3 - 1, d3); // DD-MM-YYYY
    }
    
    // 4. Native fallback
    var dNative = new Date(str);
    if (!isNaN(dNative.getTime())) return dNative;
    
    return null; 
}

/* ======================================================================
   MODUL: SISA CUTI TAHUNAN & REKAP
   ====================================================================== */
function getSisaCutiData() {
  try {
    var sheet = getCutiSheet_("Sisa CT");
    
    var lastRow = sheet.getLastRow();
    if (lastRow < 1) return JSON.stringify({ headers: [], data: [] });
    
    var rawValues = sheet.getRange(1, 1, lastRow, 13).getDisplayValues(); 
    var headers = rawValues[0];
    var rows = rawValues.slice(1);
    
    rows.sort(function(a, b) { 
        var valA = String(a[1]).toLowerCase(); 
        var valB = String(b[1]).toLowerCase(); 
        if (valA < valB) return -1; 
        if (valA > valB) return 1; 
        return 0; 
    });
    
    return JSON.stringify({ headers: headers, data: rows });
  } catch (e) { return JSON.stringify({ error: "Error Server: " + e.toString() }); }
}

function getRekapYears() {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    try {
      var sheetForm = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
      if (sheetForm && sheetForm.getLastRow() >= 2) {
        var tglVals = sheetForm.getRange(2, 5, sheetForm.getLastRow() - 1, 1).getDisplayValues();
        var yrSet = {};
        for (var i = 0; i < tglVals.length; i++) {
          var m = String(tglVals[i][0] || "").match(/(20\d{2})/);
          if (m) yrSet[m[1]] = true;
        }
        var yrs = Object.keys(yrSet).sort().reverse();
        if (yrs.length > 0) {
          return yrs.map(function(y) { return { tahun: y, id: y }; });
        }
      }
    } catch (eC) {}
  }
  try {
    var sheet = getSheet(KONFIG_CUTI.DB_KEY, "Jumlah Cuti");
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return [];
    
    var data = sheet.getRange(2, 1, lastRow - 1, 2).getDisplayValues();
    var result = data.filter(function(row) { return row[0] !== "" && row[1] !== ""; });
    return result.map(function(r) { return { tahun: r[0], id: r[1] }; });
  } catch (e) { return []; }
}

function getRekapData(targetInput) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB && /^\d{4}$/.test(String(targetInput || "").trim())) {
    try {
      var yrTarget = String(targetInput).trim();
      var sheetForm = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
      var rows = sheetForm.getDataRange().getDisplayValues();
      var byKey = {};
      for (var i = 1; i < rows.length; i++) {
        var r = rows[i];
        var tmc = String(r[4] || "");
        if (tmc.indexOf(yrTarget) === -1) continue;
        var st = String(r[10] || "").toLowerCase();
        if (st.indexOf("tolak") > -1) continue;

        var unit = String(r[0] || "").trim();
        var nama = String(r[1] || "").trim();
        var nip = String(r[2] || "").trim();
        var jenis = String(r[3] || "").toUpperCase();
        var jml = parseInt(r[6], 10) || 0;
        if (!nama && !nip) continue;

        var key = nip || (nama + "|" + unit);
        if (!byKey[key]) {
          byKey[key] = {
            unit: unit, nama: nama, nip: nip,
            ctA: 0, ctH: 0, cbA: 0, cbH: 0, csA: 0, csH: 0,
            cmA: 0, cmH: 0, capA: 0, capH: 0, cltnA: 0, cltnH: 0
          };
        }
        if (jenis.indexOf("TAHUNAN") > -1 || jenis.indexOf("UMROH") > -1 || jenis === "CT") { byKey[key].ctA += 1; byKey[key].ctH += jml; }
        else if (jenis.indexOf("BESAR") > -1 || jenis === "CB") { byKey[key].cbA += 1; byKey[key].cbH += jml; }
        else if (jenis.indexOf("SAKIT") > -1 || jenis === "CS") { byKey[key].csA += 1; byKey[key].csH += jml; }
        else if (jenis.indexOf("MELAHIRKAN") > -1 || jenis === "CM") { byKey[key].cmA += 1; byKey[key].cmH += jml; }
        else if (jenis.indexOf("PENTING") > -1 || jenis === "CAP") { byKey[key].capA += 1; byKey[key].capH += jml; }
        else if (jenis.indexOf("TANGGUNGAN") > -1 || jenis === "CLTN") { byKey[key].cltnA += 1; byKey[key].cltnH += jml; }
      }

      var h1 = ["Unit Kerja", "Nama ASN", "NIP", "CT", "", "CS", "", "CAP", "", "CM", "", "CB", "", "CLTN", ""];
      var h2 = ["Unit Kerja", "Nama ASN", "NIP", "Ajuan", "Hari", "Ajuan", "Hari", "Ajuan", "Hari", "Ajuan", "Hari", "Ajuan", "Hari", "Ajuan", "Hari"];
      var dataOut = Object.keys(byKey).sort().map(function(k) {
        var o = byKey[k];
        return [o.unit, o.nama, o.nip, o.ctA, o.ctH, o.csA, o.csH, o.capA, o.capH, o.cmA, o.cmH, o.cbA, o.cbH, o.cltnA, o.cltnH];
      });
      return JSON.stringify({ h1: h1, h2: h2, data: dataOut });
    } catch (eR) {
      return JSON.stringify({ error: "Error: " + eR.toString() });
    }
  }
  var sheet;
  try { sheet = getSheet(KONFIG_CUTI.DB_KEY, targetInput); } catch(e) {}
  if (!sheet) {
      try { var ss = getDBById(targetInput); sheet = ss.getSheets()[0]; } 
      catch(e) { return JSON.stringify({ error: "Gagal membuka data. Pastikan Nama Tab atau ID File benar." }); }
  }
  try {
    var lastRow = sheet.getLastRow();
    if (lastRow < 3) return JSON.stringify({ h1:[], h2:[], data: [] });
    
    var rawValues = sheet.getRange(1, 1, lastRow, 15).getDisplayValues();
    var h1 = rawValues[0]; var h2 = rawValues[1]; var dataRows = rawValues.slice(2);
    
    return JSON.stringify({ h1: h1, h2: h2, data: dataRows });
  } catch (e) { return JSON.stringify({ error: "Error: " + e.toString() }); }
}

/* ======================================================================
   MODUL: UNGGAH SURAT CUTI (VAKSIN FLUSH & JSON RETURN)
   ====================================================================== */

function getUnitOptionsUnggah() {
  try {
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return [];
    
    var data = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
    var unique = {};
    var result = [];
    
    for (var i = 0; i < data.length; i++) {
      var unit = String(data[i][0]).trim();
      if (unit && !unique[unit]) {
        unique[unit] = true;
        result.push(unit);
      }
    }
    result.sort();
    return result;
  } catch (e) { return []; }
}

function getDaftarUnggahCuti(tahun, bulan, unit, status) {
  try {
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);

    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return JSON.stringify([]);
    
    var data = sheet.getRange(2, 1, lastRow - 1, 52).getDisplayValues();
    var result = [];

    var fTahun  = (tahun && String(tahun).trim() !== "") ? String(tahun).trim() : null;
    var fBulan  = (bulan && String(bulan).trim() !== "") ? String(bulan).trim() : null;
    var arrBulanIndo = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

    function parseToTs(strDate) {
      if (!strDate || strDate === "") return 0;
      strDate = String(strDate).trim();
      if (strDate.indexOf(":") > -1 && strDate.indexOf("-") > -1 && strDate.length > 10) {
         var parts = strDate.split(" ");
         var dPart = parts[0].split("-");
         var tPart = parts[1].split(":");
         return new Date(dPart[2], dPart[1]-1, dPart[0], tPart[0], tPart[1], tPart[2]).getTime();
      }
      if (strDate.indexOf(" ") > -1) {
         var p = strDate.split(" ");
         if (p.length >= 3) {
             var thn = 0, bln = 0, tgl = 0;
             for(var i=0; i<p.length; i++) {
                 if(!isNaN(p[i]) && p[i].length === 4) thn = parseInt(p[i]);
                 else if(arrBulanIndo.indexOf(p[i]) > -1) bln = arrBulanIndo.indexOf(p[i]);
                 else if(!isNaN(p[i]) && p[i].length <= 2) tgl = parseInt(p[i]);
             }
             if (thn > 0) return new Date(thn, bln, tgl).getTime();
         }
      }
      var std = new Date(strDate).getTime();
      return isNaN(std) ? 0 : std;
    }

    for (var i = 0; i < data.length; i++) {
        var row = data[i];
        if (!row[1]) continue; 
        if (!row[1] && !row[2]) continue; // Filter baris kosong
        if (String(row[10]).trim().toLowerCase() !== "disetujui") continue;

        var rawTgl = String(row[4]).trim(); 
        var rTahun = "", rBulan = "";
        
        if (rawTgl.indexOf(" ") > -1) {
             var p = rawTgl.split(" ");
             if (p.length >= 3) {
                 for(var x=0; x<p.length; x++) {
                     if(!isNaN(p[x]) && p[x].length === 4) rTahun = p[x];
                     if(arrBulanIndo.indexOf(p[x]) > -1) rBulan = p[x];
                 }
             }
        }
        
        if (fTahun && rTahun !== fTahun) continue;
        if (fBulan && rBulan !== fBulan) continue;

        var tsMulai  = parseToTs(row[4]);  
        var tsUnggah = parseToTs(row[43]); 
        var tsEdit   = parseToTs(row[45]); 
        var tsVerif  = parseToTs(row[47]); 
        var lastActivityTs = Math.max(tsMulai, tsUnggah, tsEdit, tsVerif);

        result.push({
            rowBaris: i + 2,
            unit: row[0], nama: row[1], nip: row[2], jenis: row[3],
            tglMulai: row[4], tglSelesai: row[5], jumlah: row[6],
            fileUrl: row[41], statusUnggah: row[42], 
            tglUnggah: row[43], userUnggah: row[44],   
            tglEdit: row[45], userEdit: row[46],     
            tglVerif: row[47], verifikator: row[48], ket: row[49],
            npsn: row[50] || "",
            tglAjuan: row[21],
            lastActivity: lastActivityTs
        });
    }

    result.sort(function(a, b) { 
        if (b.lastActivity === a.lastActivity) return b.rowBaris - a.rowBaris;
        return b.lastActivity - a.lastActivity; 
    });

    return JSON.stringify(result);
  } catch (e) { return JSON.stringify([{ error: e.toString() }]); }
}

function simpanUnggahSurat(form, fileData) {
  try {
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var row = parseInt(form.recId);
    
    if (isNaN(row) || row < 2) throw new Error("Data tidak valid.");

    var now = new Date();
    var sysDateStr = "'" + Utilities.formatDate(now, Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
    var userName = form.user_login || "User Web";

    var fileUrl = "";
    if (fileData && fileData.data) {
        var folder = DriveApp.getFolderById(KONFIG_CUTI.FOLDER_ID);
        var namaFile = "SURAT_CUTI - " + form.nama + " - " + form.jenis + ".pdf";
        var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), fileData.mimeType, namaFile);
        var file = folder.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        fileUrl = file.getUrl();
    } else {
        throw new Error("File wajib diunggah.");
    }

    var oldTgl = sheet.getRange(row, 44).getValue();
    var isEdit = (oldTgl !== "" && oldTgl !== null);

    if (isEdit) {
        sheet.getRange(row, 42).setValue(fileUrl);      
        sheet.getRange(row, 43).setValue("Diproses");   
        sheet.getRange(row, 46).setValue(sysDateStr);   
        sheet.getRange(row, 47).setValue(userName);     
        sheet.getRange(row, 48).setValue("");           
        sheet.getRange(row, 49).setValue("");           
        sheet.getRange(row, 50).setValue("");           
    } else {
        sheet.getRange(row, 42).setValue(fileUrl);      
        sheet.getRange(row, 43).setValue("Diproses");   
        sheet.getRange(row, 44).setValue(sysDateStr);   
        sheet.getRange(row, 45).setValue(userName);     
    }

    SpreadsheetApp.flush();
    sheet.getRange(row, 52).setValue(""); 
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("surat_cuti", "", "");
    return JSON.stringify({ status: "Sukses", url: fileUrl }); 
  } catch (e) { throw new Error("Gagal Unggah: " + e.message); }
}

function verifikasiUnggahSurat(form) {
  try {
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var row = parseInt(form.recId);

    var now = new Date();
    var sysDateStr = "'" + Utilities.formatDate(now, Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");

    sheet.getRange(row, 43).setValue(form.status);
    sheet.getRange(row, 48).setValue(sysDateStr);      
    sheet.getRange(row, 49).setValue(form.user_verif); 
    sheet.getRange(row, 50).setValue("'" + form.ket);        

    SpreadsheetApp.flush(); // VAKSIN MUTLAK: Sinkronisasi database
    if (typeof invalidateNotifCacheForModule === 'function') { invalidateNotifCacheForModule("cuti", "", ""); invalidateNotifCacheForModule("surat_cuti", "", ""); }
    return "Sukses";
  } catch (e) { throw new Error("Gagal Verifikasi: " + e.message); }
}

/* ----------------------------------------------------------------------
   6. NOTIFIKASI CUTI & SURAT CUTI (BAB VIII COMPLIANT)
   ---------------------------------------------------------------------- */
function getNotifikasiCuti(role, unit) {
  try {
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var data = sheet.getDataRange().getDisplayValues();
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var notifList = []; var unreadCount = 0;

    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var status = String(row[10] || "").trim(); 
        var isDiproses = (status === "Diproses" || status === "" || status === "Usul Batal");
        var isTarget = isAdmin ? isDiproses : (String(row[1]).trim().toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
        
        if (isTarget) {
            var readByList = String(row[48] || "").split(","); 
            var isRead = (isAdmin && readByList.indexOf("Admin") > -1) || (!isAdmin && readByList.indexOf("User") > -1);
            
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
                notifList.push({ rowId: i + 1, source: "Cuti", nama: row[1], jenis: row[3], status: status || "Diproses", waktu: row[17] && !isDiproses ? row[17] : (row[15] && isDiproses ? row[15] : row[13]), isRead: isRead });
            }
        }
    }
    notifList.sort(function(a, b) { if (a.isRead !== b.isRead) return a.isRead ? 1 : -1; return parseSiabaDateTime(b.waktu) - parseSiabaDateTime(a.waktu); });
    return { count: unreadCount, recent: notifList.slice(0, 5) };
  } catch (e) { return { count: 0, recent: [] }; }
}

function getNotifikasiSuratCuti(role, unit) {
  try {
    var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
    var data = sheet.getDataRange().getDisplayValues();
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var notifList = []; var unreadCount = 0;

    var currentYear = new Date().getFullYear().toString();

    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var tglRaw = String(row[4] || "").trim(); // Tgl Mulai di Indeks 4
        if (tglRaw === "") continue;

        // Deteksi Tahun yang lebih robust
        var rowYear = "";
        if (tglRaw.includes(" ")) rowYear = tglRaw.split(" ").pop(); // 4 Mei 2026
        else if (tglRaw.includes("-")) rowYear = tglRaw.split("-")[0]; // 2026-05-04
        else if (tglRaw.includes("/")) rowYear = tglRaw.split("/").pop(); // 04/05/2026

        if (rowYear !== currentYear) continue;

        var statusUtama = String(row[10] || "").trim(); // Status Pengajuan Cuti di Indeks 10
        var statusUnggah = String(row[42] || "").trim(); 
        
        // HANYA HITUNG JIKA PENGAJUAN SUDAH DISETUJUI
        if (statusUtama.toLowerCase() !== "disetujui") continue;

        var isDiproses = (statusUnggah === "Diproses");
        var isTarget = false;

        if (isAdmin) {
            // ADMIN: Hanya notif yang berstatus 'Diproses'
            isTarget = isDiproses;
        } else {
            // USER: Hanya notif yang butuh aksi (Belum Unggah, Ditolak, Revisi) + Info (Disetujui)
            var isUserUnit = (String(row[1]).trim().toUpperCase() === String(unit).trim().toUpperCase());
            var isNotifUser = (statusUnggah === "" || statusUnggah === "Ditolak" || statusUnggah === "Revisi" || statusUnggah === "Disetujui");
            isTarget = (isUserUnit && isNotifUser);
        }
        
        if (isTarget) {
            var labelStatus = (statusUnggah === "") ? "Belum Unggah" : statusUnggah;
            var readByList = String(row[51] || "").split(","); 
            var isRead = (isAdmin && readByList.indexOf("Admin") > -1) || (!isAdmin && readByList.indexOf("User") > -1);
            
            var stLower = String(statusUnggah || "").toLowerCase();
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

            // Penentuan Waktu Notifikasi
            var waktuNotif = (isDiproses ? (row[45] || row[15] || row[13]) : (row[47] || row[45] || row[15] || row[13])) || row[11] || "-";

            if (!isAdmin && isDisetujui && isRead) {
                // Jangan dimasukkan ke daftar untuk user jika sudah disetujui dan dibaca
            } else {
                notifList.push({ 
                    rowId: i + 1, 
                    source: "SuratCuti", 
                    nama: row[1], 
                    jenis: row[3], 
                    status: labelStatus, 
                    waktu: waktuNotif, 
                    isRead: isRead 
                });
            }
        }
    }
    notifList.sort(function(a, b) { if (a.isRead !== b.isRead) return a.isRead ? 1 : -1; return parseSiabaDateTime(b.waktu) - parseSiabaDateTime(a.waktu); });
    return { count: unreadCount, recent: notifList.slice(0, 5) };
  } catch (e) { return { count: 0, recent: [] }; }
}

function tandaiNotifCutiDibaca(rowId, role) {
    try {
        var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
        var rIdx = parseInt(rowId);
        var mark = (role === "Admin") ? "Admin" : "User";
        var cur = String(sheet.getRange(rIdx, 49).getDisplayValue() || "").trim();
        if (cur === "") sheet.getRange(rIdx, 49).setValue(mark);
        else { var l = cur.split(","); if (l.indexOf(mark) === -1) { l.push(mark); sheet.getRange(rIdx, 49).setValue(l.join(",")); } }
        return true;
    } catch (e) { return false; }
}

function tandaiNotifSuratCutiDibaca(rowId, role) {
    try {
        var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
        var r = parseInt(rowId); var mark = (role === "Admin") ? "Admin" : "User";
        var cur = String(sheet.getRange(r, 52).getDisplayValue() || "").trim();
        if (cur === "") sheet.getRange(r, 52).setValue(mark);
        else { var l = cur.split(","); if (l.indexOf(mark) === -1) { l.push(mark); sheet.getRange(r, 52).setValue(l.join(",")); } }
        return true;
    } catch (e) { return false; }
}

function tandaiSemuaNotifCutiDibaca(role, unit) {
    try {
        var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
        var data = sheet.getDataRange().getDisplayValues();
        var mark = (role === "Admin") ? "Admin" : "User";
        for (var i = 1; i < data.length; i++) {
            var row = data[i];
            var status = String(row[10] || "").trim();
            var isDiproses = (status === "Diproses" || status === "" || status === "Usul Batal");
            var isTarget = (role === "Admin") ? isDiproses : (String(row[1]).trim().toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
            var cur = String(row[48] || "").trim();
            if (isTarget && cur.indexOf(mark) === -1) {
                var newVal = cur === "" ? mark : cur + "," + mark;
                sheet.getRange(i + 1, 49).setValue(newVal);
            }
        }
        return true;
    } catch (e) { return false; }
}

/**
 * BACKFILL: Mengisi kolom AR (Tgl Unggah) dan AS (User Unggah) yang kosong
 * untuk row yang sudah memiliki file upload di kolom AP.
 * Tanggal diambil dari metadata file Google Drive (tanggal pembuatan file).
 * Jalankan SEKALI dari Apps Script Editor: Run > backfillTglUnggahCuti
 */
function backfillTglUnggahCuti() {
  var sheet = getCutiSheet_(KONFIG_CUTI.SHEET_MAIN);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) { Logger.log("Tidak ada data."); return; }

  var data = sheet.getRange(2, 1, lastRow - 1, 52).getDisplayValues();
  var fixed = 0, skipped = 0, errors = [];

  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var fileUrl = String(row[41]).trim();   // AP (col 42, index 41)
    var tglUnggah = String(row[43]).trim(); // AR (col 44, index 43)

    // Hanya proses row yang punya file URL tapi TGL UNGGAH kosong
    if (fileUrl.length < 10 || tglUnggah !== "") continue;

    var rowNum = i + 2;
    var tglStr = "";

    // Coba ambil tanggal pembuatan file dari Google Drive
    try {
      var match = fileUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || fileUrl.match(/id=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        var file = DriveApp.getFileById(match[1]);
        var created = file.getDateCreated();
        tglStr = "'" + Utilities.formatDate(created, Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
      }
    } catch (e) {
      // File mungkin sudah dihapus atau tidak bisa diakses
      errors.push("Row " + rowNum + " (" + row[1] + "): " + e.message);
    }

    if (!tglStr) tglStr = "'Data tidak tersedia";

    sheet.getRange(rowNum, 44).setValue(tglStr);         // AR: Tgl Unggah
    sheet.getRange(rowNum, 45).setValue("Backfill");      // AS: User Unggah
    fixed++;
  }

  SpreadsheetApp.flush();
  Logger.log("=== BACKFILL SELESAI ===");
  Logger.log("Diperbaiki: " + fixed + " row");
  Logger.log("Errors: " + errors.length);
  if (errors.length > 0) Logger.log(errors.join("\n"));
}

// =================================================================
// X. MENU PERATURAN (CUTI)
// =================================================================
function cuti_getPeraturanFiles() {
  try {
    var folderId = '1zdoOuQtxkgLFwADpRpfSE9xEiml4iQ66';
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
    
    // Urutkan alfabet
    fileList.sort(function(a, b) {
      return a.name.localeCompare(b.name);
    });
    
    return JSON.stringify({ status: 'success', data: fileList });
  } catch (e) {
    return JSON.stringify({ status: 'error', message: e.message });
  }
}