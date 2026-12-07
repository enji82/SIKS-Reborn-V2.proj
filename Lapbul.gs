/* ======================================================================
   LAPBUL.GS - FULL ENGINE (KELOLA, STATUS, & DASHBOARD)
   100% COMPLIANT DENGAN BAB VIII (getDisplayValues)
   ====================================================================== */

const KONFIG_LAPBUL = {
    SD_DB: "LAPBUL_SD_DB",
    PAUD_DB: "LAPBUL_PAUD_DB",
    USER_DB: "USER_DB"
};

function getLapbulSheet_(dbKey, sheetName) {
  if (typeof USE_CENTRAL_LAYANAN_DB !== "undefined" && USE_CENTRAL_LAYANAN_DB) {
    if (dbKey === KONFIG_LAPBUL.SD_DB && sheetName === "Input SD") {
      var centralSd = getLayananCentralSheet("tbl_lapbul_sd");
      if (centralSd) return centralSd;
    }
    if (dbKey === KONFIG_LAPBUL.PAUD_DB && sheetName === "Input PAUD") {
      var centralPaud = getLayananCentralSheet("tbl_lapbul_paud");
      if (centralPaud) return centralPaud;
    }
  }
  return getSheet(dbKey, sheetName);
}

/* ======================================================================
   0. INISIALISASI SCHEMA (MENAMBAH KOLOM DATA PTK)
   ====================================================================== */
function initLapbulSchema() {
  var sheetSD = getLapbulSheet_(KONFIG_LAPBUL.SD_DB, "Input SD");
  if (sheetSD) {
    var headers = sheetSD.getRange(1, 1, 1, sheetSD.getLastColumn()).getValues()[0];
    var hasDataPtk = false;
    for (var i = 0; i < headers.length; i++) {
      if (String(headers[i]).toLowerCase().trim() === "data ptk") {
        hasDataPtk = true; break;
      }
    }
    if (!hasDataPtk) {
      sheetSD.getRange(1, headers.length + 1).setValue("Data PTK");
    }
  }
  var sheetPAUD = getLapbulSheet_(KONFIG_LAPBUL.PAUD_DB, "Input PAUD");
  if (sheetPAUD) {
    var headersPaud = sheetPAUD.getRange(1, 1, 1, sheetPAUD.getLastColumn()).getValues()[0];
    var hasDataPtkPaud = false;
    for (var j = 0; j < headersPaud.length; j++) {
      if (String(headersPaud[j]).toLowerCase().trim() === "data ptk") {
        hasDataPtkPaud = true; break;
      }
    }
    if (!hasDataPtkPaud) {
      sheetPAUD.getRange(1, headersPaud.length + 1).setValue("Data PTK");
    }
  }
  return "Schema updated";
}

function getLapbulPtkInduk(npsn, statusSekolah) {
  try {
    var rawData = (statusSekolah === "Negeri") ? getDataPTKSD() : getDataPTKSDS();
    var allData = JSON.parse(rawData);
    var targetNpsn = String(npsn).trim().toUpperCase();
    var filtered = allData.filter(function(item) {
      return String(item.npsn).trim().toUpperCase() === targetNpsn;
    });
    // Add default values for lapbul specific inputs
    filtered.forEach(function(item) {
      item.mengajar_kelas = item.mengajar_kelas || "-";
      item.mengajar = item.mengajar_kelas;
      item.absen_dd = ""; item.absen_dl = ""; item.absen_ct = ""; 
      item.absen_cap = ""; item.absen_cs = ""; item.absen_cm = ""; item.absen_a = "";
    });
    return JSON.stringify({ success: true, data: filtered });
  } catch (e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

function searchLapbulPtkGlobal(keyword) {
  try {
    var key = String(keyword).trim().toLowerCase();
    if (key.length < 3) return JSON.stringify({ success: true, data: [] });
    
    var dataSDN = JSON.parse(getDataPTKSD());
    var dataSDS = JSON.parse(getDataPTKSDS());
    var dataPAUD = (typeof getDataPTKPAUD === "function") ? JSON.parse(getDataPTKPAUD()) : [];
    var allData = dataSDN.concat(dataSDS).concat(dataPAUD);
    
    var matched = allData.filter(function(item) {
      var n = String(item.nama_lengkap || "").toLowerCase();
      var nip = String(item.nip || item.niy || "").toLowerCase();
      var nuptk = String(item.nuptk || "").toLowerCase();
      return n.indexOf(key) > -1 || nip.indexOf(key) > -1 || nuptk.indexOf(key) > -1;
    });
    
    matched = matched.slice(0, 20); // Limit to 20 results
    matched.forEach(function(item) {
      item.mengajar_kelas = item.mengajar_kelas || "-";
      item.mengajar = item.mengajar_kelas;
      item.absen_dd = ""; item.absen_dl = ""; item.absen_ct = ""; 
      item.absen_cap = ""; item.absen_cs = ""; item.absen_cm = ""; item.absen_a = "";
    });
    return JSON.stringify({ success: true, data: matched });
  } catch (e) {
    return JSON.stringify({ success: false, message: e.message });
  }
}

function getLapbulPresensiAbsenMap(tahun, bulan, unit) {
  try {
    if (!tahun || !bulan) return JSON.stringify({ success: false, map: {} });
    var raw = getSiabaPresensiHarian(String(tahun), String(bulan), unit || "SEMUA");
    var parsed = JSON.parse(raw);
    if (parsed.error || !parsed.headers || !parsed.rows) {
      return JSON.stringify({ success: false, map: {}, message: parsed.error || "Data presensi tidak tersedia." });
    }
    var h = parsed.headers.map(function(x) { return String(x || "").toLowerCase().trim(); });
    var findH = function(names) {
      for (var k = 0; k < names.length; k++) {
        var idx = h.indexOf(names[k]);
        if (idx > -1) return idx;
      }
      return -1;
    };
    var idxNip = findH(["nip"]);
    var idxHk = findH(["hk", "hari kerja"]);
    var idxH = findH(["h", "hadir"]);
    var idxDd = findH(["dd", "dinas dalam"]);
    var idxDl = findH(["dl", "dinas luar"]);
    var idxCt = findH(["ct", "cuti tahunan"]);
    var idxCap = findH(["cap", "cuti alasan penting"]);
    var idxCs = findH(["cs", "cuti sakit"]);
    var idxCm = findH(["cm", "cuti melahirkan"]);
    var idxA = findH(["a", "alpa", "tk", "tanpa keterangan"]);

    var map = {};
    if (idxNip === -1) return JSON.stringify({ success: true, map: map });

    var months = ["januari","februari","maret","april","mei","juni","juli","agustus","september","oktober","november","desember"];
    var mIdx = months.indexOf(String(bulan).toLowerCase().trim()) + 1;
    var yNum = parseInt(tahun, 10) || new Date().getFullYear();
    var numDays = mIdx > 0 ? new Date(yNum, mIdx, 0).getDate() : 31;
    var konfig = parsed.konfig || {};
    var kalenderLibur = Array.isArray(konfig.kalenderLibur) ? konfig.kalenderLibur : [];
    var liburSet = {};
    kalenderLibur.forEach(function(item) {
      if (item && item.tanggal) liburSet[String(item.tanggal).substring(0, 10)] = true;
    });
    var now = new Date();
    var curY = now.getFullYear(), curM = now.getMonth() + 1, curD = now.getDate();

    parsed.rows.forEach(function(r) {
      var nip = String(r[idxNip] || "").replace(/[^0-9]/g, "").trim();
      if (!nip) return;
      var numAt = function(idx) {
        if (idx === -1) return 0;
        var v = parseInt(r[idx], 10);
        return isNaN(v) ? 0 : v;
      };
      var valOrEmpty = function(idx) {
        var v = numAt(idx);
        return v > 0 ? String(v) : "";
      };
      var valA = 0;
      if (idxA > -1) {
        valA = numAt(idxA);
      } else if (mIdx > 0) {
        for (var d = 1; d <= numDays; d++) {
          var isFuture = (yNum > curY) || (yNum === curY && mIdx > curM) || (yNum === curY && mIdx === curM && d > curD);
          if (isFuture) continue;
          var dow = new Date(yNum, mIdx - 1, d).getDay();
          if (dow === 0 || dow === 6) continue;
          var dStr = yNum + "-" + (mIdx < 10 ? "0" + mIdx : mIdx) + "-" + (d < 10 ? "0" + d : d);
          if (liburSet[dStr]) continue;
          var dIdxC = 22 + (d - 1) * 2;
          var pIdxC = 23 + (d - 1) * 2;
          var strD = String(r[dIdxC] || "").trim().toUpperCase();
          var strP = String(r[pIdxC] || "").trim().toUpperCase();
          var isDValid = (strD && strD !== "-" && strD !== "0" && strD !== "TP");
          var isPValid = (strP && strP !== "-" && strP !== "0" && strP !== "TP");
          if (!isDValid && !isPValid) {
            valA++;
          }
        }
      }
      map[nip] = {
        dd: valOrEmpty(idxDd),
        dl: valOrEmpty(idxDl),
        ct: valOrEmpty(idxCt),
        cap: valOrEmpty(idxCap),
        cs: valOrEmpty(idxCs),
        cm: valOrEmpty(idxCm),
        a: valA > 0 ? String(valA) : ""
      };
    });
    return JSON.stringify({ success: true, map: map });
  } catch (e) {
    return JSON.stringify({ success: false, map: {}, message: e.message });
  }
}

/* ======================================================================
   1. MODUL KELOLA DATA (PARTIAL FETCH)
   ====================================================================== */
function getLapbulKelolaData(filterJenjang, filterBulan, filterTahun, filterStatus, keyword) {
  var result = [];
  var LIMIT_PER_SHEET = 5000; // Menggunakan batas 5000 baris agar filter periode laporan tidak memotong data lama (cukup untuk ~6 tahun data)

  var reqJenjang = String(filterJenjang || "").toUpperCase().trim();
  var reqBulan = String(filterBulan || "").toLowerCase().trim();
  var reqTahun = String(filterTahun || "").toLowerCase().trim();
  var reqStatus = String(filterStatus || "").toLowerCase().trim();
  var reqKey = String(keyword || "").toLowerCase().trim();

  var cleanStringDate = function(val) {
      if (!val) return "-";
      var s = String(val).replace(/['"]/g, "").trim();
      if (s === "") return "-";
      return s;
  };

  var letterToColIndex = function(letter) {
      var col = 0;
      for (var i = 0; i < letter.length; i++) {
          col = col * 26 + (letter.charCodeAt(i) - 64);
      }
      return col - 1;
  };

  var sumCols = function(rowDisplayValues, startLetter, endLetter) {
      var startIdx = letterToColIndex(startLetter);
      var endIdx = letterToColIndex(endLetter);
      var total = 0;
      for (var i = startIdx; i <= endIdx; i++) {
          var val = parseFloat(String(rowDisplayValues[i] || "").replace(/,/g, "")) || 0;
          total += val;
      }
      return total;
  };

  var fetchDataSmart = function(dbKey, sheetName, sourceLabel) {
      var sourceResult = [];
      try {
          var sheet = getLapbulSheet_(dbKey, sheetName);
          if (!sheet) return [];

          var lastRow = sheet.getLastRow();
          if (lastRow < 2) return []; 

          var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });

          var idx = {
              nama: headers.indexOf("nama sekolah") > -1 ? headers.indexOf("nama sekolah") : headers.indexOf("nama"),
              npsn: headers.indexOf("npsn"),
              bulan: headers.indexOf("bulan"),
              tahun: headers.indexOf("tahun"),
              jenjang: headers.indexOf("jenjang"),
              statusSekolah: headers.findIndex(function(h) { return h.includes("status sekolah") || h === "status"; }),
              rombel: headers.findIndex(function(h) { return h.includes("rombel") || h.includes("jml") || h.includes("total"); }),
              file: headers.findIndex(function(h) { return h.includes("file") || h.includes("dokumen"); })
          };

          var findHeaderIdx = function(strList, defaultIdx) {
              for (var k = 0; k < strList.length; k++) {
                  var found = headers.indexOf(strList[k]);
                  if (found > -1) return found;
              }
              return defaultIdx;
          };

          var col = {
              tglKirim: findHeaderIdx(["tanggal kirim", "tgl kirim", "timestamp"], 0),
              userKirim: findHeaderIdx(["pengirim", "user kirim"], (sourceLabel === 'PAUD' ? 43 : 219)),
              tglEdit: findHeaderIdx(["tanggal edit", "tgl edit"], (sourceLabel === 'PAUD' ? 44 : 220)),
              userEdit: findHeaderIdx(["pengedit", "user edit"], (sourceLabel === 'PAUD' ? 45 : 221)),
              tglVerif: findHeaderIdx(["tanggal verifikasi", "tgl verif"], (sourceLabel === 'PAUD' ? 46 : 222)),
              userVerif: findHeaderIdx(["verifikator", "user verif"], (sourceLabel === 'PAUD' ? 47 : 223)),
              statusData: findHeaderIdx(["status data", "status laporan", "status"], (sourceLabel === 'PAUD' ? 48 : 218)),
              ket: findHeaderIdx(["keterangan", "ket"], (sourceLabel === 'PAUD' ? 49 : 224))
          };

          var startRow = Math.max(2, lastRow - LIMIT_PER_SHEET + 1); 
          var numRows = (lastRow - startRow + 1);
          if (numRows < 1) return [];

          var data = sheet.getRange(startRow, 1, numRows, sheet.getLastColumn()).getDisplayValues();

          for (var i = data.length - 1; i >= 0; i--) {
              var row = data[i];
              var realRowNumber = startRow + i; 

              if (reqBulan && String(row[idx.bulan]||"").toLowerCase() !== reqBulan) continue;
              if (reqTahun && String(row[idx.tahun]||"").toLowerCase() !== reqTahun) continue;
              if (reqJenjang && String(row[idx.jenjang]||"").toUpperCase() !== reqJenjang) continue;

              var rStatusData = String(row[col.statusData] || "Diproses");
              if (rStatusData.toLowerCase().includes("hapus")) continue;
              if (reqStatus && !rStatusData.toLowerCase().includes(reqStatus)) continue;

              var rNama = (idx.nama > -1) ? String(row[idx.nama]) : "Tanpa Nama";
              var rNpsn = (idx.npsn > -1) ? String(row[idx.npsn]) : "";
              if (reqKey && !rNama.toLowerCase().includes(reqKey) && !rNpsn.includes(reqKey)) continue;
              
              var rowDataObj = {};
              for (var h = 0; h < headers.length; h++) {
                  var rawHdr = String(headers[h]).toLowerCase().trim();
                  var keyHdr = rawHdr.replace(/\s+/g, '_');
                  if (keyHdr) rowDataObj[keyHdr] = row[h];
              }

              var rMurid = 0, rKS = 0, rGuru = 0, rTendik = 0, rPTK = 0;
              var rCpns = 0, rPns = 0, rPppk = 0, rPppkPw = 0, rGty = 0, rPty = 0, rGtt = 0, rPtt = 0;
              
              var sumArr = function(arrLetters) {
                  var tot = 0;
                  for (var c = 0; c < arrLetters.length; c++) {
                      var hIdx = letterToColIndex(arrLetters[c].toUpperCase());
                      tot += (parseFloat(String(row[hIdx] || "").replace(/,/g, "")) || 0);
                  }
                  return tot;
              };
              
              var sumCols = function(rowArr, startLetter, endLetter) {
                  var sIdx = letterToColIndex(startLetter);
                  var eIdx = letterToColIndex(endLetter);
                  var tot = 0;
                  for (var c = sIdx; c <= eIdx; c++) {
                      tot += (parseFloat(String(rowArr[c] || "").replace(/,/g, "")) || 0);
                  }
                  return tot;
              };
              
              var sumByHeaders = function(fallbackValue, headerList) {
                  var tot = 0;
                  var found = false;
                  for (var c = 0; c < headerList.length; c++) {
                      var keyHdr = headerList[c].toLowerCase().trim().replace(/\s+/g, '_');
                      if (rowDataObj[keyHdr] !== undefined && rowDataObj[keyHdr] !== "") {
                          found = true;
                          tot += (parseFloat(String(rowDataObj[keyHdr] || "").replace(/,/g, "")) || 0);
                      }
                  }
                  return found ? tot : fallbackValue;
              };

              if (sourceLabel === 'PAUD') {
                  rMurid = parseFloat(String(row[letterToColIndex("AZ")] || "").replace(/,/g, "")) || 0;
                  if (rMurid === 0) {
                      var usiaPfx = ["u01","u12","u23","u34","u45","u56","u6"];
                      var sumM = 0;
                      for (var ui = 0; ui < usiaPfx.length; ui++) {
                          var px = usiaPfx[ui];
                          var aw = (parseFloat(rowDataObj[px + "_awal_l"] || 0) + parseFloat(rowDataObj[px + "_awal_p"] || 0));
                          var ms = (parseFloat(rowDataObj[px + "_masuk_l"] || 0) + parseFloat(rowDataObj[px + "_masuk_p"] || 0));
                          var kl = (parseFloat(rowDataObj[px + "_keluar_l"] || 0) + parseFloat(rowDataObj[px + "_keluar_p"] || 0));
                          sumM += (aw + ms - kl);
                      }
                      if (sumM > 0) rMurid = sumM;
                  }
                  rKS = sumCols(row, "AA", "AD");
                  rGuru = sumCols(row, "AE", "AL") + sumCols(row, "BB", "BI");
                  rTendik = sumCols(row, "AM", "AP") + sumCols(row, "BJ", "BU");
                  rPTK = rKS + rGuru + rTendik;
                  var rawPtkPaudStr = rowDataObj["data ptk"] || rowDataObj["data_ptk"] || "";
                  if (rPTK === 0 && rawPtkPaudStr) {
                      try {
                          var arrPtkPaud = JSON.parse(rawPtkPaudStr);
                          if (Array.isArray(arrPtkPaud)) {
                              rPTK = arrPtkPaud.length;
                              for (var pi = 0; pi < arrPtkPaud.length; pi++) {
                                  var pItem = arrPtkPaud[pi] || {};
                                  var pJab = String(pItem.jabatan || "").toLowerCase();
                                  var pSt = String(pItem.status || "").toUpperCase();
                                  var isKsP = pJab.indexOf("kepala") > -1 || pJab === "ks" || pJab === "kepsek";
                                  var isGuruP = !isKsP && pJab.indexOf("guru") > -1;
                                  if (isKsP) rKS++;
                                  else if (isGuruP) rGuru++;
                                  else rTendik++;

                                  if (pSt.indexOf("CPNS") > -1) rCpns++;
                                  else if (pSt.indexOf("PNS") > -1) rPns++;
                                  else if (pSt.indexOf("PPPK") > -1 && (pSt.indexOf("PARUH") > -1 || pSt.indexOf("PW") > -1)) rPppkPw++;
                                  else if (pSt.indexOf("PPPK") > -1) rPppk++;
                                  else if (pSt.indexOf("GTY") > -1) rGty++;
                                  else if (pSt.indexOf("PTY") > -1) rPty++;
                                  else if (pSt.indexOf("GTT") > -1) rGtt++;
                                  else if (pSt.indexOf("PTT") > -1) rPtt++;
                                  else if (isKsP || isGuruP) rGtt++;
                                  else rPtt++;
                              }
                          }
                      } catch (ePtk) {}
                  }
                  
                  rPns = sumArr(["AC","AG","AK","BD","BH","BK","BN","BQ","BT"]);
                  rPppk = sumArr(["AD","AH","AL","BE","BI","BL","BO","BR","BU"]);
                  rGty = sumArr(["AA","AE","AI","BB","BF"]);
                  rPty = sumArr(["AM","AN","AO","AP"]);
                  rGtt = sumArr(["AB","AF","AJ","BC","BG"]);
                  rPtt = sumArr(["BJ","BM","BP","BS"]);
              } else {
                  rMurid = parseFloat(String(row[letterToColIndex("HS")] || "").replace(/,/g, "")) || 0;
                  
                  // Gunakan kolom dinamis berdasarkan header (untuk mengatasi pergeseran kolom manual), fallback ke EE dkk.
                  rKS = sumByHeaders(sumCols(row, "EE", "EG"), ["ks_pns", "ks_pppk", "ks_non_asn"]);
                  rGuru = sumByHeaders(sumCols(row, "EH", "FP"), ["gk_cpns", "gk_pns", "gk_pppk", "gk_pppk_pw", "gk_gty", "gk_gtt", "gpai_cpns", "gpai_pns", "gpai_pppk", "gpai_pppk_pw", "gpai_gty", "gpai_gtt", "gpjok_cpns", "gpjok_pns", "gpjok_pppk", "gpjok_pppk_pw", "gpjok_gty", "gpjok_gtt", "gpa_kris_pns", "gpa_kris_pppk", "gpa_kris_pppk_pw", "gpa_kris_gty", "gpa_kris_gtt", "gpa_kat_pns", "gpa_kat_pppk", "gpa_kat_pppk_pw", "gpa_kat_gty", "gpa_kat_gtt", "gbing_pns", "gbing_pppk", "gbing_pppk_pw", "gbing_gty", "gbing_gtt", "gmap_pns", "gmap_pppk", "gmap_pppk_pw", "gmap_gty", "gmap_gtt"]);
                  rTendik = sumByHeaders(sumCols(row, "FQ", "HI"), ["puo_pns", "puo_pppk", "puo_pppk_pw", "puo_pty", "puo_ptt", "olo_pns", "olo_pppk", "olo_pppk_pw", "olo_pty", "olo_ptt", "plo_pns", "plo_pppk", "plo_pppk_pw", "plo_pty", "plo_ptt", "ptlo_pns", "ptlo_pppk", "ptlo_pppk_pw", "ptlo_pty", "ptlo_ptt", "adm_kan_pns", "adm_kan_pppk", "adm_kan_pppk_pw", "adm_kan_pty", "adm_kan_ptt", "pjg_pns", "pjg_pppk", "pjg_pppk_pw", "pjg_pty", "pjg_ptt", "tas_pns", "tas_pppk", "tas_pppk_pw", "tas_pty", "tas_ptt", "pust_pns", "pust_pppk", "pust_pppk_pw", "pust_pty", "pust_ptt", "tdklain_pns", "tdklain_pppk", "tdklain_pppk_pw", "tdklain_pty", "tdklain_ptt"]);
                  rPTK = rKS + rGuru + rTendik;
                  
                  rCpns = sumByHeaders(sumCols(row, "HW", "IA"), ["gk_cpns", "gpai_cpns", "gpjok_cpns"]);
                  rPns = sumByHeaders(sumArr(["EE","EH","EM","ER","EW","FB","FG","FL","FQ","FV","GA","GF","GK","GP","GU","GZ","HE"]), ["ks_pns", "gk_pns", "gpai_pns", "gpjok_pns", "gpa_kris_pns", "gpa_kat_pns", "gbing_pns", "gmap_pns", "puo_pns", "olo_pns", "plo_pns", "ptlo_pns", "adm_kan_pns", "pjg_pns", "tas_pns", "pust_pns", "tdklain_pns"]);
                  rPppk = sumByHeaders(sumArr(["EF","EI","EN","ES","EX","FC","FH","FM","FR","FW","GB","GG","GL","GQ","GV","HA","HF"]), ["ks_pppk", "gk_pppk", "gpai_pppk", "gpjok_pppk", "gpa_kris_pppk", "gpa_kat_pppk", "gbing_pppk", "gmap_pppk", "puo_pppk", "olo_pppk", "plo_pppk", "ptlo_pppk", "adm_kan_pppk", "pjg_pppk", "tas_pppk", "pust_pppk", "tdklain_pppk"]);
                  rPppkPw = sumByHeaders(sumArr(["EJ","EO","ET","EY","FD","FI","FN","FS","FX","GC","GH","GM","GR","GW","HB","HG"]), ["gk_pppk_pw", "gpai_pppk_pw", "gpjok_pppk_pw", "gpa_kris_pppk_pw", "gpa_kat_pppk_pw", "gbing_pppk_pw", "gmap_pppk_pw", "puo_pppk_pw", "olo_pppk_pw", "plo_pppk_pw", "ptlo_pppk_pw", "adm_kan_pppk_pw", "pjg_pppk_pw", "tas_pppk_pw", "pust_pppk_pw", "tdklain_pppk_pw"]);
                  rGty = sumByHeaders(sumArr(["EK","EP","EU","EZ","FE","FJ","FO"]), ["gk_gty", "gpai_gty", "gpjok_gty", "gpa_kris_gty", "gpa_kat_gty", "gbing_gty", "gmap_gty"]);
                  rPty = sumByHeaders(sumArr(["FT","FY","GD","GI","GN","GS","GX","HC","HH"]), ["puo_pty", "olo_pty", "plo_pty", "ptlo_pty", "adm_kan_pty", "pjg_pty", "tas_pty", "pust_pty", "tdklain_pty"]);
                  rGtt = sumByHeaders(sumArr(["EL","EQ","EV","FA","FF","FK","FP"]), ["gk_gtt", "gpai_gtt", "gpjok_gtt", "gpa_kris_gtt", "gpa_kat_gtt", "gbing_gtt", "gmap_gtt"]);
                  rPtt = sumByHeaders(sumArr(["FU","FZ","GE","GJ","GO","GT","GY","HD","HI"]), ["puo_ptt", "olo_ptt", "plo_ptt", "ptlo_ptt", "adm_kan_ptt", "pjg_ptt", "tas_ptt", "pust_ptt", "tdklain_ptt"]);
                  
                  // Tangani KS NON ASN (bisa GTY/GTT secara konsep, tapi kolomnya tersendiri)
                  var rKsNonAsn = sumByHeaders(0, ["ks_non_asn"]);
                  if (rKsNonAsn > 0) {
                      // Tambahkan ke GTT jika status guru bukan PNS/PPPK/GTY, atau sediakan kolom khusus di rekap
                      rGtt += rKsNonAsn; 
                  }
              }

              var rJmlStatus = rCpns + rPns + rPppk + rPppkPw + rGty + rPty + rGtt + rPtt;

              sourceResult.push({
                  rowId: realRowNumber,
                  source: sourceLabel,
                  namaSekolah: rNama,
                  npsn: rNpsn,
                  bulan: String(row[idx.bulan]||""),
                  tahun: String(row[idx.tahun]||""),
                  jenjang: String(row[idx.jenjang]||""),
                  statusSekolah: (idx.statusSekolah > -1) ? row[idx.statusSekolah] : "",
                  rombel: (idx.rombel > -1) ? (parseInt(row[idx.rombel]) || 0) : 0,
                  murid: rMurid,
                  ks: rKS,
                  guru: rGuru,
                  tendik: rTendik,
                  ptk: rPTK,
                  cpns: rCpns,
                  pns: rPns,
                  pppk: rPppk,
                  pppkPw: rPppkPw,
                  gty: rGty,
                  pty: rPty,
                  gtt: rGtt,
                  ptt: rPtt,
                  jmlStatus: rJmlStatus,
                  fileUrl: (idx.file > -1) ? row[idx.file] : "",
                  tglKirim: cleanStringDate(row[col.tglKirim]),
                  userKirim: row[col.userKirim] || "-",
                  tglEdit: cleanStringDate(row[col.tglEdit]),
                  userEdit: row[col.userEdit] || "-",
                  tglVerif: cleanStringDate(row[col.tglVerif]),
                  verifikator: row[col.userVerif] || "-",
                  statusData: rStatusData,
                  keterangan: row[col.ket] || "",
                  rowDataObj: rowDataObj
              });
          }
      } catch (e) {
          Logger.log("Error pada fetchDataSmart (" + sourceLabel + "): " + e.toString() + "\n" + (e.stack || ""));
      }
      return sourceResult;
  };

  var dataPAUD = fetchDataSmart(KONFIG_LAPBUL.PAUD_DB, "Input PAUD", "PAUD");
  var dataSD = fetchDataSmart(KONFIG_LAPBUL.SD_DB, "Input SD", "SD");
  
  return dataPAUD.concat(dataSD);
}

/* ======================================================================
   2. MODUL: MASTER DATA & PENYIMPANAN
   ====================================================================== */
function migrasiDataSekolahKeMasterBaru() {
  try {
    if (typeof getMasterSpreadsheet_ !== "function") return "getMasterSpreadsheet_ tidak ditemukan.";
    var shMaster = getMasterSpreadsheet_().getSheetByName("tbl_sekolah");
    var shOld = getSheet(KONFIG_LAPBUL.USER_DB, "Data_Sekolah");
    if (!shMaster || !shOld) return "Sheet tbl_sekolah atau Data_Sekolah tidak ditemukan.";

    var extraCols = ["yayasan", "no_sk_pendirian", "tgl_pendirian", "no_sk_ijin", "tgl_ijin", "akreditasi", "skor", "no_sertifikat", "tgl_sertifikat"];
    var mHeaders = shMaster.getRange(1, 1, 1, shMaster.getLastColumn()).getValues()[0].map(function(h) { return String(h || "").toLowerCase().trim(); });
    for (var c = 0; c < extraCols.length; c++) {
      if (mHeaders.indexOf(extraCols[c]) === -1) {
        shMaster.getRange(1, mHeaders.length + 1).setValue(extraCols[c]);
        mHeaders.push(extraCols[c]);
      }
    }

    var oldRows = shOld.getDataRange().getDisplayValues();
    var oldMap = {};
    for (var i = 1; i < oldRows.length; i++) {
      var npsn = String(oldRows[i][0] || "").trim();
      if (npsn) oldMap[npsn] = oldRows[i];
    }

    var mData = shMaster.getDataRange().getValues();
    var updated = 0;
    for (var m = 1; m < mData.length; m++) {
      var mNpsn = String(mData[m][0] || "").trim();
      var src = oldMap[mNpsn];
      if (!src) continue;
      if (!mData[m][4] && src[13]) shMaster.getRange(m + 1, 5).setValue(src[13]);
      if (!mData[m][8] && src[14]) shMaster.getRange(m + 1, 9).setValue(src[14]);
      if (!mData[m][9] && src[15]) shMaster.getRange(m + 1, 10).setValue(src[15]);
      for (var k = 0; k < extraCols.length; k++) {
        var colIdx = mHeaders.indexOf(extraCols[k]);
        if (colIdx > -1 && src[4 + k]) {
          shMaster.getRange(m + 1, colIdx + 1).setValue(src[4 + k]);
        }
      }
      updated++;
    }
    if (typeof invalidateMasterCache === "function") invalidateMasterCache();
    return "Migrasi selesai: " + updated + " sekolah diperbarui ke tbl_sekolah.";
  } catch (e) {
    return "Error migrasi: " + e.toString();
  }
}

function getSekolahByNPSN(npsn) {
  try {
    var targetNpsn = String(npsn).trim();
    if (typeof getMasterSpreadsheet_ === "function") {
      var shMaster = getMasterSpreadsheet_().getSheetByName("tbl_sekolah");
      if (shMaster && shMaster.getLastRow() >= 2) {
        var mData = shMaster.getDataRange().getDisplayValues();
        for (var m = 1; m < mData.length; m++) {
          if (String(mData[m][0]).trim() === targetNpsn) {
            return {
              found: true,
              npsn: mData[m][0],
              jenjang: mData[m][1],
              nama_sekolah: mData[m][2],
              status_sekolah: mData[m][3]
            };
          }
        }
      }
    }
    const sheet = getSheet(KONFIG_LAPBUL.USER_DB, "Data_Sekolah");
    const data = sheet.getDataRange().getDisplayValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === targetNpsn) {
        return {
          found: true,
          npsn: data[i][0],
          jenjang: data[i][1],
          nama_sekolah: data[i][2],
          status_sekolah: data[i][3]
        };
      }
    }
    return { found: false };
  } catch (e) { return { error: e.toString() }; }
}

/* ======================================================================
   MEMUAT MASTER SEKOLAH (DARI SIKS_DB_MASTER -> tbl_sekolah)
   ====================================================================== */
function getAllSchoolsList() {
  try {
    const fmtDate = function(d) {
      if (!d) return "";
      var strD = String(d).trim();
      if (strD.includes("-")) {
         var p = strD.split("-");
         if(p[2] && p[2].length === 4) return p[2]+"-"+p[1]+"-"+p[0]; 
      }
      return strD;
    };

    if (typeof getMasterSpreadsheet_ === "function") {
      var shMaster = getMasterSpreadsheet_().getSheetByName("tbl_sekolah");
      if (shMaster && shMaster.getLastRow() >= 2) {
        var mHeaders = shMaster.getRange(1, 1, 1, shMaster.getLastColumn()).getValues()[0].map(function(h) { return String(h || "").toLowerCase().trim(); });
        var idxOf = function(col) { return mHeaders.indexOf(col); };
        var iNpsn = idxOf("npsn") > -1 ? idxOf("npsn") : 0;
        var iNama = idxOf("nama_sekolah") > -1 ? idxOf("nama_sekolah") : (idxOf("nama") > -1 ? idxOf("nama") : 1);
        var iJenjang = idxOf("jenjang") > -1 ? idxOf("jenjang") : 2;
        var iStatus = idxOf("status_sekolah") > -1 ? idxOf("status_sekolah") : (idxOf("status") > -1 ? idxOf("status") : 3);
        var iAlamat = idxOf("alamat") > -1 ? idxOf("alamat") : 4;
        var iTelp = idxOf("telepon") > -1 ? idxOf("telepon") : 8;
        var iEmail = idxOf("email") > -1 ? idxOf("email") : 9;
        var iYay = idxOf("yayasan"), iSkP = idxOf("no_sk_pendirian"), iTglP = idxOf("tgl_pendirian");
        var iSkI = idxOf("no_sk_ijin"), iTglI = idxOf("tgl_ijin"), iAkr = idxOf("akreditasi");
        var iSkor = idxOf("skor"), iSert = idxOf("no_sertifikat"), iTglS = idxOf("tgl_sertifikat");
        var mRows = shMaster.getRange(2, 1, shMaster.getLastRow() - 1, shMaster.getLastColumn()).getDisplayValues();
        return mRows.map(function(r) {
          var npsnVal = String(r[iNpsn] || "").trim();
          var namaVal = String(r[iNama] || "").trim();
          return {
            npsn: npsnVal,
            jenjang: String(r[iJenjang] || "").trim(),
            nama: namaVal,
            status: String(r[iStatus] || "").trim(),
            yayasan: iYay > -1 ? (r[iYay] || "") : "",
            no_sk_pendirian: iSkP > -1 ? (r[iSkP] || "") : "",
            tgl_pendirian: iTglP > -1 ? fmtDate(r[iTglP]) : "",
            no_sk_ijin: iSkI > -1 ? (r[iSkI] || "") : "",
            tgl_ijin: iTglI > -1 ? fmtDate(r[iTglI]) : "",
            akreditasi: iAkr > -1 ? (r[iAkr] || "") : "",
            skor: iSkor > -1 ? (r[iSkor] || "") : "",
            no_sertifikat: iSert > -1 ? (r[iSert] || "") : "",
            tgl_sertifikat: iTglS > -1 ? fmtDate(r[iTglS]) : "",
            alamat: r[iAlamat] || "",
            telepon: r[iTelp] || "",
            email: r[iEmail] || "",
            search_key: (npsnVal + " " + namaVal).toLowerCase()
          };
        });
      }
    }

    const sheet = getSheet(KONFIG_LAPBUL.USER_DB, "Data_Sekolah");
    const lastRow = sheet.getLastRow();
    if (lastRow < 2) return [];
    const data = sheet.getRange(2, 1, lastRow - 1, 16).getDisplayValues();
    return data.map(function(r) {
      return {
        npsn: String(r[0]).trim(),
        jenjang: r[1],
        nama: r[2],
        status: r[3],
        yayasan: r[4],
        no_sk_pendirian: r[5],
        tgl_pendirian: fmtDate(r[6]),
        no_sk_ijin: r[7],
        tgl_ijin: fmtDate(r[8]),
        akreditasi: r[9],
        skor: r[10],
        no_sertifikat: r[11],
        tgl_sertifikat: fmtDate(r[12]),
        alamat: r[13],
        telepon: r[14],
        email: r[15],
        search_key: (String(r[0]) + " " + String(r[2])).toLowerCase()
      };
    });
  } catch (e) {
    Logger.log("Error Get Master: " + e.toString());
    return [];
  }
}

function lapbul_migrasi_header_sd() {
  try {
    var ss = getDB(KONFIG_LAPBUL.SD_DB);
    var sheet = ss.getSheetByName("Input SD");
    if (!sheet) return "Sheet 'Input SD' tidak ditemukan.";
    
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var headerStr = headers.map(function(h) { return String(h).toLowerCase().trim(); });
    
    // Check if Akhir columns exist
    var needsAkhir = headerStr.indexOf("k1 1 akhir l") === -1;
    
    // Check if new Awal/Masuk/Keluar/Absen columns exist
    var needsAwal = headerStr.indexOf("k1 1 awal l") === -1;
    
    if (!needsAwal && !needsAkhir) {
      return "Kolom rincian murid dan Akhir Bulan sudah lengkap di spreadsheet.";
    }

    var newHeaders = [];
    for (var k = 1; k <= 6; k++) {
      var sufs = ['1', '2', '3', 'a', 'b', 'c'];
      sufs.forEach(function(s) {
        var prefix = "K" + k + " " + s.toUpperCase();
        if (needsAwal) {
          newHeaders.push(prefix + " Awal L", prefix + " Awal P");
          newHeaders.push(prefix + " Masuk L", prefix + " Masuk P");
          newHeaders.push(prefix + " Keluar L", prefix + " Keluar P");
          newHeaders.push(prefix + " Absen S", prefix + " Absen I", prefix + " Absen A");
        }
        if (needsAkhir) {
          newHeaders.push(prefix + " Akhir L", prefix + " Akhir P");
        }
      });
    }
    
    if (newHeaders.length === 0) return "Tidak ada kolom baru yang perlu ditambahkan.";

    
    var lastCol = sheet.getLastColumn();
    var maxCol = sheet.getMaxColumns();
    if (lastCol + newHeaders.length > maxCol) {
      sheet.insertColumnsAfter(maxCol, (lastCol + newHeaders.length) - maxCol);
    }
    
    sheet.getRange(1, lastCol + 1, 1, newHeaders.length).setValues([newHeaders]);
    
    // Pastikan kolom "Data PTK" juga ada
    var currentHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var hasDataPtk = false;
    for (var i = 0; i < currentHeaders.length; i++) {
      if (String(currentHeaders[i]).toLowerCase().trim() === "data ptk") {
        hasDataPtk = true; break;
      }
    }
    if (!hasDataPtk) {
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue("Data PTK");
    }

    return "Berhasil menambahkan " + newHeaders.length + " kolom rincian murid baru ke ujung kanan Spreadsheet SD!";
  } catch (e) {
    return "Error: " + e.message;
  }
}

function getLastUploadedReportInfo(sheet, npsn, idxNpsn, idxBulan, idxTahun, idxStatus) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  
  var maxCol = sheet.getLastColumn();
  var rangeValues = sheet.getRange(2, 1, lastRow - 1, maxCol).getDisplayValues();
  
  var arrBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  
  var maxTimeVal = -1;
  var maxBulanStr = "";
  var maxTahunStr = "";
  
  for (var i = 0; i < rangeValues.length; i++) {
    var r = rangeValues[i];
    var st = (idxStatus > -1) ? String(r[idxStatus]).toLowerCase() : "";
    if (st.includes("hapus")) continue;
    
    var rowNpsn = String(r[idxNpsn]).trim().replace(/\.0+$/, "");
    var targetNpsn = String(npsn).trim().replace(/\.0+$/, "");
    
    if (rowNpsn === targetNpsn) {
      var bStr = String(r[idxBulan]).trim();
      var tVal = parseInt(r[idxTahun]) || 0;
      
      var bIdx = -1;
      for (var j = 0; j < arrBulan.length; j++) {
        if (arrBulan[j].toLowerCase() === bStr.toLowerCase()) {
          bIdx = j;
          break;
        }
      }
      if (bIdx > -1 && tVal > 0) {
        var timeVal = (tVal * 12) + bIdx;
        if (timeVal > maxTimeVal) {
          maxTimeVal = timeVal;
          maxBulanStr = arrBulan[bIdx];
          maxTahunStr = String(tVal);
        }
      }
    }
  }
  
  if (maxTimeVal > -1) {
    return { bulan: maxBulanStr, tahun: maxTahunStr, timeVal: maxTimeVal };
  }
  return null;
}

function cekKelengkapanLaporanSebelumnya(npsn, jenjang, bulan, tahun, isEditMode) {
  try {
    var bulanClean = String(bulan).trim();
    var arrBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    
    var idx = -1;
    for (var i = 0; i < arrBulan.length; i++) {
      if (arrBulan[i].toLowerCase() === bulanClean.toLowerCase()) {
        idx = i;
        break;
      }
    }
    
    if (idx === -1) return { success: true, message: "Bulan tidak dikenali, lewati validasi." };
    
    var targetBulanIdx = (idx === 0) ? 11 : (idx - 1);
    var targetTahun = (idx === 0) ? (parseInt(tahun) - 1) : parseInt(tahun);
    var targetBulanStr = arrBulan[targetBulanIdx];
    
    var dbKey = (String(jenjang).toUpperCase() === "PAUD") ? KONFIG_LAPBUL.PAUD_DB : KONFIG_LAPBUL.SD_DB;
    var namaSheet = (String(jenjang).toUpperCase() === "PAUD") ? "Input PAUD" : "Input SD";
    var sheet = getLapbulSheet_(dbKey, namaSheet);
    if(!sheet) return { success: true, message: "Sheet tidak ada, lewati validasi." };
    
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxNpsn = headers.indexOf("npsn");
    var idxBulan = headers.indexOf("bulan");
    var idxTahun = headers.indexOf("tahun");
    var idxStatus = headers.indexOf("status data");
    
    if (idxNpsn > -1 && idxBulan > -1 && idxTahun > -1) {
      var lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        var maxColIndex = sheet.getLastColumn();
        var rangeValues = sheet.getRange(2, 1, lastRow - 1, maxColIndex).getDisplayValues();
        
        if (!isEditMode) {
            for (var i = rangeValues.length - 1; i >= 0; i--) {
              var r = rangeValues[i];
              var st = (idxStatus > -1) ? String(r[idxStatus]).toLowerCase() : "";
              if (st.includes("hapus")) continue;
              
              var rowNpsn = String(r[idxNpsn]).trim().replace(/\.0+$/, "");
              var targetNpsn = String(npsn).trim().replace(/\.0+$/, "");
              
              if (rowNpsn === targetNpsn && 
                  String(r[idxBulan]).trim().toLowerCase() === bulanClean.toLowerCase() && 
                  String(r[idxTahun]).trim() === String(tahun)) {
                return { success: false, message: "Laporan untuk bulan " + bulanClean + " " + tahun + " sudah ada! Silakan gunakan fitur Edit pada tabel data." };
              }
            }
        }
        
        if (String(jenjang).toUpperCase() === "PAUD") {
            var hasReportInSelectedYear = false;
            var targetNpsnClean = String(npsn).trim().replace(/\.0+$/, "");
            for (var yIdx = rangeValues.length - 1; yIdx >= 0; yIdx--) {
                var rY = rangeValues[yIdx];
                var stY = (idxStatus > -1) ? String(rY[idxStatus]).toLowerCase() : "";
                if (stY.includes("hapus")) continue;
                var rowNpsnY = String(rY[idxNpsn]).trim().replace(/\.0+$/, "");
                if (rowNpsnY === targetNpsnClean && String(rY[idxTahun]).trim() === String(tahun)) {
                    hasReportInSelectedYear = true;
                    break;
                }
            }
            if (!hasReportInSelectedYear) {
                if (bulanClean.toLowerCase() === "juli") {
                    return { success: true, message: "Valid" };
                } else {
                    return { success: false, message: "PAUD belum memiliki laporan pada tahun " + tahun + ". Pengisian wajib dimulai dari bulan Juli " + tahun + " sebagai titik awal tahun ajaran." };
                }
            }
        }

        if (bulanClean.toLowerCase() === "juli") {
            var lastRep = getLastUploadedReportInfo(sheet, npsn, idxNpsn, idxBulan, idxTahun, idxStatus);
            if (!lastRep) {
                return { success: true, message: "Valid" };
            }
        }
        
        var prevExists = false;
        for (var i = rangeValues.length - 1; i >= 0; i--) {
          var r = rangeValues[i];
          var st = (idxStatus > -1) ? String(r[idxStatus]).toLowerCase() : "";
          if (st.includes("hapus")) continue;
          
          var rowNpsn = String(r[idxNpsn]).trim().replace(/\.0+$/, "");
          var targetNpsn = String(npsn).trim().replace(/\.0+$/, "");
          
          if (rowNpsn === targetNpsn && 
              String(r[idxBulan]).trim().toLowerCase() === targetBulanStr.toLowerCase() && 
              String(r[idxTahun]).trim() === String(targetTahun)) {
            prevExists = true;
            break;
          }
        }
        
        if (!prevExists) {
            var lastRep = getLastUploadedReportInfo(sheet, npsn, idxNpsn, idxBulan, idxTahun, idxStatus);
            var msg = "Sistem mensyaratkan pengisian laporan harus berurutan.<br>";
            var targetBlnOut = targetBulanStr;
            var targetThnOut = targetTahun;
            if (lastRep) {
              msg += "Laporan bulan terakhir Anda adalah bulan " + lastRep.bulan + " " + lastRep.tahun + ".<br>";
              var lastBlnIdx = arrBulan.indexOf(lastRep.bulan);
              var nextBlnIdx = (lastBlnIdx === 11) ? 0 : (lastBlnIdx + 1);
              var nextThn = (lastBlnIdx === 11) ? (parseInt(lastRep.tahun) + 1) : parseInt(lastRep.tahun);
              msg += "Silakan isi laporan bulan " + arrBulan[nextBlnIdx] + " " + nextThn + " terlebih dahulu.";
              targetBlnOut = arrBulan[nextBlnIdx];
              targetThnOut = nextThn;
            } else {
              msg += "Anda belum pernah mengisi laporan sebelumnya.<br>";
              msg += "Silakan isi laporan bulan Juli " + tahun + " terlebih dahulu.";
              targetBlnOut = "Juli";
              targetThnOut = parseInt(tahun);
            }
            return { success: false, message: msg, targetBulan: targetBlnOut, targetTahun: targetThnOut };
        } else {
            return { success: true, message: "Valid" };
        }
      }
    }
    
    if (bulanClean.toLowerCase() === "juli") return { success: true, message: "Valid" };
    
    var lastRep = getLastUploadedReportInfo(sheet, npsn, idxNpsn, idxBulan, idxTahun, idxStatus);
    var msg = "Sistem mensyaratkan pengisian laporan harus berurutan.<br>";
    var targetBlnOut = targetBulanStr;
    var targetThnOut = targetTahun;
    if (lastRep) {
      msg += "Laporan bulan terakhir Anda adalah bulan " + lastRep.bulan + " " + lastRep.tahun + ".<br>";
      var lastBlnIdx = arrBulan.indexOf(lastRep.bulan);
      var nextBlnIdx = (lastBlnIdx === 11) ? 0 : (lastBlnIdx + 1);
      var nextThn = (lastBlnIdx === 11) ? (parseInt(lastRep.tahun) + 1) : parseInt(lastRep.tahun);
      msg += "Silakan isi laporan bulan " + arrBulan[nextBlnIdx] + " " + nextThn + " terlebih dahulu.";
      targetBlnOut = arrBulan[nextBlnIdx];
      targetThnOut = nextThn;
    } else {
      msg += "Anda belum pernah mengisi laporan sebelumnya.<br>";
      msg += "Silakan isi laporan bulan Juli " + tahun + " terlebih dahulu.";
      targetBlnOut = "Juli";
      targetThnOut = parseInt(tahun);
    }
    return { success: false, message: msg, targetBulan: targetBlnOut, targetTahun: targetThnOut };
    
  } catch(e) {
    return { success: true, message: "Error check, allow." };
  }
}

function simpanLapbulSD_Complex(form, fileData) {
  return prosesSimpanLengkap(KONFIG_LAPBUL.SD_DB, "Input SD", "SD", form, fileData);
}

function simpanLapbulPAUD(form, fileData) {
  return prosesSimpanLengkap(KONFIG_LAPBUL.PAUD_DB, "Input PAUD", "PAUD", form, fileData);
}

function prosesSimpanLengkap(dbKey, namaSheet, source, form, fileData) {
  try {
    var sheet = getLapbulSheet_(dbKey, namaSheet);
    var userLogin = form.user_login || "System";
    
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) { 
      return String(h).toLowerCase().trim(); 
    });
    
    // Cek duplikasi periode (NPSN + Bulan + Tahun)
    var idxNpsn = headers.indexOf("npsn");
    var idxBulan = headers.indexOf("bulan");
    var idxTahun = headers.indexOf("tahun");
    if (idxNpsn > -1 && idxBulan > -1 && idxTahun > -1) {
      var lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        var rangeValues = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
        var formNpsn = String(form.npsn || "").trim();
        var formBulan = String(form.bulan || "").trim().toUpperCase();
        var formTahun = String(form.tahun || "").trim();
        
        for (var r = 0; r < rangeValues.length; r++) {
          var rowVal = rangeValues[r];
          var rowNpsn = String(rowVal[idxNpsn]).trim();
          var rowBulan = String(rowVal[idxBulan]).trim().toUpperCase();
          var rowTahun = String(rowVal[idxTahun]).trim();
          
          if (rowNpsn === formNpsn && rowBulan === formBulan && rowTahun === formTahun) {
            return { success: false, message: "Laporan untuk periode " + form.bulan + " " + form.tahun + " sudah ada. Silakan gunakan menu Edit jika ingin mengubah data." };
          }
        }
      }
    }

    var fileUrl = "";
    if (fileData && fileData.data) {
      var folderId = "1I8DRQYpBbTt1mJwtD1WXVD6UK51TC8El"; 
      var fileName = "Laporan " + source + " - " + form.nama_sekolah + " - " + form.bulan + " " + form.tahun + ".pdf";
      fileUrl = uploadFileToDrive(fileData, folderId, fileName);
    }
    
    var rowData = new Array(headers.length).fill(null); 

    var isi = function(daftarNama, nilai) {
      if (!Array.isArray(daftarNama)) daftarNama = [daftarNama];
      var nilaiFinal = (nilai === null || nilai === undefined) ? "" : String(nilai);
      for (var i = 0; i < daftarNama.length; i++) {
        var idx = headers.indexOf(daftarNama[i].toLowerCase());
        if (idx > -1) { rowData[idx] = nilaiFinal; return; }
      }
    };

    isi(["nama sekolah", "nama"], form.nama_sekolah);
    isi(["npsn"], form.npsn);
    isi(["bulan"], form.bulan);
    isi(["tahun"], form.tahun);
    isi(["jenjang"], form.jenjang);
    isi(["status sekolah", "status"], form.status_sekolah);
    isi(["rombel", "total rombel", "jumlah rombel"], form.total_rombel || form.jumlah_rombel);

    if (source === "PAUD") {
        checkAndCreateColumnsPAUD(sheet, form);
        headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
        var oldLength = rowData.length;
        if (headers.length > oldLength) {
            var diff = headers.length - oldLength;
            for (var d = 0; d < diff; d++) rowData.push(null);
        }
        
        var u01_l = form.u01_l !== undefined ? form.u01_l : 0;
        var u01_p = form.u01_p !== undefined ? form.u01_p : 0;
        var u12_l = form.u12_l !== undefined ? form.u12_l : (parseInt(form.u02_akhir_l) || 0);
        var u12_p = form.u12_p !== undefined ? form.u12_p : (parseInt(form.u02_akhir_p) || 0);
        var u23_l = form.u23_l !== undefined ? form.u23_l : (parseInt(form.u23_akhir_l) || 0);
        var u23_p = form.u23_p !== undefined ? form.u23_p : (parseInt(form.u23_akhir_p) || 0);
        var u34_l = form.u34_l !== undefined ? form.u34_l : (parseInt(form.u34_akhir_l) || 0);
        var u34_p = form.u34_p !== undefined ? form.u34_p : (parseInt(form.u34_akhir_p) || 0);
        var u45_l = form.u45_l !== undefined ? form.u45_l : (parseInt(form.u45_akhir_l) || 0);
        var u45_p = form.u45_p !== undefined ? form.u45_p : (parseInt(form.u45_akhir_p) || 0);
        var u56_l = form.u56_l !== undefined ? form.u56_l : (parseInt(form.u56_akhir_l) || 0);
        var u56_p = form.u56_p !== undefined ? form.u56_p : (parseInt(form.u56_akhir_p) || 0);
        
        var u6_l = form.u6_l !== undefined ? form.u6_l : ((parseInt(form.u67_akhir_l) || 0) + (parseInt(form.u7_akhir_l) || 0));
        var u6_p = form.u6_p !== undefined ? form.u6_p : ((parseInt(form.u67_akhir_p) || 0) + (parseInt(form.u7_akhir_p) || 0));
        
        var kel_a_l = form.kel_a_l !== undefined ? form.kel_a_l : 0;
        var kel_a_p = form.kel_a_p !== undefined ? form.kel_a_p : 0;
        var kel_b_l = form.kel_b_l !== undefined ? form.kel_b_l : 0;
        var kel_b_p = form.kel_b_p !== undefined ? form.kel_b_p : 0;
        
        if (form.kel_a_l === undefined) {
            for (var key in form) {
                var val = parseInt(form[key]) || 0;
                var kLower = key.toLowerCase();
                if (kLower.startsWith("a") && kLower.endsWith("_akhir_l")) {
                    var suffix = kLower.substring(1);
                    if (/^\d+_akhir_l$/.test(suffix)) kel_a_l += val;
                }
                if (kLower.startsWith("a") && kLower.endsWith("_akhir_p")) {
                    var suffix = kLower.substring(1);
                    if (/^\d+_akhir_p$/.test(suffix)) kel_a_p += val;
                }
                if (kLower.startsWith("b") && kLower.endsWith("_akhir_l")) {
                    var suffix = kLower.substring(1);
                    if (/^\d+_akhir_l$/.test(suffix)) kel_b_l += val;
                }
                if (kLower.startsWith("b") && kLower.endsWith("_akhir_p")) {
                    var suffix = kLower.substring(1);
                    if (/^\d+_akhir_p$/.test(suffix)) kel_b_p += val;
                }
            }
        }
        
        isi("0-1 L", u01_l); isi("0-1 P", u01_p);
        isi("1-2 L", u12_l); isi("1-2 P", u12_p);
        isi("2-3 L", u23_l); isi("2-3 P", u23_p);
        isi("3-4 L", u34_l); isi("3-4 P", u34_p);
        isi("4-5 L", u45_l); isi("4-5 P", u45_p);
        isi("5-6 L", u56_l); isi("5-6 P", u56_p);
        isi(["> 6 L", ">6 l"], u6_l);  isi(["> 6 P", ">6 p"], u6_p);
        isi("A L", kel_a_l); isi("A P", kel_a_p);
        isi("B L", kel_b_l); isi("B P", kel_b_p);
        isi("KS GTY", form.ks_gty); isi("KS GTT", form.ks_gtt); isi("KS PNS", form.ks_pns); isi("KS PPPK", form.ks_pppk);
        isi("GK GTY", form.gk_gty); isi("GK GTT", form.gk_gtt); isi("GK PNS", form.gk_pns); isi("GK PPPK", form.gk_pppk);
        isi("GP GTY", form.gp_gty); isi("GP GTT", form.gp_gtt); isi("GP PNS", form.gp_pns); isi("GP PPPK", form.gp_pppk);
        isi(["Penjaga", "Penjaga Sekolah"], form.td_pjg_pty);
        isi(["TAS", "Tenaga Administrasi", "Adm"], form.td_tas_pty);
        isi(["Pustakawan", "Tenaga Perpustakaan"], form.td_pust_pty);
        isi(["Tendik Lain", "Tendik Lainnya"], form.td_lain_pty);
        
        // Guru Mapel (kolom BB-BE / index 53-56) & Guru Lainnya (kolom BF-BI / index 57-60)
        var mapPAUDCol = function(idx, headerSearch, formVal) {
            if (headers[idx]) {
                isi([headers[idx], headerSearch], formVal);
            } else {
                rowData[idx] = (formVal === null || formVal === undefined) ? "" : String(formVal);
            }
        };
        mapPAUDCol(53, "GM GTY", form.gm_gty);
        mapPAUDCol(54, "GM GTT", form.gm_gtt);
        mapPAUDCol(55, "GM PNS", form.gm_pns);
        mapPAUDCol(56, "GM PPPK", form.gm_pppk);
        mapPAUDCol(57, "GL GTY", form.gl_gty);
        mapPAUDCol(58, "GL GTT", form.gl_gtt);
        mapPAUDCol(59, "GL PNS", form.gl_pns);
        mapPAUDCol(60, "GL PPPK", form.gl_pppk);

        // Tendik Extended (kolom BJ-BU / index 61-72)
        mapPAUDCol(61, "TD PJG PTT", form.td_pjg_ptt);
        mapPAUDCol(62, "TD PJG PNS", form.td_pjg_pns);
        mapPAUDCol(63, "TD PJG PPPK", form.td_pjg_pppk);
        mapPAUDCol(64, "TD TAS PTT", form.td_tas_ptt);
        mapPAUDCol(65, "TD TAS PNS", form.td_tas_pns);
        mapPAUDCol(66, "TD TAS PPPK", form.td_tas_pppk);
        mapPAUDCol(67, "TD PUST PTT", form.td_pust_ptt);
        mapPAUDCol(68, "TD PUST PNS", form.td_pust_pns);
        mapPAUDCol(69, "TD PUST PPPK", form.td_pust_pppk);
        mapPAUDCol(70, "TD LAIN PTT", form.td_lain_ptt);
        mapPAUDCol(71, "TD LAIN PNS", form.td_lain_pns);
        mapPAUDCol(72, "TD LAIN PPPK", form.td_lain_pppk);

        // Petakan semua form key lainnya (termasuk kolom murid mutasi baru)
        for (var key in form) {
            isi([key, key.replace(/_/g, " ")], form[key]);
        }
    } else {
        for (var key in form) { isi([key, key.replace(/_/g, " ")], form[key]); }
    }

    isi(["dokumen", "file laporan", "link file"], fileUrl);
    
    var now = Utilities.formatDate(new Date(), "Asia/Jakarta", "dd/MM/yyyy HH:mm:ss");
    isi(["waktu kirim", "tgl kirim", "tanggal kirim", "timestamp"], "'" + now);
    isi(["user kirim", "user input", "pengirim"], userLogin);
    isi(["dibaca oleh", "read by"], ""); // Reset status baca
    isi(["status data"], "Diproses"); // Set status data ke "Diproses" agar terhitung di rekap/dashboard
    if (source === "PAUD" && rowData.length > headers.length) {
        rowData = rowData.slice(0, headers.length);
    }

    if (source === "PAUD") {
        var lastRow = sheet.getLastRow();
        sheet.insertRowAfter(lastRow);
        var newRowId = lastRow + 1;

        // Tulis part 1 (kolom 1 s/d 50, index 0 s/d 49)
        var part1 = rowData.slice(0, 50);
        sheet.getRange(newRowId, 1, 1, part1.length).setValues([part1]);

        // Tulis part 2 (kolom 53 s/d 61, index 52 s/d 60)
        if (rowData.length > 52) {
            var part2 = rowData.slice(52);
            sheet.getRange(newRowId, 53, 1, part2.length).setValues([part2]);
        }
    } else {
        var lastRow = sheet.getLastRow();
        sheet.insertRowAfter(lastRow);
        var newRowId = lastRow + 1;

        sheet.getRange(newRowId, 1, 1, rowData.length).setValues([rowData]);
    }
    
    if (typeof updateDataSekolahMaster === 'function') {
        updateDataSekolahMaster(form);
    }

    if (typeof invalidateNotifCache === 'function') {
        invalidateNotifCache("User", form.nama_sekolah);
    }
    if (form.tahun && form.bulan && typeof invalidateLapbulMetricCache === "function") {
      invalidateLapbulMetricCache(form.tahun, form.bulan);
    }

    return { success: true, message: "Laporan berhasil disimpan! (" + userLogin + ")" };

  } catch (e) {
    return { success: false, message: "Error Server: " + e.toString() };
  }
}

function updateDataSekolahMaster(form) {
  try {
    var targetNpsn = String(form.npsn || "").trim();
    if (!targetNpsn) return;

    // 1. Update SIKS_DB_MASTER -> tbl_sekolah (termasuk Legalitas & Akreditasi agar terpadu)
    try {
      if (typeof getMasterSpreadsheet_ === "function") {
        var shMaster = getMasterSpreadsheet_().getSheetByName("tbl_sekolah");
        if (shMaster && shMaster.getLastRow() >= 2) {
          var mHeaders = shMaster.getRange(1, 1, 1, shMaster.getLastColumn()).getValues()[0].map(function(h) { return String(h || "").toLowerCase().trim(); });
          var extraFields = [
            { key: "yayasan", val: form.yayasan },
            { key: "no_sk_pendirian", val: form.no_sk_pendirian },
            { key: "tgl_pendirian", val: form.tgl_pendirian },
            { key: "no_sk_ijin", val: form.no_sk_ijin },
            { key: "tgl_ijin", val: form.tgl_ijin },
            { key: "akreditasi", val: form.akreditasi },
            { key: "skor", val: form.skor },
            { key: "no_sertifikat", val: form.no_sertifikat },
            { key: "tgl_sertifikat", val: form.tgl_sertifikat }
          ];
          for (var ef = 0; ef < extraFields.length; ef++) {
            if (mHeaders.indexOf(extraFields[ef].key) === -1) {
              shMaster.getRange(1, mHeaders.length + 1).setValue(extraFields[ef].key);
              mHeaders.push(extraFields[ef].key);
            }
          }
          var mData = shMaster.getDataRange().getValues();
          for (var m = 1; m < mData.length; m++) {
            if (String(mData[m][0] || "").trim() === targetNpsn) {
              if (form.alamat !== undefined) shMaster.getRange(m + 1, 5).setValue(form.alamat || "");
              if (form.telepon !== undefined) shMaster.getRange(m + 1, 9).setValue(form.telepon || "");
              if (form.email !== undefined) shMaster.getRange(m + 1, 10).setValue(form.email || "");
              for (var ef2 = 0; ef2 < extraFields.length; ef2++) {
                var cIdx = mHeaders.indexOf(extraFields[ef2].key);
                if (cIdx > -1 && extraFields[ef2].val !== undefined) {
                  shMaster.getRange(m + 1, cIdx + 1).setValue(extraFields[ef2].val || "");
                }
              }
              shMaster.getRange(m + 1, 13).setValue(new Date());
              if (typeof invalidateMasterCache === "function") invalidateMasterCache();
              break;
            }
          }
        }
      }
    } catch (eM) {}

    // 2. Tetap update USER_DB -> Data_Sekolah untuk kompatibilitas kolom tambahan (yayasan/SK/akreditasi)
    const sheet = getSheet(KONFIG_LAPBUL.USER_DB, "Data_Sekolah");
    if (!sheet) return;
    const data = sheet.getDataRange().getValues();
    
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === targetNpsn) {
        var updateRange = sheet.getRange(i + 1, 5, 1, 12); 
        var updateValues = [[
          form.yayasan, form.no_sk_pendirian, form.tgl_pendirian, 
          form.no_sk_ijin, form.tgl_ijin, form.akreditasi, 
          form.skor, form.no_sertifikat, form.tgl_sertifikat, 
          form.alamat, form.telepon, form.email              
        ]];
        updateRange.setValues(updateValues);
        break; 
      }
    }
  } catch(e) {}
}

function uploadFileToDrive(fileData, folderId, fileName) {
  try {
    var folder = DriveApp.getFolderById(folderId);
    var blob = Utilities.newBlob(Utilities.base64Decode(fileData.data), fileData.mimeType, fileName);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getUrl();
  } catch (e) { return "Error Upload"; }
}

/* ======================================================================
   3. MODUL: EDIT DATA (GET DETAIL & UPDATE)
   ====================================================================== */
function getDetailRowSD(rowId) { return getDetailGeneral(KONFIG_LAPBUL.SD_DB, "Input SD", rowId); }

function getDetailRowPAUD(rowId) { return getDetailGeneral(KONFIG_LAPBUL.PAUD_DB, "Input PAUD", rowId); }

function getDetailGeneral(dbKey, namaSheet, rowId) {
  var result = {};
  try {
    var sheet = getLapbulSheet_(dbKey, namaSheet);
    if (!sheet) return { error: "Sheet tidak ditemukan!" };

    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    var data = sheet.getRange(parseInt(rowId), 1, 1, lastCol).getDisplayValues()[0];
    
    for (var i = 0; i < headers.length; i++) { result[String(headers[i]).trim()] = data[i]; }
    result.ROW_ID = rowId;
    return result;
  } catch (e) { return { error: "Error Backend: " + e.toString() }; }
}


function lapbul_getLastMonthDataSD(npsn) {
  try {
    var sheet = getLapbulSheet_(KONFIG_LAPBUL.SD_DB, "Input SD");
    if (!sheet) return { status: 'error', message: "Sheet tidak ditemukan!" };

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow < 2) return { status: 'success', data: null };

    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    
    var npsnColIdx = -1;
    var blnColIdx = -1;
    var thnColIdx = -1;
    var statusColIdx = -1;
    for (var i = 0; i < headers.length; i++) {
        var h = String(headers[i]).toLowerCase().trim();
        if (h === "npsn") npsnColIdx = i;
        if (h === "bulan") blnColIdx = i;
        if (h === "tahun") thnColIdx = i;
        if (h === "status data") statusColIdx = i;
    }
    
    if (npsnColIdx === -1) return { status: 'error', message: "Kolom NPSN tidak ditemukan" };
    
    var maxColIndex = Math.max(npsnColIdx, blnColIdx, thnColIdx, statusColIdx) + 1;
    var data = sheet.getRange(2, 1, lastRow - 1, maxColIndex).getDisplayValues();
    
    var arrBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    
    var bestRowIdx = -1;
    var bestScore = -1;
    
    for (var r = 0; r < data.length; r++) {
        if (String(data[r][npsnColIdx]).trim() === String(npsn).trim()) {
            if (statusColIdx > -1 && String(data[r][statusColIdx]).toLowerCase().includes("hapus")) continue;
            
            var thnVal = parseInt(data[r][thnColIdx]) || 0;
            var blnVal = String(data[r][blnColIdx]).trim();
            var blnIdx = -1;
            for(var i=0; i<arrBulan.length; i++){
               if(arrBulan[i].toLowerCase() === blnVal.toLowerCase()) { blnIdx = i; break; }
            }
            
            var score = (thnVal * 12) + blnIdx;
            if (score > bestScore) {
                bestScore = score;
                bestRowIdx = r + 2; // +2 karena row index spreadsheet mulai dari 2 (baris data)
            }
        }
    }
    
    if (bestRowIdx > -1) {
        var fullRowData = sheet.getRange(bestRowIdx, 1, 1, lastCol).getDisplayValues()[0];
        var result = {};
        for (var i = 0; i < headers.length; i++) {
            result[String(headers[i]).trim()] = fullRowData[i];
        }
        return { status: 'success', data: result };
    }
    
    return { status: 'success', data: null };
  } catch(e) {
    return { status: 'error', message: e.toString() };
  }
}


function updateLapbulSD(form, fileData) { return prosesUpdateLengkap(KONFIG_LAPBUL.SD_DB, "Input SD", form, fileData); }
function updateLapbulPAUD(form, fileData) { return prosesUpdateLengkap(KONFIG_LAPBUL.PAUD_DB, "Input PAUD", form, fileData); }
function prosesUpdateLengkap(dbKey, namaSheet, form, fileData) {
  try {
    var sheet = getLapbulSheet_(dbKey, namaSheet);
    var rowId = parseInt(form.EDIT_ROW_ID);
    
    var fileUrl = form.file_url_lama || ""; 
    if (fileData && fileData.data) {
       var folderId = "1I8DRQYpBbTt1mJwtD1WXVD6UK51TC8El"; 
       fileUrl = uploadFileToDrive(fileData, folderId, "Laporan " + namaSheet + " - " + form.nama_sekolah + " - " + form.bulan + " " + form.tahun + " (Revisi)");
    }

    if (namaSheet === "Input PAUD") {
      if (form.data_ptk) {
        var hdrsP = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        var hasDptk = hdrsP.some(function(h) { return String(h).toLowerCase().trim() === "data ptk"; });
        if (!hasDptk) sheet.getRange(1, hdrsP.length + 1).setValue("Data PTK");
      }
        checkAndCreateColumnsPAUD(sheet, form);
    }

    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    var currentRowData = sheet.getRange(rowId, 1, 1, lastCol).getValues()[0];
    var newRowData = [];
    var now = new Date();
    var strTglEdit = Utilities.formatDate(now, "Asia/Jakarta", "dd/MM/yyyy HH:mm:ss");
    var strUserEdit = form.user_login || "Admin";

    for (var i = 0; i < headers.length; i++) {
        var rawHeader = String(headers[i]).toLowerCase().trim();
        var keyForm = rawHeader.replace(/\s+/g, '_'); 
        
        if (i === 50 && namaSheet === "Input PAUD") {
            newRowData.push("");
        }
        else if (i === 51 && namaSheet === "Input PAUD") {
            newRowData.push("");
        }
        else if (rawHeader.includes("tgl edit") || rawHeader.includes("tanggal edit") || rawHeader.includes("update")) newRowData.push("'" + strTglEdit); 
        else if (rawHeader.includes("user edit") || rawHeader.includes("penyunting")) newRowData.push("'" + strUserEdit); 
        else if (rawHeader.includes("status data") || rawHeader === "status") newRowData.push("Diproses"); 
        else if (rawHeader.includes("dokumen") || rawHeader.includes("file")) newRowData.push(fileUrl);
        else if (rawHeader.includes("dibaca oleh") || rawHeader.includes("read by")) newRowData.push(""); // Reset status baca
        else if (i === 53 && namaSheet === "Input PAUD") {
            newRowData.push(form.gm_gty !== undefined ? form.gm_gty : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 54 && namaSheet === "Input PAUD") {
            newRowData.push(form.gm_gtt !== undefined ? form.gm_gtt : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 55 && namaSheet === "Input PAUD") {
            newRowData.push(form.gm_pns !== undefined ? form.gm_pns : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 56 && namaSheet === "Input PAUD") {
            newRowData.push(form.gm_pppk !== undefined ? form.gm_pppk : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 57 && namaSheet === "Input PAUD") {
            newRowData.push(form.gl_gty !== undefined ? form.gl_gty : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 58 && namaSheet === "Input PAUD") {
            newRowData.push(form.gl_gtt !== undefined ? form.gl_gtt : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 59 && namaSheet === "Input PAUD") {
            newRowData.push(form.gl_pns !== undefined ? form.gl_pns : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 60 && namaSheet === "Input PAUD") {
            newRowData.push(form.gl_pppk !== undefined ? form.gl_pppk : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        // Tendik Extended (kolom BJ-BU / index 61-72)
        else if (i === 61 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_pjg_ptt !== undefined ? form.td_pjg_ptt : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 62 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_pjg_pns !== undefined ? form.td_pjg_pns : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 63 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_pjg_pppk !== undefined ? form.td_pjg_pppk : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 64 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_tas_ptt !== undefined ? form.td_tas_ptt : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 65 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_tas_pns !== undefined ? form.td_tas_pns : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 66 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_tas_pppk !== undefined ? form.td_tas_pppk : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 67 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_pust_ptt !== undefined ? form.td_pust_ptt : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 68 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_pust_pns !== undefined ? form.td_pust_pns : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 69 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_pust_pppk !== undefined ? form.td_pust_pppk : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 70 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_lain_ptt !== undefined ? form.td_lain_ptt : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 71 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_lain_pns !== undefined ? form.td_lain_pns : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (i === 72 && namaSheet === "Input PAUD") {
            newRowData.push(form.td_lain_pppk !== undefined ? form.td_lain_pppk : (currentRowData[i] !== undefined ? currentRowData[i] : ""));
        }
        else if (form[keyForm] !== undefined) {
             var val = form[keyForm];
             if (rawHeader.includes("tgl") || rawHeader.includes("tanggal")) newRowData.push("'" + val); 
             else newRowData.push(val);
        }
        else newRowData.push(currentRowData[i]);
    }

    if (namaSheet === "Input PAUD" && newRowData.length > headers.length) {
        newRowData = newRowData.slice(0, headers.length);
    }

    if (namaSheet === "Input PAUD") {
      if (form.data_ptk) {
        var hdrsP = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        var hasDptk = hdrsP.some(function(h) { return String(h).toLowerCase().trim() === "data ptk"; });
        if (!hasDptk) sheet.getRange(1, hdrsP.length + 1).setValue("Data PTK");
      }
        // Tulis part 1 (kolom 1 s/d 50, index 0 s/d 49)
        var part1 = newRowData.slice(0, 50);
        sheet.getRange(rowId, 1, 1, part1.length).setValues([part1]);

        // Tulis part 2 (kolom 53 s/d 61, index 52 s/d 60)
        if (newRowData.length > 52) {
            var part2 = newRowData.slice(52);
            sheet.getRange(rowId, 53, 1, part2.length).setValues([part2]);
        }
    } else {
        sheet.getRange(rowId, 1, 1, newRowData.length).setValues([newRowData]);
    }
    SpreadsheetApp.flush(); 
    
    if (typeof invalidateNotifCache === 'function') {
        invalidateNotifCache("User", form.nama_sekolah);
    }

    return { 
        success: true, message: "Data berhasil diperbarui!",
        newData: { tglEdit: strTglEdit, userEdit: strUserEdit, statusData: "Diproses", fileUrl: fileUrl }
    };
  } catch (e) { return { success: false, message: "Gagal Update: " + e.toString() }; }
}

function processDeleteData(source, rowId, inputCode, userLogin) {
  try {
    var now = new Date();
    var serverCode = Utilities.formatDate(now, "Asia/Jakarta", "yyyyMMdd"); 
    if (String(inputCode).trim() !== serverCode) return { success: false, message: "Kode Keamanan Salah!" };

    var config = source === 'SD' 
      ? { dbKey: KONFIG_LAPBUL.SD_DB, sheetName: "Input SD", trashName: "Trash", folderId: "1MpEgpCDrTX-SHjdNIa3aUpKUyYZpejrb" }
      : { dbKey: KONFIG_LAPBUL.PAUD_DB, sheetName: "Input PAUD", trashName: "Trash", folderId: "1EUIOthRbotJQlSphxVZ-QAdewe17UCOU" };
 
    var sheetMain = getLapbulSheet_(config.dbKey, config.sheetName);
    var sheetTrash = getSheet(config.dbKey, config.trashName);
    if (!sheetTrash) {
      var ss = getDB(config.dbKey);
      sheetTrash = ss.insertSheet(config.trashName);
    }
    
    var r = parseInt(rowId);
    var lastCol = sheetMain.getLastColumn();
    var maxRow = sheetMain.getMaxRows();
    
    if (r < 2 || r > maxRow) {
        return { success: false, message: "Baris data tidak ditemukan atau sudah dihapus." };
    }
    if (lastCol < 1) {
        return { success: false, message: "Format tabel database tidak valid." };
    }
    
    var rowValues = sheetMain.getRange(r, 1, 1, lastCol).getValues()[0];
    
    var fileUrl = "";
    var headers = sheetMain.getRange(1, 1, 1, lastCol).getValues()[0];
    for(var h=0; h<headers.length; h++) {
       if(String(headers[h]).toLowerCase().includes("file")) { fileUrl = rowValues[h]; break; }
    }

    var moveStatus = "File tidak dipindah";
    if (fileUrl && fileUrl.includes("drive.google.com")) {
       try {
         var fileId = fileUrl.match(/[-\w]{25,}/); 
         if (fileId) { DriveApp.getFileById(fileId[0]).moveTo(DriveApp.getFolderById(config.folderId)); moveStatus = "File di-Trash"; }
       } catch (err) { moveStatus = "Gagal pindah file"; }
    }

    var trashData = rowValues.slice(); 
    trashData.push("Dihapus: " + userLogin, "'" + Utilities.formatDate(now, "Asia/Jakarta", "dd/MM/yyyy HH:mm:ss"), moveStatus);
    sheetTrash.appendRow(trashData);
    sheetMain.deleteRow(r);

    if (typeof invalidateNotifCache === 'function') {
        var schoolName = "";
        var idxNama = headers.map(function(h) { return String(h).toLowerCase().trim(); }).indexOf("nama sekolah");
        if (idxNama === -1) idxNama = headers.map(function(h) { return String(h).toLowerCase().trim(); }).indexOf("nama");
        if (idxNama > -1) schoolName = rowValues[idxNama];
        invalidateNotifCache("User", schoolName);
    }

    if (typeof invalidateNotifCacheForModule === 'function') invalidateNotifCacheForModule("lapbul", "", "");
    return { success: true, message: "Data terhapus permanen." };
  } catch (e) { return { success: false, message: "Error System: " + e.toString() }; }
}

function processVerifikasiLapbul(source, rowId, status, keterangan, userLogin) {
  try {
    var config = source === 'SD' 
      ? { dbKey: KONFIG_LAPBUL.SD_DB, sheetName: "Input SD", colStatus: 219, colKet: 225, colTglVerif: 223, colUserVerif: 224 }
      : { dbKey: KONFIG_LAPBUL.PAUD_DB, sheetName: "Input PAUD", colStatus: 49, colKet: 50, colTglVerif: 47, colUserVerif: 48 };
 
    var sheet = getLapbulSheet_(config.dbKey, config.sheetName);
    var r = parseInt(rowId);

    var now = new Date();
    var strTgl = Utilities.formatDate(now, "Asia/Jakarta", "dd/MM/yyyy HH:mm:ss");

    sheet.getRange(r, config.colStatus).setValue(status);           
    sheet.getRange(r, config.colKet).setValue(keterangan);          
    sheet.getRange(r, config.colTglVerif).setValue("'" + strTgl);   
    sheet.getRange(r, config.colUserVerif).setValue(userLogin);     

    // Reset status baca agar User melihat notifikasi verifikasi baru
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    if (idxRead > -1) {
        sheet.getRange(r, idxRead + 1).setValue("");
    }

    if (typeof invalidateNotifCache === 'function') {
        var idxNama = headers.indexOf("nama sekolah") > -1 ? headers.indexOf("nama sekolah") : headers.indexOf("nama");
        var schoolName = (idxNama > -1) ? sheet.getRange(r, idxNama + 1).getDisplayValue() : "";
        invalidateNotifCache("User", schoolName);
    }
    try {
      var tahunRow = sheet.getRange(r, 4).getDisplayValue();
      if (tahunRow && typeof invalidateLapbulMetricCacheForYear === "function") {
        invalidateLapbulMetricCacheForYear(tahunRow);
      }
    } catch (eInv) {}

    return { 
      success: true, message: "Berhasil verifikasi",
      newData: { status: status, ket: keterangan, tgl: strTgl, user: userLogin }
    };
  } catch (e) { return { success: false, message: "Gagal Verifikasi: " + e.toString() }; }
}

/* ======================================================================
   4. MODUL: STATUS PENGIRIMAN (HALAMAN LAPBUL_STATUS)
   ====================================================================== */
function getRekapLapbulStatus(filterTahun) {
  var result = { rows: [] };
  
  var fetchData = function(dbKey, sheetName, defaultJenjang) {
    var temp = [];
    try {
      var sheet = getLapbulSheet_(dbKey, sheetName);
      if (!sheet) return [];
      
      var data = sheet.getDataRange().getDisplayValues();
      if (data.length < 3) return []; 

      for (var i = 2; i < data.length; i++) {
        var row = data[i];
        var rTahun = String(row[3] || "").trim(); 
        if (filterTahun && rTahun !== String(filterTahun)) continue;

        var cleanRow = [row[0], row[1], String(row[2] || defaultJenjang).toUpperCase().trim(), rTahun];
        for(var c = 4; c < row.length; c++) { cleanRow.push(row[c]); }
        temp.push(cleanRow);
      }
    } catch (e) {}
    return temp;
  };

  try {
    var rowsSD = fetchData(KONFIG_LAPBUL.SD_DB, "Status SD", "SD");
    var rowsPAUD = fetchData(KONFIG_LAPBUL.PAUD_DB, "Status PAUD", "PAUD");
    result.rows = rowsSD.concat(rowsPAUD);
  } catch(e) { result.error = e.toString(); }
  return result;
}

/* ======================================================================
   5. MODUL DASHBOARD: METRIK LAPBUL (VAKSIN BASELINE ABSOLUT)
   ====================================================================== */
function getLapbulMetric_SD(tahun, bulan) {
  return processSheetDashboard(KONFIG_LAPBUL.SD_DB, "Status SD", tahun, bulan, ["SD"]);
}

function getLapbulMetric_PAUD(tahun, bulan) {
  return processSheetDashboard(KONFIG_LAPBUL.PAUD_DB, "Status PAUD", tahun, bulan, ["TK", "KB", "SPS", "TPA"]);
}

function processSheetDashboard(dbKey, sheetName, tahun, bulan, targetJenjangArray) {
  var cacheKey = lapbulMetricCacheKey(dbKey, sheetName, tahun, bulan, targetJenjangArray);
  return getCachedJsonString(cacheKey, function() {
    return processSheetDashboardCore_(dbKey, sheetName, tahun, bulan, targetJenjangArray);
  }, 300);
}

function processSheetDashboardCore_(dbKey, sheetName, tahun, bulan, targetJenjangArray) {
  var result = { recent: [] };

  targetJenjangArray.forEach(function(j) {
    result[j.toLowerCase()] = { 
        total:0, sudah:0, belum:0, persen:0, 
        disetujui:0, diproses:0, revisi:0, ditolak:0,
        listBelum: [] 
    };
  });

  try {
    var schoolMap = {};
        
    // VAKSIN 1: TARIK MASTER SEKOLAH SEBAGAI BASELINE ABSOLUT
    // Ini menjamin "Total Sekolah" tidak akan pernah berkurang meski sekolah tsb pasif 1 tahun penuh
    try {
        var sheetMaster = getSheet(KONFIG_LAPBUL.USER_DB, "Data_Sekolah");
        if (sheetMaster) {
            var masterData = sheetMaster.getDataRange().getDisplayValues();
            for (var m = 1; m < masterData.length; m++) {
               var rStat = String(masterData[m][3] || "").toLowerCase();
               // Jangan hitung sekolah yang sudah tutup/nonaktif
               if(rStat.indexOf("tutup") > -1 || rStat.indexOf("non") > -1) continue; 

               var mJenjang = String(masterData[m][1] || "").trim().toUpperCase();
               if (targetJenjangArray.indexOf(mJenjang) > -1) {
                   var mNama = String(masterData[m][2] || "").trim();
                   var mNpsn = String(masterData[m][0] || "").trim();
                   var sKey = mNpsn ? mNpsn : mNama;
                   
                   schoolMap[sKey] = {
                       nama: mNama,
                       jenjang: mJenjang.toLowerCase(),
                       status: "-" // Secara bawaan divonis Belum Lapor
                   };
               }
            }
        }
    } catch(em) { Logger.log("Gagal muat Master Sekolah: " + em.toString()); }

    // VAKSIN 2: TARIK DATA TRANSAKSI & TIMPA STATUSNYA
    var sheet = getLapbulSheet_(dbKey, sheetName);
    
    if (sheet) {
        var data = sheet.getDataRange().getDisplayValues();
        if (data.length >= 3) { 
            // Penerjemah Bulan (1 -> Index Kolom)
            var bIndex = parseInt(bulan, 10);
            if (isNaN(bIndex)) {
                var months = ["januari","februari","maret","april","mei","juni","juli","agustus","september","oktober","november","desember"];
                bIndex = months.indexOf(String(bulan).toLowerCase()) + 1;
            }
            
            if (bIndex >= 1 && bIndex <= 12) {
                var idxStatus = bIndex + 3; // Index kolom status bulan bersangkutan
                
                for (var i = 2; i < data.length; i++) {
                  var row = data[i];
                  var rNama = String(row[0]).trim();
                  var rNpsn = String(row[1]).trim();
                  var rJenjang = String(row[2]).trim().toUpperCase();
                  var rTahun = String(row[3]).trim();

                  if (rTahun !== String(tahun).trim()) continue;
                  if (targetJenjangArray.indexOf(rJenjang) === -1) continue;

                  var rawStatus = String(row[idxStatus] || "").trim();
                  var schoolKey = rNpsn ? rNpsn : rNama;

                  if (!schoolMap[schoolKey]) {
                      // Safety-net: Jika sekolah tidak terdaftar di master tapi ada di transaksi
                      schoolMap[schoolKey] = {
                          nama: rNama,
                          jenjang: rJenjang.toLowerCase(),
                          status: rawStatus
                      };
                  } else {
                      // Timpa status default dengan status dari sheet
                      var oldStatus = schoolMap[schoolKey].status.toLowerCase();
                      if (oldStatus === "" || oldStatus === "-" || oldStatus === "0") {
                          schoolMap[schoolKey].status = rawStatus;
                      }
                  }
                }
            }
        }
    }

    // 3. PENGHITUNGAN MATEMATIS KONSISTEN (TOTAL = SUDAH + BELUM)
    for (var sk in schoolMap) {
        var sData = schoolMap[sk];
        var stats = result[sData.jenjang];
        var st = sData.status.toLowerCase();

        stats.total++; // Menghitung total base absolut dari Master

        if (st === "" || st === "-" || st === "0") {
          stats.belum++;
          stats.listBelum.push(sData.nama); 
        } else {
          stats.sudah++;
          
          if (st.includes('revisi') || st.includes('perbaiki')) stats.revisi++;
          else if (st.includes('tolak') || st.includes('x') || st.includes('salah')) stats.ditolak++;
          else if (st.includes('ok') || st.includes('setuju') || st.includes('valid')) stats.disetujui++;
          else stats.diproses++;

          if (result.recent.length < 10) {
             result.recent.push({ sekolah: sData.nama, jenjang: sData.jenjang.toUpperCase(), status: sData.status });
          }
        }
    }

    // 4. FINALISASI PERSENTASE & SORTING
    targetJenjangArray.forEach(function(j) {
       var k = j.toLowerCase();
       var s = result[k];
       s.persen = s.total === 0 ? 0 : Math.round((s.sudah / s.total) * 100);
       s.listBelum.sort(); 
    });
  } catch (e) { result.error = e.toString(); }

  return JSON.stringify(result);
}

/* ======================================================================
   6. MODULE: NOTIFIKASI LAPBUL (GLOBAL)
   ====================================================================== */
function getNotifikasiLapbul(role, unit) {
  try {
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var notifList = [];
    var unreadCount = 0;

    var fetchNotifSource = function(dbKey, sheetName, sourceLabel) {
      try {
        var sheet = getLapbulSheet_(dbKey, sheetName);
        if (!sheet) return;

        var lastRow = sheet.getLastRow();
        if (lastRow < 2) return;

        var lastCol = sheet.getLastColumn();
        var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
        
        var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
        if (idxRead === -1) {
          var newCol = lastCol + 1;
          sheet.getRange(1, newCol).setValue("dibaca oleh");
          SpreadsheetApp.flush();
          headers.push("dibaca oleh");
          idxRead = headers.length - 1;
          lastCol = newCol;
        }

        var findHeaderIdx = function(keys) {
          for (var k = 0; k < keys.length; k++) {
            var pos = headers.indexOf(keys[k]);
            if (pos > -1) return pos;
          }
          return -1;
        };

        var idx = {
          nama: findHeaderIdx(["nama sekolah", "nama"]),
          bulan: headers.indexOf("bulan"),
          tahun: headers.indexOf("tahun"),
          status: findHeaderIdx(["status data", "status"]),
          tglKirim: findHeaderIdx(["tgl kirim", "waktu kirim", "tgl upload", "waktu upload", "timestamp", "tanggal"]),
          tglVerif: findHeaderIdx(["tgl verif", "waktu verif", "tgl approval", "waktu approval"]),
          readBy: idxRead
        };

        var readByMissing = false;

        var maxColNeeded = Math.max(idx.nama, idx.bulan, idx.tahun, idx.status, idx.tglKirim, idx.tglVerif, idx.readBy) + 1;
        var data = sheet.getRange(2, 1, lastRow - 1, maxColNeeded).getDisplayValues();
        
        data.forEach(function(row, i) {
          var rowNum = i + 2;
          var status = String(row[idx.status] || "Diproses").trim();
          var isDiproses = (status === "Diproses" || status === "");
          var isTarget = false;
          var rNama = String(row[idx.nama] || "").trim();

          if (isAdmin) {
            isTarget = isDiproses;
          } else {
            isTarget = (rNama.toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);
          }

          if (isTarget) {
            var isRead = false;
            if (!readByMissing) {
                var readBy = String(row[idx.readBy] || "").trim();
                var readByList = readBy === "" ? [] : readBy.split(",");
                if (isAdmin && readByList.indexOf("Admin") > -1) isRead = true;
                if (!isAdmin && readByList.indexOf("User") > -1) isRead = true;
            }

            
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
                  rowId: rowNum,
                  source: sourceLabel, // SD atau PAUD
                  namaSd: rNama,
                  kriteria: "Laporan Bulan " + row[idx.bulan] + " " + row[idx.tahun],
                  status: status,
                  waktu: (idx.tglVerif > -1 && row[idx.tglVerif] && !isDiproses) 
                          ? row[idx.tglVerif] 
                          : ((idx.tglKirim > -1 && row[idx.tglKirim]) 
                              ? row[idx.tglKirim] 
                              : (row[idx.bulan] && row[idx.tahun] ? "01 " + row[idx.bulan] + " " + row[idx.tahun] : "-")),
                  isRead: isRead
                });
            }
          }
        });
      } catch (e) { Logger.log("Lapbul fetchNotifSource error [" + sourceLabel + "]: " + e.message); }
    };

    fetchNotifSource(SPREADSHEET_IDS.SIKS_DB_LAYANAN, "tbl_lapbul_sd", "SD");
    fetchNotifSource(SPREADSHEET_IDS.SIKS_DB_LAYANAN, "tbl_lapbul_paud", "PAUD");

    // Urutkan (Paling baru dulu)
    try {
      notifList.sort(function(a, b) {
          return parseSiabaDateTime(b.waktu) - parseSiabaDateTime(a.waktu);
      });
    } catch (e) { Logger.log("Lapbul sort error: " + e.message); }

    return {
      count: unreadCount,
      recent: notifList
    };
  } catch (e) {
    Logger.log("Lapbul getNotifikasiLapbul error: " + e.message);
    return { count: 0, recent: [] };
  }
}

function tandaiNotifLapbulDibaca(rowId, source, role) {
  try {
    var dbKey = (source === "SD") ? KONFIG_LAPBUL.SD_DB : KONFIG_LAPBUL.PAUD_DB;
    var sheetName = (source === "SD") ? "Input SD" : "Input PAUD";
    
    var sheet = getLapbulSheet_(dbKey, sheetName);
    var rIdx = parseInt(rowId);
    
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
    var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
    
    if (idxRead === -1) {
      var newCol = lastCol + 1;
      sheet.getRange(1, newCol).setValue("dibaca oleh");
      SpreadsheetApp.flush();
      headers.push("dibaca oleh");
      idxRead = headers.length - 1;
    }

    var currentReadBy = String(sheet.getRange(rIdx, idxRead + 1).getDisplayValue() || "").trim();
    var readMark = (role === "Admin") ? "Admin" : "User";
    
    if (currentReadBy === "") {
        sheet.getRange(rIdx, idxRead + 1).setValue(readMark);
    } else {
        var list = currentReadBy.split(",");
        if (list.indexOf(readMark) === -1) {
            list.push(readMark);
            sheet.getRange(rIdx, idxRead + 1).setValue(list.join(","));
        }
    }
    return true;
  } catch (e) { return false; }
}

function tandaiSemuaNotifLapbulDibaca(role, unit) {
  try {
    var rLower = String(role || "").toLowerCase();
    var isAdmin = (rLower.indexOf('admin') > -1 || rLower.indexOf('verifikator') > -1 || rLower.indexOf('korwil') > -1);
    var readMark = isAdmin ? "Admin" : "User";

    var processSheet = function(dbKey, sheetName) {
      var sheet = getLapbulSheet_(dbKey, sheetName);
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return;

      var lastCol = sheet.getLastColumn();
      var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
      var idxRead = headers.indexOf("dibaca oleh") > -1 ? headers.indexOf("dibaca oleh") : headers.indexOf("read by");
      var idxStatus = headers.indexOf("status data") > -1 ? headers.indexOf("status data") : headers.indexOf("status");
      var idxNama = headers.indexOf("nama sekolah") > -1 ? headers.indexOf("nama sekolah") : headers.indexOf("nama");
      
      if (idxRead === -1) {
        var newCol = lastCol + 1;
        sheet.getRange(1, newCol).setValue("dibaca oleh");
        SpreadsheetApp.flush();
        headers.push("dibaca oleh");
        idxRead = headers.length - 1;
        lastCol = newCol;
      }

      var data = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
      var range = sheet.getRange(2, idxRead + 1, lastRow - 1, 1);
      var values = range.getValues();

      for (var i = 0; i < data.length; i++) {
        var status = String(data[i][idxStatus] || "Diproses").trim();
        var isDiproses = (status === "Diproses" || status === "");
        var rNama = String(data[i][idxNama] || "").trim();
        
        var isTarget = false;
        if (isAdmin) isTarget = isDiproses;
        else isTarget = (rNama.toUpperCase() === String(unit).trim().toUpperCase() && !isDiproses);

        if (isTarget) {
          var current = String(values[i][0]).trim();
          if (current === "") values[i][0] = readMark;
          else {
            var list = current.split(",");
            if (list.indexOf(readMark) === -1) {
              list.push(readMark);
              values[i][0] = list.join(",");
            }
          }
        }
      }
      range.setValues(values);
    };

    processSheet(KONFIG_LAPBUL.SD_DB, "Input SD");
    processSheet(KONFIG_LAPBUL.PAUD_DB, "Input PAUD");
    return true;
  } catch (e) { return false; }
}
function lapbul_getPreviousMonthDataSD(npsn, currentBulan, currentTahun) {
  var bulanList = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  
  // Normalisasi input
  var currB = String(currentBulan).trim();
  var bIdx = -1;
  for(var i=0; i<bulanList.length; i++){
    if(bulanList[i].toLowerCase() === currB.toLowerCase()) { bIdx = i; break; }
  }
  
  if (bIdx === -1) return { status: 'error', message: "Bulan tidak valid" };
  
  var targetBulan = "";
  var targetTahun = parseInt(currentTahun);
  
  if (bIdx === 0) { 
    targetBulan = 'Desember'; 
    targetTahun = targetTahun - 1; 
  } else { 
    targetBulan = bulanList[bIdx - 1]; 
  }
  
  try {
    var sheet = getLapbulSheet_(KONFIG_LAPBUL.SD_DB, "Input SD");
    if (!sheet) return { status: 'error', message: "Sheet Input SD tidak ditemukan!" };

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow < 2) return { status: 'success', data: null, prevMonthStr: targetBulan + ' ' + targetTahun };

    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    var data = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
    
    var npsnColIdx = -1, blnColIdx = -1, thnColIdx = -1;
    for (var i = 0; i < headers.length; i++) {
        var h = String(headers[i]).toLowerCase().trim();
        if (h === "npsn") npsnColIdx = i;
        if (h === "bulan" || h === "bln") blnColIdx = i;
        if (h === "tahun" || h === "thn") thnColIdx = i;
    }
    
    if (npsnColIdx === -1) return { status: 'error', message: "Kolom NPSN tidak ditemukan" };
    
    for (var r = data.length - 1; r >= 0; r--) {
        if (String(data[r][npsnColIdx]).trim() === String(npsn).trim() &&
            String(data[r][blnColIdx]).trim().toLowerCase() === targetBulan.toLowerCase() &&
            String(data[r][thnColIdx]).trim() === String(targetTahun)) {
            
            var result = {};
            for (var i = 0; i < headers.length; i++) {
                result[String(headers[i]).trim()] = data[r][i];
            }
            return { status: 'success', data: result, prevMonthStr: targetBulan + ' ' + targetTahun };
        }
    }
    
    return { status: 'success', data: null, prevMonthStr: targetBulan + ' ' + targetTahun };
  } catch(e) {
    return { status: 'error', message: e.toString() };
  }
}

function checkAndCreateColumnsPAUD(sheet, form) {
  var lastCol = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) { return String(h).toLowerCase().trim(); });
  
  var newHeaders = [];
  for (var key in form) {
    if (key === "EDIT_ROW_ID" || key === "file_url_lama" || key === "user_login" || key === "file_data" || key.startsWith("ks_") || key.startsWith("gk_") || key.startsWith("gp_") || key.startsWith("gm_") || key.startsWith("gl_") || key.startsWith("td_")) {
      continue;
    }
    
    var isMuridNewField = key.includes("_awal_") || key.includes("_masuk_") || key.includes("_keluar_") || key.includes("_akhir_") || key.includes("_abk_") || 
                          key.endsWith("_islam") || key.endsWith("_kristen") || key.endsWith("_katolik") || key.endsWith("_hindu") || key.endsWith("_buddha") || key.endsWith("_konghucu") ||
                          key === "rombel_kb" || key === "rombel_a" || key === "rombel_b";
                          
    if (isMuridNewField) {
      var normalizedKey = key.toLowerCase().trim();
      if (headers.indexOf(normalizedKey) === -1) {
        newHeaders.push(key);
      }
    }
  }
  
  if (newHeaders.length > 0) {
    sheet.insertColumnsAfter(lastCol, newHeaders.length);
    sheet.getRange(1, lastCol + 1, 1, newHeaders.length).setValues([newHeaders]);
    SpreadsheetApp.flush();
  }
}

function lapbul_getLastMonthDataPAUD(npsn) {
  try {
    var sheet = getLapbulSheet_(KONFIG_LAPBUL.PAUD_DB, "Input PAUD");
    if (!sheet) return { status: 'error', message: "Sheet tidak ditemukan!" };

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow < 2) return { status: 'success', data: null };

    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    
    var npsnColIdx = -1;
    var blnColIdx = -1;
    var thnColIdx = -1;
    var statusColIdx = -1;
    for (var i = 0; i < headers.length; i++) {
        var h = String(headers[i]).toLowerCase().trim();
        if (h === "npsn") npsnColIdx = i;
        if (h === "bulan") blnColIdx = i;
        if (h === "tahun") thnColIdx = i;
        if (h === "status data") statusColIdx = i;
    }
    
    if (npsnColIdx === -1) return { status: 'error', message: "Kolom NPSN tidak ditemukan" };
    
    var maxColIndex = Math.max(npsnColIdx, blnColIdx, thnColIdx, statusColIdx) + 1;
    var data = sheet.getRange(2, 1, lastRow - 1, maxColIndex).getDisplayValues();
    
    var arrBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    
    var bestRowIdx = -1;
    var bestScore = -1;
    
    for (var r = 0; r < data.length; r++) {
        if (String(data[r][npsnColIdx]).trim() === String(npsn).trim()) {
            if (statusColIdx > -1 && String(data[r][statusColIdx]).toLowerCase().includes("hapus")) continue;
            
            var thnVal = parseInt(data[r][thnColIdx]) || 0;
            var blnVal = String(data[r][blnColIdx]).trim();
            var blnIdx = -1;
            for(var i=0; i<arrBulan.length; i++){
               if(arrBulan[i].toLowerCase() === blnVal.toLowerCase()) { blnIdx = i; break; }
            }
            
            var score = (thnVal * 12) + blnIdx;
            if (score > bestScore) {
                bestScore = score;
                bestRowIdx = r + 2;
            }
        }
    }
    
    if (bestRowIdx > -1) {
        var fullRowData = sheet.getRange(bestRowIdx, 1, 1, lastCol).getDisplayValues()[0];
        var result = {};
        for (var i = 0; i < headers.length; i++) {
            result[String(headers[i]).trim()] = fullRowData[i];
        }
        return { status: 'success', data: result };
    }
    
    return { status: 'success', data: null };
  } catch(e) {
    return { status: 'error', message: e.toString() };
  }
}

function lapbul_getPreviousMonthDataPAUD(npsn, currentBulan, currentTahun) {
  var bulanList = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var currB = String(currentBulan).trim();
  var bIdx = -1;
  for(var i=0; i<bulanList.length; i++){
    if(bulanList[i].toLowerCase() === currB.toLowerCase()) { bIdx = i; break; }
  }
  
  if (bIdx === -1) return { status: 'error', message: "Bulan tidak valid" };
  
  var targetBulan = "";
  var targetTahun = parseInt(currentTahun);
  
  if (bIdx === 0) { 
    targetBulan = 'Desember'; 
    targetTahun = targetTahun - 1; 
  } else { 
    targetBulan = bulanList[bIdx - 1]; 
  }
  
  try {
    var sheet = getLapbulSheet_(KONFIG_LAPBUL.PAUD_DB, "Input PAUD");
    if (!sheet) return { status: 'error', message: "Sheet Input PAUD tidak ditemukan!" };

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow < 2) return { status: 'success', data: null, prevMonthStr: targetBulan + ' ' + targetTahun };

    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    var data = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
    
    var npsnColIdx = -1, blnColIdx = -1, thnColIdx = -1;
    for (var i = 0; i < headers.length; i++) {
        var h = String(headers[i]).toLowerCase().trim();
        if (h === "npsn") npsnColIdx = i;
        if (h === "bulan" || h === "bln") blnColIdx = i;
        if (h === "tahun" || h === "thn") thnColIdx = i;
    }
    
    if (npsnColIdx === -1) return { status: 'error', message: "Kolom NPSN tidak ditemukan" };
    
    for (var r = data.length - 1; r >= 0; r--) {
        if (String(data[r][npsnColIdx]).trim() === String(npsn).trim() &&
            String(data[r][blnColIdx]).trim().toLowerCase() === targetBulan.toLowerCase() &&
            String(data[r][thnColIdx]).trim() === String(targetTahun)) {
            
            var result = {};
            for (var i = 0; i < headers.length; i++) {
                result[String(headers[i]).trim()] = data[r][i];
            }
            return { status: 'success', data: result, prevMonthStr: targetBulan + ' ' + targetTahun };
        }
    }
    
    return { status: 'success', data: null, prevMonthStr: targetBulan + ' ' + targetTahun };
  } catch(e) {
    return { status: 'error', message: e.toString() };
  }
}
