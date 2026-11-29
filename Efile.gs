/* ======================================================================
   MODUL: E-FILE (ARSIP DIGITAL ELEKTRONIK)
   ====================================================================== */

const KONFIG_EFILE = {
  DB_KEY: "EFILE_DB",
  get FOLDER_ID() { return FOLDER_CONFIG.EFILE_DOCS; }
};

function getEfileSheet_(sheetName) {
  if (typeof USE_CENTRAL_LAYANAN_DB !== "undefined" && USE_CENTRAL_LAYANAN_DB) {
    if (sheetName === "Database_Efile") {
      var central = getLayananCentralSheet("tbl_efile");
      if (central) return central;
    }
  }
  return getSheet(KONFIG_EFILE.DB_KEY, sheetName);
}

function migrasiStrukturFolderEfile() {
  var sheet = getEfileSheet_("Database_Efile");
  if (!sheet) return "Sheet Database_Efile tidak ditemukan.";
  
  var data = sheet.getDataRange().getValues();
  var pFolder = DriveApp.getFolderById(KONFIG_EFILE.FOLDER_ID);
  var count = 0;
  
  for (var i = 1; i < data.length; i++) {
    var idPtk = String(data[i][0]).trim();
    var namaKategori = String(data[i][3]).trim() || "Berkas";
    var tahun = String(data[i][4]).trim() || "Umum";
    var urlDrive = String(data[i][6]).trim();
    
    if (!urlDrive || !urlDrive.includes("drive.google.com")) continue;
    
    try {
      var match = urlDrive.match(/\/d\/([a-zA-Z0-9_-]+)/) || urlDrive.match(/id=([a-zA-Z0-9_-]+)/);
      if (!match || !match[1]) continue;
      var fileId = match[1];
      var file = DriveApp.getFileById(fileId);
      
      // Folder: Kategori berkas - Tahun
      var folderKatName = namaKategori + " - " + tahun;
      var idFolderKat = pFolder.getFoldersByName(folderKatName);
      var fKat = idFolderKat.hasNext() ? idFolderKat.next() : pFolder.createFolder(folderKatName);
      
      // Subfolder: Nama Sekolah
      var unitName = getUnitNameByPtkId(idPtk);
      var idFolderUnit = fKat.getFoldersByName(unitName);
      var fUnit = idFolderUnit.hasNext() ? idFolderUnit.next() : fKat.createFolder(unitName);
      
      // Check if file is already in the target subfolder
      var parents = file.getParents();
      var alreadyMoved = false;
      while (parents.hasNext()) {
        var p = parents.next();
        if (p.getId() === fUnit.getId()) {
          alreadyMoved = true;
          break;
        }
      }
      
      if (!alreadyMoved) {
        file.moveTo(fUnit);
        count++;
      }
    } catch(e) {
      Logger.log("Gagal memindahkan file baris ke-" + (i+1) + ": " + e.message);
    }
  }
  
  // Cleanup empty PTK folders
  try {
    var folders = pFolder.getFolders();
    while (folders.hasNext()) {
      var folder = folders.next();
      var folderName = folder.getName();
      if (!folderName.includes(" - ")) {
        if (!folder.getFiles().hasNext() && !folder.getFolders().hasNext()) {
          folder.setTrashed(true);
        }
      }
    }
  } catch(e) {
    Logger.log("Gagal merapikan folder lama: " + e.message);
  }
  
  return "Migrasi selesai. Berhasil memindahkan " + count + " file ke struktur folder baru.";
}

function perbaikiKategoriBpe() {
  try {
    var dbKey = KONFIG_EFILE.DB_KEY;
    
    // 1. Perbaiki di Master_Kategori_Efile
    var shKat = getSheet(dbKey, "Master_Kategori_Efile");
    if (shKat) {
      var dataKat = shKat.getDataRange().getValues();
      for (var i = 1; i < dataKat.length; i++) {
        if (String(dataKat[i][0]).trim().toUpperCase() === "K17") {
          shKat.getRange(i + 1, 2).setValue("Bukti Penerimaan Elektronik");
          Logger.log("Berhasil mengubah K17 di Master_Kategori_Efile menjadi Bukti Penerimaan Elektronik");
        }
      }
    }
    
    // 2. Perbaiki di Database_Efile
    var shEfile = getSheet(dbKey, "Database_Efile");
    var count = 0;
    if (shEfile) {
      var dataEfile = shEfile.getDataRange().getValues();
      for (var j = 1; j < dataEfile.length; j++) {
        if (String(dataEfile[j][2]).trim().toUpperCase() === "K17") {
          shEfile.getRange(j + 1, 4).setValue("Bukti Penerimaan Elektronik"); // Kolom 4 (D) adalah nama_kategori
          count++;
        }
      }
      Logger.log("Berhasil memperbarui " + count + " baris transaksi di Database_Efile");
    }
    
    // Invalidate Cache
    invalidateEfileDashboardCache();
    
    return "Perubahan selesai. Kategori K17 berhasil diubah menjadi 'Bukti Penerimaan Elektronik' di master dan " + count + " data transaksi.";
  } catch(e) {
    return "Gagal melakukan pembaruan: " + e.message;
  }
}

/**
 * Shared Helper: Mengambil daftar PTK/Pegawai secara real-time dari master GTK
 * (PTK_DB & PTK_PAUD_DB) untuk sinkronisasi 100% dengan Administrasi PTK.
 */
function efileGetSharedDaftarPtk(npsnFilter) {
  var sheets = [
    { dbKey: "PTK_DB",      sheetName: "Master Data GTK",      jenjang: "SD",   namaCol: 6, namaNoGelarCol: 4, nipCol: 7,  statusCol: 19, tugasCol: 25, colCount: 26, nikCol: 10 },
    { dbKey: "PTK_PAUD_DB", sheetName: "Master Data GTK PAUD", jenjang: "PAUD", namaCol: 7, namaNoGelarCol: 5, nipCol: 8,  statusCol: 20, tugasCol: -1, colCount: 26, nikCol: 11 },
    { dbKey: "PTK_DB",      sheetName: "Master Data GTK SDS",  jenjang: "SDS",  namaCol: 6, namaNoGelarCol: 4, nipCol: 7,  statusCol: 19, tugasCol: 20, colCount: 26, nikCol: 10 }
  ];
  var result = [];
  var targetNpsn = String(npsnFilter || "").trim().toUpperCase();
  var filterIsNpsn = /^[0-9]+$/.test(targetNpsn);
 
  sheets.forEach(function(s) {
    try {
      var sheet = getSheet(s.dbKey, s.sheetName);
      if (!sheet) return;
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return;
      var maxCol = sheet.getLastColumn();
      var readCol = Math.min(maxCol, s.colCount);
      var data = sheet.getRange(2, 1, lastRow - 1, readCol).getDisplayValues();
      data.forEach(function(row) {
        if (!row[0]) return;
        var rNpsn = String(row[1] || "").trim().toUpperCase();
        var rUnit = String(row[2] || "").trim().toUpperCase();
        if (targetNpsn && targetNpsn !== "SEMUA") {
          var matchNpsn = (rNpsn === targetNpsn);
          var matchUnit = (!filterIsNpsn && rUnit === targetNpsn);
          if (!matchNpsn && !matchUnit) return;
        }
        var namaLengkap = String(row[s.namaCol] || "").trim();
        var namaNoGelar = (s.namaNoGelarCol !== -1 && s.namaNoGelarCol < readCol) ? String(row[s.namaNoGelarCol] || "").trim() : "";
        var namaBersih = namaNoGelar || namaLengkap;
        var nip  = String(row[s.nipCol]  || "").trim();
        var nik  = s.nikCol !== undefined ? String(row[s.nikCol] || "").trim().replace(/'/g, "") : "";
        if (!namaLengkap && !namaBersih) return;
        result.push({
          id_ptk:     String(row[0]).trim(),
          npsn:       rNpsn,
          unit:       String(row[2] || "").trim(),
          nama:       namaBersih,
          nama_no_gelar: namaBersih,
          nama_lengkap: namaLengkap || namaBersih,
          nip:        nip,
          nik:        nik,
          jenjang:    s.jenjang,
          status:     String(row[s.statusCol] || "").trim(),
          tugas:      (s.tugasCol !== -1 && s.tugasCol < readCol) ? String(row[s.tugasCol] || "").trim() : ""
        });
      });
    } catch(sheetErr) {
      Logger.log("efileGetSharedDaftarPtk skip sheet [" + s.sheetName + "]: " + sheetErr.message);
    }
  });
  return result;
}

function getEfileMasterData(npsnFilter) {
  try {
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var resKat = [];
    for(var i=1; i<dataKat.length; i++) {
        if(String(dataKat[i][0]).trim() !== "") {
            // Hanya tampilkan kategori yang aktif (kolom G = TRUE atau kosong = default aktif)
            var isAktif = String(dataKat[i][6] || "TRUE").trim().toUpperCase() !== "FALSE";
            if (!isAktif) continue;
            resKat.push({ 
                idKat: dataKat[i][0], namaKat: dataKat[i][1], parent: dataKat[i][2],
                format: dataKat[i][3] ? String(dataKat[i][3]).trim().toUpperCase() : "PDF",
                jenisPeriode: dataKat[i][4] ? String(dataKat[i][4]).trim().toUpperCase() : "",
                statusPegawaiWajib: dataKat[i][5] ? String(dataKat[i][5]).trim() : "",
                keterangan: dataKat[i][7] ? String(dataKat[i][7]).trim() : "",
                ukuran_max: dataKat[i][9] ? parseInt(dataKat[i][9]) || 1 : 1,
                klasifikasi_jenjang: dataKat[i][10] || "",
                klasifikasi_kepeg: dataKat[i][11] || "",
                klasifikasi_tugas: dataKat[i][12] || ""
            });
        }
    }
    
    var resPtk = efileGetSharedDaftarPtk(npsnFilter);
    return JSON.stringify({ success: true, kategori: resKat, ptk: resPtk });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function getEfileData(npsnFilter) {
  try {
    // 1. Ambil seluruh data PTK secara real-time dari master GTK
    var ptkList = efileGetSharedDaftarPtk("SEMUA");
    var ptkMap = {};
    ptkList.forEach(function(p) {
        var info = {
            npsn: p.npsn,
            unit: p.unit,
            status: p.status,
            nama: p.nama,
            nip: p.nip,
            nik: p.nik
        };
        ptkMap[p.id_ptk] = info;
        if (p.nip) ptkMap[p.nip] = info; // Fallback mapping NIP
        if (p.nik) ptkMap[p.nik] = info; // Fallback mapping NIK
        if (p.nama) ptkMap[p.nama.toUpperCase()] = info; // Fallback mapping nama
    });

    // Fallback cadangan dari Database_PTK lokal lama untuk ID lama
    try {
        var shPtkLama = getSheet(KONFIG_EFILE.DB_KEY, "Database_PTK");
        if (shPtkLama) {
            var dataPtkLama = shPtkLama.getDataRange().getDisplayValues();
            for (var j = 1; j < dataPtkLama.length; j++) {
                var idLama = String(dataPtkLama[j][0]).trim();
                if (idLama && !ptkMap[idLama]) {
                    ptkMap[idLama] = {
                        npsn: dataPtkLama[j][4],
                        unit: dataPtkLama[j][5],
                        status: dataPtkLama[j][2],
                        nama: dataPtkLama[j][1],
                        nip: dataPtkLama[j][3]
                    };
                }
            }
        }
    } catch(e) {}
    
    // 2. Load Database_Efile
    var sheet = getEfileSheet_("Database_Efile");
    if(!sheet) return JSON.stringify({ success: false, message: "Sheet Database_Efile tidak ditemukan." });
    
    // Pastikan skema Database_Efile memiliki 22 kolom (A-V)
    efilePastikanSkemaDatabaseEfile(sheet);
    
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
      id_ptk: findCol(["id_ptk", "id ptk", "id_pegawai"], 0),
      nama: findCol(["nama_pegawai", "nama ptk", "nama"], 1),
      id_kategori: findCol(["id_kategori", "id kategori", "kategori_id"], 2),
      nama_kategori: findCol(["nama_kategori", "nama kategori", "kategori"], 3),
      tahun: findCol(["tahun", "tahun ajaran"], 4),
      file_name: findCol(["file_name", "nama file", "file"], 5),
      url: findCol(["url", "file_url", "link"], 6),
      status: findCol(["status", "status_verifikasi"], 7),
      catatan: findCol(["catatan", "keterangan"], 8),
      tgl_upload: findCol(["tgl_upload", "tanggal upload", "tgl_kirim"], 9),
      uploader: findCol(["uploader", "pengunggah"], 10),
      npsn: findCol(["npsn", "unit_npsn"], 11),
      tgl_verif: findCol(["tgl_verif", "tanggal verifikasi"], 12),
      verifikator: findCol(["verifikator", "user_verif"], 13),
      periode: findCol(["periode", "semester"], 14),
      tgl_edit: findCol(["tgl_edit", "tanggal edit"], 15),
      user_edit: findCol(["user_edit", "pengedit"], 16),
      survey_scanner: findCol(["survey_scanner", "survey"], 17),
      sub_periode: findCol(["sub_periode", "sub periode"], 18),
      tmt_tanggal: findCol(["tmt_tanggal", "tmt", "tanggal"], 19),
      nama_sub_item: findCol(["nama_sub_item", "nama diklat", "sub item"], 20),
      nilai_jp: findCol(["nilai_jp", "jp", "jam pelajaran"], 21)
    };

    var result = [];
    var targetNpsn = String(npsnFilter || "").trim().toUpperCase();
    
    for(var i=1; i<data.length; i++) {
        var idPtkEfile = String(data[i][colMap.id_ptk] || "").trim();
        var ptkInfo = ptkMap[idPtkEfile];
        
        // Filter NPSN dengan fallback komprehensif
        var rNpsn = ptkInfo ? String(ptkInfo.npsn || "").trim().toUpperCase() : "";
        var rUnit = ptkInfo ? String(ptkInfo.unit || "").trim().toUpperCase() : "";
        
        // Ambil data NPSN langsung dari Database_Efile sebagai fallback
        var dbNpsn = String(data[i][colMap.npsn] || "").trim().toUpperCase();
        
        // Pencocokan:
        var matchesFilter = false;
        if (targetNpsn === "" || targetNpsn === "SEMUA") {
            matchesFilter = true;
        } else {
            // Cek apakah target filter cocok dengan NPSN (master GTK), Unit (master GTK), atau NPSN/Unit yang tertulis di Database_Efile
            if (rNpsn === targetNpsn || rUnit === targetNpsn || dbNpsn === targetNpsn) {
                matchesFilter = true;
            }
        }
        
        if (matchesFilter) {
            result.push({
                rowId: i + 1, 
                id_ptk: idPtkEfile, 
                nama: ptkInfo ? ptkInfo.nama : String(data[i][colMap.nama] || "Pegawai Non-GTK").trim(), 
                id_kategori: data[i][colMap.id_kategori] || "", 
                nama_kategori: data[i][colMap.nama_kategori] || "",
                tahun: data[i][colMap.tahun] || "", 
                file_name: data[i][colMap.file_name] || "", 
                url: data[i][colMap.url] || "", 
                status: data[i][colMap.status] || "", 
                catatan: data[i][colMap.catatan] || "",
                tgl_upload: data[i][colMap.tgl_upload] || "", 
                uploader: data[i][colMap.uploader] || "", 
                nip: ptkInfo ? ptkInfo.nip : "",
                npsn: ptkInfo ? ptkInfo.npsn : "", 
                unit: ptkInfo ? ptkInfo.unit : "", 
                statusPegawai: ptkInfo ? ptkInfo.status : "", 
                tgl_verif: data[i][colMap.tgl_verif] || "-", 
                verifikator: data[i][colMap.verifikator] || "-",
                periode: data[i][colMap.periode] || "-",
                tgl_edit: data[i][colMap.tgl_edit] || "-",
                user_edit: data[i][colMap.user_edit] || "-",
                survey_scanner: data[i][colMap.survey_scanner] || "",
                sub_periode: data[i][colMap.sub_periode] || "",
                tmt_tanggal: data[i][colMap.tmt_tanggal] || "",
                nama_sub_item: data[i][colMap.nama_sub_item] || "",
                nilai_jp: data[i][colMap.nilai_jp] || ""
            });
        }
    }
    // Pengurutan berbasis Last Activity (Tanggal Unggah, Verifikasi, atau Edit yang paling baru)
    result.sort(function(a, b) {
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
          
          var d = new Date(year, month, day, hours, minutes, seconds);
          return d.getTime() || 0;
        } catch(e) {
          return 0;
        }
      }

      var actA = Math.max(parseDateTime(a.tgl_upload), parseDateTime(a.tgl_edit), parseDateTime(a.tgl_verif));
      var actB = Math.max(parseDateTime(b.tgl_upload), parseDateTime(b.tgl_edit), parseDateTime(b.tgl_verif));
      
      // Jika timestamp aktivitas sama, gunakan fallback ke rowId (baris fisik)
      if (actB === actA) {
        return b.rowId - a.rowId;
      }
      return actB - actA;
    });

    return JSON.stringify({ success: true, data: result });
  } catch(e) { 
    Logger.log("Error pada getEfileData: " + e.toString() + "\n" + (e.stack || ""));
    return JSON.stringify({ success: false, message: e.message }); 
  }
}

/**
 * Memastikan skema Database_Efile memiliki kolom hingga Kolom V (22 kolom).
 * Jika belum, menambahkan header: sub_periode, tmt_tanggal, nama_sub_item, nilai_jp
 */
function efilePastikanSkemaDatabaseEfile(sheet) {
  try {
    if (!sheet) return;
    var maxCol = sheet.getLastColumn();
    if (maxCol < 22) {
      // Pastikan ada header sampai kolom 18 dulu jika sheet baru
      if (maxCol < 18) {
        var baseHeaders = [["id_ptk", "nama_ptk", "id_kategori", "nama_kategori", "tahun", "nama_file", "url", "status", "catatan", "tgl_upload", "uploader", "npsn", "tgl_verif", "verifikator", "periode", "tgl_edit", "user_edit", "survey_scanner"]];
        sheet.getRange(1, 1, 1, 18).setValues(baseHeaders);
      }
      // Tambah kolom 19 s/d 22
      var newHeaders = [["sub_periode", "tmt_tanggal", "nama_sub_item", "nilai_jp"]];
      sheet.getRange(1, 19, 1, 4).setValues(newHeaders);
      SpreadsheetApp.flush();
    }
  } catch(e) {
    Logger.log("Gagal verifikasi skema Database_Efile: " + e.message);
  }
}

/**
 * Parser helper untuk mengekstrak string periode gabungan menjadi nilai atomik
 */
function efileParsePeriodeItem(perStr, katName) {
  var res = { sub_periode: "", tmt_tanggal: "", nama_sub_item: "", nilai_jp: "" };
  if (!perStr || perStr === "-" || perStr === "PERMANEN") {
    if (perStr === "PERMANEN") res.sub_periode = "PERMANEN";
    return res;
  }

  // Helper normalisasi tanggal jika berupa Date object atau string format panjang
  function normalisasiTgl(t) {
    if (!t) return "";
    if (Object.prototype.toString.call(t) === '[object Date]') {
      return Utilities.formatDate(t, "Asia/Jakarta", "yyyy-MM-dd");
    }
    var str = String(t).trim();
    if (str.includes("GMT") || str.includes("T00:00:00")) {
      try {
        var dObj = new Date(str);
        if (!isNaN(dObj.getTime())) {
          return Utilities.formatDate(dObj, "Asia/Jakarta", "yyyy-MM-dd");
        }
      } catch(e) {}
    }
    return str;
  }

  // DIKLAT: format "YYYY-MM-DD | Nama Diklat | JP"
  if (String(perStr).includes("|")) {
    var parts = String(perStr).split("|").map(function(s) { return s.trim(); });
    // Cek apakah format diklat (3 bagian dengan JP angka di ujung)
    if (parts.length >= 3 && /^\d+$/.test(parts[2])) {
      res.tmt_tanggal = normalisasiTgl(parts[0]);
      res.nama_sub_item = parts[1];
      res.nilai_jp = parts[2];
      res.sub_periode = parts[2] + " JP";
    } else if (parts.length === 2) {
      // Pola: Sub Periode | TMT (SK_PPPK, SK_KP, SK_JF) ATAU Tingkat | Tahun Lulus (IJAZAH)
      res.sub_periode = parts[0];
      res.tmt_tanggal = normalisasiTgl(parts[1]);
    }
  } else {
    var norm = normalisasiTgl(perStr);
    if (/^\d{4}-\d{2}-\d{2}$/.test(norm) || String(perStr).includes("GMT")) {
      // TMT tunggal
      res.tmt_tanggal = norm;
    } else {
      // SKP / Triwulan / Periode Bulan
      res.sub_periode = String(perStr).trim();
    }
  }
  return res;
}

/**
 * Skrip utility satu kali jalan untuk migrasi dan memecah (backfill) data lama
 * di kolom O (periode) ke kolom S (sub_periode), T (tmt_tanggal), U (nama_sub_item), V (nilai_jp)
 */
function migrasiDanBackfillKolomEfile() {
  var sheet = getEfileSheet_("Database_Efile");
  if (!sheet) return "Sheet Database_Efile tidak ditemukan.";

  efilePastikanSkemaDatabaseEfile(sheet);
  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return "Tidak ada data untuk di-backfill.";

  var updateCount = 0;
  for (var i = 1; i < data.length; i++) {
    var rawPeriode = String(data[i][14] || "").trim(); // Kolom O (index 14)
    var namaKat = String(data[i][3] || "").toUpperCase(); // Kolom D
    
    // Cek apakah kolom S s/d V belum terisi atau terisi string GMT panjang
    var curSub = String(data[i][18] || "").trim();
    var curTmt = String(data[i][19] || "").trim();
    var curNama = String(data[i][20] || "").trim();
    var curJp = String(data[i][21] || "").trim();

    var perluUpdate = (!curSub && !curTmt && !curNama && !curJp && rawPeriode && rawPeriode !== "-") ||
                      (curSub.includes("GMT") || curTmt.includes("GMT") || curSub.includes("00:00:00"));

    if (perluUpdate) {
      var parsed = efileParsePeriodeItem(rawPeriode, namaKat);
      sheet.getRange(i + 1, 19, 1, 4).setValues([[parsed.sub_periode, parsed.tmt_tanggal, parsed.nama_sub_item, parsed.nilai_jp]]);
      updateCount++;
    }
  }
  SpreadsheetApp.flush();
  return "Berhasil melakukan backfill data e-file sebanyak " + updateCount + " baris.";
}

function simpanEfileBatch(batchData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getEfileSheet_("Database_Efile");
    efilePastikanSkemaDatabaseEfile(sheet);
    var now = Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");
    var pFolder = DriveApp.getFolderById(KONFIG_EFILE.FOLDER_ID);
    var rowsToAppend = [];
    var laporan = [];
    var berhasilCount = 0;
    var skipCount = 0;

    for (var i = 0; i < batchData.length; i++) {
      var item = batchData[i];
      var periodeItem = String(item.periode || "-").trim();

      // ============================================================
      // PROTEKSI DUPLIKAT: Cek sebelum upload
      // ============================================================
      var duplikat = efileCheckDuplikat(sheet, item.id_ptk, item.id_kategori, item.tahun, periodeItem);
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
        var folderKatName = (item.nama_kategori || "Berkas") + " - " + (item.tahun || "Umum");
        var idFolderKat = pFolder.getFoldersByName(folderKatName);
        var fKat = idFolderKat.hasNext() ? idFolderKat.next() : pFolder.createFolder(folderKatName);
        var unitName = getUnitNameByPtkId(item.id_ptk);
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

      // Ekstraksi nilai atomik jika belum dikirim terpisah
      var subPeriode = String(item.sub_periode || "").trim();
      var tmtTanggal = String(item.tmt_tanggal || "").trim();
      var namaSubItem = String(item.nama_sub_item || "").trim();
      var nilaiJp = String(item.nilai_jp || "").trim();

      if (!subPeriode && !tmtTanggal && !namaSubItem && !nilaiJp && periodeItem && periodeItem !== "-") {
        var parsed = efileParsePeriodeItem(periodeItem, item.nama_kategori);
        subPeriode = parsed.sub_periode;
        tmtTanggal = parsed.tmt_tanggal;
        namaSubItem = parsed.nama_sub_item;
        nilaiJp = parsed.nilai_jp;
      }

      // Kolom A-R (18 kolom) + S-V (4 kolom atomik baru) = 22 kolom
      rowsToAppend.push([
        item.id_ptk, item.nama_ptk, item.id_kategori, item.nama_kategori,
        item.tahun, item.nama_file, fileUrl, "Diproses", "", "'" + now,
        item.user_login, item.npsn, "", "", periodeItem, "", "",
        item.survey_scanner || "",
        subPeriode, tmtTanggal, namaSubItem, nilaiJp
      ]);
      laporan.push({ nama_kategori: item.nama_kategori, tahun: item.tahun, periode: periodeItem, result: "OK", alasan: "" });
      berhasilCount++;
    }

    if (rowsToAppend.length > 0) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, rowsToAppend[0].length).setValues(rowsToAppend);
    }
    SpreadsheetApp.flush();

    try {
      var uniqueNpsns = {};
      batchData.forEach(function(item) { if (item.npsn) uniqueNpsns[item.npsn] = true; });
      Object.keys(uniqueNpsns).forEach(function(npsn) { onEfileDataChange(npsn); });
    } catch(err) {}

    var msg;
    if (berhasilCount > 0 && skipCount === 0) {
      msg = berhasilCount + " berkas berhasil diunggah.";
    } else if (berhasilCount > 0 && skipCount > 0) {
      msg = berhasilCount + " berkas berhasil, " + skipCount + " dilewati.";
    } else {
      msg = "Tidak ada berkas yang berhasil diunggah. " + skipCount + " berkas dilewati.";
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

function verifikasiEfileData(rowId, status, catatan, adminName, idPtk) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getEfileSheet_("Database_Efile"); var r = parseInt(rowId);

    // ============================================================
    // VALIDASI FINGERPRINT: Cek apakah kolom A (id_ptk) di baris r
    // cocok dengan idPtk yang dikirim dari client.
    // Jika tidak cocok → rowId sudah bergeser (misalnya karena ada
    // penghapusan baris sebelumnya), tolak operasi dan minta refresh.
    // ============================================================
    if (idPtk) {
      var rowIdPtk = String(sheet.getRange(r, 1).getDisplayValue() || "").trim();
      if (rowIdPtk !== String(idPtk).trim()) {
        Logger.log("[EFILE VERIF MISMATCH] rowId=" + r + " id_ptk_di_sheet=" + rowIdPtk + " id_ptk_client=" + idPtk + " → DITOLAK");
        return JSON.stringify({ success: false, message: "Verifikasi dibatalkan: data telah bergeser. Silakan refresh halaman (F5) dan ulangi verifikasi." });
      }
    }
    // ============================================================

    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");

    // Baca NPSN dari kolom L (kolom ke-12) untuk invalidate cache notif
    var npsn = "";
    try { npsn = String(sheet.getRange(r, 12).getDisplayValue() || "").trim(); } catch(err2) {}

    // Tulis data secara berkelompok (batch) untuk memotong latensi I/O Google Sheets secara drastis
    sheet.getRange(r, 8, 1, 2).setValues([[status, catatan]]);       // Kolom 8 (H) & 9 (I): Status & Catatan
    sheet.getRange(r, 13, 1, 2).setValues([[now, adminName]]);       // Kolom 13 (M) & 14 (N): Tgl Verif & Verifikator
    SpreadsheetApp.flush();

    try {
        onEfileDataChange(npsn);
    } catch(err) {}

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("efile", "", "");
    return JSON.stringify({ success: true, message: "Berkas berhasil di-" + status });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); } finally { 
    try { lock.releaseLock(); } catch(lockErr) {} 
  }
}

function hapusEfileData(rowId, securityCode, idPtk) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var d = new Date(); var kd = d.getFullYear()+""+String(d.getMonth()+1).padStart(2,'0')+""+String(d.getDate()).padStart(2,'0');
    if (String(securityCode).trim() !== kd) return JSON.stringify({ success: false, message: "Kode Keamanan Salah!" });
    var sheet = getEfileSheet_("Database_Efile"); var r = parseInt(rowId);

    // ============================================================
    // VALIDASI FINGERPRINT: Pastikan rowId benar-benar menunjuk
    // ke data milik idPtk yang dikirim dari client sebelum dihapus.
    // ============================================================
    if (idPtk) {
      var rowIdPtk = String(sheet.getRange(r, 1).getDisplayValue() || "").trim();
      if (rowIdPtk !== String(idPtk).trim()) {
        Logger.log("[EFILE HAPUS MISMATCH] rowId=" + r + " id_ptk_di_sheet=" + rowIdPtk + " id_ptk_client=" + idPtk + " → DIBATALKAN");
        return JSON.stringify({ success: false, message: "Hapus dibatalkan: data telah bergeser. Silakan refresh halaman (F5) dan coba lagi." });
      }
    }
    // ============================================================
    var npsn = "";
    try {
        npsn = sheet.getRange(r, 12).getDisplayValue();
    } catch(err) {}
    var urlDrive = sheet.getRange(r, 7).getValue();
    if(urlDrive && urlDrive.includes('drive.google.com')) {
        try { var match = urlDrive.match(/\/d\/([a-zA-Z0-9_-]+)/) || urlDrive.match(/id=([a-zA-Z0-9_-]+)/); if(match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true); } catch(ex){}
    }
    sheet.deleteRow(r); SpreadsheetApp.flush();
    
    if (npsn) {
        try { onEfileDataChange(npsn); } catch(err) {}
    }

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("efile", "", "");
    return JSON.stringify({ success: true, message: "Berkas berhasil dihapus permanen." });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); } finally { lock.releaseLock(); }
}

function perbaikiEfileData(payload, fileData) {
  var sheet = getEfileSheet_("Database_Efile"); 
  var r = parseInt(payload.rowId);
  var oldUrl = "";
  try { oldUrl = String(sheet.getRange(r, 7).getValue() || "").trim(); } catch(eUrl) {}
  var newFileUrl = oldUrl; 

  // ============================================================
  // 1. PROSES GOOGLE DRIVE (DIJALANKAN DULUAN DI LUAR LOCK)
  // Proses I/O Drive memakan waktu 5-15 detik, sehingga TIDAK BOLEH
  // menahan ScriptLock agar user lain tidak mengalami lock timeout.
  // ============================================================
  if (fileData && fileData.data) {
    if (oldUrl && oldUrl.includes('drive.google.com')) {
      try { 
        var match = oldUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || oldUrl.match(/id=([a-zA-Z0-9_-]+)/); 
        if (match && match[1]) DriveApp.getFileById(match[1]).setTrashed(true); 
      } catch(ex){} 
    }
    var pFolder = DriveApp.getFolderById(KONFIG_EFILE.FOLDER_ID);
    var namaKategori = "";
    try { namaKategori = sheet.getRange(r, 4).getValue() || "Berkas"; } catch(eKat) { namaKategori = "Berkas"; }
    
    // Folder: Kategori berkas - Tahun
    var folderKatName = namaKategori + " - " + (payload.tahun || "Umum");
    var idFolderKat = pFolder.getFoldersByName(folderKatName);
    var fKat = idFolderKat.hasNext() ? idFolderKat.next() : pFolder.createFolder(folderKatName);
    
    // Subfolder: Nama Sekolah (Unit Kerja)
    var unitName = getUnitNameByPtkId(payload.id_ptk);
    var idFolderUnit = fKat.getFoldersByName(unitName);
    var fUnit = idFolderUnit.hasNext() ? idFolderUnit.next() : fKat.createFolder(unitName);

    var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), fileData.mimeType, payload.nama_file);
    var file = fUnit.createFile(blob); 
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    newFileUrl = file.getUrl();
  }

  // ============================================================
  // 2. TULIS KE GOOGLE SHEETS DENGAN LOCK CEPAT (HANYA 1-2 DETIK)
  // ============================================================
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);

    // VALIDASI FINGERPRINT
    if (payload.id_ptk) {
      var rowIdPtk = String(sheet.getRange(r, 1).getDisplayValue() || "").trim();
      if (rowIdPtk !== String(payload.id_ptk).trim()) {
        Logger.log("[EFILE EDIT MISMATCH] rowId=" + r + " id_ptk_di_sheet=" + rowIdPtk + " id_ptk_client=" + payload.id_ptk + " → DIBATALKAN");
        return JSON.stringify({ success: false, message: "Penyimpanan dibatalkan: data telah bergeser. Silakan refresh halaman (F5) dan coba lagi." });
      }
    }

    var now = "'" + Utilities.formatDate(new Date(), "Asia/Jakarta", "dd-MM-yyyy HH:mm:ss");

    // Tulis nilai E-H (kolom 5-8): Tahun, Nama File, URL, Status
    sheet.getRange(r, 5, 1, 4).setValues([[payload.tahun, payload.nama_file, newFileUrl, "Diproses"]]);
    // Kolom 9 (I: Catatan), 13 (M: Tgl Verifikasi), 14 (N: Verifikator) sengaja DIPERTAHANKAN
    // agar admin dapat melihat catatan verifikasi sebelumnya saat memverifikasi ulang hasil perbaikan.
    // Tulis nilai O-Q (kolom 15-17): Periode, Tgl_Edit, User_Edit
    sheet.getRange(r, 15, 1, 3).setValues([[payload.periode, now, payload.user_login]]);

    // Update kolom atomik 19-22 (S-V): sub_periode, tmt_tanggal, nama_sub_item, nilai_jp
    var subPeriode = String(payload.sub_periode || "").trim();
    var tmtTanggal = String(payload.tmt_tanggal || "").trim();
    var namaSubItem = String(payload.nama_sub_item || "").trim();
    var nilaiJp = String(payload.nilai_jp || "").trim();
    if (!subPeriode && !tmtTanggal && !namaSubItem && !nilaiJp && payload.periode && payload.periode !== "-") {
      var parsed = efileParsePeriodeItem(payload.periode, namaKategori);
      subPeriode = parsed.sub_periode;
      tmtTanggal = parsed.tmt_tanggal;
      namaSubItem = parsed.nama_sub_item;
      nilaiJp = parsed.nilai_jp;
    }
    efilePastikanSkemaDatabaseEfile(sheet);
    sheet.getRange(r, 19, 1, 4).setValues([[subPeriode, tmtTanggal, namaSubItem, nilaiJp]]);

    SpreadsheetApp.flush();
    
    try {
      var npsn = sheet.getRange(r, 12).getDisplayValue();
      onEfileDataChange(npsn);
    } catch(err) {}

    return JSON.stringify({ 
      success: true, 
      message: "Perbaikan data berhasil disimpan.",
      newUrl: newFileUrl,
      fileName: payload.nama_file
    });
  } catch(e) { 
    return JSON.stringify({ success: false, message: e.message }); 
  } finally { 
    try { lock.releaseLock(); } catch(lockErr) {} 
  }
}

/* ----------------------------------------------------------------------
   11. NOTIFIKASI E-FILE (BAB VIII COMPLIANT)
   ---------------------------------------------------------------------- */
function getNotifikasiEfile(role, unit) {
  try {
    var sheet = getEfileSheet_("Database_Efile");
    if (!sheet) return { count: 0, recent: [] };
    var data = sheet.getDataRange().getDisplayValues();
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var notifList = []; var unreadCount = 0;

    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var status = String(row[7] || "").trim(); 
        var isDiproses = (status === "Diproses");
        var isTarget = isAdmin ? isDiproses : (String(row[11]).trim().toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
        
        if (isTarget) {
            var readByList = String(row[17] || "").split(",");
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
                notifList.push({ rowId: i + 1, source: "Efile", nama: row[1], berkas: row[3], status: status, waktu: row[12] && !isDiproses ? row[12] : row[9], isRead: isRead });
            }
        }
    }
    
    notifList.sort(function(a, b) { if (a.isRead !== b.isRead) return a.isRead ? 1 : -1; return parseSiabaDateTime(b.waktu) - parseSiabaDateTime(a.waktu); });
    return { count: unreadCount, recent: notifList.slice(0, 5) };
  } catch (e) { return { count: 0, recent: [] }; }
}

function tandaiNotifEfileDibaca(rowId, role) {
    try {
        var sheet = getEfileSheet_("Database_Efile");
        var r = parseInt(rowId); var mark = (role === "Admin") ? "Admin" : "User";
        // Kolom R (18) = Notif_ReadMark (dipindahkan dari kolom P agar tidak bentrok dengan Tgl_Edit)
        var cur = String(sheet.getRange(r, 18).getDisplayValue() || "").trim();
        if (cur === "") sheet.getRange(r, 18).setValue(mark);
        else { var l = cur.split(","); if (l.indexOf(mark) === -1) { l.push(mark); sheet.getRange(r, 18).setValue(l.join(",")); } }
        return true;
    } catch (e) { return false; }
}

function getUnitNameByPtkId(idPtk) {
  try {
    if (typeof USE_CENTRAL_PTK_DB !== "undefined" && USE_CENTRAL_PTK_DB && typeof getTblPtkSdnContext_ === "function") {
      var ctx = getTblPtkSdnContext_();
      if (ctx && ctx.sheet) {
        var c = ctx.colMap;
        var data = ctx.sheet.getDataRange().getDisplayValues();
        for (var i = 1; i < data.length; i++) {
          if (c.id > -1 && String(data[i][c.id]).trim() === String(idPtk).trim()) {
            return (c.unit > -1 ? String(data[i][c.unit]).trim() : "") || "Lainnya";
          }
        }
      }
    }
    var shPtk = getSheet(KONFIG_EFILE.DB_KEY, "Database_PTK");
    if (!shPtk) return "Lainnya";
    var dataPtk = shPtk.getDataRange().getValues();
    for (var j = 1; j < dataPtk.length; j++) {
      if (String(dataPtk[j][0]).trim() === String(idPtk).trim()) {
        return String(dataPtk[j][5]).trim() || "Lainnya";
      }
    }
  } catch(e) {}
  return "Lainnya";
}

function getEfileViewerData(keyword, npsnFilter) {
  try {
    var searchKey = String(keyword).trim();
    var searchKeyLower = searchKey.toLowerCase();
    
    // Gunakan sumber data yang sama dengan getEfileMasterData (efileGetSharedDaftarPtk)
    // agar id_ptk yang dikirim frontend selalu cocok dengan yang dicari di backend
    var cleanFilter = String(npsnFilter || "").trim();
    var targetFilter = (cleanFilter && cleanFilter.toUpperCase() !== "SEMUA") ? cleanFilter : "";
    
    var daftarPtk = efileGetSharedDaftarPtk(targetFilter || "SEMUA");
    var ptkFound = null;
    
    for (var i = 0; i < daftarPtk.length; i++) {
      var p = daftarPtk[i];
      var rId   = String(p.id_ptk || "").trim();
      var rNama = String(p.nama   || "").trim().toLowerCase();
      var rNip  = String(p.nip   || "").trim().toLowerCase();
      
      // Cek filter NPSN jika ada (keamanan akses sekolah)
      if (targetFilter) {
        var rNpsn = String(p.npsn || "").trim().toUpperCase();
        var rUnit = String(p.unit || "").trim().toUpperCase();
        var fUp   = targetFilter.toUpperCase();
        if (rNpsn !== fUp && rUnit !== fUp) continue;
      }
      
      // Cocokkan berdasarkan id_ptk (exact) atau nama / NIP (contains)
      if (rId === searchKey || rId === searchKeyLower ||
          rNama.includes(searchKeyLower) || rNip.includes(searchKeyLower)) {
        ptkFound = {
          id_ptk: p.id_ptk,
          nama:   p.nama,
          nip:    p.nip,
          npsn:   p.npsn,
          unit:   p.unit,
          status: p.status,
          jenjang: p.jenjang,
          tugas:  p.tugas
        };
        break;
      }
    }

    if(!ptkFound) return JSON.stringify({ success: false, message: "PTK tidak ditemukan atau Anda tidak memiliki akses ke data tersebut." });
 
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile"); 
    var dataKat = shKat.getDataRange().getDisplayValues(); 
    var categories = [];
    for(var k = 1; k < dataKat.length; k++) { 
        if(String(dataKat[k][0]).trim() !== "") {
            categories.push({ 
                idKat: dataKat[k][0], 
                namaKat: dataKat[k][1], 
                parent: dataKat[k][2],
                format: dataKat[k][3] || "PDF",
                jenisPeriode: dataKat[k][4] ? String(dataKat[k][4]).trim().toUpperCase() : "TAHUNAN",
                statusPegawaiWajib: dataKat[k][5] ? String(dataKat[k][5]).trim() : "",
                klasifikasi_jenjang: dataKat[k][10] || "",
                klasifikasi_kepeg: dataKat[k][11] || "",
                klasifikasi_tugas: dataKat[k][12] || ""
            }); 
        }
    }
 
    var shFile = getEfileSheet_("Database_Efile"); 
    var dataFile = shFile.getDataRange().getDisplayValues(); 
    var files = [];
    
    // Buat set ID dan NIP untuk fallback matching data lama
    var targetId  = String(ptkFound.id_ptk).trim();
    var targetNip = String(ptkFound.nip || "").trim();
    var targetNama = String(ptkFound.nama || "").trim().toUpperCase();
    
    for(var f = 1; f < dataFile.length; f++) {
        var fIdPtk = String(dataFile[f][0]).trim();
        var fNamaPtk = String(dataFile[f][1] || "").trim().toUpperCase();
        
        // Pencocokan: ID exact, atau NIP (jika ada), atau nama (fallback terakhir)
        var isMatch = (fIdPtk === targetId);
        if (!isMatch && targetNip && fIdPtk === targetNip) isMatch = true;
        if (!isMatch && targetNama && fNamaPtk === targetNama) isMatch = true;
        
        if (isMatch) { 
            // Tampilkan SEMUA status berkas (Diproses, Disetujui, Revisi, Ditolak)
            files.push({ 
              id_kategori: dataFile[f][2], 
              nama_kategori: dataFile[f][3] || "",
              tahun: dataFile[f][4], 
              file_name: dataFile[f][5], 
              url: dataFile[f][6],
              status: dataFile[f][7],
              catatan: dataFile[f][8] || "",
              tgl_upload: dataFile[f][9] || "",
              periode: dataFile[f][14] || "",
              sub_periode: dataFile[f][18] || "",
              tmt_tanggal: dataFile[f][19] || "",
              nama_sub_item: dataFile[f][20] || "",
              nilai_jp: dataFile[f][21] || ""
            }); 
        }
    }
    
    // Urutkan file dari tahun terbaru ke terlama
    files.sort(function(a,b){ return parseInt(b.tahun||0) - parseInt(a.tahun||0); });

    return JSON.stringify({ success: true, ptk: ptkFound, categories: categories, files: files });
  } catch(e) { 
    return JSON.stringify({ success: false, message: e.message }); 
  }
}

// ======================================================================
// 9. INIT DASHBOARD E-FILE (TARIK MENU KATEGORI)
// ======================================================================
function getEfileDashboardInit(npsnFilter) {
  try {
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    if(!shKat) return JSON.stringify({ success: false, message: "Sheet Master_Kategori_Efile tidak ditemukan." });
    
    var dataKat = shKat.getDataRange().getDisplayValues();
    var listKategori = [];
    for(var i=1; i<dataKat.length; i++) {
        if(String(dataKat[i][0]).trim() !== "") {
            var showDash = String(dataKat[i][8] || "TRUE").trim().toUpperCase() !== "FALSE";
            if (showDash) {
                listKategori.push({
                    sheetRekap: dataKat[i][0],
                    sheetLapor: dataKat[i][1],
                    namaKategori: dataKat[i][1]
                });
            }
        }
    }
    
    var listSekolahMaster = [];
    var mapSekolahSeen = {};
    if (typeof getMasterSekolah === "function") {
      getMasterSekolah().forEach(function(ms) {
        var rNpsn = String(ms.npsn || "").replace(/'/g, "").trim();
        var rJenjang = String(ms.jenjang || "").trim().toUpperCase();
        var rNama = String(ms.nama_sekolah || ms.unit || "").trim();
        if (rNama && !mapSekolahSeen[rNama]) {
          mapSekolahSeen[rNama] = true;
          listSekolahMaster.push({ npsn: rNpsn, namaSekolah: rNama, nama: rNama, unit: rNama, jenjang: rJenjang });
        }
      });
    } else {
      var shSekolah = getSheet("USER_DB", "Data_Sekolah");
      var dataSekolah = shSekolah ? shSekolah.getDataRange().getDisplayValues() : [];
      for (var s = 1; s < dataSekolah.length; s++) {
        var rNpsn = String(dataSekolah[s][0]).trim();
        var rJenjang = String(dataSekolah[s][1]).trim().toUpperCase();
        var rNama = String(dataSekolah[s][2]).trim();
        if (rNama && !mapSekolahSeen[rNama]) {
          mapSekolahSeen[rNama] = true;
          listSekolahMaster.push({ npsn: rNpsn, namaSekolah: rNama, nama: rNama, unit: rNama, jenjang: rJenjang });
        }
      }
    }

    var ptkListRaw = efileGetSharedDaftarPtk("SEMUA");
    var myUnit = "";
    var listUnitKerja = [];
    var mapUnitSeen = {};

    ptkListRaw.forEach(function(p) {
      if (p.unit && !mapUnitSeen[p.unit]) {
        mapUnitSeen[p.unit] = true;
        listUnitKerja.push({ npsn: p.npsn, namaSekolah: p.unit, nama: p.unit, unit: p.unit, jenjang: p.jenjang || "" });
        if (!mapSekolahSeen[p.unit]) {
          mapSekolahSeen[p.unit] = true;
          listSekolahMaster.push({ npsn: p.npsn, namaSekolah: p.unit, nama: p.unit, unit: p.unit, jenjang: p.jenjang || "" });
        }
      }
      if (npsnFilter && npsnFilter !== "SEMUA" && (p.npsn === npsnFilter || p.unit === npsnFilter)) {
        myUnit = p.unit;
      }
    });

    listUnitKerja.sort(function(a, b) { return a.unit.localeCompare(b.unit); });
    listSekolahMaster.sort(function(a, b) { return a.unit.localeCompare(b.unit); });

    return JSON.stringify({ success: true, kategori: listKategori, myUnit: myUnit, listUnit: listUnitKerja, listSekolahMaster: listSekolahMaster });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function getEfileDashboardData(idKategori, namaKategori, forceRefresh) {
  try {
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var jPeriode = "TAHUNAN";
    var statusFilterList = [];
    var targetJenjang = [];
    var targetKepeg = [];
    var targetTugas = [];

    for (var i = 1; i < dataKat.length; i++) {
      if (String(dataKat[i][0]).trim() === String(idKategori).trim()) {
        var w = String(dataKat[i][5] || "").trim();
        if (w) {
          statusFilterList = w.split(",").map(function(s) { return s.trim().toLowerCase(); });
        }
        var jpVal = String(dataKat[i][4] || "").toUpperCase();
        if (jpVal.includes("PERMANEN")) jPeriode = "PERMANEN";
        else if (jpVal.includes("PERIODE")) jPeriode = "PERIODE";
        else if (jpVal.includes("TMT")) jPeriode = "TMT";
        else if (jpVal.includes("TRIWULAN")) jPeriode = "TRIWULAN";
        else if (jpVal.includes("SKP")) jPeriode = "SKP";
        else if (jpVal.includes("SK_PPPK")) jPeriode = "SK_PPPK";
        else if (jpVal.includes("SK_KP")) jPeriode = "SK_KP";
        else if (jpVal.includes("SK_JF")) jPeriode = "SK_JF";
        else if (jpVal.includes("IJAZAH")) jPeriode = "IJAZAH";
        else if (jpVal.includes("DIKLAT")) jPeriode = "DIKLAT";

        // Ambil filter klasifikasi
        var jg = String(dataKat[i][10] || "").trim();
        if (jg && jg !== "ALL") targetJenjang = jg.split(",").map(function(s) { return s.trim().toUpperCase(); });
        
        var kp = String(dataKat[i][11] || "").trim();
        if (kp && kp !== "ALL") targetKepeg = kp.split(",").map(function(s) { return s.trim().toUpperCase(); });
        
        var tg = String(dataKat[i][12] || "").trim();
        if (tg && tg !== "ALL") targetTugas = tg.split(",").map(function(s) { return s.trim().toUpperCase(); });
        
        break;
      }
    }
    
    var rawPtk = efileGetSharedDaftarPtk("SEMUA");
    var ptkList = [];
    var unitsMap = {}; 
    
    rawPtk.forEach(function(p) {
      // 1. Evaluasi Filter Klasifikasi Target Jenjang
      if (targetJenjang.length > 0) {
        if (targetJenjang.indexOf(String(p.jenjang || "").toUpperCase()) === -1) return;
      }
      
      // 2. Evaluasi Filter Klasifikasi Kepegawaian (atau statusPegawaiWajib)
      var pStatus = String(p.status || "").trim().toUpperCase();
      if (targetKepeg.length > 0) {
        if (targetKepeg.indexOf(pStatus) === -1) return;
      } else if (statusFilterList.length > 0) {
        var matchWajib = statusFilterList.some(function(sf) {
          return pStatus.toLowerCase().indexOf(sf) !== -1 || sf.indexOf(pStatus.toLowerCase()) !== -1;
        });
        if (!matchWajib) return;
      }
      
      // 3. Evaluasi Filter Klasifikasi Tugas / Jabatan
      if (targetTugas.length > 0) {
        if (targetTugas.indexOf(String(p.tugas || "").toUpperCase()) === -1) return;
      }
      
      ptkList.push({ id: p.id_ptk, nama: p.nama, nip: p.nip, npsn: p.npsn, unit: p.unit, status: p.status });
      if (p.unit) {
        unitsMap[p.unit] = p.npsn;
      }
    });
    
    // Bangun peta lookup PTK: ID lama/NIP/Nama → canonical id_ptk dari master GTK
    var ptkLookupMap = {};
    var ptkByNip = {};
    var ptkByNama = {};
    
    ptkList.forEach(function(ptk) {
      // Key 1: id_ptk itu sendiri (kolom A master GTK)
      ptkLookupMap[String(ptk.id).trim()] = ptk.id;
      
      // Key 2: NIP (kolom H master GTK) jika ada
      if (ptk.nip && String(ptk.nip).trim() !== "" && String(ptk.nip).trim() !== "-") {
        ptkLookupMap[String(ptk.nip).trim()] = ptk.id;
        ptkByNip[String(ptk.nip).trim()] = ptk.id;
      }
      
      // Key 2b: NIK (kolom K master GTK) jika ada
      if (ptk.nik && String(ptk.nik).trim() !== "" && String(ptk.nik).trim() !== "-") {
        ptkLookupMap[String(ptk.nik).trim()] = ptk.id;
      }
      
      // Key 3: Nama (uppercase) jika ada
      if (ptk.nama) {
        var cleanNama = String(ptk.nama).trim().toUpperCase();
        ptkLookupMap[cleanNama] = ptk.id;
        ptkByNama[cleanNama] = ptk.id;
      }
    });

    // Fallback pemetaan ID lama (seperti NIK 16 digit) dari Database_PTK lama ke canonical ID master GTK baru
    try {
      var shPtkLama = getSheet(KONFIG_EFILE.DB_KEY, "Database_PTK");
      if (shPtkLama) {
        var dataPtkLama = shPtkLama.getDataRange().getDisplayValues();
        for (var j = 1; j < dataPtkLama.length; j++) {
          var idLama = String(dataPtkLama[j][0]).trim();
          var namaLama = String(dataPtkLama[j][1]).trim().toUpperCase();
          var nipLama = String(dataPtkLama[j][3]).trim();
          
          if (idLama && !ptkLookupMap[idLama]) {
            // Cari canonical ID di master GTK yang NIP atau Nama-nya cocok
            var matchedCanonicalId = null;
            if (nipLama && nipLama !== "" && nipLama !== "-") {
              matchedCanonicalId = ptkByNip[nipLama];
            }
            if (!matchedCanonicalId && namaLama) {
              matchedCanonicalId = ptkByNama[namaLama];
            }
            // Jika ketemu, hubungkan ID lama (misal NIK) ke ID canonical baru (misal NIP 18-digit)
            if (matchedCanonicalId) {
              ptkLookupMap[idLama] = matchedCanonicalId;
            }
          }
        }
      }
    } catch(e) {
      Logger.log("Gagal memetakan Database_PTK lama di dashboard: " + e.message);
    }
    
    var shEfile = getEfileSheet_("Database_Efile");
    var dataEfile = shEfile ? shEfile.getDataRange().getDisplayValues() : [];
    
    var efileMap = {};
    var periodsSet = new Set();
    
    var curYear = new Date().getFullYear();
    if (jPeriode === "PERIODE") {
      // Buat periode bulan default untuk tahun berjalan
      var bulans = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      bulans.forEach(function(b) {
        periodsSet.add(b + " " + curYear);
        periodsSet.add(b + " " + (curYear - 1));
      });
    } else if (jPeriode === "TRIWULAN") {
      var tws = ["Triwulan 1", "Triwulan 2", "Triwulan 3", "Triwulan 4"];
      tws.forEach(function(t) {
        periodsSet.add(t + " " + curYear);
        periodsSet.add(t + " " + (curYear - 1));
      });
    } else if (jPeriode === "SKP") {
      var skps = ["Sasaran", "Triwulan 1", "Triwulan 2", "Triwulan 3", "Triwulan 4", "Tahunan"];
      skps.forEach(function(s) {
        periodsSet.add(s + " " + curYear);
        periodsSet.add(s + " " + (curYear - 1));
      });
    } else if (jPeriode === "SK_PPPK") {
      var skppk = ["SK Pertama", "SK Kedua", "SK Ketiga", "SK Keempat", "SK Kelima"];
      skppk.forEach(function(s) { periodsSet.add(s); });
    } else if (jPeriode === "SK_KP") {
      var skkp = ["II/a", "II/b", "II/c", "II/d", "III/a", "III/b", "III/c", "III/d", "IV/a", "IV/b", "IV/c", "IV/d"];
      skkp.forEach(function(s) { periodsSet.add(s); });
    } else if (jPeriode === "SK_JF") {
      var skjf = ["Guru Ahli Pertama", "Guru Ahli Muda", "Guru Ahli Madya"];
      skjf.forEach(function(s) { periodsSet.add(s); });
    } else if (jPeriode === "IJAZAH") {
      var ijazahs = ["SD", "SMP", "SMA", "D2", "D3", "D4", "S1", "S2", "S3"];
      ijazahs.forEach(function(s) { periodsSet.add(s); });
    } else if (jPeriode === "PERMANEN") {
      periodsSet.add("PERMANEN");
    } else {
      periodsSet.add(String(curYear));
      periodsSet.add(String(curYear - 1));
      periodsSet.add(String(curYear - 2));
    }
    
    for (var k = 1; k < dataEfile.length; k++) {
      var ePtk = String(dataEfile[k][0]).trim();
      var eKat = String(dataEfile[k][2]).trim();
      var eKatNama = String(dataEfile[k][3]).trim();
      var eThn = String(dataEfile[k][4]).trim();
      var ePeriode = String(dataEfile[k][14] || "").trim();
      var eStatus = String(dataEfile[k][7]).trim();
      
      var isKategoriCocok = (eKat === String(idKategori).trim()) || (eKatNama.toLowerCase() === String(namaKategori || "").trim().toLowerCase()) || (eKat.toLowerCase() === String(namaKategori || "").trim().toLowerCase());
      if (isKategoriCocok && ePtk) {
        // Resolve ePtk (dari Database_Efile) ke canonical id_ptk dari master GTK
        var ePtkNamaDb = String(dataEfile[k][1] || "").trim().toUpperCase();
        var resolvedPtkId = ptkLookupMap[ePtk] || ptkLookupMap[ePtkNamaDb] || ePtk;
        
        // Simpan data status ke efileMap menggunakan canonical id_ptk
        if (jPeriode === "PERIODE") {
          var targetPer = ePeriode || eThn;
          if (targetPer && targetPer !== "-") {
            periodsSet.add(targetPer);
            if (!efileMap[resolvedPtkId]) efileMap[resolvedPtkId] = {};
            efileMap[resolvedPtkId][targetPer] = eStatus;
          }
        } else if (jPeriode === "TRIWULAN" || jPeriode === "SKP") {
          var targetTw = ePeriode;
          if (targetTw && targetTw !== "-") {
            var combinedTw = targetTw + " " + eThn;
            periodsSet.add(combinedTw);
            if (!efileMap[resolvedPtkId]) efileMap[resolvedPtkId] = {};
            efileMap[resolvedPtkId][combinedTw] = eStatus;
          }
        } else if (jPeriode === "SK_PPPK" || jPeriode === "SK_KP" || jPeriode === "SK_JF" || jPeriode === "IJAZAH") {
          var targetKarakteristik = ePeriode;
          if (ePeriode && ePeriode.indexOf('|') > -1) {
            targetKarakteristik = String(ePeriode.split(' | ')[0]).trim();
          }
          if (targetKarakteristik && targetKarakteristik !== "-") {
            periodsSet.add(targetKarakteristik);
            if (!efileMap[resolvedPtkId]) efileMap[resolvedPtkId] = {};
            efileMap[resolvedPtkId][targetKarakteristik] = eStatus;
          }
        } else if (jPeriode === "DIKLAT") {
          var targetDiklatTgl = ePeriode;
          if (ePeriode && ePeriode.indexOf('|') > -1) {
            targetDiklatTgl = String(ePeriode.split(' | ')[0]).trim();
          }
          if (targetDiklatTgl && targetDiklatTgl !== "-") {
            periodsSet.add(targetDiklatTgl);
            if (!efileMap[resolvedPtkId]) efileMap[resolvedPtkId] = {};
            efileMap[resolvedPtkId][targetDiklatTgl] = eStatus;
          }
        } else if (jPeriode === "PERMANEN") {
          if (!efileMap[resolvedPtkId]) efileMap[resolvedPtkId] = {};
          efileMap[resolvedPtkId]["PERMANEN"] = eStatus;
        } else {
          if (eThn) {
            periodsSet.add(eThn);
            if (!efileMap[resolvedPtkId]) efileMap[resolvedPtkId] = {};
            efileMap[resolvedPtkId][eThn] = eStatus;
          }
        }
      }
    }
    
    // Urutkan periode
    var sortedPeriods = [];
    if (jPeriode === "PERIODE") {
      var mapBulan = {"Jan":1, "Feb":2, "Mar":3, "Apr":4, "Mei":5, "Jun":6, "Jul":7, "Agu":8, "Sep":9, "Okt":10, "Nov":11, "Des":12};
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) {
        var partsA = a.split(" ");
        var partsB = b.split(" ");
        var yA = parseInt(partsA[1] || partsA[0] || 0);
        var yB = parseInt(partsB[1] || partsB[0] || 0);
        if (yA !== yB) return yB - yA;
        var bA = mapBulan[partsA[0]] || 0;
        var bB = mapBulan[partsB[0]] || 0;
        return bB - bA;
      });
    } else if (jPeriode === "TRIWULAN") {
      var mapTw = {"Triwulan 1":1, "Triwulan 2":2, "Triwulan 3":3, "Triwulan 4":4};
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) {
        var partsA = a.split(" ");
        var partsB = b.split(" ");
        var yA = parseInt(partsA[2] || 0);
        var yB = parseInt(partsB[2] || 0);
        if (yA !== yB) return yB - yA;
        var twAStr = partsA[0] + " " + partsA[1];
        var twBStr = partsB[0] + " " + partsB[1];
        var twA = mapTw[twAStr] || 0;
        var twB = mapTw[twBStr] || 0;
        return twB - twA;
      });
    } else if (jPeriode === "SKP") {
      var mapSkp = {"Sasaran":1, "Triwulan 1":2, "Triwulan 2":3, "Triwulan 3":4, "Triwulan 4":5, "Tahunan":6};
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) {
        var partsA = a.split(" ");
        var partsB = b.split(" ");
        var yA = parseInt(partsA[partsA.length - 1] || 0);
        var yB = parseInt(partsB[partsB.length - 1] || 0);
        if (yA !== yB) return yB - yA;
        
        var skpAStr = partsA.slice(0, partsA.length - 1).join(" ");
        var skpBStr = partsB.slice(0, partsB.length - 1).join(" ");
        var skpA = mapSkp[skpAStr] || 0;
        var skpB = mapSkp[skpBStr] || 0;
        return skpB - skpA;
      });
    } else if (jPeriode === "SK_PPPK") {
      var orderPppk = ["SK Pertama", "SK Kedua", "SK Ketiga", "SK Keempat", "SK Kelima"];
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) { return orderPppk.indexOf(a) - orderPppk.indexOf(b); });
    } else if (jPeriode === "SK_KP") {
      var orderKp = ["II/a", "II/b", "II/c", "II/d", "III/a", "III/b", "III/c", "III/d", "IV/a", "IV/b", "IV/c", "IV/d"];
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) { return orderKp.indexOf(a) - orderKp.indexOf(b); });
    } else if (jPeriode === "SK_JF") {
      var orderJf = ["Guru Ahli Pertama", "Guru Ahli Muda", "Guru Ahli Madya"];
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) { return orderJf.indexOf(a) - orderJf.indexOf(b); });
    } else if (jPeriode === "IJAZAH") {
      var orderEdu = ["SD", "SMP", "SMA", "D2", "D3", "D4", "S1", "S2", "S3"];
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) { return orderEdu.indexOf(a) - orderEdu.indexOf(b); });
    } else if (jPeriode === "PERMANEN") {
      sortedPeriods = ["PERMANEN"];
    } else {
      sortedPeriods = Array.from(periodsSet).sort(function(a, b) { return parseInt(b) - parseInt(a); });
    }
    
    var arrRekap = [];
    var arrSudah = [];
    var arrBelum = [];
    
    sortedPeriods.forEach(function(periodeKey) {
      var unitGroups = {};
      ptkList.forEach(function(ptk) {
        var u = ptk.unit || "Lainnya";
        if (!unitGroups[u]) unitGroups[u] = [];
        unitGroups[u].push(ptk);
      });
      
      Object.keys(unitGroups).forEach(function(unitName) {
        var group = unitGroups[unitName];
        var npsn = unitsMap[unitName] || "-";
        var totalUnit = group.length;
        var sudahUnit = 0;
        var belumUnit = 0;
        var diprosesUnit = 0;
        var disetujuiUnit = 0;
        var revisiUnit = 0;
        var ditolakUnit = 0;
        
        group.forEach(function(ptk) {
          var status = null;
          var ptkId = String(ptk.id || "").trim();
          
          if (jPeriode === "PERMANEN") {
            status = efileMap[ptkId] ? efileMap[ptkId]["PERMANEN"] : null;
          } else {
            status = efileMap[ptkId] ? efileMap[ptkId][periodeKey] : null;
          }
          
          var isUploaded = false;
          var pStatus = "";
          if (status) {
            pStatus = String(status).trim();
            isUploaded = true;
          }
          
          if (isUploaded) {
            sudahUnit++;
            var stLower = pStatus.toLowerCase();
            if (stLower.includes("setuju") || stLower.includes("ok") || stLower.includes("valid")) {
              disetujuiUnit++;
            } else if (stLower.includes("proses") || stLower.includes("pending") || stLower.includes("menunggu")) {
              diprosesUnit++;
            } else if (stLower.includes("revisi")) {
              revisiUnit++;
            } else if (stLower.includes("tolak") || stLower.includes("ditolak")) {
              ditolakUnit++;
            } else {
              diprosesUnit++;
            }

            arrSudah.push({
              nama: ptk.nama,
              nip: ptk.nip,
              unit: unitName,
              tahun: periodeKey,
              npsn: npsn,
              status: pStatus || "Diproses",
              statusPeg: ptk.status || ""
            });
          } else {
            belumUnit++;
            arrBelum.push({
              nama: ptk.nama,
              nip: ptk.nip,
              unit: unitName,
              tahun: periodeKey,
              npsn: npsn,
              statusPeg: ptk.status || ""
            });
          }
        });
        
        arrRekap.push({
          npsn: npsn,
          unit: unitName,
          tahun: periodeKey,
          jml: totalUnit,
          sudah: sudahUnit,
          belum: belumUnit,
          diproses: diprosesUnit,
          disetujui: disetujuiUnit,
          revisi: revisiUnit,
          ditolak: ditolakUnit
        });
      });
    });
    
    return JSON.stringify({ success: true, rekap: arrRekap, sudah: arrSudah, belum: arrBelum, jenisPeriode: jPeriode });
  } catch(e) { return JSON.stringify({ success: false, message: e.message }); }
}

function invalidateEfileDashboardCache() {
  // Menghapus fungsi karena dashboard E-file V2 tidak lagi disimpan di CacheService server,
  // melainkan dimuat secara real-time / local storage client. Ini menghemat 3-4 detik API call.
  return;
}

function onEfileDataChange(npsn) {
  try {
    invalidateEfileDashboardCache();
    if (typeof invalidateNotifCache === 'function') {
      invalidateNotifCache("User", npsn);
    }
  } catch(e) {}
}

/**
 * AUDIT: Kembalikan semua baris yang terverifikasi pada tanggal tertentu.
 * Jalankan fungsi ini dari Apps Script Editor untuk mendeteksi data terkontaminasi.
 * Contoh: auditVerifikasiEfile("26-07-2026")
 */
function auditVerifikasiEfile(tanggal) {
  var sheet = getEfileSheet_("Database_Efile");
  var data = sheet.getDataRange().getDisplayValues();
  var hasilAudit = [];
  var targetTgl = tanggal || Utilities.formatDate(new Date(new Date().getTime() - 86400000), "Asia/Jakarta", "dd-MM-yyyy"); // default: kemarin

  for (var i = 1; i < data.length; i++) {
    var tglVerif = String(data[i][12] || "").trim().replace(/'/g, "");
    if (tglVerif.startsWith(targetTgl)) {
      hasilAudit.push({
        baris: i + 1,
        id_ptk: data[i][0],
        nama_file: data[i][5],
        status: data[i][7],
        catatan: data[i][8],
        tgl_upload: data[i][9],
        tgl_verif: tglVerif,
        verifikator: data[i][13]
      });
    }
  }

  Logger.log("=== AUDIT VERIFIKASI TANGGAL " + targetTgl + " ===");
  Logger.log("Total baris terverifikasi: " + hasilAudit.length);
  hasilAudit.forEach(function(h) {
    Logger.log("Baris " + h.baris + " | ID PTK: " + h.id_ptk + " | Status: " + h.status + " | File: " + h.nama_file + " | Oleh: " + h.verifikator);
  });
  Logger.log("=== SELESAI ===");

  return hasilAudit;
}

/**
 * RESET: Hapus status verifikasi (set ke Diproses) untuk baris tertentu.
 * Jalankan HANYA setelah konfirmasi baris mana yang terkontaminasi.
 * Contoh: resetVerifikasiEfile([5, 12, 23])
 */
function resetVerifikasiEfile(arrBaris) {
  if (!arrBaris || arrBaris.length === 0) { Logger.log("Tidak ada baris yang direset."); return; }
  var sheet = getEfileSheet_("Database_Efile");
  arrBaris.forEach(function(baris) {
    var r = parseInt(baris);
    sheet.getRange(r, 8).setValue("Diproses"); // H: Status
    sheet.getRange(r, 9).setValue("");         // I: Catatan
    sheet.getRange(r, 13).setValue("");        // M: Tgl Verif
    sheet.getRange(r, 14).setValue("");        // N: Verifikator
    Logger.log("Baris " + r + " direset ke Diproses.");
  });
  SpreadsheetApp.flush();
  Logger.log("Reset selesai untuk " + arrBaris.length + " baris.");
}

/**
 * PANDUAN PEMULIHAN DATA TERHAPUS
 * 
 * Data yang dihapus dengan deleteRow tidak bisa dipulihkan dari GAS.
 * Gunakan "Version History" Google Sheets:
 * 1. Buka spreadsheet Database_Efile
 * 2. File → Version history → See version history
 * 3. Pilih versi sebelum tanggal penghapusan (misal: 26-07-2026)
 * 4. Catat data baris yang seharusnya ada
 * 5. Tambahkan kembali manual atau via fungsi insertRecoveredRow di bawah
 * 
 * Fungsi di bawah ini membantu mengecek jumlah baris saat ini
 * dan membandingkan dengan ID PTK yang seharusnya ada.
 */
function cekJumlahDataEfile() {
  var sheet = getEfileSheet_("Database_Efile");
  var data = sheet.getDataRange().getDisplayValues();
  var jumlahBaris = data.length - 1; // minus header
  Logger.log("Jumlah baris data saat ini: " + jumlahBaris);
  
  // Hitung per status
  var statusCount = {};
  for (var i = 1; i < data.length; i++) {
    var st = String(data[i][7] || "Diproses").trim();
    statusCount[st] = (statusCount[st] || 0) + 1;
  }
  Logger.log("Rincian per status: " + JSON.stringify(statusCount));
  return { total: jumlahBaris, statusCount: statusCount };
}


/* ======================================================================
   MODUL E-FILE — FUNGSI HELPER & MASTER KATEGORI (CRUD ADMIN)
   ====================================================================== */

/**
 * Helper: Cek apakah kombinasi id_ptk + id_kategori + tahun + periode
 * sudah ada di Database_Efile. Digunakan untuk proteksi duplikat.
 * @returns {{ ada: boolean, status: string, rowId: number }}
 */
function efileCheckDuplikat(sheet, id_ptk, id_kategori, tahun, periode) {
  try {
    var data = sheet.getDataRange().getDisplayValues();
    var cleanPtk     = String(id_ptk     || "").trim();
    var cleanKat     = String(id_kategori || "").trim();
    var cleanThn     = String(tahun       || "").trim();
    var cleanPeriode = String(periode     || "-").trim();

    for (var i = 1; i < data.length; i++) {
      var rowPtk     = String(data[i][0]  || "").trim();  // A: ID_PTK
      var rowKat     = String(data[i][2]  || "").trim();  // C: ID_Kategori
      var rowThn     = String(data[i][4]  || "").trim();  // E: Tahun
      var rowPeriode = String(data[i][14] || "-").trim(); // O: Periode
      var rowStatus  = String(data[i][7]  || "").trim();  // H: Status

      if (rowPtk === cleanPtk && rowKat === cleanKat && rowThn === cleanThn && rowPeriode === cleanPeriode) {
        return { ada: true, status: rowStatus, rowId: i + 1 };
      }
    }
    return { ada: false, status: "", rowId: -1 };
  } catch(e) {
    return { ada: false, status: "", rowId: -1 };
  }
}

/**
 * Admin: Baca seluruh Master_Kategori_Efile termasuk kolom aktif (G) & keterangan (H).
 */
function getEfileMasterKategoriAdmin() {
  try {
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    if (!shKat) return JSON.stringify({ success: false, message: "Sheet Master_Kategori_Efile tidak ditemukan." });
    
    // Migrasi kolom otomatis jika diakses dan belum lengkap kolomnya
    if (shKat.getLastColumn() < 13) {
      var colHead = [["dashboard", "ukuran_max", "klasifikasi_jenjang", "klasifikasi_kepeg", "klasifikasi_tugas"]];
      shKat.getRange(1, 9, 1, 5).setValues(colHead);
      SpreadsheetApp.flush();
    }

    var dataKat = shKat.getDataRange().getDisplayValues();
    var result = [];
    for (var i = 1; i < dataKat.length; i++) {
      if (String(dataKat[i][0]).trim() !== "") {
        result.push({
          rowId: i + 1,
          idKat: dataKat[i][0],
          namaKat: dataKat[i][1],
          parent: dataKat[i][2],
          format: dataKat[i][3] || "PDF",
          jenisPeriode: dataKat[i][4] || "",
          statusPegawaiWajib: dataKat[i][5] || "",
          aktif: String(dataKat[i][6] || "TRUE").trim().toUpperCase() !== "FALSE",
          keterangan: dataKat[i][7] || "",
          dashboard: String(dataKat[i][8] || "TRUE").trim().toUpperCase() !== "FALSE",
          ukuran_max: dataKat[i][9] ? parseInt(dataKat[i][9]) || 1 : 1,
          klasifikasi_jenjang: dataKat[i][10] || "",
          klasifikasi_kepeg: dataKat[i][11] || "",
          klasifikasi_tugas: dataKat[i][12] || ""
        });
      }
    }
    return JSON.stringify({ success: true, data: result });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

/**
 * Admin: Tambah atau edit baris di Master_Kategori_Efile.
 * Jika payload.rowId ada → mode Edit. Jika tidak → mode Tambah.
 */
function simpanMasterKategori(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    if (!shKat) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });

    // Cek migrasi kolom
    if (shKat.getLastColumn() < 13) {
      var colHead = [["dashboard", "ukuran_max", "klasifikasi_jenjang", "klasifikasi_kepeg", "klasifikasi_tugas"]];
      shKat.getRange(1, 9, 1, 5).setValues(colHead);
      SpreadsheetApp.flush();
    }

    var idKat   = String(payload.idKat   || "").trim();
    var namaKat = String(payload.namaKat || "").trim();
    if (!idKat)   return JSON.stringify({ success: false, message: "ID Kategori tidak boleh kosong." });
    if (!namaKat) return JSON.stringify({ success: false, message: "Nama Kategori tidak boleh kosong." });

    var rowData = [
      idKat,
      namaKat,
      String(payload.parent             || "").trim(),
      String(payload.format             || "PDF").trim().toUpperCase(),
      String(payload.jenisPeriode       || "").trim().toUpperCase(),
      String(payload.statusPegawaiWajib || "").trim(),
      payload.aktif !== false ? "TRUE" : "FALSE",
      String(payload.keterangan         || "").trim(),
      payload.dashboard !== false ? "TRUE" : "FALSE",
      payload.ukuran_max ? parseInt(payload.ukuran_max) || 1 : 1,
      String(payload.klasifikasi_jenjang || "").trim(),
      String(payload.klasifikasi_kepeg   || "").trim(),
      String(payload.klasifikasi_tugas   || "").trim()
    ];

    if (payload.rowId) {
      // Mode EDIT
      var r = parseInt(payload.rowId);
      shKat.getRange(r, 1, 1, rowData.length).setValues([rowData]);
      SpreadsheetApp.flush();
      invalidateEfileDashboardCache();
      return JSON.stringify({ success: true, message: "Kategori berhasil diperbarui." });
    } else {
      // Mode TAMBAH — validasi ID unik
      var dataAll = shKat.getDataRange().getDisplayValues();
      for (var i = 1; i < dataAll.length; i++) {
        if (String(dataAll[i][0]).trim().toUpperCase() === idKat.toUpperCase()) {
          return JSON.stringify({ success: false, message: "ID Kategori '" + idKat + "' sudah digunakan." });
        }
      }
      shKat.appendRow(rowData);
      SpreadsheetApp.flush();
      invalidateEfileDashboardCache();
      return JSON.stringify({ success: true, message: "Kategori baru berhasil ditambahkan." });
    }
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Admin: Toggle kolom aktif (G) di Master_Kategori_Efile.
 * Tidak menghapus data — kategori nonaktif tetap tersimpan untuk riwayat.
 */
function toggleAktifMasterKategori(idKat, aktifBaru) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    if (!shKat) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var dataKat = shKat.getDataRange().getDisplayValues();
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    if (!shKat) return JSON.stringify({ success: false, message: "Sheet tidak ditemukan." });
    var dataKat = shKat.getDataRange().getDisplayValues();
    for (var i = 1; i < dataKat.length; i++) {
      if (String(dataKat[i][0]).trim().toUpperCase() === String(idKat).trim().toUpperCase()) {
        shKat.getRange(i + 1, 7).setValue(aktifBaru ? "TRUE" : "FALSE");
        SpreadsheetApp.flush();
        invalidateEfileDashboardCache();
        return JSON.stringify({ success: true, message: "Status kategori berhasil diperbarui." });
      }
    }
    return JSON.stringify({ success: false, message: "ID Kategori tidak ditemukan." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mengambil status rekap kelengkapan untuk seluruh kategori dokumen bagi suatu Unit Kerja / NPSN tertentu.
 * Digunakan untuk tab 'Unit Kerja' di Dashboard.
 */
function getEfileDashboardUnitLengkap(npsn, tahun) {
  try {
    var targetKey = String(npsn || "").trim().toUpperCase();
    var isSemua = (!targetKey || targetKey === "SEMUA");
    
    // 1. Ambil daftar seluruh PTK
    var ptkListRaw = efileGetSharedDaftarPtk("SEMUA");
    
    // 2. Saring PTK berdasarkan Unit/NPSN terpilih (jika bukan SEMUA)
    var ptkList = [];
    if (isSemua) {
      ptkList = ptkListRaw;
    } else {
      ptkList = ptkListRaw.filter(function(p) {
        var pNpsn = String(p.npsn || "").trim().toUpperCase();
        var pUnit = String(p.unit || "").trim().toUpperCase();
        return (pNpsn === targetKey || pUnit === targetKey);
      });
    }

    var totalPegawai = ptkList.length;
    if (totalPegawai === 0) {
      return JSON.stringify({ success: true, rekap: [], totalPegawai: 0 });
    }

    // Bangun peta lookup PTK untuk pencocokan cepat unggahan e-file
    var ptkLookup = {};
    var ptkByNip = {};
    var ptkByNama = {};
    ptkList.forEach(function(p) {
      ptkLookup[String(p.id_ptk).trim()] = p;
      if (p.nip && p.nip !== "-") {
        ptkLookup[String(p.nip).trim()] = p;
        ptkByNip[String(p.nip).trim()] = p;
      }
      if (p.nik && p.nik !== "-") {
        ptkLookup[String(p.nik).trim()] = p;
      }
      if (p.nama) {
        ptkLookup[String(p.nama).trim().toUpperCase()] = p;
        ptkByNama[String(p.nama).trim().toUpperCase()] = p;
      }
    });

    // Fallback pemetaan ID lama (Database_PTK lama) ke ptkLookup agar pencocokan e-file dengan ID lama (misal NIK) bisa terbaca di tab Unit Kerja
    try {
      var shPtkLama = getSheet(KONFIG_EFILE.DB_KEY, "Database_PTK");
      if (shPtkLama) {
        var dataPtkLama = shPtkLama.getDataRange().getDisplayValues();
        for (var j = 1; j < dataPtkLama.length; j++) {
          var idLama = String(dataPtkLama[j][0]).trim();
          var namaLama = String(dataPtkLama[j][1]).trim().toUpperCase();
          var nipLama = String(dataPtkLama[j][3]).trim();
          
          if (idLama && !ptkLookup[idLama]) {
            var matchedPtk = null;
            if (nipLama && nipLama !== "" && nipLama !== "-") {
              matchedPtk = ptkByNip[nipLama];
            }
            if (!matchedPtk && namaLama) {
              matchedPtk = ptkByNama[namaLama];
            }
            if (matchedPtk) {
              ptkLookup[idLama] = matchedPtk;
            }
          }
        }
      }
    } catch(e) {
      Logger.log("Gagal memetakan Database_PTK lama di dashboard unit lengkap: " + e.message);
    }

    // 3. Ambil seluruh kategori aktif
    var shKat = getSheet(KONFIG_EFILE.DB_KEY, "Master_Kategori_Efile");
    var dataKat = shKat ? shKat.getDataRange().getDisplayValues() : [];
    var listKategori = [];
    for (var i = 1; i < dataKat.length; i++) {
      var idKat = String(dataKat[i][0]).trim();
      var namaKat = String(dataKat[i][1]).trim();
      var showDash = String(dataKat[i][8] || "TRUE").trim().toUpperCase() !== "FALSE";
      if (idKat && showDash) {
        listKategori.push({
          id: idKat,
          nama: namaKat,
          jenisPeriode: String(dataKat[i][4] || "TAHUNAN").toUpperCase(),
          targetJenjang: String(dataKat[i][10] || "ALL").split(",").map(function(s) { return s.trim().toUpperCase(); }),
          targetKepeg: String(dataKat[i][11] || "ALL").split(",").map(function(s) { return s.trim().toUpperCase(); }),
          targetTugas: String(dataKat[i][12] || "ALL").split(",").map(function(s) { return s.trim().toUpperCase(); })
        });
      }
    }

    // 4. Ambil data unggahan dari Database_Efile
    var shEfile = getEfileSheet_("Database_Efile");
    var dataEfile = shEfile ? shEfile.getDataRange().getDisplayValues() : [];
    
    // Petakan unggahan berdasarkan Kategori -> PTK ID
    var uploadMap = {}; // key: idKat + "_" + ptkId
    for (var k = 1; k < dataEfile.length; k++) {
      var ePtk = String(dataEfile[k][0]).trim();
      var ePtkNama = String(dataEfile[k][1]).trim().toUpperCase();
      var eKat = String(dataEfile[k][2]).trim();
      var eThn = String(dataEfile[k][4]).trim();
      var eStatus = String(dataEfile[k][7]).trim();

      // Filter Tahun jika bukan SEMUA
      if (tahun && tahun !== "SEMUA") {
        if (eThn !== tahun && !eThn.includes(tahun)) continue;
      }

      var matchedPtk = ptkLookup[ePtk] || ptkLookup[ePtkNama];
      if (matchedPtk) {
        var mapKey = eKat + "_" + matchedPtk.id_ptk;
        uploadMap[mapKey] = eStatus;
      }
    }

    // 5. Hitung rekapitulasi capaian untuk setiap Kategori untuk unit terpilih
    var rekapResult = [];
    listKategori.forEach(function(kat) {
      var targetPegawaiKategori = ptkList.filter(function(p) {
        if (kat.targetJenjang.length > 0 && kat.targetJenjang[0] !== "ALL") {
          if (kat.targetJenjang.indexOf(String(p.jenjang || "").toUpperCase()) === -1) return false;
        }
        if (kat.targetKepeg.length > 0 && kat.targetKepeg[0] !== "ALL") {
          if (kat.targetKepeg.indexOf(String(p.status || "").toUpperCase()) === -1) return false;
        }
        if (kat.targetTugas.length > 0 && kat.targetTugas[0] !== "ALL") {
          if (kat.targetTugas.indexOf(String(p.tugas || "").toUpperCase()) === -1) return false;
        }
        return true;
      });

      var jmlTarget = targetPegawaiKategori.length;
      var jmlUnggah = 0;
      var jmlDiproses = 0;
      var jmlDisetujui = 0;
      var jmlRevisi = 0;
      var jmlDitolak = 0;

      targetPegawaiKategori.forEach(function(p) {
        var statusUpload = uploadMap[kat.id + "_" + p.id_ptk];
        if (statusUpload) {
          jmlUnggah++;
          var st = statusUpload.toLowerCase();
          if (st.includes("setuju") || st.includes("ok") || st.includes("valid")) jmlDisetujui++;
          else if (st.includes("revisi")) jmlRevisi++;
          else if (st.includes("tolak") || st.includes("ditolak")) jmlDitolak++;
          else jmlDiproses++;
        }
      });

      var jmlBelum = Math.max(0, jmlTarget - jmlUnggah);

      rekapResult.push({
        kategori: kat.nama,
        jml: jmlTarget,
        sudah: jmlUnggah,
        belum: jmlBelum,
        diproses: jmlDiproses,
        disetujui: jmlDisetujui,
        revisi: jmlRevisi,
        ditolak: jmlDitolak
      });
    });

    return JSON.stringify({ success: true, rekap: rekapResult, totalPegawai: totalPegawai });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}