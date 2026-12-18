/**
 * ============================================================================
 * TTE.GS - MODUL TTE ASN (TANDA TANGAN ELEKTRONIK ASN)
 * Sumber Data: SIKS_DB_LAYANAN -> sheet "tbl_tte"
 * Relasi Unit Kerja: SIKS_DB_MASTER -> tbl_ptk (via getMasterPTK)
 * ============================================================================
 */

function normalizeTteNip_(val) {
  return String(val || "").replace(/^'+/, "").replace(/\s+/g, "").trim();
}

function getTteSheet_() {
  var sheet = getLayananCentralSheet("tbl_tte");
  if (!sheet) {
    throw new Error("Sheet 'tbl_tte' tidak ditemukan di SIKS_DB_LAYANAN.");
  }
  return sheet;
}

function getTteHeaderMap_(headers) {
  var map = {};
  for (var i = 0; i < headers.length; i++) {
    var key = String(headers[i] || "").trim().toLowerCase();
    if (key) map[key] = i;
  }
  return map;
}

/**
 * Mengambil ringkasan statistik untuk halaman Dashboard TTE ASN.
 */
function getTteDashboardData() {
  try {
    var sheet = getTteSheet_();
    var data = sheet.getDataRange().getDisplayValues();
    var stats = { total: 0, sudah: 0, belum: 0, gagal: 0 };

    if (data.length < 2) {
      return { status: "success", stats: stats };
    }

    var hMap = getTteHeaderMap_(data[0]);
    var idxProgress = hMap["progress"];

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var hasIdentity = false;
      for (var c = 0; c < row.length; c++) {
        if (String(row[c] || "").trim() !== "") {
          hasIdentity = true;
          break;
        }
      }
      if (!hasIdentity) continue;

      stats.total++;
      var prog = idxProgress !== undefined ? String(row[idxProgress] || "").trim() : "";
      if (prog === "Sudah Aktivasi") {
        stats.sudah++;
      } else if (prog === "Gagal Aktivasi") {
        stats.gagal++;
      } else {
        stats.belum++;
      }
    }

    return { status: "success", stats: stats };
  } catch (e) {
    return { status: "error", message: e.message };
  }
}

/**
 * Mengambil daftar user TTE ASN beserta Unit Kerja (Admin) dari Data PTK (semua jenjang).
 */
function getTteUserList(filterNpsn) {
  var targetNpsn = String(filterNpsn || "").trim();
  try {
    var sheet = getTteSheet_();
    var data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) {
      return { status: "success", data: [] };
    }

    var hMap = getTteHeaderMap_(data[0]);
    var idxNip = hMap["nip"];
    var idxNama = hMap["nama"];
    var idxNik = hMap["nik"];
    var idxHp = hMap["hp"];
    var idxEmail = hMap["email"];
    var idxProgress = hMap["progress"];
    var idxCatatan = hMap["catatan"];
    var idxJawaban = hMap["jawaban_admin"];
    var idxUpdateAt = hMap["update_at"];
    var idxUpdateBy = hMap["update_by"];

    // Bangun peta NIP -> Unit Kerja dari Data PTK (semua jenjang)
    // Peta NPSN -> Nama Sekolah
    var sekolahMap = {};
    if (typeof getMasterSekolah === "function") {
      var sekList = getMasterSekolah() || [];
      for (var s = 0; s < sekList.length; s++) {
        var sNpsn = String(sekList[s].npsn || "").trim();
        if (sNpsn) sekolahMap[sNpsn] = String(sekList[s].nama_sekolah || "").trim();
      }
    }

    // Peta NIP/NIK -> {unit_kerja, npsn} dari Data PTK (semua jenjang)
    var ptkMap = {};
    var ptkMapNik = {};
    if (typeof getMasterPTK === "function") {
      var allPtk = getMasterPTK() || [];
      for (var p = 0; p < allPtk.length; p++) {
        var ptk = allPtk[p];
        var npsn = String(ptk.npsn || ptk["NPSN"] || "").trim();
        var unit = ptk.unit_kerja || ptk["Unit Kerja"] || ptk.nama_sekolah || ptk["Nama Sekolah"] || sekolahMap[npsn] || "";
        var info = { unit_kerja: String(unit).trim(), npsn: npsn };
        // NIP bisa berada di kolom "nip"/"NIP" (SD) atau "ID" (PAUD)
        var nipCandidates = [ptk.nip, ptk["NIP"], ptk["ID"], ptk.id];
        for (var k = 0; k < nipCandidates.length; k++) {
          var cNip = normalizeTteNip_(nipCandidates[k]);
          if (cNip && !ptkMap[cNip]) ptkMap[cNip] = info;
        }
        var pNik = normalizeTteNip_(ptk.nik || ptk["NIK"]);
        if (pNik) ptkMapNik[pNik] = info;
      }
    }

    var list = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var nipRaw = idxNip !== undefined ? String(row[idxNip] || "").trim() : "";
      var nama = idxNama !== undefined ? String(row[idxNama] || "").trim() : "";
      if (!nipRaw && !nama) continue;

      var nipNorm = normalizeTteNip_(nipRaw);
      var nikNorm = idxNik !== undefined ? normalizeTteNip_(row[idxNik]) : "";
      var ptkInfo = ptkMap[nipNorm] || (nikNorm ? ptkMapNik[nikNorm] : null) || null;
      if (targetNpsn && (!ptkInfo || ptkInfo.npsn !== targetNpsn)) continue;
      var prog = idxProgress !== undefined ? String(row[idxProgress] || "").trim() : "";
      if (!prog) prog = "Belum Aktivasi";

      list.push({
        rowIndex: i + 1,
        nip: nipRaw.replace(/^'+/, ""),
        nama: nama,
        nik: idxNik !== undefined ? String(row[idxNik] || "").trim() : "",
        hp: idxHp !== undefined ? String(row[idxHp] || "").trim() : "",
        email: idxEmail !== undefined ? String(row[idxEmail] || "").trim() : "",
        unit_kerja: (ptkInfo && ptkInfo.unit_kerja) ? ptkInfo.unit_kerja : "-",
        npsn: ptkInfo ? ptkInfo.npsn : "",
        progress: prog,
        catatan: idxCatatan !== undefined ? String(row[idxCatatan] || "").trim() : "",
        jawaban_admin: idxJawaban !== undefined ? String(row[idxJawaban] || "").trim() : "",
        update_at: idxUpdateAt !== undefined ? String(row[idxUpdateAt] || "").trim() : "",
        update_by: idxUpdateBy !== undefined ? String(row[idxUpdateBy] || "").trim() : ""
      });
    }

    list.sort(function (a, b) {
      var ta = a.update_at || "";
      var tb = b.update_at || "";
      if (ta === tb) return 0;
      if (!ta) return 1;
      if (!tb) return -1;
      return tb.localeCompare(ta);
    });

    return { status: "success", data: list };
  } catch (e) {
    return { status: "error", message: e.message };
  }
}

/**
 * Memperbarui status progress aktivasi TTE ASN pada sheet tbl_tte.
 */
function updateTteProgress(payload) {
  try {
    if (!payload || !payload.rowIndex) {
      return { status: "error", message: "Data baris tidak valid." };
    }

    var progress = String(payload.progress || "").trim();
    var validStatuses = ["Belum Aktivasi", "Sudah Aktivasi", "Sudah Passphrase", "Gagal Aktivasi"];
    if (validStatuses.indexOf(progress) === -1) {
      return { status: "error", message: "Status progress tidak valid." };
    }

    var catatan = String(payload.catatan || "").trim();
    if (progress === "Gagal Aktivasi" && !catatan) {
      return { status: "error", message: "Penjelasan kegagalan wajib diisi jika memilih Gagal Aktivasi." };
    }
    if (progress !== "Gagal Aktivasi") {
      catatan = "";
    }

    var sheet = getTteSheet_();
    var rowIndex = parseInt(payload.rowIndex, 10);
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
    var hMap = getTteHeaderMap_(headers);

    var nowStr = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
    var updater = String(payload.updatedBy || "").trim();
    if (!updater) {
      try {
        updater = Session.getActiveUser().getEmail() || "User";
      } catch (err) {
        updater = "User";
      }
    }
    var actorLabel = "Update: " + updater;

    if (hMap["progress"] !== undefined) {
      sheet.getRange(rowIndex, hMap["progress"] + 1).setValue(progress);
    }
    if (hMap["catatan"] !== undefined) {
      sheet.getRange(rowIndex, hMap["catatan"] + 1).setValue(catatan);
    }
    if (hMap["jawaban_admin"] !== undefined) {
      sheet.getRange(rowIndex, hMap["jawaban_admin"] + 1).setValue("");
    }
    if (hMap["update_at"] !== undefined) {
      sheet.getRange(rowIndex, hMap["update_at"] + 1).setValue(nowStr);
    }
    if (hMap["update_by"] !== undefined) {
      sheet.getRange(rowIndex, hMap["update_by"] + 1).setValue(actorLabel);
    }

    return {
      status: "success",
      message: "Progress TTE ASN berhasil diperbarui.",
      update_at: nowStr,
      update_by: updater
    };
  } catch (e) {
    return { status: "error", message: "Gagal memperbarui progress: " + e.message };
  }
}

/**
 * Menyimpan jawaban/tindak lanjut admin terhadap kendala aktivasi TTE ASN.
 */
function saveTteAdminReply(payload) {
  try {
    if (!payload || !payload.rowIndex) {
      return { status: "error", message: "Data baris tidak valid." };
    }
    var jawaban = String(payload.jawaban_admin || "").trim();
    if (!jawaban) {
      return { status: "error", message: "Jawaban admin wajib diisi." };
    }

    var sheet = getTteSheet_();
    var rowIndex = parseInt(payload.rowIndex, 10);
    var lastCol = sheet.getLastColumn();
    var headers = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
    var hMap = getTteHeaderMap_(headers);

    if (hMap["jawaban_admin"] === undefined) {
      var newCol = lastCol + 1;
      sheet.getRange(1, newCol).setValue("jawaban_admin");
      hMap["jawaban_admin"] = newCol - 1;
    }

    sheet.getRange(rowIndex, hMap["jawaban_admin"] + 1).setValue(jawaban);

    if (payload.progress && ["Belum Aktivasi", "Sudah Aktivasi", "Sudah Passphrase", "Gagal Aktivasi"].indexOf(payload.progress) !== -1) {
      if (hMap["progress"] !== undefined) {
        sheet.getRange(rowIndex, hMap["progress"] + 1).setValue(payload.progress);
      }
    }

    var nowStr = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
    var updater = String(payload.updatedBy || "").trim() || "Administrator";
    var actorLabel = "Verif: " + updater;
    if (hMap["update_at"] !== undefined) {
      sheet.getRange(rowIndex, hMap["update_at"] + 1).setValue(nowStr);
    }
    if (hMap["update_by"] !== undefined) {
      sheet.getRange(rowIndex, hMap["update_by"] + 1).setValue(actorLabel);
    }

    return { status: "success", message: "Jawaban admin berhasil disimpan." };
  } catch (e) {
    return { status: "error", message: "Gagal menyimpan jawaban: " + e.message };
  }
}


/**
 * DIAGNOSA: Jalankan dari editor Apps Script untuk melacak kenapa NIP tidak tampil.
 * Ubah nilai NIP & NPSN di bawah, lalu Run -> lihat "Execution log".
 */
function debugTteNip() {
  var NIP = "ISI_NIP_PNS_DI_SINI";
  var NPSN = "ISI_NPSN_TK_TRISULA_DI_SINI";
  var target = normalizeTteNip_(NIP);

  // 1. Cek tbl_tte
  var tte = getTteSheet_().getDataRange().getDisplayValues();
  Logger.log("tbl_tte header: " + JSON.stringify(tte[0]));
  var foundTte = tte.filter(function (r) { return normalizeTteNip_(r[0]) === target; });
  Logger.log("1. Di tbl_tte: " + (foundTte.length ? JSON.stringify(foundTte[0]) : "TIDAK DITEMUKAN"));

  // 2. Cek tbl_ptk mentah (langsung dari sheet, bukan cache)
  var ptkSheet = getMasterSpreadsheet_().getSheetByName("tbl_ptk");
  var ptk = ptkSheet.getDataRange().getDisplayValues();
  Logger.log("tbl_ptk header: " + JSON.stringify(ptk[0]));
  var rawRow = null;
  for (var i = 1; i < ptk.length; i++) {
    for (var c = 0; c < ptk[i].length; c++) {
      if (normalizeTteNip_(ptk[i][c]) === target) { rawRow = ptk[i]; break; }
    }
    if (rawRow) break;
  }
  Logger.log("2. Di tbl_ptk (sheet): " + (rawRow ? JSON.stringify(rawRow) : "TIDAK DITEMUKAN"));

  // 3. Cek hasil getMasterPTK (yang dipakai sistem, termasuk cache)
  var all = getMasterPTK() || [];
  var obj = all.filter(function (p) {
    return [p.nip, p["NIP"], p["ID"], p.id].some(function (v) { return normalizeTteNip_(v) === target; });
  })[0];
  Logger.log("3. Di getMasterPTK: " + (obj ? JSON.stringify({ nama: obj.nama_lengkap, nip: obj.nip, ID: obj["ID"], npsn: obj.npsn }) : "TIDAK DITEMUKAN (baris mungkin dilewati / cache lama)"));

  // 4. Cek hasil akhir per NPSN
  var res = getTteUserList(NPSN);
  Logger.log("4. getTteUserList('" + NPSN + "'): " + (res.data ? res.data.length + " data" : res.message));
  var resAll = getTteUserList("");
  var me = (resAll.data || []).filter(function (d) { return normalizeTteNip_(d.nip) === target; })[0];
  Logger.log("5. Hasil tanpa filter untuk NIP ini: " + JSON.stringify(me || "TIDAK ADA"));
}
