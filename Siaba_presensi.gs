function getPresensiTaPaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === "Rekap_Terlambat") {
      var centralT = getSiabaCentralSheet("tbl_siaba_terlambat");
      if (centralT) return centralT;
    }
    if (sheetName === "Rekap_Pulang_Awal") {
      var centralP = getSiabaCentralSheet("tbl_siaba_pulang_awal");
      if (centralP) return centralP;
    }
  }
  return getSheet("SIABA_TA_PA", sheetName);
}

/* ======================================================================
   SIABA PRESENSI HARIAN - DISPLAY VALUES VERSION
   (BAB VIII COMPLIANT)
   ====================================================================== */

function getSiabaFilters() {
  return JSON.stringify(getLookupFilters());
}

function getPresensiTargetId_(filterTahun, filterBulan) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    var central = getSiabaCentralSheet("tbl_siaba_sumber_presensi");
    if (central && central.getLastRow() >= 2) {
      var rows = central.getRange(2, 1, central.getLastRow() - 1, 4).getDisplayValues();
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][1]).trim() == String(filterTahun).trim() &&
            String(rows[i][0]).trim().toLowerCase() == String(filterBulan).trim().toLowerCase()) {
          return { targetId: String(rows[i][3]).trim(), customSheet: "Data Siaba" };
        }
      }
    }
  }
  var sheetLookup = getSheet("SIABA_LOOKUP_DB", "Lookup Siaba");
  var dataLookup = sheetLookup.getDataRange().getDisplayValues();
  for (var j = 1; j < dataLookup.length; j++) {
    if (dataLookup[j][0] == filterTahun && dataLookup[j][1] == filterBulan) {
      return { targetId: dataLookup[j][2], customSheet: dataLookup[j][3] };
    }
  }
  return { targetId: "", customSheet: "" };
}

function getSiabaPresensiHarian(filterTahun, filterBulan, filterUnit) {
  try {
    var targetInfo = getPresensiTargetId_(filterTahun, filterBulan);
    let targetId = targetInfo.targetId;
    let customSheet = targetInfo.customSheet;
    
    if (!targetId) return JSON.stringify({ error: "Data Periode " + filterBulan + " " + filterTahun + " belum tersedia." });

    const ssTarget = getDBById(targetId);
    let sheetTarget = customSheet ? ssTarget.getSheetByName(customSheet) : ssTarget.getSheets()[0];
    if (!sheetTarget) sheetTarget = ssTarget.getSheetByName("Data Siaba");
    if (!sheetTarget) return JSON.stringify({ error: "Sheet data tidak ditemukan di file target." });

    const lastRow = sheetTarget.getLastRow();
    const lastCol = sheetTarget.getLastColumn(); 
    if (lastCol < 87) return JSON.stringify({ error: "Format kolom sheet tidak sesuai (Min 87 Kolom)." });

    const allData = sheetTarget.getRange(1, 1, lastRow, lastCol).getDisplayValues();
    const headerRow = allData[0].slice(3, 87); 
    const rawRows = allData.slice(1);

    let cleanRows = [];
    let effectiveUnit = filterUnit;
    if (filterUnit === "USER") {
      // dashGetMyUnit harus tersedia secara global atau dilempar dari client
      try { effectiveUnit = dashGetMyUnit(); } catch(e) { effectiveUnit = "SEMUA"; }
    }

    for (let i = 0; i < rawRows.length; i++) {
        let r = rawRows[i];
        if (effectiveUnit === "SEMUA" || effectiveUnit === "" || r[2] === effectiveUnit) {
            cleanRows.push(r);
        }
    }

    cleanRows.sort((a, b) => {
        let tpA = parseInt(a[5]) || 0; let tpB = parseInt(b[5]) || 0;
        if (tpB !== tpA) return tpB - tpA; 
        let taA = parseInt(a[20]) || 0; let taB = parseInt(b[20]) || 0;
        if (taB !== taA) return taB - taA; 
        let plaA = parseInt(a[22]) || 0; let plaB = parseInt(b[22]) || 0;
        if (plaB !== plaA) return plaB - plaA; 
        let laA = parseInt(a[24]) || 0; let laB = parseInt(b[24]) || 0;
        return laB - laA; 
    });

    const finalData = cleanRows.map(row => {
        let dataD_CI = row.slice(3, 87); 
        let unitMeta = row[2];           
        return dataD_CI.concat([unitMeta]); 
    });

    // Integrasi Konfigurasi Jadwal Bulanan & Kalender Libur (Opsi A)
    let konfigJadwalRaw = {};
    try {
      if (typeof getSiabaKonfigJadwal === "function") {
        konfigJadwalRaw = JSON.parse(getSiabaKonfigJadwal(filterTahun, filterBulan));
      }
    } catch(errConfig) {
      konfigJadwalRaw = {};
    }

    return JSON.stringify({
      headers: headerRow,
      rows: finalData,
      konfig: konfigJadwalRaw
    });

  } catch (e) {
    return JSON.stringify({ error: "Error Server: " + e.message });
  }
}

function getPresensiTaPaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === "Rekap_Terlambat") {
      var centralT = getSiabaCentralSheet("tbl_siaba_terlambat");
      if (centralT) return centralT;
    }
    if (sheetName === "Rekap_Pulang_Awal") {
      var centralP = getSiabaCentralSheet("tbl_siaba_pulang_awal");
      if (centralP) return centralP;
    }
  }
  return getSheet("SIABA_TA_PA", sheetName);
}

/* ======================================================================
   SIABA APEL & UPACARA - DISPLAY VALUES VERSION
   (BAB VIII COMPLIANT)
   ====================================================================== */

function getSiabaApelFilters() {
  return JSON.stringify(getLookupFilters());
}

function getSiabaDataApel(filterTahun, filterBulan, filterUnit) {
  try {
    let targetId = getPresensiTargetId_(filterTahun, filterBulan).targetId;
    if (!targetId) return JSON.stringify({ error: "Data Periode " + filterBulan + " " + filterTahun + " belum tersedia." });

    const ssTarget = getDBById(targetId);
    const sheetTarget = ssTarget.getSheetByName("Data Apel");
    if (!sheetTarget) return JSON.stringify({ error: `Sheet "Data Apel" tidak ditemukan.` });

    const allData = sheetTarget.getDataRange().getDisplayValues();
    
    // Header D s.d AP (Index 3 s.d 41 => 39 kolom)
    const headerData = allData[0].slice(3, 42); 
    
    allData.shift(); 
    
    let result = [];
    let effectiveUnit = filterUnit;
    if (filterUnit === "USER") effectiveUnit = dashGetMyUnit();
    
    for (let i = 0; i < allData.length; i++) {
        let row = allData[i];
        if (row.length < 3) continue;
        
        let rowUnit = row[2]; // Kolom C = Unit Kerja (index 2)
        
        if (effectiveUnit === "SEMUA" || effectiveUnit === "" || rowUnit == effectiveUnit) {
             let dataCells = row.slice(3, 42); // D s.d AP (Nama, NIP, HA, APL, TAPL, HU, U, TU, 1..31)
             result.push(dataCells.concat([rowUnit]));
        }
    }
    
    let konfigJadwalRaw = {};
    try {
      if (typeof getSiabaKonfigJadwal === "function") {
        konfigJadwalRaw = JSON.parse(getSiabaKonfigJadwal(filterTahun, filterBulan));
      }
    } catch(errConfig) {
      konfigJadwalRaw = {};
    }

    return JSON.stringify({
      headers: headerData,
      rows: result,
      konfig: konfigJadwalRaw
    });

  } catch (e) {
    return JSON.stringify({ error: "SYSTEM ERROR: " + e.message });
  }
}

function getPresensiTaPaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === "Rekap_Terlambat") {
      var centralT = getSiabaCentralSheet("tbl_siaba_terlambat");
      if (centralT) return centralT;
    }
    if (sheetName === "Rekap_Pulang_Awal") {
      var centralP = getSiabaCentralSheet("tbl_siaba_pulang_awal");
      if (centralP) return centralP;
    }
  }
  return getSheet("SIABA_TA_PA", sheetName);
}

/* ======================================================================
   SIABA TIDAK PRESENSI (SMART CACHE SUPPORT - BAB VIII COMPLIANT)
   ====================================================================== */

function getSiabaTidakFilters() {
  return JSON.stringify(getLookupFilters());
}

function getSiabaTidakData(filterTahun, filterBulan, filterUnit) {
  try {
    const isAllMonths = String(filterBulan || "").trim().toUpperCase() === "SEMUA";

    if (isAllMonths) {
      const cache = CacheService.getScriptCache();
      const unitKey = String(filterUnit || "SEMUA").trim().toUpperCase().replace(/[^A-Z0-9]/g, "_").slice(0, 60);
      const cacheKey = "siaba_tidak_semua_v1_" + String(filterTahun).trim() + "_" + (unitKey || "SEMUA");
      const cached = cache.get(cacheKey);
      if (cached) return cached;

      const ALL_MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      const seenTargets = {};
      let headerData = null;
      const aggMap = {};

      for (let m = 0; m < ALL_MONTHS.length; m++) {
        let info = getPresensiTargetId_(filterTahun, ALL_MONTHS[m]);
        let tid = info && info.targetId ? String(info.targetId).trim() : "";
        if (!tid || seenTargets[tid]) continue;
        seenTargets[tid] = true;

        try {
          let ssM = getDBById(tid);
          let shM = ssM.getSheetByName("Data Alpa");
          if (!shM || shM.getLastColumn() < 4 || shM.getLastRow() < 2) continue;

          let allDataM = shM.getDataRange().getDisplayValues();
          if (!allDataM || allDataM.length < 2) continue;
          if (!headerData) headerData = allDataM[0].slice(3);

          for (let r = 1; r < allDataM.length; r++) {
            let row = allDataM[r];
            if (row.length < 4) continue;
            let rowUnit = String(row[2] || "").trim();
            if (filterUnit && filterUnit !== "SEMUA" && rowUnit != filterUnit) continue;

            let rowData = row.slice(3, 3 + headerData.length);
            let alpaCount = parseInt(rowData[2], 10) || 0;
            let asnId = String(rowData[1] || "").trim() || String(rowData[0] || "").trim();
            if (!asnId) continue;
            let key = asnId + "||" + rowUnit;

            if (!aggMap[key]) {
              let clone = rowData.slice();
              clone[2] = alpaCount;
              clone.push(rowUnit);
              aggMap[key] = clone;
            } else {
              aggMap[key][2] = (parseInt(aggMap[key][2], 10) || 0) + alpaCount;
            }
          }
        } catch (errMonth) {}
      }

      if (Object.keys(seenTargets).length === 0) {
        return JSON.stringify({ error: `Data Tahun ${filterTahun} belum ada di Lookup.` });
      }

      let resultYear = Object.keys(aggMap).map(function(k) {
        let r = aggMap[k];
        r[2] = String(r[2] || 0);
        return r;
      }).filter(function(r) {
        return (parseInt(r[2], 10) || 0) > 0;
      });

      if (resultYear.length > 0) {
        resultYear.sort((a, b) => (parseInt(b[2], 10) || 0) - (parseInt(a[2], 10) || 0));
      }

      const jsonYear = JSON.stringify({
        headers: headerData || [],
        rows: resultYear
      });
      if (jsonYear.length < 95000) {
        cache.put(cacheKey, jsonYear, 180);
      }
      return jsonYear;
    }

    let targetId = getPresensiTargetId_(filterTahun, filterBulan).targetId;

    if (!targetId) return JSON.stringify({ error: `Data ${filterBulan} ${filterTahun} belum ada di Lookup.` });

    let ssTarget;
    try { ssTarget = getDBById(targetId); }
    catch(e) { return JSON.stringify({ error: e.message }); }

    const TARGET_SHEET_NAME = "Data Alpa";
    const sheetTarget = ssTarget.getSheetByName(TARGET_SHEET_NAME);

    if (!sheetTarget) return JSON.stringify({ error: `Sheet "${TARGET_SHEET_NAME}" tidak ditemukan di file target.` });

    const maxCol = sheetTarget.getLastColumn();
    if (maxCol < 4) return JSON.stringify({ error: `Sheet Data Alpa kolom < 4.` });

    // Terverifikasi BAB VIII
    const allData = sheetTarget.getDataRange().getDisplayValues();
    const headerData = allData[0].slice(3); 
    
    allData.shift(); 
    
    let result = [];
    for (let i = 0; i < allData.length; i++) {
        let row = allData[i];
        if (row.length < 3) continue;
        
        let rowUnit = row[2]; 
        if (filterUnit === "SEMUA" || rowUnit == filterUnit) {
            let rowData = row.slice(3, 3 + headerData.length);
            rowData.push(rowUnit);
            
            result.push(rowData);
        }
    }

    if (result.length > 0) {
        result.sort((a, b) => {
            const valA = parseInt(a[2]) || 0;
            const valB = parseInt(b[2]) || 0;
            return valB - valA; 
        });
    }
    
    return JSON.stringify({
      headers: headerData,
      rows: result
    });

  } catch (e) {
    return JSON.stringify({ error: "SYSTEM ERROR: " + e.message });
  }
}

function getPresensiTaPaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === "Rekap_Terlambat") {
      var centralT = getSiabaCentralSheet("tbl_siaba_terlambat");
      if (centralT) return centralT;
    }
    if (sheetName === "Rekap_Pulang_Awal") {
      var centralP = getSiabaCentralSheet("tbl_siaba_pulang_awal");
      if (centralP) return centralP;
    }
  }
  return getSheet("SIABA_TA_PA", sheetName);
}

/* ======================================================================
   SIABA TERLAMBAT (SMART CACHE SUPPORT - BAB VIII COMPLIANT)
   ====================================================================== */

function getSiabaTerlambatFilters() {
  try {
    const sheet = getPresensiTaPaSheet_("Rekap_Terlambat");
    const lastRow = sheet.getLastRow();
    if (lastRow < 3) return JSON.stringify({ years: [] });
    
    const data = sheet.getRange(3, 1, lastRow - 2, 1).getDisplayValues();
    
    let years = new Set();
    data.forEach(row => {
      if (row[0]) years.add(row[0]); 
    });

    return JSON.stringify({
      years: Array.from(years).sort().reverse()
    });
  } catch (e) {
    return JSON.stringify({ error: e.message });
  }
}

function getSiabaTerlambatData(filterTahun, filterUnit) {
  try {
    const sheet = getPresensiTaPaSheet_("Rekap_Terlambat");
    const maxCol = sheet.getLastColumn(); 
    const lastRow = sheet.getLastRow();
    
    // Terverifikasi BAB VIII
    const headerRange = sheet.getRange(1, 3, 2, maxCol - 2).getDisplayValues();
    const headerTop = headerRange[0]; 
    const headerSub = headerRange[1]; 

    if (lastRow < 3) return JSON.stringify({ error: "Data Kosong" });

    // Terverifikasi BAB VIII
    const rawData = sheet.getRange(3, 1, lastRow - 2, maxCol).getDisplayValues();
    
    let result = [];
    
    for (let i = 0; i < rawData.length; i++) {
        let row = rawData[i];
        
        let rowTahun = String(row[0]).trim(); 
        let rowUnit  = String(row[1]).toUpperCase().trim(); 
        
        if (rowTahun == String(filterTahun).trim()) {
             let rowDisplay = row.slice(2); 
             rowDisplay.push(rowUnit); 
             result.push(rowDisplay);
        }
    }

    if (result.length > 0) {
        result.sort((a, b) => {
            let idxTotal = a.length - 2; 
            let valA = parseInt(String(a[idxTotal]).replace(/\./g,'')) || 0;
            let valB = parseInt(String(b[idxTotal]).replace(/\./g,'')) || 0;
            return valB - valA; 
        });
    }

    return JSON.stringify({
      headerTop: headerTop,
      headerSub: headerSub,
      rows: result
    });

  } catch (e) {
    return JSON.stringify({ error: "SYSTEM ERROR: " + e.message });
  }
}

function getPresensiTaPaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === "Rekap_Terlambat") {
      var centralT = getSiabaCentralSheet("tbl_siaba_terlambat");
      if (centralT) return centralT;
    }
    if (sheetName === "Rekap_Pulang_Awal") {
      var centralP = getSiabaCentralSheet("tbl_siaba_pulang_awal");
      if (centralP) return centralP;
    }
  }
  return getSheet("SIABA_TA_PA", sheetName);
}

/* ======================================================================
   SIABA PULANG AWAL (BAB VIII COMPLIANT)
   ====================================================================== */

function getSiabaPulangFilters() {
  try {
    const sheet = getPresensiTaPaSheet_("Rekap_Pulang_Awal"); 
    const lastRow = sheet.getLastRow();
    if (lastRow < 3) return JSON.stringify({ years: [] });
    
    // Terverifikasi BAB VIII
    const data = sheet.getRange(3, 1, lastRow - 2, 1).getDisplayValues();
    let years = new Set();
    data.forEach(row => { if (row[0]) years.add(row[0]); });

    return JSON.stringify({
      years: Array.from(years).sort().reverse()
    });
  } catch (e) {
    return JSON.stringify({ error: e.message });
  }
}

function getSiabaPulangData(filterTahun, filterUnit) {
  try {
    const sheet = getPresensiTaPaSheet_("Rekap_Pulang_Awal"); 
    const maxCol = sheet.getLastColumn(); 
    const lastRow = sheet.getLastRow();

    // Terverifikasi BAB VIII
    const headerRange = sheet.getRange(1, 3, 2, maxCol - 2).getDisplayValues();
    const headerTop = headerRange[0]; 
    const headerSub = headerRange[1]; 

    if (lastRow < 3) return JSON.stringify({ error: "Data Kosong" });

    // Terverifikasi BAB VIII
    const rawData = sheet.getRange(3, 1, lastRow - 2, maxCol).getDisplayValues();
    
    let result = [];
    
    for (let i = 0; i < rawData.length; i++) {
        let row = rawData[i];
        
        let rowTahun = String(row[0]).trim(); 
        let rowUnit  = String(row[1]).toUpperCase().trim(); 
        
        if (rowTahun == String(filterTahun).trim()) {
             let rowDisplay = row.slice(2); 
             rowDisplay.push(rowUnit);
             result.push(rowDisplay);
        }
    }

    if (result.length > 0) {
        result.sort((a, b) => {
            let idxTotal = a.length - 2; 
            let valA = parseInt(String(a[idxTotal]).replace(/\./g,'')) || 0;
            let valB = parseInt(String(b[idxTotal]).replace(/\./g,'')) || 0;
            return valB - valA; 
        });
    }

    return JSON.stringify({
      headerTop: headerTop,
      headerSub: headerSub,
      rows: result
    });

  } catch (e) {
    return JSON.stringify({ error: "SYSTEM ERROR: " + e.message });
  }
}

function getPresensiTaPaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === "Rekap_Terlambat") {
      var centralT = getSiabaCentralSheet("tbl_siaba_terlambat");
      if (centralT) return centralT;
    }
    if (sheetName === "Rekap_Pulang_Awal") {
      var centralP = getSiabaCentralSheet("tbl_siaba_pulang_awal");
      if (centralP) return centralP;
    }
  }
  return getSheet("SIABA_TA_PA", sheetName);
}

/* ======================================================================
   SIABA UNDUH REKAP (DRIVE API - NO SPREADSHEET READS)
   ====================================================================== */

function getSiabaUnduhData(folderId) {
  const ROOT_ID = FOLDER_CONFIG.SIABA_REKAP_ARCHIVE; 
  let targetId = folderId || ROOT_ID;
  let folder;

  try {
    folder = DriveApp.getFolderById(targetId);
  } catch(e) {
    return { error: "Folder tidak ditemukan atau akses ditolak." };
  }

  let parentId = null;
  let isRoot = (targetId === ROOT_ID);
  
  if (!isRoot) {
    let parents = folder.getParents();
    if (parents.hasNext()) parentId = parents.next().getId();
  }

  let items = [];

  let subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
     let f = subfolders.next();
     items.push({
       id: f.getId(),
       name: f.getName(),
       type: 'folder',
       mimeType: 'application/vnd.google-apps.folder',
       size: '-',
       date: Utilities.formatDate(f.getLastUpdated(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm"),
       url: f.getUrl()
     });
  }

  let files = folder.getFiles();
  while (files.hasNext()) {
     let f = files.next();
     let size = (f.getSize() / 1024).toFixed(0) + " KB";
     if (f.getSize() > 1024 * 1024) size = (f.getSize() / (1024*1024)).toFixed(1) + " MB";

     items.push({
       id: f.getId(),
       name: f.getName(),
       type: 'file',
       mimeType: f.getMimeType(),
       size: size,
       date: Utilities.formatDate(f.getLastUpdated(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm"),
       url: f.getUrl()
     });
  }

  const URUTAN_BULAN = [
      "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI", 
      "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"
  ];

  items.sort((a, b) => {
     if (a.type !== b.type) {
         return a.type === 'folder' ? -1 : 1;
     }

     let nameA = a.name.toUpperCase().trim();
     let nameB = b.name.toUpperCase().trim();

     let idxA = URUTAN_BULAN.indexOf(nameA);
     let idxB = URUTAN_BULAN.indexOf(nameB);

     if (idxA > -1 && idxB > -1) {
         return idxA - idxB;
     }

     return nameA.localeCompare(nameB, undefined, {numeric: true, sensitivity: 'base'});
  });

  return {
    currentId: targetId,
    currentName: folder.getName(),
    parentId: parentId,
    isRoot: isRoot,
    items: items
  };
}

function getPresensiTaPaSheet_(sheetName) {
  if (typeof USE_CENTRAL_SIABA_DB !== "undefined" && USE_CENTRAL_SIABA_DB) {
    if (sheetName === "Rekap_Terlambat") {
      var centralT = getSiabaCentralSheet("tbl_siaba_terlambat");
      if (centralT) return centralT;
    }
    if (sheetName === "Rekap_Pulang_Awal") {
      var centralP = getSiabaCentralSheet("tbl_siaba_pulang_awal");
      if (centralP) return centralP;
    }
  }
  return getSheet("SIABA_TA_PA", sheetName);
}

/* ======================================================================
   SIABA UNDUH ARSIP (REKAP SIABA) - ROOT FOLDER KHUSUS
   ====================================================================== */

function getSiabaArsipData(folderId) {
  const ROOT_ID = FOLDER_CONFIG.SIABA_ARSIP_ROOT; 
  let targetId = folderId || ROOT_ID;
  let folder;

  try {
    folder = DriveApp.getFolderById(targetId);
  } catch(e) {
    return { error: "Folder tidak ditemukan atau akses ditolak." };
  }

  let parentId = null;
  let isRoot = (targetId === ROOT_ID);
  
  if (!isRoot) {
    let parents = folder.getParents();
    if (parents.hasNext()) parentId = parents.next().getId();
  }

  let items = [];

  // Mengambil Folder
  let subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
     let f = subfolders.next();
     items.push({
       id: f.getId(),
       name: f.getName(),
       type: 'folder',
       mimeType: 'application/vnd.google-apps.folder',
       size: '-',
       date: Utilities.formatDate(f.getLastUpdated(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm"),
       url: f.getUrl()
     });
  }

  // Mengambil File
  let files = folder.getFiles();
  while (files.hasNext()) {
     let f = files.next();
     let size = (f.getSize() / 1024).toFixed(0) + " KB";
     if (f.getSize() > 1024 * 1024) size = (f.getSize() / (1024*1024)).toFixed(1) + " MB";

     items.push({
       id: f.getId(),
       name: f.getName(),
       type: 'file',
       mimeType: f.getMimeType(),
       size: size,
       date: Utilities.formatDate(f.getLastUpdated(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm"),
       url: f.getUrl()
     });
  }

  // Urutkan Folder & File (Folder di atas)
  const URUTAN_BULAN = [
      "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI", 
      "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"
  ];

  items.sort((a, b) => {
     if (a.type !== b.type) {
         return a.type === 'folder' ? -1 : 1;
     }

     let nameA = a.name.toUpperCase().trim();
     let nameB = b.name.toUpperCase().trim();

     let idxA = URUTAN_BULAN.indexOf(nameA);
     let idxB = URUTAN_BULAN.indexOf(nameB);

     if (idxA > -1 && idxB > -1) {
         return idxA - idxB;
     }

     return nameA.localeCompare(nameB, undefined, {numeric: true, sensitivity: 'base'});
  });

  return {
    currentId: targetId,
    currentName: folder.getName(),
    parentId: parentId,
    isRoot: isRoot,
    items: items
  };
}