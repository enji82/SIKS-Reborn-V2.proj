/**
 * NotifikasiHome.gs - ENGINE CHECKER DOKUMEN BELUM DIUNGGAH
 * Digunakan untuk menampilkan pesan berjalan (marquee) di Halaman Beranda (Home).
 *
 * PETA KOLOM SHEET (0-based index, sesuai SK.gs & definisi masing-masing module):
 *   Unggah_SK   : B(1)=NamaSD, C(2)=TahunAjaran, D(3)=Semester, J(9)=Status, R(17)=NPSN
 *   Input SD/PAUD: header-based detection (NPSN, Bulan, Tahun, Status)
 *   arsip_siaba : header-based detection (NPSN/UnitKerja, Bulan, Tahun)
 */

/**
 * Helper: normalisasi NPSN - hapus semua non-digit dan strip apostrop
 */
function cleanNpsn_(val) {
  return String(val || "").trim().replace(/^'+/, "").replace(/\.0+$/, "").trim();
}

/**
 * Helper: normalisasi Tahun Ajaran (agar 2026/2027, 2026-2027, "2026 2027" semua cocok)
 */
function cleanTa_(val) {
  return String(val || "").trim().replace(/[\s\-]+/g, "/");
}

/**
 * Helper: normalisasi Semester
 * "Semester 1", "Semester Ganjil", "1", "Ganjil" → "ganjil"
 * "Semester 2", "Semester Genap",  "2", "Genap"  → "genap"
 */
function normSemester_(val) {
  var s = String(val || "").toLowerCase().trim();
  if (s === "ganjil" || s === "1" || s === "semester 1" || s === "semester ganjil") return "ganjil";
  if (s === "genap"  || s === "2" || s === "semester 2" || s === "semester genap")  return "genap";
  return s;
}

function getMissingDocumentsReport(username, role, unit) {
  try {
    var uName = cleanNpsn_(username); // NPSN numerik sudah dibersihkan
    var uRole = String(role || "").toLowerCase();
    var uUnit = String(unit || "").trim();

    Logger.log("=== getMissingDocumentsReport ===");
    Logger.log("NPSN: [" + uName + "] | Role: " + uRole + " | Unit: " + uUnit);

    // 1. Admin/korwil/verifikator/pengawas/viewer: skip semua pengecekan
    var isAdmin = (uRole.indexOf('admin') > -1 || uRole.indexOf('verifikator') > -1 || uRole.indexOf('korwil') > -1 || uRole.indexOf('pengawas') > -1 || uRole.indexOf('viewer') > -1 || uRole.indexOf('readonly') > -1 || uRole.indexOf('read-only') > -1);
    if (isAdmin) return { show: false };
    if (!uName && !uUnit) return { show: false };

    // 2. Identifikasi jenjang dari master Data_Sekolah
    var isSD = false;
    var isPAUD = false;
    var isSDNegeri = false;

    var infoSekolah = getSekolahByNPSN(uName);
    if (infoSekolah && infoSekolah.found) {
      var jenjang = String(infoSekolah.jenjang || "").toUpperCase().trim();
      var status  = String(infoSekolah.status_sekolah || "").toLowerCase().trim();
      Logger.log("Data_Sekolah: jenjang=[" + jenjang + "] status=[" + status + "]");
      if (jenjang.indexOf("SD") > -1) {
        isSD = true;
        if (status.indexOf("negeri") > -1) isSDNegeri = true;
      } else {
        isPAUD = true;
      }
    } else {
      // Fallback berbasis teks role/unit
      isPAUD = (uRole.indexOf('paud') > -1 || uRole.indexOf('tk') > -1
             || uUnit.toLowerCase().indexOf('paud') > -1 || uUnit.toLowerCase().indexOf('tk ') > -1);
      isSD   = !isPAUD && (uRole.indexOf('sd') > -1 || uUnit.toLowerCase().indexOf('sd') > -1);
      isSDNegeri = isSD && (uUnit.toLowerCase().indexOf('sdn') > -1
                         || uUnit.toLowerCase().indexOf('negeri') > -1
                         || uName.toLowerCase().indexOf('sdn') > -1);
      Logger.log("Fallback: isSD=" + isSD + " isPAUD=" + isPAUD + " isSDNegeri=" + isSDNegeri);
    }

    var today        = new Date();
    var currentYear  = today.getFullYear();
    var currentMonth = today.getMonth(); // 0=Jan
    var arrBulan     = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
    var targetBulanLimit = currentMonth; // Jan s.d. bulan sebelum sekarang

    var missingLapbul = [];
    var missingSiaba  = [];
    var missingSK     = false;

    // =====================================================================
    // A. LAPORAN BULANAN (SD & PAUD)
    // =====================================================================
    var dbKeyLapbul    = isPAUD ? "LAPBUL_PAUD_DB" : "LAPBUL_SD_DB";
    var sheetNameLapbul = isPAUD ? "Input PAUD" : "Input SD";

    var uploadedLapbul = {};
    try {
      var sheetLapbul = getLapbulSheet_(dbKeyLapbul, sheetNameLapbul);
      var rawLapbul   = sheetLapbul.getDataRange().getDisplayValues();
      if (rawLapbul.length >= 2) {
        var hdr = rawLapbul[0].map(function(h){ return String(h).toLowerCase().trim(); });
        var iN = hdr.indexOf("npsn");        if (iN < 0) iN = 0;
        var iB = hdr.indexOf("bulan");       if (iB < 0) iB = 1;
        var iT = hdr.indexOf("tahun");       if (iT < 0) iT = 2;
        var iS = hdr.indexOf("status data"); if (iS < 0) iS = hdr.indexOf("status");

        for (var r = 1; r < rawLapbul.length; r++) {
          var row = rawLapbul[r];
          var rNpsn  = cleanNpsn_(row[iN]);
          var rTahun = String(row[iT] || "").trim();
          var rBulan = String(row[iB] || "").trim();
          var rStat  = iS > -1 ? String(row[iS] || "").trim() : "Diproses";

          if (rNpsn === uName && rTahun === String(currentYear)
              && !rStat.toLowerCase().includes("hapus") && !rStat.toLowerCase().includes("delete")) {
            uploadedLapbul[rBulan.toLowerCase()] = rStat || "Diproses";
          }
        }
      }
    } catch(e) { Logger.log("Lapbul error: " + e.message); }

    for (var i = 0; i < targetBulanLimit; i++) {
      var bLabel = arrBulan[i];
      var stLapbul = String(uploadedLapbul[bLabel.toLowerCase()] || "").toLowerCase();
      var perluPerbaikanLapbul = (stLapbul.indexOf("tolak") > -1 || stLapbul.indexOf("revisi") > -1 || stLapbul.indexOf("perbaikan") > -1 || stLapbul.indexOf("kurang") > -1);
      if (!stLapbul || perluPerbaikanLapbul) {
        missingLapbul.push(bLabel + " " + currentYear + (perluPerbaikanLapbul ? " (Perlu Perbaikan)" : ""));
      }
    }
    Logger.log("Lapbul terunggah: " + JSON.stringify(uploadedLapbul));
    Logger.log("Lapbul kurang  : " + JSON.stringify(missingLapbul));

    // =====================================================================
    // B. SK PEMBAGIAN TUGAS (hanya SD)
    // =====================================================================
    var skSemester = "";
    var skTA       = "";
    var skStatus = { ganjil: "Belum", genap: "Belum" };

    if (isSD) {
      if (currentMonth >= 6) {
        skSemester = "Ganjil";
        skTA       = currentYear + "/" + (currentYear + 1);
      } else {
        skSemester = "Genap";
        skTA       = (currentYear - 1) + "/" + currentYear;
      }
      Logger.log("Target SK Cycle: TA=[" + skTA + "]");

      try {
        var sheetSK = getSkSheet_("Unggah_SK");
        var rawSK   = sheetSK.getDataRange().getDisplayValues();

        for (var j = 1; j < rawSK.length; j++) {
          var row       = rawSK[j];
          var rNpsn     = cleanNpsn_(row[17]);          // kolom R (idx 17)
          var rTA       = cleanTa_(row[2]);              // kolom C (idx 2)
          var rSemester = String(row[3] || "").trim();   // kolom D (idx 3)
          var rStatus   = String(row[9] || "").trim(); // kolom J (idx 9)

          var npsnMatch = (rNpsn === uName);
          var taMatch   = (rTA   === cleanTa_(skTA));
          var notHapus  = (!rStatus.toLowerCase().includes("hapus") && !rStatus.toLowerCase().includes("delete"));

          if (npsnMatch && taMatch && notHapus) {
            var semNorm = normSemester_(rSemester);
            if (semNorm === "ganjil") {
              skStatus.ganjil = rStatus || "Diproses";
            } else if (semNorm === "genap") {
              skStatus.genap = rStatus || "Diproses";
            }
          }
        }
      } catch(e) { Logger.log("SK error: " + e.message); }

      var stSkAktif = String(skSemester === "Ganjil" ? skStatus.ganjil : skStatus.genap).toLowerCase();
      if (stSkAktif === "belum" || stSkAktif.indexOf("tolak") > -1 || stSkAktif.indexOf("revisi") > -1 || stSkAktif.indexOf("perbaikan") > -1) {
        missingSK = true;
      }
      Logger.log("Hasil cek SK: status=" + JSON.stringify(skStatus));
    }

    var uploadedSiaba = [];
    // =====================================================================
    // C. REKAP SIABA (hanya SD Negeri)
    // =====================================================================
    if (isSDNegeri) {
      try {
        var sheetSiaba = getSheet("ARSIP_SIABA_DB", "arsip_siaba");
        var rawSiaba   = sheetSiaba.getDataRange().getDisplayValues();
        if (rawSiaba.length >= 2) {
          var hdrS = rawSiaba[0].map(function(h){ return String(h).toLowerCase().trim(); });
          var iNS  = hdrS.indexOf("npsn");  if (iNS < 0) iNS = 8;
          var iBS  = hdrS.indexOf("bulan"); if (iBS < 0) iBS = 1;
          var iTS  = hdrS.indexOf("tahun"); if (iTS < 0) iTS = 2;

          for (var m = 1; m < rawSiaba.length; m++) {
            var row    = rawSiaba[m];
            var rNpsn  = cleanNpsn_(row[iNS]);
            var rUnit  = String(row[0] || "").trim().toLowerCase();
            var rTahun = String(row[iTS] || "").trim();
            var rBulan = String(row[iBS] || "").trim();

            var siabaMatch = (uName && rNpsn === uName) || (uUnit && rUnit === uUnit.toLowerCase());
            if (siabaMatch && rTahun === String(currentYear)) {
              uploadedSiaba.push(rBulan.toLowerCase());
            }
          }
        }
      } catch(e) { Logger.log("SIABA error: " + e.message); }

      for (var i = 0; i < targetBulanLimit; i++) {
        var bLabel = arrBulan[i];
        if (uploadedSiaba.indexOf(bLabel.toLowerCase()) === -1) {
          missingSiaba.push(bLabel + " " + currentYear);
        }
      }
      Logger.log("SIABA kurang: " + JSON.stringify(missingSiaba));
    }

    // =====================================================================
    // Susun kalimat peringatan
    // =====================================================================
    var messages = [];
    if (missingSK) {
      messages.push("Anda belum mengunggah SK Pembagian Tugas Semester " + skSemester + " TA " + skTA + ".");
    }
    if (missingLapbul.length > 0) {
      messages.push("Anda belum mengunggah Laporan Bulan " + formatListSentence_(missingLapbul) + ".");
    }
    if (missingSiaba.length > 0) {
      messages.push("Anda belum mengirimkan rekap SIABA bulan " + formatListSentence_(missingSiaba) + ".");
    }

    Logger.log("Pesan akhir: " + messages.join(" | "));

    return {
      show: true,
      hasWarning: messages.length > 0,
      warnings: messages,
      messageHtml: messages.join(" | "),
      isSD: isSD,
      isSDNegeri: isSDNegeri,
      isPAUD: isPAUD,
      skSemester: skSemester,
      skTA: skTA,
      skStatus: skStatus,
      uploadedLapbul: uploadedLapbul,
      uploadedSiaba: uploadedSiaba,
      currentMonth: currentMonth,
      currentYear: currentYear
    };

  } catch (e) {
    Logger.log("FATAL getMissingDocumentsReport: " + e.toString());
    return { show: false, error: e.toString() };
  }
}

// Helper: "A, B, dan C"
function formatListSentence_(arr) {
  if (arr.length === 0) return "";
  if (arr.length === 1) return arr[0];
  if (arr.length === 2) return arr[0] + " dan " + arr[1];
  return arr.slice(0, -1).join(", ") + ", dan " + arr[arr.length - 1];
}


/**
 * Ringkasan Data Sekolah untuk Beranda.
 * Sumber: unggahan Laporan Bulanan TERAKHIR milik sekolah (SD -> PAUD fallback).
 */
function home_getRingkasanSekolah(npsn) {
  try {
    if (!npsn) return { status: 'error', message: 'NPSN kosong' };
    var jenjang = 'SD';
    var resp = lapbul_getLastMonthDataSD(npsn);
    if (!resp || resp.status !== 'success' || !resp.data) {
      resp = lapbul_getLastMonthDataPAUD(npsn);
      jenjang = 'PAUD';
    }
    if (!resp || resp.status !== 'success' || !resp.data) {
      return { status: 'success', data: null };
    }

    // Normalisasi key header: lowercase + underscore
    var raw = resp.data, d = {};
    Object.keys(raw).forEach(function (k) {
      d[String(k).toLowerCase().trim().replace(/\s+/g, '_')] = raw[k];
    });
    var num = function (v) { return parseFloat(String(v == null ? '' : v).replace(/,/g, '')) || 0; };
    var keys = Object.keys(d);

    // ---------- PTK ----------
    var ptk = { total: 0, cpns: 0, pns: 0, pppk: 0, pppkpw: 0, nonasn: 0, gty: 0, pty: 0, gtt: 0, ptt: 0, kepala: 0, gurukelas: 0, gurupendamping: 0, pjok: 0, pai: 0, gurulain: 0, tendik: 0 };
    var guruLainPfx = ['gpa_kris_', 'gpa_kat_', 'gbing_', 'gmap_'];
    var tendikPfx = ['puo_', 'olo_', 'plo_', 'ptlo_', 'adm_kan_', 'pjg_', 'tas_', 'pust_', 'tdklain_'];
    var stSuffix = /_(cpns|pns|pppk_pw|pppk|gty|gtt|pty|ptt|non_asn)$/;

    keys.forEach(function (k) {
      var m = k.match(stSuffix);
      if (!m) return;
      var role = null;
      if (k.indexOf('ks_') === 0) role = 'kepala';
      else if (k.indexOf('gk_') === 0) role = 'gurukelas';
      else if (k.indexOf('gpjok_') === 0) role = 'pjok';
      else if (k.indexOf('gpai_') === 0) role = 'pai';
      else if (guruLainPfx.some(function (p) { return k.indexOf(p) === 0; })) role = 'gurulain';
      else if (tendikPfx.some(function (p) { return k.indexOf(p) === 0; })) role = 'tendik';
      if (!role) return;
      var v = num(d[k]);
      if (!v) return;
      ptk[role] += v;
      ptk.total += v;
      var st = m[1];
      if (st === 'cpns') ptk.cpns += v;
      else if (st === 'pns') ptk.pns += v;
      else if (st === 'pppk_pw') ptk.pppkpw += v;
      else if (st === 'pppk') ptk.pppk += v;
      else {
        ptk.nonasn += v;
        if (st === 'gty' || k === 'ks_non_asn') ptk.gty += v;
        else if (st === 'pty') ptk.pty += v;
        else if (st === 'gtt') ptk.gtt += v;
        else if (st === 'ptt') ptk.ptt += v;
      }
    });

    // Fallback: kolom JSON "Data PTK"
    if (ptk.total === 0 && d['data_ptk']) {
      try {
        var arr = JSON.parse(d['data_ptk']);
        if (Array.isArray(arr)) {
          arr.forEach(function (it) {
            it = it || {};
            var jab = String(it.jabatan || '').toLowerCase();
            var st = String(it.status || it.status_kepegawaian || '').toUpperCase();
            ptk.total++;
            if (jab.indexOf('kepala') > -1 || jab === 'ks' || jab === 'kepsek') ptk.kepala++;
            else if (jab.indexOf('pendamping') > -1) ptk.gurupendamping++;
            else if (jab.indexOf('pjok') > -1 || jab.indexOf('olahraga') > -1 || jab.indexOf('penjas') > -1) ptk.pjok++;
            else if (jab.indexOf('pai') > -1 || jab.indexOf('agama islam') > -1) ptk.pai++;
            else if (jab.indexOf('kelas') > -1) ptk.gurukelas++;
            else if (jab.indexOf('guru') > -1) ptk.gurulain++;
            else ptk.tendik++;
            if (st.indexOf('CPNS') > -1) ptk.cpns++;
            else if (st.indexOf('PPPK') > -1 && (st.indexOf('PW') > -1 || st.indexOf('PARUH') > -1)) ptk.pppkpw++;
            else if (st.indexOf('PPPK') > -1) ptk.pppk++;
            else if (st.indexOf('PNS') > -1) ptk.pns++;
            else {
              ptk.nonasn++;
              if (st.indexOf('GTY') > -1) ptk.gty++;
              else if (st.indexOf('PTY') > -1) ptk.pty++;
              else if (st.indexOf('GTT') > -1) ptk.gtt++;
              else if (st.indexOf('PTT') > -1) ptk.ptt++;
            }
          });
        }
      } catch (eJ) {}
    }

    // ---------- MURID ----------
    var murid = { total: 0, l: 0, p: 0, perKelas: [] };
    if (jenjang === 'SD') {
      for (var k = 1; k <= 6; k++) {
        var kl = 0, kp = 0, found = false;
        var reL = new RegExp('^k' + k + '_[a-z0-9]+_akhir_l$');
        var reP = new RegExp('^k' + k + '_[a-z0-9]+_akhir_p$');
        keys.forEach(function (h) {
          if (reL.test(h)) { kl += num(d[h]); found = true; }
          else if (reP.test(h)) { kp += num(d[h]); found = true; }
        });
        if (!found || (kl + kp) === 0) { // format lama: k1_l / k1_p
          if (d['k' + k + '_l'] !== undefined || d['k' + k + '_p'] !== undefined) {
            kl = num(d['k' + k + '_l']); kp = num(d['k' + k + '_p']);
          }
        }
        murid.l += kl; murid.p += kp;
        murid.perKelas.push({ kelas: 'Kls ' + k, jumlah: kl + kp, l: kl, p: kp });
      }
      murid.total = murid.l + murid.p;
      if (murid.total === 0) murid.total = num(d['total_murid']);
    } else {
      ['u01', 'u12', 'u23', 'u34', 'u45', 'u56', 'u6'].forEach(function (px) {
        var l = num(d[px + '_awal_l']) + num(d[px + '_masuk_l']) - num(d[px + '_keluar_l']);
        var p = num(d[px + '_awal_p']) + num(d[px + '_masuk_p']) - num(d[px + '_keluar_p']);
        murid.l += l; murid.p += p;
      });
      murid.total = murid.l + murid.p || num(d['total_murid']);
      var sumRombel = function (prefixRe) {
        var akhirTotal = 0, hasAkhir = false;
        var calcTotal = 0;
        keys.forEach(function (h) {
          var m = h.match(prefixRe);
          if (!m) return;
          var jenis = m[1]; // awal, masuk, keluar, akhir
          var v = num(d[h]);
          if (jenis === 'akhir') { akhirTotal += v; hasAkhir = true; }
          else if (jenis === 'awal' || jenis === 'masuk') calcTotal += v;
          else if (jenis === 'keluar') calcTotal -= v;
        });
        return (hasAkhir && akhirTotal > 0) ? akhirTotal : Math.max(0, calcTotal);
      };
      var kbJml = sumRombel(/^kb[0-9]*_(awal|masuk|keluar|akhir)_[lp]$/);
      var klsAJml = sumRombel(/^(?:a|kls_?a|tk_?a|kelompok_?a)[0-9]*_(awal|masuk|keluar|akhir)_[lp]$/);
      var klsBJml = sumRombel(/^(?:b|kls_?b|tk_?b|kelompok_?b)[0-9]*_(awal|masuk|keluar|akhir)_[lp]$/);
      murid.perKelas = [
        { kelas: 'KB', jumlah: kbJml },
        { kelas: 'Kelas A', jumlah: klsAJml },
        { kelas: 'Kelas B', jumlah: klsBJml }
      ];
    }

    return {
      status: 'success',
      data: {
        jenjang: jenjang,
        statusSekolah: String(d['status_sekolah'] || d['status'] || ''),
        bulan: String(d['bulan'] || ''),
        tahun: String(d['tahun'] || ''),
        ptk: ptk,
        murid: murid
      }
    };
  } catch (e) {
    return { status: 'error', message: e.toString() };
  }
}


/**
 * Ringkasan Eksekutif Korwil untuk Beranda Admin / Pengawas.
 */
function home_getRingkasanAdmin() {
  var now = new Date();
  var thn = now.getFullYear();
  var bln = now.getMonth(); // bulan lalu (0 = Januari -> Desember tahun lalu)
  if (bln === 0) {
    bln = 12;
    thn = thn - 1;
  }
  var arrBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var namaBln = arrBulan[bln - 1] || "";

  var res = {
    bulan: namaBln,
    tahun: thn,
    lapbul: { sudah: 0, total: 0 },
    siaba: { sudah: 0, total: 0 },
    skPending: 0,
    cutiPending: 0
  };

  try {
    if (typeof getRekapLapbulStatus === 'function') {
      var rekap = getRekapLapbulStatus(String(thn));
      if (rekap && Array.isArray(rekap.schools)) {
        res.lapbul.total = rekap.schools.length;
        var keyBln = namaBln.toLowerCase();
        rekap.schools.forEach(function (s) {
          if (s.months && s.months[keyBln]) res.lapbul.sudah++;
        });
      }
    }
  } catch (e1) {}

  try {
    if (typeof arsipsiaba_getDashboardBelumLapor === 'function') {
      var siabaRes = arsipsiaba_getDashboardBelumLapor(thn, bln);
      if (siabaRes && siabaRes.totalSekolah != null) {
        res.siaba.total = siabaRes.totalSekolah;
        var belum = Array.isArray(siabaRes.belumLapor) ? siabaRes.belumLapor.length : 0;
        res.siaba.sudah = Math.max(0, res.siaba.total - belum);
      }
    }
  } catch (e2) {}

  try {
    var ssSk = getDB(KONFIG_NOTIF.SK_DB);
    var shSk = ssSk ? ssSk.getSheetByName("Unggah_SK") : null;
    if (shSk && shSk.getLastRow() > 1) {
      var stVals = shSk.getRange(2, 10, shSk.getLastRow() - 1, 1).getDisplayValues();
      stVals.forEach(function (r) {
        var st = String(r[0] || '').toLowerCase();
        if (st.indexOf('proses') > -1 || st.indexOf('menunggu') > -1 || st.indexOf('diajukan') > -1) res.skPending++;
      });
    }
  } catch (e3) {}

  return { status: 'success', data: res };
}
