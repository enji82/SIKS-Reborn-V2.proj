/* ======================================================================
   MODUL LUPA PRESENSI (VERSI ENTERPRISE - FULL SCRIPT SULTAN)
   ====================================================================== */

// 1. PUSAT KONTROL DATABASE
const KONFIG_LUPA = {
  DB_KEY: "SIABA_LUPA_DB", 
  SHEET_NAMA: "Lupa_Presensi",
  get FOLDER_ID() { return FOLDER_CONFIG.SIABA_LUPA; }
};

function getLupaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === KONFIG_LUPA.SHEET_NAMA) {
      var central = getSiabaCentralSheet("tbl_siaba_lupa");
      if (central) return central;
    }
  }
  return getSheet(KONFIG_LUPA.DB_KEY, sheetName);
}

/* ======================================================================
   SISTEM KEAMANAN (MENGAMBIL DATA BERDASARKAN NPSN)
   ====================================================================== */
// getUnitKerjaByNPSN → Siaba_helper.gs; modul lupa memakai dbKey SIABA_LUPA_DB dari client

// (Fungsi getDatabasePegawai dihapus karena sudah ada di Siaba_helper.gs)


/* ======================================================================
   FUNGSI BACA DATA (GET)
   ====================================================================== */
function getDaftarTahunLupaPresensi() {
  try {
    var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);
    var lastRow = sheet.getLastRow();
    var currentYear = String(new Date().getFullYear());
    var tahunSet = {};
    tahunSet[currentYear] = true;

    if (lastRow >= 2) {
      var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      var cTanggal = 3;
      for (var h = 0; h < headers.length; h++) {
        var hdr = String(headers[h]).toLowerCase().trim();
        if (hdr === "tanggal" || hdr === "tgl") {
          cTanggal = h;
          break;
        }
      }
      var data = sheet.getRange(2, cTanggal + 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < data.length; i++) {
        var norm = normalizeToYMD(data[i][0]);
        if (norm && norm.length >= 4) {
          var th = norm.substring(0, 4);
          if (/^\d{4}$/.test(th)) {
            tahunSet[th] = true;
          }
        }
      }
    }

    return Object.keys(tahunSet).sort(function(a, b) {
      return parseInt(b, 10) - parseInt(a, 10);
    });
  } catch (e) {
    return [String(new Date().getFullYear())];
  }
}

function getDaftarLupaPresensi(tahun, bulan) {
  try {
    var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);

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
    
    // Pemetaan indeks kolom dinamis (dengan fallback index standar)
    var cUnit = findCol(["unit", "unit kerja", "sekolah"], 0);
    var cNama = findCol(["nama", "nama ptk"], 1);
    var cNip = findCol(["nip"], 2);
    var cTanggal = findCol(["tanggal", "tgl"], 3);
    var cJam = findCol(["jam", "waktu"], 4);
    var cJenis = findCol(["jenis", "jenis presensi"], 5);
    var cKomulatif = findCol(["komulatif", "kumulatif"], 6);
    var cTglKirim = findCol(["tglkirim", "tanggal kirim", "tgl_kirim"], 7);
    var cUserInput = findCol(["userinput", "user_input"], 8);
    var cFileUrl = findCol(["fileurl", "file_url", "bukti"], 9);
    var cStatus = findCol(["status", "status verifikasi"], 10);
    var cTglEdit = findCol(["tgledit", "tgl_edit"], 11);
    var cUserEdit = findCol(["useredit", "user_edit"], 12);
    var cTglVerif = findCol(["tglverif", "tgl_verif"], 13);
    var cAdminVerif = findCol(["adminverif", "admin_verif"], 14);
    var cKet = findCol(["keterangan", "ket"], 15);
    var cNpsn = findCol(["npsn"], 16);
    var cReadBy = findCol(["readby", "read_by"], 17);

    var result = [];

    var fTahun = (tahun) ? String(tahun).trim() : "";
    if (fTahun === "SEMUA") fTahun = "";
    var mapBulan = { "Januari": "01", "Februari": "02", "Maret": "03", "April": "04", "Mei": "05", "Juni": "06", "Juli": "07", "Agustus": "08", "September": "09", "Oktober": "10", "November": "11", "Desember": "12" };
    var fBulanAngka = mapBulan[bulan] || ""; 

    for (var i = data.length - 1; i >= 1; i--) {
      var row = data[i]; 
      if (!row[cNama] && !row[cNip]) continue; 
      
      var txtTgl = String(row[cTanggal] || "").replace(/'/g, "").trim(); 
      if (fTahun !== "") { if (txtTgl.indexOf(fTahun) === -1) continue; }
      if (fBulanAngka !== "") { if (txtTgl.indexOf("-" + fBulanAngka + "-") === -1 && txtTgl.indexOf("/" + fBulanAngka + "/") === -1) continue; }
      
      result.push({
        rowBaris: i + 1,       
        unit: row[cUnit] || "", nama: row[cNama] || "", nip: row[cNip] || "",           
        tanggal: row[cTanggal] || "", jam: row[cJam] || "", jenis: row[cJenis] || "", komulatif: row[cKomulatif] || "",     
        tglKirim: row[cTglKirim] || "", userInput: row[cUserInput] || "", fileUrl: row[cFileUrl] || "", status: row[cStatus] || "",       
        tglEdit: row[cTglEdit] || "", userEdit: row[cUserEdit] || "", tglVerif: row[cTglVerif] || "", adminVerif: row[cAdminVerif] || "", ket: row[cKet] || "",
        npsn: row[cNpsn] || "",
        readBy: row[cReadBy] || "" 
      });
    }
    return JSON.stringify(result);
  } catch (e) { 
    Logger.log("Error pada getDaftarLupaPresensi: " + e.message + "\nStack: " + e.stack);
    return JSON.stringify({ error: "Error Server GAS: " + e.message }); 
  }
}

/* ======================================================================
   FUNGSI TULIS DATA (CREATE & UPDATE DENGAN ANTI-BENTROK)
   ====================================================================== */
function cekBentrokLupa(nipBaru, tglBaruStr, jenisBaru, rowIdPengecualian) {
  var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);
  var data = sheet.getDataRange().getValues();
  
  var tglBaruYMD = normalizeToYMD(tglBaruStr);
  var jenisBaruClean = String(jenisBaru).trim().toLowerCase();

  for (var i = 1; i < data.length; i++) {
    if (rowIdPengecualian && (i + 1) == rowIdPengecualian) continue;
    var rowNip = String(data[i][2]).replace(/'/g, "").trim(); 
    var rowStatus = String(data[i][10]).toLowerCase();
    
    if (rowNip === String(nipBaru).trim() && !rowStatus.includes("tolak")) {
       var rowTglRaw = data[i][3];
       var rowTglYMD = normalizeToYMD(rowTglRaw);
       var rowJenis = String(data[i][5]).trim().toLowerCase();
       
       if (rowTglYMD === tglBaruYMD && rowJenis === jenisBaruClean) {
           return "Gagal: Data ganda! Anda sudah mengajukan Lupa Presensi (" + data[i][5] + ") pada tanggal " + String(rowTglRaw).replace(/'/g,"") + ".";
       }
    }
  }
  return null; 
}

function cekBatasLupaPerBulan(nipAsn, tglBaru, rowIdPengecualian) {
  var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);
  var data = sheet.getDataRange().getValues();

  // Ambil prefix tahun-bulan dari tanggal baru (format hasil normalizeToYMD: "yyyy-MM-dd")
  var tglNormalized = normalizeToYMD(tglBaru);
  var tahunBulan = tglNormalized.substring(0, 7); // "yyyy-MM"

  var count = 0;
  for (var i = 1; i < data.length; i++) {
    if (rowIdPengecualian && (i + 1) == rowIdPengecualian) continue;
    var rowNip    = String(data[i][2]).replace(/'/g, "").trim();
    var rowStatus = String(data[i][10]).toLowerCase();
    var rowTgl    = normalizeToYMD(data[i][3]);

    // Hitung hanya data dengan NIP sama, bukan "Ditolak", dan bulan+tahun sama
    if (rowNip === String(nipAsn).trim()
        && !rowStatus.includes("tolak")
        && rowTgl.substring(0, 7) === tahunBulan) {
      count++;
    }
  }
  return count;
}

function simpanLupaPresensi(dataKirim) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); 

    var tglSimpan = dataKirim.tanggal; 
    var tglNorm = normalizeToYMD(tglSimpan);
    var tahunCek = parseInt(tglNorm.substring(0, 4), 10);
    if (isNaN(tahunCek) || tahunCek < 2020) {
      return "Gagal: Tahun presensi tidak valid (minimal tahun 2020).";
    }
    var err = cekBentrokLupa(dataKirim.nip_asn, tglSimpan, dataKirim.jenis, null);
    if (err) return err;

    // CEK BATAS MAKSIMAL 5x PER BULAN
    var jumlahBulanIni = cekBatasLupaPerBulan(dataKirim.nip_asn, tglSimpan, null);
    if (jumlahBulanIni >= 5) {
      return "Gagal: Batas maksimal pengajuan lupa presensi adalah 5 kali per bulan. Anda sudah mengajukan " + jumlahBulanIni + "x pada bulan ini.";
    }
 
    var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);

    var jamSimpan = dataKirim.waktu;
    if (jamSimpan && jamSimpan.includes(":")) {
       var jamParts = jamSimpan.split(":");
       jamSimpan = String(jamParts[0]).padStart(2, '0') + ":" + String(jamParts[1]).padStart(2, '0');
    }

    var targetFolder = getFolderTahunBulan(KONFIG_LUPA.FOLDER_ID, tglSimpan);
    var fileExt = dataKirim.file.name.split('.').pop();
    var fileNameBaru = dataKirim.nip_asn + " - " + tglSimpan + " - " + dataKirim.jenis + "." + fileExt;
    
    var fileBlob = Utilities.newBlob(Utilities.base64Decode(dataKirim.file.data), dataKirim.file.mimeType, dataKirim.file.name);
    var newFile = targetFolder.createFile(fileBlob).setName(fileNameBaru);
    newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var fileUrl = newFile.getUrl();

    var timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
    
    var rowData = [
      dataKirim.unit_kerja, dataKirim.nama_asn, dataKirim.nip_asn,
      "'" + tglSimpan, "'" + jamSimpan, dataKirim.jenis, "'" + dataKirim.komulatif,
      timestamp, dataKirim.user_login, fileUrl, "Diproses", "", "", "", "", "",
      dataKirim.npsn, "" // Kolom 18: readBy (Index 17)
    ];
    sheet.appendRow(rowData);
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("lupa", "", "");
    return "Sukses Data Berhasil Disimpan";
    
  } catch (e) { 
      return (e.message.includes("lock")) ? "Error: Sistem sedang memproses data user lain. Silakan coba lagi." : "Error: " + e.message; 
  } finally {
      lock.releaseLock(); 
  }
}

function updateLupaPresensi(form, fileData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); 

    var baris = parseInt(form.recId);
    var targetNip = form.nip_asn || form.nip_lama; 
    var tglSimpan = form.tanggal; 
    var tglNorm = normalizeToYMD(tglSimpan);
    var tahunCek = parseInt(tglNorm.substring(0, 4), 10);
    if (isNaN(tahunCek) || tahunCek < 2020) {
      return "Gagal: Tahun presensi tidak valid (minimal tahun 2020).";
    }

    var err = cekBentrokLupa(targetNip, tglSimpan, form.jenis, baris);
    if (err) return err;
 
    var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);
    
    var rangeLama = sheet.getRange(baris, 1, 1, 17); 
    var valLama = rangeLama.getValues()[0];
    
    // VALIDASI KEAMANAN: Cegah sekolah mengedit data sekolah lain
    var isAdmin = form.isAdmin === true || form.role === 'admin';
    if (!isAdmin) {
      var npsnLama = String(valLama[16] || "").trim();
      var userNpsn = String(form.npsn || "").trim();
      if (userNpsn !== "" && npsnLama !== "" && npsnLama !== userNpsn) {
        return "Gagal: Anda tidak memiliki akses untuk mengubah data dari sekolah lain.";
      }
    }
    
    var finalUrl = valLama[9]; 
    
    var targetFolder = getFolderTahunBulan(KONFIG_LUPA.FOLDER_ID, tglSimpan);
    var fileNameBaru = targetNip + " - " + tglSimpan + " - " + form.jenis + ".pdf";

    if (fileData && fileData.data) {
       var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), fileData.mimeType, fileNameBaru);
       var newFile = targetFolder.createFile(blob);
       newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
       finalUrl = newFile.getUrl();
    } else {
       var tglLamaSheet = String(valLama[3]).replace(/'/g, "");
       if (tglSimpan !== tglLamaSheet || form.jenis !== valLama[5]) {
           try { 
             var idFile = finalUrl.match(/[-\w]{25,}/);
             if(idFile) {
                 var fileDrive = DriveApp.getFileById(idFile[0]);
                 fileDrive.setName(fileNameBaru);
                 if (tglSimpan !== tglLamaSheet) fileDrive.moveTo(targetFolder);
             }
           } catch(e) {}
       }
    }

    var jamSimpan = form.waktu; 
    if (jamSimpan && jamSimpan.includes(":")) {
       var jamParts = jamSimpan.split(":");
       jamSimpan = String(jamParts[0]).padStart(2, '0') + ":" + String(jamParts[1]).padStart(2, '0');
    }

    sheet.getRange(baris, 4).setValue("'" + tglSimpan);      
    sheet.getRange(baris, 5).setValue("'" + jamSimpan);      
    sheet.getRange(baris, 6).setValue(form.jenis);   
    sheet.getRange(baris, 7).setValue("'" + form.komulatif); 
    sheet.getRange(baris, 10).setValue(finalUrl);    
    
    sheet.getRange(baris, 11).setValue("Diproses"); 
    sheet.getRange(baris, 14).setValue("");         
    sheet.getRange(baris, 15).setValue("");         
    sheet.getRange(baris, 16).setValue("");         

    sheet.getRange(baris, 12).setValue(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss"));        
    sheet.getRange(baris, 13).setValue(form.user_login);
    sheet.getRange(baris, 17).setValue(form.npsn); 

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("lupa", "", "");
    return "Sukses Data Berhasil Diupdate";
  } catch(e) { 
      return (e.message.includes("lock")) ? "Error: Sistem sedang sibuk. Silakan coba lagi." : "Error: " + e.message; 
  } finally { lock.releaseLock(); }
}

function hapusLupaPresensi(dataKirim) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheetMain = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);

    var rowIdx = parseInt(dataKirim.recId);
    if (isNaN(rowIdx)) throw new Error("ID Baris tidak valid.");

    var now = new Date();
    var validCode = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyyMMdd");
    if(String(dataKirim.kode).trim() !== validCode) throw new Error("KODE_SALAH"); 

    // VALIDASI KEAMANAN: Cegah sekolah menghapus data sekolah lain
    var isAdmin = dataKirim.isAdmin === true || dataKirim.role === 'admin';
    if (!isAdmin) {
      var valLama = sheetMain.getRange(rowIdx, 1, 1, 17).getValues()[0];
      var npsnLama = String(valLama[16] || "").trim();
      var userNpsn = String(dataKirim.npsn || "").trim();
      if (userNpsn !== "" && npsnLama !== "" && npsnLama !== userNpsn) {
        throw new Error("Anda tidak memiliki akses untuk menghapus data dari sekolah lain.");
      }
    }

    var fileUrl = sheetMain.getRange(rowIdx, 10).getValue(); 
    
    // VAKSIN ERROR FILE: Dipisahkan agar jika file hilang, baris excel tetap dihapus
    if (fileUrl && String(fileUrl).includes("drive")) {
        try {
            var fid = fileUrl.match(/[-\w]{25,}/);
            if(fid) DriveApp.getFileById(fid[0]).setTrashed(true); 
        } catch(e) { 
            console.log("Abaikan: Gagal hapus file drive, mungkin sudah terhapus. " + e.message); 
        }
    }

    sheetMain.deleteRow(rowIdx);
    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("lupa", "", "");
    return "Sukses";

  } catch (e) {
    if(e.message === "KODE_SALAH") return "KODE_SALAH";
    return (e.message.includes("lock")) ? "Sistem sibuk, coba lagi." : "Error Server: " + e.message;
  } finally { lock.releaseLock(); }
}

function verifikasiLupaPresensi(form) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);
    
    var baris = parseInt(form.recId);
    if (isNaN(baris) || baris < 2) throw new Error("ID Baris tidak valid.");

    sheet.getRange(baris, 11).setValue(form.status);
    var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd-MM-yyyy HH:mm:ss");
    sheet.getRange(baris, 14).setValue(now);
    sheet.getRange(baris, 15).setValue(form.user_verif);
    sheet.getRange(baris, 16).setValue(form.keterangan);

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("lupa", "", "");
    return "Sukses";
  } catch (e) {
    return (e.message.includes("lock")) ? "Sistem sibuk, coba lagi." : "Gagal Verifikasi: " + e.message;
  } finally { lock.releaseLock(); }
}

/* ======================================================================
   SULTAN NOTIFIKASI ENGINE (LUPA PRESENSI)
   ====================================================================== */
function getNotifikasiLupa(role, unit) {
  try {
    var raw = getDaftarLupaPresensi();
    var semuaData = JSON.parse(raw);
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var notifList = [];
    var unreadCount = 0;
    
    semuaData.forEach(function(row) {
        var status = String(row.status || "").trim();
        var sLower = status.toLowerCase();
        var isDiproses = (sLower === "diproses" || sLower === "");
        var isTarget = false;
        
        if (isAdmin) {
            isTarget = isDiproses;
        } else {
            // User mendapat notifikasi jika status sudah berubah (Sudah di-verval)
            isTarget = (String(row.unit).trim().toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
        }
        
        if (isTarget) {
            var isRead = false;
            var readByList = String(row.readBy || "").split(",");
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
                    rowId: row.rowBaris,
                    source: "LUPA",
                    nama: row.nama,
                    unit: row.unit,
                    status: status || "Diproses",
                    waktu: row.tglVerif && !isDiproses ? row.tglVerif : (row.tglEdit && isDiproses ? row.tglEdit : row.tglKirim),
                    isRead: isRead,
                    kriteria: row.tanggal + " " + row.jam + " " + row.jenis
                });
            }
        }
    });
    
    // Urutkan (Paling baru dulu, prioritaskan belum dibaca)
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

function tandaiNotifLupaDibaca(rowId, role) {
  try {
    var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);
    var rIdx = parseInt(rowId);
    if (isNaN(rIdx)) return false;
    
    var currentReadBy = String(sheet.getRange(rIdx, 18).getDisplayValue() || "").trim();
    var readMark = (role === "Admin") ? "Admin" : "User";
    
    if (currentReadBy === "") {
        sheet.getRange(rIdx, 18).setValue(readMark);
    } else {
        var list = currentReadBy.split(",");
        if (list.indexOf(readMark) === -1) {
            list.push(readMark);
            sheet.getRange(rIdx, 18).setValue(list.join(","));
        }
    }
    return true;
  } catch (e) { return false; }
}

function tandaiSemuaNotifLupaDibaca(role, unit) {
  try {
    var sheet = getLupaSheet_(KONFIG_LUPA.SHEET_NAMA);
    var data = sheet.getDataRange().getDisplayValues();
    
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var readMark = isAdmin ? "Admin" : "User";
    
    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var status = String(row[10] || "").trim();
        var isDiproses = (status === "Diproses" || status === "");
        var unitRow = String(row[0] || "").trim().toUpperCase();
        var isTarget = false;
        
        if (isAdmin) {
            isTarget = isDiproses;
        } else {
            isTarget = (unitRow === String(unit).trim().toUpperCase() && !isDiproses);
        }
        
        var currentReadBy = String(row[17] || "").trim();
        if (isTarget && currentReadBy.indexOf(readMark) === -1) {
            var newVal = currentReadBy === "" ? readMark : currentReadBy + "," + readMark;
            sheet.getRange(i + 1, 18).setValue(newVal);
        }
    }
    return true;
  } catch (e) { return false; }
}

/* ======================================================================
   HELPER UTILITIES (FUNGSI PENDUKUNG WAJIB)
   ====================================================================== */
function normalizeToYMD(val) {
  if (!val) return "";
  if (val instanceof Date) return Utilities.formatDate(val, Session.getScriptTimeZone(), "yyyy-MM-dd");
  var s = String(val).replace(/'/g, "").trim();
  if (s.match(/^\d{4}-\d{2}-\d{2}$/)) return s;
  var parts = s.split(/[-/]/); 
  if (parts.length === 3 && parts[0].length <= 2 && parts[2].length === 4) {
      return parts[2] + "-" + parts[1].padStart(2, '0') + "-" + parts[0].padStart(2, '0');
  }
  return s; 
}

function getFolderTahunBulan(parentId, strTgl) {
  try {
      var parts = strTgl.split("-");
      var year = (parts[0].length === 4) ? parts[0] : parts[2]; 
      var monthIdx = parseInt(parts[1], 10) - 1; 
      var arrBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      var monthName = arrBulan[monthIdx] || "Unknown";
      
      var parentFolder = DriveApp.getFolderById(parentId);
      var yearFolder = (parentFolder.getFoldersByName(year).hasNext()) ? parentFolder.getFoldersByName(year).next() : parentFolder.createFolder(year);
      var targetFolder = (yearFolder.getFoldersByName(monthName).hasNext()) ? yearFolder.getFoldersByName(monthName).next() : yearFolder.createFolder(monthName);
      
      return targetFolder;
  } catch(e) { throw new Error("Gagal Akses Folder Drive! Detail: " + e.message); }
}