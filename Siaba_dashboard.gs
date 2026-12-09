/* ======================================================================
   DASHBOARD SIABA: V2 CLEAN & OPTIMIZED
   ====================================================================== */

// 1. CONFIG ID DATABASE TERPUSAT
const KONFIG_DASHBOARD = {
  DB_KEYS: {
    cuti: "SIABA_CUTI_DB",
    dinas: "SIABA_DINAS_DB",
    lupa: "SIABA_LUPA_DB",
    salah: "SIABA_SALAH_DB",
    rekap: "SIABA_TA_PA"
  }
};

// 2. HELPER PARSER TANGGAL & NORMALISASI UNIT
function dashParseDateIso(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  var s = String(v).trim().replace(/'/g, '');
  if (!s) return null;

  // Format YYYY-MM-DD atau YYYY/MM/DD
  var iso = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (iso) {
    var dIso = new Date(parseInt(iso[1], 10), parseInt(iso[2], 10) - 1, parseInt(iso[3], 10));
    return isNaN(dIso.getTime()) ? null : dIso;
  }

  // Format DD-MM-YYYY atau DD/MM/YYYY
  var dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmy) {
    var dDmy = new Date(parseInt(dmy[3], 10), parseInt(dmy[2], 10) - 1, parseInt(dmy[1], 10));
    return isNaN(dDmy.getTime()) ? null : dDmy;
  }

  // Format Teks Indonesia: e.g. "14 Desember 2026"
  var monthsIndo = ["januari","februari","maret","april","mei","juni","juli","agustus","september","oktober","november","desember"];
  var parts = s.toLowerCase().replace(/,/g, '').split(/\s+/);
  if (parts.length >= 3) {
    var mIdx = monthsIndo.indexOf(parts[1]);
    var dayNum = parseInt(parts[0], 10);
    var yrNum = parseInt(parts[2], 10);
    if (mIdx > -1 && !isNaN(dayNum) && !isNaN(yrNum)) {
      var dIndo = new Date(yrNum, mIdx, dayNum);
      return isNaN(dIndo.getTime()) ? null : dIndo;
    }
  }

  var fallback = new Date(s);
  return isNaN(fallback.getTime()) ? null : fallback;
}

function dashNormUnit_(u) {
  return String(u || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ")
    .replace(/^SD\s+NEGERI\b/, "SDN")
    .replace(/^TK\s+NEGERI\b/, "TKN")
    .replace(/\b0+(\d+)\b/g, "$1");
}

function dashBuildNpsnToUnitMap_() {
  var map = {};
  var names = [];
  try {
    if (typeof getMasterSekolah === "function") {
      var list = getMasterSekolah();
      if (Array.isArray(list)) {
        for (var i = 0; i < list.length; i++) {
          var s = list[i];
          var npsn = String(s.npsn || "").trim();
          var nm = String(s.nama_sekolah || s.nama || "").trim();
          if (nm) {
            names.push(nm);
            if (npsn) map[npsn] = nm;
          }
        }
      }
    }
  } catch (e) {}
  return { map: map, names: names };
}

function dashBuildDinasUnitMaps_(npsnMap) {
  var mapUnitSpt = {};
  var mapUserUnit = {};

  try {
    var sheetPeserta = null;
    if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB && typeof getSiabaCentralSheet === "function") {
      sheetPeserta = getSiabaCentralSheet("tbl_siaba_dinas_peserta");
    }
    if (!sheetPeserta) {
      sheetPeserta = getSheet(KONFIG_DASHBOARD.DB_KEYS.dinas, "Perjalanan_Dinas_Peserta");
    }
    if (sheetPeserta && sheetPeserta.getLastRow() >= 2) {
      var dataPeserta = sheetPeserta.getDataRange().getDisplayValues();
      for (var p = 1; p < dataPeserta.length; p++) {
        var sNo = String(dataPeserta[p][0] || "").trim().toUpperCase();
        var sUnit = String(dataPeserta[p][3] || "").trim();
        if (sNo && sUnit && !mapUnitSpt[sNo]) {
          mapUnitSpt[sNo] = sUnit;
        }
      }
    }
  } catch (eP) {}

  try {
    var sheetUser = (typeof USE_CENTRAL_USERS_DB !== "undefined" && USE_CENTRAL_USERS_DB && typeof getMasterSpreadsheet_ === "function")
      ? getMasterSpreadsheet_().getSheetByName("tbl_users")
      : getSheet("USER_DB", "Data User");
    if (sheetUser && sheetUser.getLastRow() >= 2) {
      var dUser = sheetUser.getDataRange().getValues();
      for (var u = 1; u < dUser.length; u++) {
        var uName = String(dUser[u][0] || "").trim().toLowerCase();
        var uFull = String(dUser[u][2] || "").trim().toLowerCase();
        var uUnit = String(dUser[u][4] || dUser[u][5] || "").trim();
        if (uUnit && /^\d{6,10}$/.test(uUnit) && npsnMap && npsnMap[uUnit]) {
          uUnit = npsnMap[uUnit];
        }
        if (uUnit) {
          if (uName) mapUserUnit[uName] = uUnit;
          if (uFull) mapUserUnit[uFull] = uUnit;
        }
      }
    }
  } catch (eU) {}

  return { mapUnitSpt: mapUnitSpt, mapUserUnit: mapUserUnit };
}

// 3. API: AMBIL DATA METRIK & TREN PER MODUL (SINKRON TAHUN & UNIT KERJA)
function getSiabaMetric(type, filterTahun, filterUnit) {
  var cache = CacheService.getScriptCache();
  var now = new Date();
  var targetYear = parseInt(filterTahun, 10) || now.getFullYear();
  var curMonth = (targetYear === now.getFullYear()) ? now.getMonth() : 11;

  var rawUnit = String(filterUnit || "").trim();
  var isFilterUnit = (rawUnit !== "" && rawUnit.toUpperCase() !== "SEMUA");
  var targetUnitNorm = isFilterUnit ? dashNormUnit_(rawUnit) : "";
  var unitCacheSuffix = isFilterUnit ? targetUnitNorm.replace(/[^A-Z0-9]/g, "_").slice(0, 60) : "ALL";

  var cacheKey = "metric_v4_" + type + "_" + targetYear + "_" + unitCacheSuffix;
  var cached = cache.get(cacheKey);
  if (cached) return cached;

  var config = {};
  if (type == 'cuti')  config = { key: KONFIG_DASHBOARD.DB_KEYS.cuti,  tab: "Form Cuti",        idxTgl: 4, idxStat: 10, idxNpsn: 50 };
  if (type == 'dinas') config = { key: KONFIG_DASHBOARD.DB_KEYS.dinas, tab: "Perjalanan_Dinas", idxTgl: 3, idxStat: 9,  idxNpsn: -1 };
  if (type == 'lupa')  config = { key: KONFIG_DASHBOARD.DB_KEYS.lupa,  tab: "Lupa_Presensi",    idxTgl: 3, idxStat: 10, idxNpsn: 16 };
  if (type == 'salah') config = { key: KONFIG_DASHBOARD.DB_KEYS.salah, tab: "Salah_Presensi",   idxTgl: 3, idxStat: 8,  idxNpsn: 16 };

  var res = {
    type: type,
    tahun: targetYear,
    total: 0,
    bulanIni: 0,
    proses: 0, revisi: 0, setuju: 0, tolak: 0,
    trend: {
      proses: new Array(12).fill(0),
      revisi: new Array(12).fill(0),
      setuju: new Array(12).fill(0),
      tolak:  new Array(12).fill(0)
    }
  };

  try {
    var sh = null;
    if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
      var mapCentral = {
        "Lupa_Presensi": "tbl_siaba_lupa",
        "Salah_Presensi": "tbl_siaba_salah",
        "Perjalanan_Dinas": "tbl_siaba_dinas",
        "Form Cuti": "tbl_siaba_form_cuti",
        "Lokasi_Upacara": "tbl_siaba_lokasi_upacara"
      };
      if (mapCentral[config.tab]) sh = getSiabaCentralSheet(mapCentral[config.tab]);
    }
    if (!sh) sh = getSheet(config.key, config.tab);
    if (sh) {
      var npsnMap = dashBuildNpsnToUnitMap_().map;
      var dinasMaps = (type === 'dinas') ? dashBuildDinasUnitMaps_(npsnMap) : null;
      if (!isFilterUnit) res.byUnit = {};

      var data = sh.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        var row = data[i];

        var tgl = dashParseDateIso(row[config.idxTgl]);
        if (!tgl || tgl.getFullYear() !== targetYear) continue;

        var bln = tgl.getMonth();
        var st = String(row[config.idxStat] || "").toLowerCase();
        if (st.includes("batal")) continue;

        var rowUnitRaw = "";
        if (type === 'dinas') {
          var keySpt = String(row[1] || "").trim().toUpperCase();
          var usr = String(row[12] || "").trim().toLowerCase();
          rowUnitRaw = (dinasMaps && (dinasMaps.mapUnitSpt[keySpt] || dinasMaps.mapUserUnit[usr])) || row[12] || "";
        } else {
          rowUnitRaw = String(row[0] || "").trim();
          if ((!rowUnitRaw || /^\d{6,10}$/.test(rowUnitRaw)) && config.idxNpsn > -1 && row.length > config.idxNpsn) {
            var npsnCell = String(row[config.idxNpsn] || "").replace(/['\s]/g, "").trim();
            if (npsnMap && npsnMap[npsnCell]) rowUnitRaw = npsnMap[npsnCell];
            else if (npsnMap && npsnMap[rowUnitRaw]) rowUnitRaw = npsnMap[rowUnitRaw];
          }
        }
        if (npsnMap && /^\d{6,10}$/.test(String(rowUnitRaw).trim()) && npsnMap[String(rowUnitRaw).trim()]) {
          rowUnitRaw = npsnMap[String(rowUnitRaw).trim()];
        }
        var uNorm = dashNormUnit_(rowUnitRaw);
        if (isFilterUnit && uNorm !== targetUnitNorm) continue;

        res.total++;
        if (bln === curMonth) res.bulanIni++;

        var statKey = "proses";
        if (st.includes("setuju") || st.includes("ok") || st.includes("disetujui") || st.includes("acc")) {
          statKey = "setuju";
        } else if (st.includes("tolak") || st.includes("tidak")) {
          statKey = "tolak";
        } else if (st.includes("revisi") || st.includes("ubah")) {
          statKey = "revisi";
        }
        res[statKey]++;
        res.trend[statKey][bln]++;

        if (!isFilterUnit && uNorm) {
          if (!res.byUnit[uNorm]) {
            res.byUnit[uNorm] = {
              total: 0, proses: 0, revisi: 0, setuju: 0, tolak: 0,
              trend: {
                proses: new Array(12).fill(0),
                revisi: new Array(12).fill(0),
                setuju: new Array(12).fill(0),
                tolak:  new Array(12).fill(0)
              }
            };
          }
          res.byUnit[uNorm].total++;
          res.byUnit[uNorm][statKey]++;
          res.byUnit[uNorm].trend[statKey][bln]++;
        }
      }
    }
  } catch (e) { res.error = e.message; }

  var json = JSON.stringify(res);
  cache.put(cacheKey, json, 120);
  return json;
}

/**
 * HELPER: Ambil Unit Kerja User Berdasarkan Email Session
 */
function dashGetMyUnit() {
  try {
    var email = Session.getActiveUser().getEmail();
    if (typeof getMasterUserByUsername === "function") {
      var u = getMasterUserByUsername(email);
      if (u && (u.npsn || u.unit)) return String(u.npsn || u.unit).trim();
    }
    var sheet = getSheet("USER_DB", SPREADSHEET_IDS.SHEET_USER_NAME);
    var data = sheet.getDataRange().getValues();
    
    for (var i = 1; i < data.length; i++) {
      // Username/Email di Kolom A (Index 0), Unit di Kolom F (Index 5)
      if (String(data[i][0]).trim().toLowerCase() === email.toLowerCase()) {
        return String(data[i][5] || "").trim();
      }
    }
  } catch (e) { console.error("Error getMyUnit: " + e.message); }
  return "";
}

// 4. API: AMBIL DATA GRAFIK KEDISIPLINAN (SINKRON TAHUN & UNIT KERJA)
function getSiabaChartTrend(filterTahun, filterUnit) {
  var cache = CacheService.getScriptCache();
  var targetYear = String(parseInt(filterTahun, 10) || new Date().getFullYear());
  var rawUnit = String(filterUnit || "").trim();
  var isFilterUnit = (rawUnit !== "" && rawUnit.toUpperCase() !== "SEMUA");
  var targetUnitNorm = isFilterUnit ? dashNormUnit_(rawUnit) : "";
  var unitCacheSuffix = isFilterUnit ? targetUnitNorm.replace(/[^A-Z0-9]/g, "_").slice(0, 60) : "ALL";

  var cacheKey = "chart_trend_v4_" + targetYear + "_" + unitCacheSuffix;
  var cached = cache.get(cacheKey);
  if (cached) return cached;

  var res = {
    tahun: parseInt(targetYear, 10),
    labels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"],
    terlambat: new Array(12).fill(0),
    pulangAwal: new Array(12).fill(0)
  };
  if (!isFilterUnit) res.byUnit = {};

  try {
    ["Rekap_Terlambat", "Rekap_Pulang_Awal"].forEach(function(nm) {
      var sh = (typeof getPresensiTaPaSheet_ === "function")
        ? getPresensiTaPaSheet_(nm)
        : getDB(KONFIG_DASHBOARD.DB_KEYS.rekap).getSheetByName(nm);
      if (sh) {
        var data = sh.getDataRange().getDisplayValues();
        var key = nm.includes("Terlambat") ? "terlambat" : "pulangAwal";
        for (var i = 2; i < data.length; i++) {
          if (String(data[i][0]).trim() !== targetYear) continue;
          var uNorm = dashNormUnit_(data[i][1]);
          if (isFilterUnit && uNorm !== targetUnitNorm) continue;
          if (!isFilterUnit && uNorm && !res.byUnit[uNorm]) {
            res.byUnit[uNorm] = {
              terlambat: new Array(12).fill(0),
              pulangAwal: new Array(12).fill(0)
            };
          }
          for (var m = 0; m < 12; m++) {
            var val = parseInt(data[i][4 + (m * 2)], 10) || 0;
            res[key][m] += val;
            if (!isFilterUnit && uNorm) {
              res.byUnit[uNorm][key][m] += val;
            }
          }
        }
      }
    });
  } catch (e) {}

  var json = JSON.stringify(res);
  cache.put(cacheKey, json, 300);
  return json;
}

// 5. API: AMBIL DAFTAR UNIT KERJA PENGGUNA SIABA (ASN SAJA) UNTUK DROPDOWN FILTER DASBOR
function getSiabaMasterUnits() {
  var cache = CacheService.getScriptCache();
  var cacheKey = "siaba_master_units_v2";
  var cached = cache.get(cacheKey);
  if (cached) return cached;

  var seenNorm = {};
  var units = [];

  function pushUnit(rawVal) {
    var u = String(rawVal || "").trim();
    if (!u || u === "-") return;
    var nu = dashNormUnit_(u);
    if (!nu || nu === "UNIT KERJA" || nu === "UNIT" || nu === "NAMA SEKOLAH" || nu === "SEKOLAH") return;
    if (!seenNorm[nu]) {
      seenNorm[nu] = true;
      units.push(u);
    }
  }

  // 1. Sumber utama: Unit ASN aktif pada rekap kedisiplinan SIABA
  try {
    if (typeof getPresensiTaPaSheet_ === "function") {
      var shRekap = getPresensiTaPaSheet_("Rekap_Terlambat");
      if (shRekap && shRekap.getLastRow() >= 3) {
        var colB = shRekap.getRange(3, 2, shRekap.getLastRow() - 2, 1).getDisplayValues();
        for (var i = 0; i < colB.length; i++) {
          pushUnit(colB[i][0]);
        }
      }
    }
  } catch (e1) {}

  // 2. Sumber pelengkap: Daftar unit ASN pada Sisa CT (Cuti)
  try {
    var shSisa = (typeof getCutiSheet_ === "function")
      ? getCutiSheet_("Sisa CT")
      : getSheet(KONFIG_DASHBOARD.DB_KEYS.cuti, "Sisa CT");
    if (shSisa && shSisa.getLastRow() >= 2) {
      var colSisa = shSisa.getRange(2, 1, shSisa.getLastRow() - 1, 1).getDisplayValues();
      for (var s = 0; s < colSisa.length; s++) {
        pushUnit(colSisa[s][0]);
      }
    }
  } catch (e2) {}

  // 3. Sumber pelengkap: Pengajuan Cuti (Form Cuti / tbl_siaba_form_cuti)
  try {
    var shCuti = null;
    if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB && typeof getSiabaCentralSheet === "function") {
      shCuti = getSiabaCentralSheet("tbl_siaba_form_cuti");
    }
    if (!shCuti) shCuti = getSheet(KONFIG_DASHBOARD.DB_KEYS.cuti, "Form Cuti");
    if (shCuti && shCuti.getLastRow() >= 2) {
      var colCuti = shCuti.getRange(2, 1, shCuti.getLastRow() - 1, 1).getDisplayValues();
      for (var c = 0; c < colCuti.length; c++) {
        pushUnit(colCuti[c][0]);
      }
    }
  } catch (e3) {}

  units.sort(function(a, b) { return a.localeCompare(b); });
  var json = JSON.stringify(units);
  cache.put(cacheKey, json, 1800);
  return json;
}