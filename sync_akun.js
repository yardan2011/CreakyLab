// =========================================================
// sync_akun.js — BAGIAN 1: LOGIKA AKUN, SESI & SYNC ANTAR GAME
// =========================================================
(function () {
  const ACCS_KEY = "GTA_SANDBOX_ACCOUNTS_V1";
  const PROFS_KEY = "GTA_SANDBOX_PROFILES_V1";
  const SESS_KEY = "GTA_SANDBOX_SESSION_UID";
  const TAB_KEY = "GTA_SANDBOX_TAB_UID";
  const AV_PREFIX = "GTA_SANDBOX_AVATAR_USER_";

  const bus = typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("GTA_CROSS_GAME_AUTH_SYNC")
    : null;

  function baca(k, def) {
    try { return JSON.parse(localStorage.getItem(k)) || def; }
    catch (e) { return def; }
  }

  function tulis(k, val) {
    localStorage.setItem(k, JSON.stringify(val));
  }

  async function hashPass(teks) {
    const raw = String(teks || "");
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("gta_sbx:" + raw));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return btoa("gta_sbx:" + raw);
  }

  function getUidAktif() {
    return sessionStorage.getItem(TAB_KEY) || localStorage.getItem(SESS_KEY) || "";
  }

  function pastikanProfil() {
    const uid = getUidAktif();
    if (!uid) return { userId: "guest", username: "tamu", displayName: "Tamu", bio: "" };
    const profs = baca(PROFS_KEY, {});
    if (!profs[uid]) {
      const uname = uid.replace(/^usr_/, "") || "user";
      profs[uid] = { userId: uid, username: uname, displayName: uname, bio: "Siswa & Kreator" };
      tulis(PROFS_KEY, profs);
    }
    return profs[uid];
  }

  if (typeof window.socPastikanProfilSaya !== "function") {
    window.socPastikanProfilSaya = pastikanProfil;
  }

  function exportPaketAkun() {
    const uid = getUidAktif();
    if (!uid) return null;
    const accs = baca(ACCS_KEY, {});
    const profs = baca(PROFS_KEY, {});
    const akun = Object.values(accs).find(a => a.userId === uid);
    if (!akun) return null;
    const paket = { akun, profil: profs[uid] || null, avatar: baca(AV_PREFIX + uid, null) };
    return "AKUN_" + btoa(unescape(encodeURIComponent(JSON.stringify(paket))));
  }

  function aktifkanSesi(uid, broadcast) {
    sessionStorage.setItem(TAB_KEY, uid);
    localStorage.setItem(SESS_KEY, uid);
    localStorage.setItem("GTA_SANDBOX_USER_ID", uid);
    pastikanProfil();

    const gate = document.getElementById("sync-auth-gate");
    if (gate) gate.style.display = "none";
    const oldGate = document.getElementById("soc-auth-gate");
    if (oldGate) oldGate.style.display = "none";

    if (typeof socMuatPlotMilikAkun === "function") socMuatPlotMilikAkun(uid, false);
    if (typeof socTerapkanAvatarAkun === "function") socTerapkanAvatarAkun(uid);
    if (typeof bdlBukaPortal === "function") bdlBukaPortal();

    if (broadcast && bus) {
      bus.postMessage({ type: "SYNC_AKUN", kode: exportPaketAkun() });
    }
    if (typeof window._syncUpdateFab === "function") window._syncUpdateFab();
  }

  function importPaketAkun(kodeStr, broadcast) {
    try {
      const bersih = String(kodeStr || "").trim().replace(/^AKUN_/, "");
      const paket = JSON.parse(decodeURIComponent(escape(atob(bersih))));
      if (!paket || !paket.akun || !paket.akun.userId) return { ok: false, msg: "Kode akun tidak valid." };

      const uid = paket.akun.userId;
      const accs = baca(ACCS_KEY, {});
      accs[paket.akun.username] = paket.akun;
      tulis(ACCS_KEY, accs);

      if (paket.profil) {
        const profs = baca(PROFS_KEY, {});
        profs[uid] = paket.profil;
        tulis(PROFS_KEY, profs);
      }
      if (paket.avatar) tulis(AV_PREFIX + uid, paket.avatar);

      aktifkanSesi(uid, broadcast !== false);
      return { ok: true, msg: "Akun @" + paket.akun.username + " tersambung!" };
    } catch (e) {
      return { ok: false, msg: "Gagal membaca kode akun." };
    }
  }

  async function daftarBaru(uIn, pIn, dIn) {
    const user = String(uIn || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    const pass = String(pIn || "");
    if (user.length < 3) return { ok: false, msg: "Username minimal 3 karakter." };
    if (pass.length < 4) return { ok: false, msg: "Password minimal 4 karakter." };

    const accs = baca(ACCS_KEY, {});
    if (accs[user]) return { ok: false, msg: "Username sudah dipakai!" };

    const uid = "usr_" + user;
    const disp = String(dIn || "").trim() || user;
    accs[user] = { userId: uid, username: user, displayName: disp, passHash: await hashPass(pass) };
    tulis(ACCS_KEY, accs);

    const profs = baca(PROFS_KEY, {});
    profs[uid] = { userId: uid, username: user, displayName: disp, bio: "Siswa & Kreator" };
    tulis(PROFS_KEY, profs);

    aktifkanSesi(uid, true);
    return { ok: true, msg: "Akun dibuat!" };
  }

  async function masukAkun(uIn, pIn) {
    const user = String(uIn || "").trim().toLowerCase().replace(/^@/, "");
    const pass = String(pIn || "");
    const accs = baca(ACCS_KEY, {});
    const data = accs[user];
    if (!data) return { ok: false, msg: "Akun tidak ditemukan." };
    if ((await hashPass(pass)) !== data.passHash) return { ok: false, msg: "Password salah." };

    aktifkanSesi(data.userId, true);
    return { ok: true, msg: "Berhasil masuk!" };
  }

  function logoutAkun() {
    sessionStorage.removeItem(TAB_KEY);
    localStorage.removeItem(SESS_KEY);
    if (typeof window._syncBukaAuth === "function") window._syncBukaAuth("signin");
    if (typeof window._syncUpdateFab === "function") window._syncUpdateFab();
  }

  if (bus) {
    bus.onmessage = ev => {
      if (ev.data && ev.data.type === "SYNC_AKUN" && ev.data.kode) {
        importPaketAkun(ev.data.kode, false);
      }
    };
  }

  window.CrossGameAuth = {
    baca, tulis, getUidAktif, pastikanProfil,
    daftarBaru, masukAkun, logoutAkun,
    exportKode: exportPaketAkun, importKode: importPaketAkun
  };
})();
// =========================================================
// sync_akun.js — BAGIAN 2: MODAL SIGN IN / UP & PROFIL
// =========================================================
(function () {
  const PROFS_KEY = "GTA_SANDBOX_PROFILES_V1";
  const Auth = window.CrossGameAuth;
  if (!Auth) return;

  function bukaGateAuth(modeAwal) {
    if (document.getElementById("soc-auth-gate")) return;
    let gate = document.getElementById("sync-auth-gate");
    if (!gate) {
      gate = document.createElement("div");
      gate.id = "sync-auth-gate";
      gate.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(6,10,19,0.94);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;";
      document.body.appendChild(gate);
    }
    gate.style.display = "flex";
    let mode = modeAwal || "signin";

    function render() {
      const isUp = mode === "signup";
      gate.innerHTML = "";
      const card = document.createElement("div");
      card.style.cssText = "width:350px;max-width:92vw;background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:20px;color:#f8fafc;display:grid;gap:9px;";

      const jdl = document.createElement("b");
      jdl.style.cssText = "font-size:17px;color:#38bdf8;";
      jdl.textContent = isUp ? "SIGN UP (DAFTAR AKUN)" : "SIGN IN (MASUK AKUN)";

      const inU = document.createElement("input");
      inU.type = "text"; inU.placeholder = "Username (min 3 huruf)";
      inU.style.cssText = "padding:9px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #334155;";

      const inD = document.createElement("input");
      inD.type = "text"; inD.placeholder = "Nama Tampilan";
      inD.style.cssText = "padding:9px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #334155;display:" + (isUp ? "block" : "none") + ";";

      const inP = document.createElement("input");
      inP.type = "password"; inP.placeholder = "Password (min 4 karakter)";
      inP.style.cssText = "padding:9px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #334155;";

      const msg = document.createElement("div");
      msg.style.cssText = "min-height:16px;font-size:12px;color:#f87171;";

      const bGo = document.createElement("button");
      bGo.type = "button"; bGo.textContent = isUp ? "Buat Akun & Masuk" : "Sign In";
      bGo.style.cssText = "padding:10px;border-radius:8px;border:none;background:#10b981;color:#022c22;font-weight:800;cursor:pointer;";
      bGo.onclick = async () => {
        const res = isUp ? await Auth.daftarBaru(inU.value, inP.value, inD.value) : await Auth.masukAkun(inU.value, inP.value);
        if (!res.ok) msg.textContent = res.msg;
      };

      const bSw = document.createElement("button");
      bSw.type = "button"; bSw.textContent = isUp ? "Sudah punya akun? Sign In" : "Belum punya akun? Sign Up";
      bSw.style.cssText = "padding:8px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-size:12px;cursor:pointer;";
      bSw.onclick = () => { mode = isUp ? "signin" : "signup"; render(); };

      const bImp = document.createElement("button");
      bImp.type = "button"; bImp.textContent = "Sambungkan Akun dari Game Lain";
      bImp.style.cssText = "padding:8px;border-radius:8px;border:1px solid #38bdf855;background:transparent;color:#38bdf8;font-size:11.5px;cursor:pointer;";
      bImp.onclick = () => {
        const kode = prompt("Tempel Kode Akun (AKUN_...) dari game lain:");
        if (!kode) return;
        const res = Auth.importKode(kode, true);
        if (!res.ok) msg.textContent = res.msg;
      };

      card.append(jdl, inU, inD, inP, msg, bGo, bSw, bImp);
      gate.appendChild(card);
    }
    render();
  }

  function bukaModalProfil() {
    const uid = Auth.getUidAktif();
    if (!uid) return bukaGateAuth("signin");
    const me = Auth.pastikanProfil();

    let pop = document.getElementById("sync-profil-modal");
    if (!pop) {
      pop = document.createElement("div");
      pop.id = "sync-profil-modal";
      pop.style.cssText = "position:fixed;inset:0;z-index:99995;background:rgba(6,10,19,0.85);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;";
      document.body.appendChild(pop);
    }
    pop.style.display = "flex";
    pop.innerHTML = "";

    const card = document.createElement("div");
    card.style.cssText = "width:350px;max-width:92vw;background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:20px;color:#f8fafc;display:grid;gap:10px;";

    const head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    const hT = document.createElement("b");
    hT.style.cssText = "color:#38bdf8;font-size:16px;";
    hT.textContent = "PROFIL AKUN";
    const bX = document.createElement("button");
    bX.type = "button"; bX.textContent = "X";
    bX.style.cssText = "width:auto;padding:3px 9px;border-radius:6px;border:none;background:#dc2626;color:#fff;cursor:pointer;";
    bX.onclick = () => { pop.style.display = "none"; };
    head.append(hT, bX);

    const info = document.createElement("div");
    info.style.cssText = "background:#1e293b;padding:9px;border-radius:9px;font-size:12px;";
    info.textContent = "Username: @" + me.username + " | ID: " + me.userId;

    const iDisp = document.createElement("input");
    iDisp.type = "text"; iDisp.value = me.displayName; iDisp.placeholder = "Nama Tampilan";
    iDisp.style.cssText = "padding:8px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #334155;";

    const iBio = document.createElement("input");
    iBio.type = "text"; iBio.value = me.bio || ""; iBio.placeholder = "Bio singkat";
    iBio.style.cssText = "padding:8px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #334155;";

    const bSave = document.createElement("button");
    bSave.type = "button"; bSave.textContent = "Simpan Profil";
    bSave.style.cssText = "padding:9px;border-radius:8px;border:none;background:#10b981;color:#022c22;font-weight:800;cursor:pointer;";
    bSave.onclick = () => {
      const profs = Auth.baca(PROFS_KEY, {});
      profs[uid] = { ...me, displayName: iDisp.value.trim() || me.displayName, bio: iBio.value.trim() };
      Auth.tulis(PROFS_KEY, profs);
      pop.style.display = "none";
      perbaruiTombolProfil();
      if (typeof bdlBukaPortal === "function") bdlBukaPortal();
    };

    const bCopy = document.createElement("button");
    bCopy.type = "button"; bCopy.textContent = "Salin Kode Akun (Untuk Game Lain)";
    bCopy.style.cssText = "padding:8px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:700;cursor:pointer;";
    bCopy.onclick = () => {
      const kode = Auth.exportKode();
      if (kode) prompt("Salin kode ini (Ctrl+C) lalu tempel di game lainnya:", kode);
    };

    const bOut = document.createElement("button");
    bOut.type = "button"; bOut.textContent = "Sign Out / Ganti Akun";
    bOut.style.cssText = "padding:8px;border-radius:8px;border:none;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;";
    bOut.onclick = () => { pop.style.display = "none"; Auth.logoutAkun(); };

    card.append(head, info, iDisp, iBio, bSave, bCopy, bOut);
    pop.appendChild(card);
  }

  function perbaruiTombolProfil() {
    let badge = document.getElementById("sync-profil-fab");
    if (!badge) {
      badge = document.createElement("button");
      badge.id = "sync-profil-fab";
      badge.type = "button";
      badge.style.cssText = "position:fixed;bottom:16px;right:16px;z-index:99990;width:auto;margin:0;padding:9px 14px;border-radius:999px;border:1px solid #38bdf8;background:#0f172a;color:#38bdf8;font-weight:800;font-size:12px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,0.6);";
      document.body.appendChild(badge);
    }
    const uid = Auth.getUidAktif();
    if (!uid) {
      badge.textContent = "Sign In / Sign Up";
      badge.onclick = () => bukaGateAuth("signin");
    } else {
      const me = Auth.pastikanProfil();
      badge.textContent = "Profil: " + me.displayName + " (@" + me.username + ")";
      badge.onclick = bukaModalProfil;
    }
  }

  window._syncBukaAuth = bukaGateAuth;
  window._syncUpdateFab = perbaruiTombolProfil;

  if (!Auth.getUidAktif()) bukaGateAuth("signin");
  perbaruiTombolProfil();
  setInterval(perbaruiTombolProfil, 800);
})();
// =========================================================
// DEVELOPER ACCOUNT PRIVILEGE: AKUN "ssss" (PASS: "ssss")
// =========================================================
(async function initDevAccountSsss() {
  const ACCS_KEY = "GTA_SANDBOX_ACCOUNTS_V1";
  const PROFS_KEY = "GTA_SANDBOX_PROFILES_V1";
  const DEV_USER = "ssss";
  const DEV_PASS = "ssss";
  const DEV_UID = "usr_" + DEV_USER;

  async function buatHash(teks) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("gta_sbx:" + teks));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return btoa("gta_sbx:" + teks);
  }

  // 1. Daftarkan akun "ssss" dengan password "ssss" & tandai sebagai Developer
  let accs = {};
  let profs = {};
  try { accs = JSON.parse(localStorage.getItem(ACCS_KEY) || "{}"); } catch (e) {}
  try { profs = JSON.parse(localStorage.getItem(PROFS_KEY) || "{}"); } catch (e) {}

  accs[DEV_USER] = {
    userId: DEV_UID,
    username: DEV_USER,
    displayName: "Developer (ssss)",
    passHash: await buatHash(DEV_PASS),
    isDev: true
  };
  profs[DEV_UID] = {
    ...(profs[DEV_UID] || {}),
    userId: DEV_UID,
    username: DEV_USER,
    displayName: "Developer (ssss)",
    bio: "Master Developer Account",
    isDev: true
  };
  localStorage.setItem(ACCS_KEY, JSON.stringify(accs));
  localStorage.setItem(PROFS_KEY, JSON.stringify(profs));

  // Helper cek apakah sesi saat ini adalah akun dev "ssss"
  window.isDevAccount = function () {
    const uid = sessionStorage.getItem("GTA_SANDBOX_TAB_UID") || localStorage.getItem("GTA_SANDBOX_SESSION_UID") || "";
    return uid === DEV_UID;
  };

  // 2. Beri izin edit penuh di sistem plot game (jika ada)
  if (typeof window.socBolehEditPlotAktif === "function") {
    const asliIzin = window.socBolehEditPlotAktif;
    window.socBolehEditPlotAktif = function () {
      return window.isDevAccount() || asliIzin();
    };
  }

  // 3. Perluas fungsi Edit & Simpan Bundle agar dev "ssss" bisa edit SEMUA bundle (termasuk MTK & publik)
  window.bdlEditBundle = function (id) {
    bdlLoad();
    const item = bdlAll().find(x => x.id === id);
    if (!item) return;
    bdlDraft = JSON.parse(JSON.stringify(item));
    bdlBukaMakerPage();
  };

  window.bdlSimpanPublishMaker = function (publish) {
    if (!bdlDraft) return;
    const salinan = JSON.parse(JSON.stringify(bdlDraft));

    // Jika dev mengedit Bundle Utama MTK, perbarui langsung BDL_UTAMA_MTK & simpan override-nya
    if (salinan.id === BDL_UTAMA_MTK.id && window.isDevAccount()) {
      Object.assign(BDL_UTAMA_MTK, salinan);
      localStorage.setItem("FAZMATH_DEV_OVERRIDE_MTK", JSON.stringify(salinan));
    }

    const idx = bdlMyList.findIndex(x => x.id === salinan.id);
    if (idx > -1) bdlMyList.splice(idx, 1, salinan);
    else bdlMyList.push(salinan);

    if (publish || window.isDevAccount()) {
      const pIdx = bdlPubList.findIndex(x => x.id === salinan.id);
      if (pIdx > -1) bdlPubList.splice(pIdx, 1, JSON.parse(JSON.stringify(salinan)));
      else bdlPubList.unshift(JSON.parse(JSON.stringify(salinan)));
    }
    bdlSave();
    alert("Perubahan Bundle disimpan oleh Developer!");
    bdlHidePage("bdl-maker-page");
    bdlBukaPortal();
  };

  // Muat hasil editan dev pada Bundle Utama MTK jika pernah diubah sebelumnya
  try {
    const ovMtk = JSON.parse(localStorage.getItem("FAZMATH_DEV_OVERRIDE_MTK") || "null");
    if (ovMtk && ovMtk.id === BDL_UTAMA_MTK.id) Object.assign(BDL_UTAMA_MTK, ovMtk);
  } catch (e) {}

  // 4. Suntikkan tombol "Edit (DEV)" & "Hapus" di semua kartu Bundle Hub saat login sebagai "ssss"
  const asliPortal = bdlBukaPortal;
  bdlBukaPortal = function () {
    asliPortal();
    if (!window.isDevAccount()) return;

    const portal = document.getElementById("bdl-portal-page");
    if (!portal) return;
    const semua = bdlAll();
    const cards = portal.querySelectorAll("div > div > div");

    // Tambahkan tombol Dev Edit di setiap kartu bundle yang belum punya tombol Edit
    let idxCard = 0;
    portal.querySelectorAll("h3").forEach(h3 => {
      const b = semua[idxCard++];
      const card = h3.closest("div")?.parentElement;
      if (!b || !card) return;
      const rowBtn = card.lastElementChild;
      if (!rowBtn) return;

      const sudahAdaEdit = Array.from(rowBtn.querySelectorAll("button")).some(btn => btn.textContent.includes("Edit"));
      if (!sudahAdaEdit) {
        const btnDevEdit = bdlBtn("Edit (DEV)", "#f59e0b;color:#090d16;font-weight:800", () => bdlEditBundle(b.id));
        rowBtn.appendChild(btnDevEdit);
      }
      if (!b.isOfficial) {
        const btnDel = bdlBtn("Hapus", "#dc2626;color:#fff", () => {
          if (!confirm("Hapus bundle '" + b.judul + "'?")) return;
          bdlMyList = bdlMyList.filter(x => x.id !== b.id);
          bdlPubList = bdlPubList.filter(x => x.id !== b.id);
          bdlSave();
          bdlBukaPortal();
        });
        rowBtn.appendChild(btnDel);
      }
    });
  };

  if (window.isDevAccount() && typeof bdlBukaPortal === "function") {
    bdlBukaPortal();
  }
})();
// =========================================================
// WAJIB SIGN IN / SIGN UP SAAT MASUK WEB UTAMA (NON-LINK)
// =========================================================
(function () {
  const isSharedBundleLink = new URLSearchParams(location.search).has("id");

  // 1. Jika bukan link khusus bundle (?id=...), hapus sesi lama & wajibkan Sign In/Up
  if (!isSharedBundleLink) {
    sessionStorage.removeItem("GTA_SANDBOX_TAB_UID");
    localStorage.removeItem("GTA_SANDBOX_SESSION_UID");
    localStorage.removeItem("GTA_SANDBOX_USER_ID");

    setTimeout(() => {
      if (typeof window._syncBukaAuth === "function") {
        window._syncBukaAuth("signin");
      }
      if (typeof window._syncUpdateFab === "function") {
        window._syncUpdateFab();
      }
    }, 80);
  }
})();
