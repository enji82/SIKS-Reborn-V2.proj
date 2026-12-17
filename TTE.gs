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
function getTteUserList() {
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
    var idxUpdateAt = hMap["update_at"];
    var idxUpdateBy = hMap["update_by"];

    // Bangun peta NIP -> Unit Kerja dari Data PTK (semua jenjang)
    var ptkMap = {};
    if (typeof getMasterPTK === "function") {
      var allPtk = getMasterPTK();
      for (var p = 0; p < allPtk.length; p++) {
        var ptk = allPtk[p];
        var pNip = normalizeTteNip_(ptk.nip);
        if (!pNip) continue;
        var unit = ptk.unit_kerja || ptk["Unit Kerja"] || ptk.nama_sekolah || ptk["Nama Sekolah"] || ptk.satminkal || ptk["Satminkal"] || "";
        var npsn = ptk.npsn || ptk["NPSN"] || "";
        if (unit || npsn) {
          ptkMap[pNip] = {
            unit_kerja: String(unit).trim(),
            npsn: String(npsn).trim()
          };
        }
      }
    }

    var list = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      var nipRaw = idxNip !== undefined ? String(row[idxNip] || "").trim() : "";
      var nama = idxNama !== undefined ? String(row[idxNama] || "").trim() : "";
      if (!nipRaw && !nama) continue;

      var nipNorm = normalizeTteNip_(nipRaw);
      var prog = idxProgress !== undefined ? String(row[idxProgress] || "").trim() : "";
      if (!prog) prog = "Belum Aktivasi";

      list.push({
        rowIndex: i + 1,
        nip: nipRaw.replace(/^'+/, ""),
        nama: nama,
        nik: idxNik !== undefined ? String(row[idxNik] || "").trim() : "",
        hp: idxHp !== undefined ? String(row[idxHp] || "").trim() : "",
        email: idxEmail !== undefined ? String(row[idxEmail] || "").trim() : "",
        unit_kerja: (ptkMap[nipNorm] && ptkMap[nipNorm].unit_kerja) ? ptkMap[nipNorm].unit_kerja : "-",
        npsn: (ptkMap[nipNorm] && ptkMap[nipNorm].npsn) ? ptkMap[nipNorm].npsn : "",
        progress: prog,
        catatan: idxCatatan !== undefined ? String(row[idxCatatan] || "").trim() : "",
        update_at: idxUpdateAt !== undefined ? String(row[idxUpdateAt] || "").trim() : "",
        update_by: idxUpdateBy !== undefined ? String(row[idxUpdateBy] || "").trim() : ""
      });
    }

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
    var validStatuses = ["Belum Aktivasi", "Sudah Aktivasi", "Gagal Aktivasi"];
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
        updater = Session.getActiveUser().getEmail() || "Admin";
      } catch (err) {
        updater = "Admin";
      }
    }

    if (hMap["progress"] !== undefined) {
      sheet.getRange(rowIndex, hMap["progress"] + 1).setValue(progress);
    }
    if (hMap["catatan"] !== undefined) {
      sheet.getRange(rowIndex, hMap["catatan"] + 1).setValue(catatan);
    }
    if (hMap["update_at"] !== undefined) {
      sheet.getRange(rowIndex, hMap["update_at"] + 1).setValue(nowStr);
    }
    if (hMap["update_by"] !== undefined) {
      sheet.getRange(rowIndex, hMap["update_by"] + 1).setValue(updater);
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
