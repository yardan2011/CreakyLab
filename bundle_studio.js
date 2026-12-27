// =========================================================
// bundle_studio.js — KOTAK 1: HUB PORTAL & PENYIMPANAN
// =========================================================
const BDL_MY_PREFIX = "GTA_SANDBOX_MY_BUNDLES_";
const BDL_PUB_KEY = "GTA_SANDBOX_PUB_BUNDLES_V1";

let bdlMyList = Array.of();
let bdlPubList = Array.of();
let bdlAktif = null;
let bdlDraft = null;

function bdlEl(tag, css, text) {
  const el = document.createElement(tag);
  if (css) el.style.cssText = css;
  if (text !== undefined && text !== null) el.textContent = String(text);
  return el;
}

function bdlBtn(txt, bg, fn) {
  const b = bdlEl("button", "width:auto;margin:0;padding:7px 12px;border-radius:8px;cursor:pointer;border:none;color:#f8fafc;background:" + bg + ";", txt);
  b.type = "button";
  b.onclick = fn;
  return b;
}

function bdlUser() {
  return typeof socPastikanProfilSaya === "function" ? socPastikanProfilSaya() : { userId: "usr_default", username: "user", displayName: "Creator" };
}

function bdlLoad() {
  const k = BDL_MY_PREFIX + bdlUser().userId;
  try { bdlMyList = JSON.parse(localStorage.getItem(k) || "[]"); } catch (e) { bdlMyList = Array.of(); }
  try { bdlPubList = JSON.parse(localStorage.getItem(BDL_PUB_KEY) || "[]"); } catch (e) { bdlPubList = Array.of(); }
}

function bdlSave() {
  const k = BDL_MY_PREFIX + bdlUser().userId;
  localStorage.setItem(k, JSON.stringify(bdlMyList));
  localStorage.setItem(BDL_PUB_KEY, JSON.stringify(bdlPubList));
}

function bdlAll() {
  const map = new Map();
  bdlPubList.forEach(b => map.set(b.id, b));
  bdlMyList.forEach(b => map.set(b.id, b));
  return Array.from(map.values());
}

function bdlGetPage(id, z) {
  let p = document.getElementById(id);
  if (!p) {
    p = bdlEl("div", "position:fixed;inset:0;z-index:" + z + ";background:#090d16;color:#f8fafc;overflow-y:auto;padding:20px;box-sizing:border-box;");
    p.id = id;
    document.body.appendChild(p);
  }
  p.style.display = "block";
  p.innerHTML = "";
  return p;
}

function bdlHidePage(id) {
  const p = document.getElementById(id);
  if (p) p.style.display = "none";
}

function bdlBukaPortal() {
  bdlLoad();
  bdlHidePage("bdl-web-home");
  bdlHidePage("bdl-maker-page");
  const isDev = typeof window.isDevAccount === "function" && window.isDevAccount();
  const page = bdlGetPage("bdl-portal-page", 9950);
  const wrap = bdlEl("div", "max-width:1000px;margin:0 auto;display:grid;gap:14px;");

  const nav = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#0f172a;border:1px solid #1e293b;padding:14px 16px;border-radius:14px;");
  const brand = bdlEl("div");
  brand.append(
    bdlEl("b", "font-size:17px;color:#38bdf8;display:block;", "BUNDLE HUB & WEB STUDIO"),
    bdlEl("small", "color:#94a3b8;", "Bangun modul pembelajaran interaktif, kuis, AI tutor, dan simulasi 3D langsung dari studio.")
  );
  const acts = bdlEl("div", "display:flex;gap:6px;flex-wrap:wrap;");
  acts.append(
    bdlBtn("+ Buat Web Bundle", "#10b981;color:#022c22;font-weight:800", () => bdlBuatDraftBaru(null)),
    bdlBtn("Import JSON", "#1e293b", bdlImportJson),
    bdlBtn("Mode Sandbox 3D", "#334155", () => bdlHidePage("bdl-portal-page"))
  );
  nav.append(brand, acts);
  wrap.appendChild(nav);

  const daftar = bdlAll();
  if (daftar.length === 0) {
    const kosong = bdlEl("div", "background:#0f172a;border:1px dashed #334155;border-radius:16px;padding:40px 20px;text-align:center;display:grid;gap:10px;justify-items:center;");
    kosong.append(
      bdlEl("b", "font-size:16px;color:#e2e8f0;", "Belum Ada Web Bundle"),
      bdlEl("small", "color:#94a3b8;", "Klik tombol di bawah untuk membuat materi belajar pertama Anda di Studio."),
      bdlBtn("+ Mulai Buat di Studio", "#0284c7;color:#fff;font-weight:800;padding:10px 18px", () => bdlBuatDraftBaru(null))
    );
    wrap.appendChild(kosong);
    page.appendChild(wrap);
    return;
  }

  const grid = bdlEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;");
  daftar.forEach(b => {
    const milik = isDev || bdlMyList.some(x => x.id === b.id);
    const card = bdlEl("div", "background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;");
    const top = bdlEl("div", "display:grid;gap:5px;");
    top.append(
      bdlEl("span", "width:fit-content;font-size:10px;font-weight:700;padding:2px 9px;border-radius:999px;background:#1e293b;color:#38bdf8;", b.kategori || "Web Bundle"),
      bdlEl("h3", "margin:2px 0;font-size:15px;", b.judul),
      bdlEl("small", "color:#94a3b8;", "Oleh " + (b.author || "Creator")),
      bdlEl("p", "margin:0;font-size:12px;color:#cbd5e1;", b.deskripsi || "")
    );
    const rowBtn = bdlEl("div", "display:flex;gap:5px;flex-wrap:wrap;");
    rowBtn.appendChild(bdlBtn("Buka Web", "#0284c7;flex:1;color:#fff;font-weight:800", () => bdlMasukWebBundle(b.id)));
    if (milik) rowBtn.appendChild(bdlBtn("Edit", "#1e293b", () => bdlEditBundle(b.id)));
    rowBtn.append(
      bdlBtn("Remix", "#1e293b", () => bdlBuatDraftBaru(b)),
      bdlBtn("JSON", "#1e293b", () => bdlExportJson(b.id))
    );
    if (milik) {
      rowBtn.appendChild(bdlBtn("Hapus", "#dc2626;color:#fff", () => {
        if (!confirm("Hapus '" + b.judul + "'?")) return;
        bdlMyList = bdlMyList.filter(x => x.id !== b.id);
        bdlPubList = bdlPubList.filter(x => x.id !== b.id);
        bdlSave();
        bdlBukaPortal();
      }));
    }
    card.append(top, rowBtn);
    grid.appendChild(card);
  });
  wrap.appendChild(grid);
  page.appendChild(wrap);
}

function bdlMasukWebBundle(id) {
  bdlLoad();
  const found = bdlAll().find(x => x.id === id);
  if (!found) return;
  bdlAktif = JSON.parse(JSON.stringify(found));
  wbRenderWebPlayer(bdlAktif, bdlAktif.pages?.at(0)?.id);
}

function bdlBuatDraftBaru(klon) {
  const me = bdlUser();
  const id = "bdl_" + Date.now() + "_" + Math.floor(Math.random() * 999);
  bdlDraft = klon ? JSON.parse(JSON.stringify(klon)) : { id: id, judul: "Web Bundle #" + (bdlMyList.length + 1), kategori: "Edukasi Interaktif", author: me.displayName, deskripsi: "Materi pembelajaran interaktif" };
  bdlDraft.id = id;
  bdlDraft.author = me.displayName;
  bdlBukaMakerPage();
}

function bdlEditBundle(id) {
  bdlLoad();
  const item = bdlAll().find(x => x.id === id);
  if (!item) return;
  bdlDraft = JSON.parse(JSON.stringify(item));
  bdlBukaMakerPage();
}

function bdlSimpanPublishMaker(publish) {
  if (!bdlDraft) return;
  const salinan = JSON.parse(JSON.stringify(bdlDraft));
  const idx = bdlMyList.findIndex(x => x.id === salinan.id);
  if (idx > -1) bdlMyList.splice(idx, 1, salinan);
  else bdlMyList.push(salinan);
  if (publish) {
    const pIdx = bdlPubList.findIndex(x => x.id === salinan.id);
    if (pIdx > -1) bdlPubList.splice(pIdx, 1, JSON.parse(JSON.stringify(salinan)));
    else bdlPubList.unshift(JSON.parse(JSON.stringify(salinan)));
  }
  bdlSave();
  alert(publish ? "Web Bundle disimpan & di-publish!" : "Draft disimpan!");
  bdlHidePage("bdl-maker-page");
  bdlBukaPortal();
}

function bdlExportJson(id) {
  const b = bdlAll().find(x => x.id === id);
  if (b) prompt("Salin JSON Web Bundle:", JSON.stringify(b));
}

function bdlImportJson() {
  const raw = prompt("Tempel JSON Web Bundle:");
  if (!raw) return;
  try {
    const obj = JSON.parse(raw);
    obj.id = "bdl_" + Date.now();
    bdlMyList.push(obj);
    bdlSave();
    bdlBukaPortal();
  } catch (e) { alert("JSON tidak valid: " + e.message); }
}

(function initPortalAwal() {
  const hud = document.querySelector("#hud .panel-body");
  if (hud && !document.getElementById("btn-portal-bundle")) {
    const btn = bdlBtn("Bundle Hub", "linear-gradient(135deg,#0284c7,#10b981);color:#fff", bdlBukaPortal);
    btn.id = "btn-portal-bundle";
    hud.appendChild(btn);
  }
  const pm = document.getElementById("plot-modal");
  if (pm) pm.style.display = "none";
  bdlBukaPortal();
})();
// =========================================================
// bundle_studio.js — KOTAK 2: STUDIO CORE, AI & EXPORT HTML
// =========================================================
let cs3Pg = 0, cs3Sels = Array.of(), cs3Zoom = 1, cs3Snap = true, cs3Hp = false;
let cs3LTab = "aset", cs3RTab = "gaya", cs3Undo = Array.of(), cs3Redo = Array.of();

(function () {
  if (document.getElementById("cs3-css")) return;
  const s = document.createElement("style");
  s.id = "cs3-css";
  s.textContent = `
    .cs3-box{background:rgba(15,23,42,.88);backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,.22)}
    .cs3-ib{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;font-size:13px;cursor:pointer;padding:0;margin:0}
    .cs3-ib:hover,.cs3-ib.on{background:#0284c7;color:#fff;border-color:#38bdf8}
    .cs3-tb{padding:5px 9px;border-radius:7px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-size:11px;font-weight:700;cursor:pointer}
    .cs3-tb.on{background:#0284c7;color:#fff;border-color:#38bdf8}
    .cs3-flip{perspective:900px;cursor:pointer}.cs3-flip-in{position:relative;width:100%;height:100%;transition:transform .5s;transform-style:preserve-3d}
    .cs3-flip.on .cs3-flip-in{transform:rotateY(180deg)}
    .cs3-f-a,.cs3-f-b{position:absolute;inset:0;backface-visibility:hidden;display:flex;align-items:center;justify-content:center;padding:10px;border-radius:inherit}
    .cs3-f-b{transform:rotateY(180deg);background:#0f172a;color:#38bdf8;border:1px solid #38bdf8}
  `;
  document.head.appendChild(s);
})();

function cs3Hist() {
  if (!bdlDraft) return;
  cs3Undo.push(JSON.stringify(bdlDraft.pages || Array.of()));
  if (cs3Undo.length > 30) cs3Undo.shift();
  cs3Redo = Array.of();
}

function cs3El(cfg) {
  return Object.assign({
    id: "el_" + Date.now() + "_" + Math.floor(Math.random() * 999),
    jenis: "teks", x: 50, y: 50, w: 250, h: 50, rot: 0, z: 2,
    teks: "Teks Baru", teks2: "Sisi Belakang / Jawaban", ukuran: 14, bold: false, italic: false,
    align: "left", warna: "#f8fafc", bg: "#1e293b", grad: false, bg2: "#0284c7",
    opacity: 1, radius: 10, pad: 10, borderW: 0, borderC: "#38bdf8", shadow: false,
    locked: false, hidden: false, aksi: "none", targetPageId: "", script: "",
    opsi: Array.of("Opsi A", "Opsi B", "Opsi C", "Opsi D"), benar: 0
  }, cfg || {});
}

function cs3InitPages(b) {
  if (!Array.isArray(b.pages) || !b.pages.length) {
    b.pages = Array.of({
      id: "pg_1", nama: "Beranda", bg: "#090d16", pat: "dots",
      elemen: Array.of(
        cs3El({ id: "e1", jenis: "judul", x: 40, y: 30, w: 460, h: 50, teks: b.judul || "Bundle Studio", ukuran: 24, bold: true, warna: "#38bdf8", bg: "transparent" }),
        cs3El({ id: "e2", jenis: "tombol", x: 40, y: 100, w: 200, h: 44, teks: "Mulai Belajar →", bold: true, align: "center", bg: "#0284c7", grad: true, bg2: "#10b981", script: "bukaHalaman(2);" })
      )
    });
  }
}

async function cs3AiPage(curPg) {
  const q = prompt("Topik halaman yang ingin dibuat AI:");
  if (!q) return;
  cs3Hist();
  try {
    const r = await fetch("https://pollinations.ai" + encodeURIComponent(`JSON materi singkat "${q}": {"j":"judul","m":"penjelasan","t":"soal","o":["A","B","C","D"],"b":0}`));
    const m = r.ok ? (await r.text()).match(/\{[\s\S]*\}/) : null;
    const d = m ? JSON.parse(m[0]) : null;
    if (d) {
      curPg.nama = q.slice(0, 15);
      curPg.elemen = Array.of(
        cs3El({ jenis: "judul", x: 40, y: 25, w: 500, h: 46, teks: d.j || q, ukuran: 22, bold: true, warna: "#38bdf8", bg: "transparent" }),
        cs3El({ jenis: "teks", x: 40, y: 80, w: 500, h: 85, teks: d.m || "Materi.", borderW: 1 }),
        cs3El({ jenis: "kuis", x: 40, y: 180, w: 500, h: 200, teks: d.t || "Kuis?", opsi: d.o || Array.of("A", "B", "C", "D"), benar: d.b || 0, borderW: 1 })
      );
      bdlBukaMakerPage();
    }
  } catch (e) { alert("AI gagal merespons."); }
}

function cs3ExportHtml(b) {
  const raw = JSON.stringify(b).replace(/<\/script>/gi, "<\\/script>");
  const h = `<!DOCTYPE html><html><body style="margin:0;background:#090d16;color:#fff;font-family:system-ui"><script>const B=${raw};alert("Bundle '"+B.judul+"' siap!");<\/script></body></html>`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([h], { type: "text/html" }));
  a.download = (b.judul || "bundle").toLowerCase().replace(/\s+/g, "-") + ".html";
  a.click();
}

function bdlBukaMakerPage() {
  bdlHidePage("bdl-portal-page");
  bdlHidePage("bdl-web-home");
  const pg = bdlGetPage("bdl-maker-page", 9975);
  pg.style.cssText = "position:fixed;inset:0;z-index:9975;background:#060913;color:#f8fafc;padding:8px;overflow:hidden;box-sizing:border-box;font-family:system-ui;";

  const t = bdlDraft;
  cs3InitPages(t);
  if (cs3Pg >= t.pages.length) cs3Pg = 0;
  const curPg = t.pages.at(cs3Pg);
  const selList = curPg.elemen.filter(x => cs3Sels.includes(x.id));
  const sel = selList.at(0) || null;

  const ib = (sym, tip, on, fn, css) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cs3-ib" + (on ? " on" : "");
    if (css) b.style.cssText += css;
    b.textContent = sym; b.title = tip; b.onclick = fn;
    return b;
  };

  const shell = bdlEl("div", "height:100%;display:grid;grid-template-rows:auto auto 1fr;gap:6px;");
  const bar1 = bdlEl("div", "cs3-box;display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:11px;gap:5px;");
  const gL = bdlEl("div", "display:flex;gap:4px;align-items:center;flex-wrap:wrap;");

  const inJ = document.createElement("input");
  inJ.type = "text"; inJ.value = t.judul;
  inJ.style.cssText = "width:150px;margin:0;padding:5px 8px;background:#0f172a;color:#38bdf8;border:1px solid #334155;border-radius:7px;font-weight:700;font-size:12px;";
  inJ.oninput = () => { t.judul = inJ.value; };

  gL.append(
    inJ,
    ib("↶", "Undo", false, () => { if (cs3Undo.length) { cs3Redo.push(JSON.stringify(t.pages)); t.pages = JSON.parse(cs3Undo.pop()); bdlBukaMakerPage(); } }),
    ib("↷", "Redo", false, () => { if (cs3Redo.length) { cs3Undo.push(JSON.stringify(t.pages)); t.pages = JSON.parse(cs3Redo.pop()); bdlBukaMakerPage(); } }),
    ib("⊞", "Grid Snap", cs3Snap, () => { cs3Snap = !cs3Snap; bdlBukaMakerPage(); }),
    ib(cs3Hp ? "📱" : "🖥️", "Layar PC / HP", cs3Hp, () => { cs3Hp = !cs3Hp; bdlBukaMakerPage(); }),
    ib("✨", "AI Buat Halaman", false, () => cs3AiPage(curPg), "border-color:#a855f7;"),
    ib("−", "Zoom Out", false, () => { cs3Zoom = Math.max(0.5, +(cs3Zoom - 0.1).toFixed(1)); bdlBukaMakerPage(); }),
    bdlEl("small", "color:#94a3b8;font-size:11px;font-weight:700;", Math.round(cs3Zoom * 100) + "%"),
    ib("+", "Zoom In", false, () => { cs3Zoom = Math.min(1.5, +(cs3Zoom + 0.1).toFixed(1)); bdlBukaMakerPage(); })
  );

  const gR = bdlEl("div", "display:flex;gap:4px;align-items:center;");
  gR.append(
    ib("▶", "Jalankan Web", false, () => { bdlSimpanPublishMaker(false); bdlMasukWebBundle(t.id); }, "background:#0284c7;color:#fff;"),
    ib("💾", "Simpan Draft", false, () => bdlSimpanPublishMaker(false)),
    ib("📥", "Export HTML", false, () => cs3ExportHtml(t)),
    bdlBtn("🚀 Publish", "#10b981;color:#022c22;font-weight:800;padding:5px 10px;font-size:11px;border-radius:7px", () => bdlSimpanPublishMaker(true)),
    ib("✕", "Tutup", false, () => { bdlHidePage("bdl-maker-page"); bdlBukaPortal(); }, "background:#dc2626;color:#fff;border:none;")
  );
  bar1.append(gL, gR);
  shell.appendChild(bar1);

  const bar2 = bdlEl("div", "cs3-box;display:flex;gap:4px;align-items:center;overflow-x:auto;padding:5px 9px;border-radius:9px;");
  t.pages.forEach((p, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cs3-tb" + (i === cs3Pg ? " on" : "");
    b.textContent = (i + 1) + ". " + p.nama;
    b.onclick = () => { cs3Pg = i; cs3Sels = Array.of(); bdlBukaMakerPage(); };
    bar2.appendChild(b);
  });
  bar2.append(
    ib("＋", "Tambah Halaman", false, () => { cs3Hist(); t.pages.push({ id: "pg_" + Date.now(), nama: "Hal " + (t.pages.length + 1), bg: "#090d16", pat: "dots", elemen: Array.of() }); cs3Pg = t.pages.length - 1; bdlBukaMakerPage(); }, "width:26px;height:26px;background:#10b981;color:#022c22;font-weight:800;"),
    ib("⧉", "Duplikat Halaman", false, () => { cs3Hist(); const c = JSON.parse(JSON.stringify(curPg)); c.id = "pg_" + Date.now(); c.nama += " Copy"; t.pages.push(c); cs3Pg = t.pages.length - 1; bdlBukaMakerPage(); }, "width:26px;height:26px;")
  );
  shell.appendChild(bar2);

  const work = bdlEl("div", "display:grid;grid-template-columns:205px 1fr 290px;gap:7px;overflow:hidden;");
  cs3LeftPanel(work, t, curPg);
  cs3CanvasPanel(work, curPg, selList);
  cs3RightPanel(work, t, curPg, sel, selList);
  shell.appendChild(work);
  pg.appendChild(shell);
}
// =========================================================
// bundle_studio.js — KOTAK 3: PANEL KIRI (ASET & LAYER)
// =========================================================
function cs3LeftPanel(work, t, curPg) {
  const box = bdlEl("div", "cs3-box;border-radius:11px;padding:8px;overflow-y:auto;display:grid;gap:6px;align-content:start;");
  const tabs = bdlEl("div", "display:grid;grid-template-columns:repeat(4,1fr);gap:3px;");
  Array.of(Array.of("aset", "Aset"), Array.of("ikon", "Ikon"), Array.of("paket", "Paket"), Array.of("layer", "Layer")).forEach(p => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cs3-tb" + (cs3LTab === p.at(0) ? " on" : "");
    b.style.padding = "4px 2px"; b.textContent = p.at(1);
    b.onclick = () => { cs3LTab = p.at(0); bdlBukaMakerPage(); };
    tabs.appendChild(b);
  });
  box.appendChild(tabs);

  const addEl = cfg => {
    cs3Hist();
    const el = cs3El(cfg);
    el.z = curPg.elemen.length + 1;
    curPg.elemen.push(el);
    cs3Sels = Array.of(el.id);
    bdlBukaMakerPage();
  };

  if (cs3LTab === "aset") {
    const g = bdlEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:4px;");
    const item = (ico, lbl, cfg) => g.appendChild(bdlBtn(ico + " " + lbl, "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #334155;", () => addEl(cfg)));
    item("T", "Judul", { jenis: "judul", teks: "Judul Baru", w: 320, h: 46, ukuran: 22, bold: true, bg: "transparent" });
    item("¶", "Paragraf", { jenis: "teks", teks: "Tulis penjelasan...", w: 320, h: 70 });
    item("▣", "Tombol", { jenis: "tombol", teks: "Klik Tombol", w: 180, h: 42, bold: true, align: "center", bg: "#0284c7", aksi: "goto" });
    item("▭", "Kartu", { jenis: "kartu", teks: "", w: 280, h: 150, borderW: 1 });
    item("🖼️", "Gambar", { jenis: "gambar", teks: "https://picsum.photos", w: 240, h: 145, pad: 0 });
    item("🎬", "Video", { jenis: "video", teks: "https://youtube.com", w: 290, h: 170, pad: 0 });
    item("🔄", "Flip Card", { jenis: "flip", teks: "Pertanyaan?", teks2: "Jawaban!", w: 230, h: 125, bold: true, align: "center", bg: "#0284c7" });
    item("✍️", "Isian", { jenis: "isian", teks: "5 x 5 = ?", teks2: "25", w: 230, h: 85, borderW: 1 });
    item("🎨", "Kanvas", { jenis: "coret", teks: "Papan Gambar", w: 300, h: 180, bg: "#090d16", borderW: 1 });
    item("🤖", "AI Chat", { jenis: "ai", teks: "Tanya AI", w: 360, h: 145, borderW: 1, borderC: "#a855f7", script: "Jawab singkat." });
    item("❓", "Kuis PG", { jenis: "kuis", teks: "Soal pilihan ganda?", w: 330, h: 200, borderW: 1 });
    item("🧊", "View 3D", { jenis: "3dview", teks: "kubus", w: 260, h: 190, bg: "#090d16", borderW: 1, borderC: "#10b981" });
    item("🔊", "Bacakan", { jenis: "tts", teks: "🔊 Dengar", teks2: "Halo, selamat belajar!", w: 165, h: 40, bold: true, align: "center", bg: "#9333ea" });
    item("🧮", "Kalkulator", { jenis: "calc", teks: "Kalkulator", w: 210, h: 230, borderW: 1 });
    item("⏱️", "Timer", { jenis: "timer", teks: "60", w: 130, h: 44, bold: true, align: "center", ukuran: 19, bg: "#451a03", warna: "#facc15" });
    item("🪟", "Popup", { jenis: "popup", teks: "Info Popup", teks2: "Pesan pop-up kustom.", w: 155, h: 40, bold: true, align: "center", bg: "#f59e0b", warna: "#090d16" });
    box.appendChild(g);
  } else if (cs3LTab === "ikon") {
    const g = bdlEl("div", "display:grid;grid-template-columns:repeat(4,1fr);gap:4px;");
    Array.of("🚀", "⭐", "🏆", "🎯", "📐", "🧊", "🔬", "⚡", "💡", "📚", "🎓", "🧩", "🏗️", "✅", "🔥", "💎").forEach(em => {
      g.appendChild(bdlBtn(em, "#1e293b;font-size:17px;padding:5px", () => addEl({ jenis: "judul", teks: em, w: 60, h: 60, ukuran: 36, align: "center", bg: "transparent", pad: 0 })));
    });
    box.appendChild(g);
  } else if (cs3LTab === "paket") {
    const tpl = (nm, fn) => box.appendChild(bdlBtn("📄 " + nm, "#1e293b;text-align:left;font-size:11px", () => { cs3Hist(); curPg.elemen = fn(); cs3Sels = Array.of(); bdlBukaMakerPage(); }));
    tpl("Materi + Audio + 3D", () => Array.of(
      cs3El({ jenis: "judul", x: 35, y: 25, w: 450, h: 46, teks: "Bangun Ruang Kubus", ukuran: 22, bold: true, warna: "#38bdf8", bg: "transparent" }),
      cs3El({ jenis: "teks", x: 35, y: 78, w: 450, h: 90, teks: "Kubus memiliki 6 sisi persegi sama luas dan 12 rusuk sama panjang.", borderW: 1 }),
      cs3El({ jenis: "tts", x: 35, y: 180, w: 180, h: 40, teks: "🔊 Bacakan", teks2: "Kubus memiliki 6 sisi persegi sama luas.", bold: true, align: "center", bg: "#9333ea" }),
      cs3El({ jenis: "3dview", x: 505, y: 25, w: 270, h: 230, teks: "kubus", borderW: 1, borderC: "#10b981" })
    ));
    tpl("Kuis + Timer + Kalkulator", () => Array.of(
      cs3El({ jenis: "timer", x: 640, y: 20, w: 130, h: 44, teks: "90", bold: true, align: "center", ukuran: 19, bg: "#451a03", warna: "#facc15" }),
      cs3El({ jenis: "kuis", x: 35, y: 20, w: 585, h: 205, teks: "Volume kubus bersisi 4 cm adalah...", opsi: Array.of("16 cm³", "32 cm³", "64 cm³", "48 cm³"), benar: 2, borderW: 1 }),
      cs3El({ jenis: "calc", x: 560, y: 80, w: 210, h: 230, borderW: 1 })
    ));
  } else {
    curPg.elemen.slice().reverse().forEach(el => {
      const r = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;padding:4px 6px;border-radius:6px;cursor:pointer;font-size:11px;background:" + (cs3Sels.includes(el.id) ? "#0284c7" : "#1e293b") + ";");
      const lb = bdlEl("span", "", (el.locked ? "🔒 " : "") + el.jenis + ": " + (el.teks || "").slice(0, 10));
      lb.onclick = e => { if (e.shiftKey) cs3Sels.push(el.id); else cs3Sels = Array.of(el.id); bdlBukaMakerPage(); };
      const ac = bdlEl("div", "display:flex;gap:2px;");
      ac.append(
        bdlBtn(el.locked ? "🔓" : "🔒", "transparent;padding:2px", () => { el.locked = !el.locked; bdlBukaMakerPage(); }),
        bdlBtn(el.hidden ? "🙈" : "👁️", "transparent;padding:2px", () => { el.hidden = !el.hidden; bdlBukaMakerPage(); })
      );
      r.append(lb, ac); box.appendChild(r);
    });
  }

  box.appendChild(bdlEl("b", "font-size:10.5px;color:#38bdf8;margin-top:4px;", "HALAMAN & LATAR"));
  const inPg = document.createElement("input");
  inPg.type = "text"; inPg.value = curPg.nama; inPg.style.cssText = "margin:0;padding:5px 7px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;font-size:11px;";
  inPg.oninput = () => { curPg.nama = inPg.value; };

  const rowBg = bdlEl("div", "display:grid;grid-template-columns:42px 1fr;gap:4px;");
  const inBg = document.createElement("input");
  inBg.type = "color"; inBg.value = curPg.bg || "#090d16"; inBg.style.cssText = "width:100%;height:28px;margin:0;padding:0;border:none;border-radius:6px;";
  inBg.oninput = () => { curPg.bg = inBg.value; bdlBukaMakerPage(); };

  const sPat = document.createElement("select");
  sPat.style.cssText = "margin:0;padding:4px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;font-size:11px;";
  Array.of(Array.of("dots", "Pola: Titik"), Array.of("grid", "Pola: Petak"), Array.of("none", "Pola: Polos")).forEach(p => sPat.appendChild(new Option(p.at(1), p.at(0), false, curPg.pat === p.at(0))));
  sPat.onchange = () => { curPg.pat = sPat.value; bdlBukaMakerPage(); };
  rowBg.append(inBg, sPat);
  box.append(inPg, rowBg);

  if (t.pages.length > 1) {
    box.appendChild(bdlBtn("🗑️ Hapus Halaman", "#dc2626;font-size:11px;padding:5px;border-radius:6px;", () => {
      cs3Hist(); t.pages.splice(cs3Pg, 1); cs3Pg = 0; bdlBukaMakerPage();
    }));
  }
  work.appendChild(box);
}
// =========================================================
// bundle_studio.js — KOTAK 4: KANVAS & SMART GUIDES
// =========================================================
function cs3CanvasPanel(work, curPg, selList) {
  const outer = bdlEl("div", "background:#04070f;border:1px solid #1e293b;border-radius:11px;overflow:auto;position:relative;display:flex;align-items:flex-start;justify-content:center;padding:24px 14px;touch-action:none;");
  const artW = cs3Hp ? 375 : 820, artH = cs3Hp ? 640 : 520;
  const art = bdlEl("div", "position:relative;width:" + artW + "px;height:" + artH + "px;flex-shrink:0;background:" + (curPg.bg || "#090d16") + ";border:1px solid #334155;box-shadow:0 20px 50px rgba(0,0,0,.8);transform:scale(" + cs3Zoom + ");transform-origin:top center;overflow:visible;");

  if (curPg.pat === "grid") {
    art.style.backgroundImage = "linear-gradient(to right,rgba(56,189,248,.12) 1px,transparent 1px),linear-gradient(to bottom,rgba(56,189,248,.12) 1px,transparent 1px)";
    art.style.backgroundSize = "20px 20px";
  } else if (curPg.pat !== "none") {
    art.style.backgroundImage = "radial-gradient(rgba(56,189,248,.22) 1px,transparent 1px)";
    art.style.backgroundSize = "20px 20px";
  }

  const gV = bdlEl("div", "position:absolute;top:0;bottom:0;width:1px;background:#f43f5e;display:none;pointer-events:none;z-index:999;");
  const gH = bdlEl("div", "position:absolute;left:0;right:0;height:1px;background:#f43f5e;display:none;pointer-events:none;z-index:999;");
  art.append(gV, gH);

  art.onpointerdown = e => { if (e.target === art && cs3Sels.length) { cs3Sels = Array.of(); bdlBukaMakerPage(); } };

  curPg.elemen.forEach(el => {
    if (el.hidden) return;
    const isSel = cs3Sels.includes(el.id);
    const bgCss = el.grad ? ("linear-gradient(135deg," + el.bg + "," + el.bg2 + ")") : (el.bg || "transparent");
    const node = bdlEl(
      "div",
      "position:absolute;left:" + el.x + "px;top:" + el.y + "px;width:" + el.w + "px;height:" + el.h +
      "px;transform:rotate(" + (el.rot || 0) + "deg);z-index:" + (el.z || 1) + ";background:" + bgCss +
      ";color:" + el.warna + ";font-size:" + el.ukuran + "px;font-weight:" + (el.bold ? "800" : "400") +
      ";font-style:" + (el.italic ? "italic" : "normal") + ";text-align:" + el.align + ";opacity:" + el.opacity +
      ";border-radius:" + el.radius + "px;border:" + (isSel ? "2px solid #facc15" : ((el.borderW || 0) + "px solid " + el.borderC)) +
      ";box-shadow:" + (el.shadow ? "0 10px 25px rgba(0,0,0,.5)" : "none") +
      ";padding:" + el.pad + "px;box-sizing:border-box;user-select:none;touch-action:none;cursor:" + (el.locked ? "not-allowed" : "move") + ";"
    );
    node.id = "cs3-n-" + el.id;

    const tag = { ai: "🤖 ", kuis: "❓ ", flip: "🔄 ", isian: "✍️ ", coret: "🎨 ", "3dview": "🧊 3D: ", calc: "🧮 ", timer: "⏱️ " }[el.jenis] || "";
    const txt = bdlEl("div", "width:100%;height:100%;overflow:hidden;pointer-events:none;white-space:pre-wrap;word-break:break-word;", tag + el.teks);
    txt.id = "cs3-t-" + el.id;
    node.appendChild(txt);

    node.onpointerdown = e => {
      e.stopPropagation();
      if (e.shiftKey) { if (!cs3Sels.includes(el.id)) cs3Sels.push(el.id); bdlBukaMakerPage(); return; }
      if (!cs3Sels.includes(el.id)) { cs3Sels = Array.of(el.id); bdlBukaMakerPage(); return; }
      if (el.locked) return;
      cs3Hist();
      const sx = e.clientX, sy = e.clientY;
      const list = selList.map(it => ({ it, ox: it.x, oy: it.y, dom: document.getElementById("cs3-n-" + it.id) }));
      const move = ev => {
        const dx = (ev.clientX - sx) / cs3Zoom, dy = (ev.clientY - sy) / cs3Zoom;
        gV.style.display = "none"; gH.style.display = "none";
        list.forEach(p => {
          let nx = p.ox + dx, ny = p.oy + dy;
          if (cs3Snap) { nx = Math.round(nx / 10) * 10; ny = Math.round(ny / 10) * 10; }
          const mX = Math.round((artW - p.it.w) / 2), mY = Math.round((artH - p.it.h) / 2);
          if (Math.abs(nx - mX) < 8) { nx = mX; gV.style.left = (artW / 2) + "px"; gV.style.display = "block"; }
          if (Math.abs(ny - mY) < 8) { ny = mY; gH.style.top = (artH / 2) + "px"; gH.style.display = "block"; }
          p.it.x = nx; p.it.y = ny;
          if (p.dom) { p.dom.style.left = nx + "px"; p.dom.style.top = ny + "px"; }
        });
      };
      const up = () => { gV.style.display = "none"; gH.style.display = "none"; removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
      addEventListener("pointermove", move); addEventListener("pointerup", up);
    };

    if (isSel && cs3Sels.length === 1 && !el.locked) {
      const hRes = bdlEl("div", "position:absolute;right:-6px;bottom:-6px;width:12px;height:12px;background:#facc15;border:2px solid #090d16;border-radius:3px;cursor:nwse-resize;");
      hRes.onpointerdown = e => {
        e.stopPropagation(); cs3Hist();
        const sx = e.clientX, sy = e.clientY, ow = el.w, oh = el.h;
        const move = ev => { el.w = Math.max(36, Math.round(ow + (ev.clientX - sx) / cs3Zoom)); el.h = Math.max(26, Math.round(oh + (ev.clientY - sy) / cs3Zoom)); node.style.width = el.w + "px"; node.style.height = el.h + "px"; };
        const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
        addEventListener("pointermove", move); addEventListener("pointerup", up);
      };
      const hRot = bdlEl("div", "position:absolute;top:-22px;left:50%;transform:translateX(-50%);width:14px;height:14px;background:#38bdf8;border:2px solid #fff;border-radius:50%;cursor:grab;");
      hRot.onpointerdown = e => {
        e.stopPropagation(); cs3Hist();
        const rc = node.getBoundingClientRect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2;
        const move = ev => { el.rot = Math.round(Math.atan2(ev.clientY - cy, ev.clientX - cx) * (180 / Math.PI) + 90); node.style.transform = "rotate(" + el.rot + "deg)"; };
        const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
        addEventListener("pointermove", move); addEventListener("pointerup", up);
      };
      node.append(hRes, hRot);
    }
    art.appendChild(node);
  });
  outer.appendChild(art);
  work.appendChild(outer);
}
// =========================================================
// bundle_studio.js — KOTAK 5A: PANEL INSPECTOR KANAN
// =========================================================
function cs3RightPanel(work, t, curPg, sel, selList) {
  const box = bdlEl("div", "cs3-box;border-radius:11px;padding:8px;overflow-y:auto;display:grid;gap:6px;align-content:start;font-size:11px;");
  const tabs = bdlEl("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:3px;");
  Array.of(Array.of("gaya", "🎨 Gaya"), Array.of("posisi", "📐 Posisi"), Array.of("aksi", "⚡ Logika")).forEach(p => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cs3-tb" + (cs3RTab === p.at(0) ? " on" : "");
    b.textContent = p.at(1); b.onclick = () => { cs3RTab = p.at(0); bdlBukaMakerPage(); };
    tabs.appendChild(b);
  });
  box.appendChild(tabs);

  if (!sel) {
    box.appendChild(bdlEl("small", "color:#94a3b8;", "Klik elemen di kanvas (Shift+Klik untuk pilih banyak)."));
    work.appendChild(box); return;
  }

  const sync = () => {
    const n = document.getElementById("cs3-n-" + sel.id), tx = document.getElementById("cs3-t-" + sel.id);
    if (tx) tx.textContent = sel.teks;
    if (!n) return;
    n.style.left = sel.x + "px"; n.style.top = sel.y + "px"; n.style.width = sel.w + "px"; n.style.height = sel.h + "px";
    n.style.transform = "rotate(" + (sel.rot || 0) + "deg)";
    n.style.background = sel.grad ? ("linear-gradient(135deg," + sel.bg + "," + sel.bg2 + ")") : sel.bg;
    n.style.color = sel.warna; n.style.fontSize = sel.ukuran + "px";
    n.style.fontWeight = sel.bold ? "800" : "400"; n.style.fontStyle = sel.italic ? "italic" : "normal";
    n.style.textAlign = sel.align; n.style.opacity = sel.opacity; n.style.borderRadius = sel.radius + "px";
    n.style.boxShadow = sel.shadow ? "0 10px 25px rgba(0,0,0,.5)" : "none";
  };

  if (cs3RTab === "gaya") {
    const ta = document.createElement("textarea"); ta.rows = 2; ta.value = sel.teks || "";
    ta.style.cssText = "width:100%;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:5px;box-sizing:border-box;";
    ta.oninput = () => { sel.teks = ta.value; sync(); };
    box.appendChild(ta);

    if (sel.jenis === "gambar") {
      const fIn = document.createElement("input"); fIn.type = "file"; fIn.accept = "image/*"; fIn.style.fontSize = "10.5px";
      fIn.onchange = () => {
        const f = fIn.files && fIn.files[0];
        if (!f) return;
        const r = new FileReader(); r.onload = () => { sel.teks = r.result; ta.value = "(Gambar Lokal)"; sync(); }; r.readAsDataURL(f);
      };
      box.appendChild(fIn);
    }

    if (Array.of("flip", "isian", "tts", "popup").includes(sel.jenis)) {
      const i2 = document.createElement("input"); i2.type = "text"; i2.value = sel.teks2 || ""; i2.placeholder = "Teks 2 / Jawaban / Isi Popup...";
      i2.style.cssText = "margin:0;padding:5px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;";
      i2.oninput = () => { sel.teks2 = i2.value; };
      box.appendChild(i2);
    }

    if (sel.jenis === "3dview") {
      const s3 = document.createElement("select"); s3.style.margin = "0";
      Array.of("kubus", "balok", "tabung", "prisma", "limas").forEach(m => s3.appendChild(new Option("3D: " + m.toUpperCase(), m, false, sel.teks === m)));
      s3.onchange = () => { sel.teks = s3.value; sync(); };
      box.appendChild(s3);
    }

    const ty = bdlEl("div", "display:flex;gap:3px;");
    ty.append(
      bdlBtn("B", sel.bold ? "#0284c7" : "#1e293b", () => { sel.bold = !sel.bold; sync(); bdlBukaMakerPage(); }),
      bdlBtn("I", sel.italic ? "#0284c7" : "#1e293b", () => { sel.italic = !sel.italic; sync(); bdlBukaMakerPage(); }),
      bdlBtn("⬅", sel.align === "left" ? "#0284c7" : "#1e293b", () => { sel.align = "left"; sync(); }),
      bdlBtn("⬌", sel.align === "center" ? "#0284c7" : "#1e293b", () => { sel.align = "center"; sync(); }),
      bdlBtn("➡", sel.align === "right" ? "#0284c7" : "#1e293b", () => { sel.align = "right"; sync(); })
    );
    box.appendChild(ty);

    const g1 = bdlEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:4px;");
    const addG = (lbl, tp, val, fn, st) => {
      const l = bdlEl("label", "display:grid;gap:2px;", lbl);
      const i = document.createElement("input"); i.type = tp; if (st) i.step = st; i.value = val; i.style.margin = "0";
      i.oninput = () => { fn(tp === "number" ? Number(i.value) : i.value); sync(); };
      l.appendChild(i); g1.appendChild(l);
    };
    addG("Font:", "number", sel.ukuran || 14, v => { sel.ukuran = v; });
    addG("Radius:", "number", sel.radius || 0, v => { sel.radius = v; });
    addG("Teks:", "color", sel.warna || "#ffffff", v => { sel.warna = v; });
    addG("Latar:", "color", sel.bg !== "transparent" ? sel.bg : "#1e293b", v => { sel.bg = v; });
    addG("Grad 2:", "color", sel.bg2 || "#10b981", v => { sel.bg2 = v; });
    addG("Opacity:", "number", sel.opacity ?? 1, v => { sel.opacity = v; }, "0.1");
    box.appendChild(g1);

    const fx = bdlEl("div", "display:flex;gap:3px;flex-wrap:wrap;");
    fx.append(
      bdlBtn(sel.grad ? "Grad:ON" : "Grad:OFF", sel.grad ? "#0284c7" : "#1e293b", () => { sel.grad = !sel.grad; sync(); bdlBukaMakerPage(); }),
      bdlBtn(sel.shadow ? "Shd:ON" : "Shd:OFF", sel.shadow ? "#0284c7" : "#1e293b", () => { sel.shadow = !sel.shadow; sync(); bdlBukaMakerPage(); }),
      bdlBtn("Transp", "#1e293b", () => { sel.bg = "transparent"; sel.grad = false; sync(); })
    );
    box.appendChild(fx);

    if (sel.jenis === "kuis") {
      (sel.opsi || Array.of("A", "B", "C", "D")).forEach((op, oi) => {
        const iO = document.createElement("input"); iO.type = "text"; iO.value = op; iO.style.margin = "0";
        iO.oninput = () => { sel.opsi.splice(oi, 1, iO.value); };
        box.appendChild(iO);
      });
      const sB = document.createElement("select"); sB.style.margin = "0";
      Array.of(0, 1, 2, 3).forEach(ix => sB.appendChild(new Option("Benar: Opsi " + (ix + 1), ix, false, Number(sel.benar) === ix)));
      sB.onchange = () => { sel.benar = Number(sB.value); };
      box.appendChild(sB);
    }
  } else if (cs3RTab === "posisi") {
    const gP = bdlEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:4px;");
    const addP = (lbl, val, fn) => {
      const l = bdlEl("label", "display:grid;gap:2px;", lbl);
      const i = document.createElement("input"); i.type = "number"; i.value = val; i.style.margin = "0";
      i.oninput = () => { fn(Number(i.value)); sync(); };
      l.appendChild(i); gP.appendChild(l);
    };
    addP("X:", sel.x, v => { sel.x = v; }); addP("Y:", sel.y, v => { sel.y = v; });
    addP("W:", sel.w, v => { sel.w = v; }); addP("H:", sel.h, v => { sel.h = v; });
    addP("Rotasi:", sel.rot || 0, v => { sel.rot = v; }); addP("Layer Z:", sel.z || 1, v => { sel.z = v; });
    box.appendChild(gP);
  } else {
    const blk = bdlEl("div", "display:flex;gap:3px;flex-wrap:wrap;");
    const addB = (l, c) => blk.appendChild(bdlBtn("+ " + l, "#1e293b;font-size:10px;padding:4px 6px", () => { sel.script = (sel.script ? sel.script + "\n" : "") + c; bdlBukaMakerPage(); }));
    addB("Hal 2", "bukaHalaman(2);"); addB("Suara", "bunyi(880);"); addB("+10 XP", "tambahXP(10);"); addB("Notif", "notif('Mantap!');"); addB("Ke Hub", "keHub();");
    box.appendChild(blk);

    const taSc = document.createElement("textarea"); taSc.rows = 5; taSc.value = sel.script || "";
    taSc.style.cssText = "width:100%;background:#060913;color:#4ade80;border:1px solid #334155;border-radius:6px;padding:5px;font-family:monospace;box-sizing:border-box;";
    taSc.oninput = () => { sel.script = taSc.value; };
    box.appendChild(taSc);
  }

  const foot = bdlEl("div", "display:flex;gap:4px;margin-top:4px;");
  foot.append(
    bdlBtn("⧉ Duplikat", "#1e293b;flex:1", () => { cs3Hist(); const c = JSON.parse(JSON.stringify(sel)); c.id = "el_" + Date.now(); c.x += 16; c.y += 16; curPg.elemen.push(c); cs3Sels = Array.of(c.id); bdlBukaMakerPage(); }),
    bdlBtn("🗑️ Hapus (" + selList.length + ")", "#dc2626;flex:1", () => { cs3Hist(); curPg.elemen = curPg.elemen.filter(x => !cs3Sels.includes(x.id)); cs3Sels = Array.of(); bdlBukaMakerPage(); })
  );
  box.appendChild(foot);
  work.appendChild(box);
}
// =========================================================
// bundle_studio.js — KOTAK 5B: RUNTIME WEB PLAYER
// =========================================================
function wbRenderWebPlayer(bundleObj, pageIdOrNum) {
  bdlHidePage("bdl-portal-page");
  bdlHidePage("bdl-maker-page");
  const pages = bundleObj.pages || Array.of();
  const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
  if (!curPg) return;

  const view = bdlGetPage("bdl-web-home", 9925);
  view.style.cssText = "position:fixed;inset:0;z-index:9925;background:" + (curPg.bg || "#090d16") + ";color:#fff;overflow:auto;padding:0;";
  const outer = bdlEl("div", "min-height:100vh;width:100%;display:flex;justify-content:center;align-items:flex-start;padding:12px;box-sizing:border-box;");
  const stage = bdlEl("div", "position:relative;width:820px;min-height:540px;flex-shrink:0;background:" + (curPg.bg || "#090d16") + ";");

  const run = kode => {
    if (!kode || !kode.trim()) return;
    const bukaHal = t => wbRenderWebPlayer(bundleObj, t);
    const notif = m => alert(String(m));
    const bunyi = f => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.frequency.value = f || 740; o.connect(a.destination); o.start(); o.stop(a.currentTime + 0.14); } catch (e) {} };
    const tambahXP = p => { const x = Number(localStorage.getItem("CS3_XP") || 0) + (p || 10); localStorage.setItem("CS3_XP", x); alert("+" + (p || 10) + " XP! Total: " + x); };
    try { new Function("bukaHalaman", "keHub", "notif", "bunyi", "tambahXP", kode)(bukaHal, bdlBukaPortal, notif, bunyi, tambahXP); } catch (e) { alert("Error: " + e.message); }
  };

  curPg.elemen.forEach(el => {
    if (el.hidden) return;
    const bgCss = el.grad ? ("linear-gradient(135deg," + el.bg + "," + el.bg2 + ")") : el.bg;
    const css = "position:absolute;left:" + el.x + "px;top:" + el.y + "px;width:" + el.w + "px;height:" + el.h + "px;transform:rotate(" + (el.rot || 0) + "deg);z-index:" + (el.z || 1) + ";background:" + bgCss + ";color:" + el.warna + ";font-size:" + el.ukuran + "px;font-weight:" + (el.bold ? "800" : "400") + ";text-align:" + el.align + ";border-radius:" + el.radius + "px;border:" + ((el.borderW || 0) + "px solid " + el.borderC) + ";padding:" + (el.pad ?? 10) + "px;box-sizing:border-box;";

    if (el.jenis === "gambar") { const i = document.createElement("img"); i.src = el.teks; i.style.cssText = css + "padding:0;object-fit:cover;"; stage.appendChild(i); return; }
    if (el.jenis === "video") { const i = document.createElement("iframe"); i.src = el.teks; i.style.cssText = css + "padding:0;border:none;"; stage.appendChild(i); return; }
    if (el.jenis === "tts") { stage.appendChild(bdlBtn(el.teks, css + "cursor:pointer;", () => { const u = new SpeechSynthesisUtterance(el.teks2 || el.teks); u.lang = "id-ID"; speechSynthesis.speak(u); })); return; }
    if (el.jenis === "popup") { stage.appendChild(bdlBtn(el.teks, css + "cursor:pointer;", () => alert(el.teks2 || el.teks))); return; }
    if (el.jenis === "flip") {
      const c = bdlEl("div", css + "padding:0;background:transparent;"); c.className = "cs3-flip";
      c.innerHTML = `<div class="cs3-flip-in"><div class="cs3-f-a" style="background:${bgCss}">${el.teks}</div><div class="cs3-f-b">${el.teks2}</div></div>`;
      c.onclick = () => c.classList.toggle("on"); stage.appendChild(c); return;
    }
    if (el.jenis === "isian") {
      const w = bdlEl("div", css + "display:grid;gap:4px;"); w.appendChild(bdlEl("b", "", el.teks));
      const inp = document.createElement("input"); inp.style.cssText = "padding:4px;border-radius:5px;background:#0f172a;color:#fff;border:1px solid #334155;";
      const fb = bdlEl("small", "", "");
      w.append(inp, bdlBtn("Cek", "#10b981;color:#022c22;font-weight:800;padding:3px", () => {
        const ok = inp.value.trim().toLowerCase() === String(el.teks2 || "").trim().toLowerCase();
        fb.textContent = ok ? "✅ Benar!" : "❌ Salah"; if (ok) run(el.script);
      }), fb); stage.appendChild(w); return;
    }
    if (el.jenis === "coret") {
      const w = bdlEl("div", css + "display:grid;grid-template-rows:1fr auto;gap:3px;padding:5px;");
      const cv = document.createElement("canvas"); cv.width = el.w - 10; cv.height = el.h - 32; cv.style.cssText = "background:#060913;border-radius:5px;touch-action:none;";
      const cx = cv.getContext("2d"); cx.strokeStyle = "#facc15"; cx.lineWidth = 3; let dr = false;
      cv.onpointerdown = e => { dr = true; cx.beginPath(); cx.moveTo(e.offsetX, e.offsetY); };
      cv.onpointermove = e => { if (dr) { cx.lineTo(e.offsetX, e.offsetY); cx.stroke(); } };
      addEventListener("pointerup", () => dr = false);
      w.append(cv, bdlBtn("Hapus", "#334155;font-size:10px;padding:2px", () => cx.clearRect(0, 0, cv.width, cv.height))); stage.appendChild(w); return;
    }
    if (el.jenis === "calc") {
      const w = bdlEl("div", css + "display:grid;grid-template-rows:auto 1fr;gap:4px;padding:6px;");
      const disp = document.createElement("input"); disp.readOnly = true; disp.value = "0";
      disp.style.cssText = "width:100%;padding:5px;text-align:right;font-weight:800;background:#060913;color:#38bdf8;border:1px solid #334155;border-radius:5px;";
      const keys = bdlEl("div", "display:grid;grid-template-columns:repeat(4,1fr);gap:3px;");
      Array.of("7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+").forEach(k => {
        keys.appendChild(bdlBtn(k, "#0f172a;padding:3px;font-weight:700", () => {
          if (k === "C") disp.value = "0";
          else if (k === "=") { try { disp.value = String(Function("return " + disp.value)()); } catch (e) { disp.value = "Err"; } }
          else disp.value = disp.value === "0" ? k : disp.value + k;
        }));
      });
      w.append(disp, keys); stage.appendChild(w); return;
    }
    if (el.jenis === "timer") {
      let sisa = parseInt(el.teks, 10) || 60;
      const tEl = bdlEl("div", css + "display:flex;align-items:center;justify-content:center;", "⏱️ " + sisa + "s");
      const iv = setInterval(() => {
        if (!document.body.contains(tEl)) return clearInterval(iv);
        sisa--; tEl.textContent = "⏱️ " + Math.max(0, sisa) + "s";
        if (sisa <= 0) { clearInterval(iv); run(el.script); }
      }, 1000);
      stage.appendChild(tEl); return;
    }
    if (el.jenis === "3dview" && typeof THREE !== "undefined") {
      const b3 = bdlEl("div", css + "padding:0;overflow:hidden;"); stage.appendChild(b3);
      setTimeout(() => {
        const sc = new THREE.Scene(); sc.background = new THREE.Color(0x090d16);
        const cm = new THREE.PerspectiveCamera(45, el.w / el.h, 0.1, 50); cm.position.set(3, 2.5, 4); cm.lookAt(0, 0, 0);
        const rn = new THREE.WebGLRenderer({ antialias: true }); rn.setSize(el.w, el.h); b3.appendChild(rn.domElement);
        sc.add(new THREE.AmbientLight(0xffffff, 0.9));
        const bentuk = {
          balok: new THREE.BoxGeometry(2.2, 1.2, 1.4),
          tabung: new THREE.CylinderGeometry(0.9, 0.9, 1.8, 32),
          prisma: new THREE.CylinderGeometry(1, 1, 1.8, 3),
          limas: new THREE.ConeGeometry(1.2, 1.8, 4)
        }[el.teks] || new THREE.BoxGeometry(1.5, 1.5, 1.5);
        const m = new THREE.Group();
        m.add(new THREE.Mesh(bentuk, new THREE.MeshStandardMaterial({ color: 0x38bdf8 })), new THREE.LineSegments(new THREE.EdgesGeometry(bentuk), new THREE.LineBasicMaterial({ color: 0xfbbf24 })));
        sc.add(m);
        (function loop() { if (!document.body.contains(b3)) return; requestAnimationFrame(loop); m.rotation.y += 0.015; rn.render(sc, cm); })();
      }, 30); return;
    }
    if (el.jenis === "ai") {
      const box = bdlEl("div", css + "display:grid;gap:5px;align-content:start;");
      box.appendChild(bdlEl("b", "color:#c084fc;font-size:12px;", "🤖 " + el.teks));
      const out = bdlEl("div", "font-size:11.5px;color:#86efac;overflow-y:auto;");
      const row = bdlEl("div", "display:flex;gap:4px;");
      const inp = document.createElement("input"); inp.type = "text"; inp.placeholder = "Tanya AI..."; inp.style.cssText = "flex:1;padding:5px;border-radius:5px;background:#0f172a;color:#fff;border:1px solid #334155;";
      row.append(inp, bdlBtn("Kirim", "#9333ea;color:#fff;padding:5px 9px", async () => {
        const q = inp.value.trim(); if (!q) return; inp.value = ""; out.textContent = "Menjawab...";
        try { const r = await fetch("https://pollinations.ai" + encodeURIComponent((el.script || "Jawab singkat.") + " Tanya: " + q)); out.textContent = r.ok ? await r.text() : q; } catch (e) { out.textContent = q; }
      }));
      box.append(row, out); stage.appendChild(box); return;
    }
    if (el.jenis === "kuis") {
      const kb = bdlEl("div", css + "display:grid;gap:4px;"); kb.appendChild(bdlEl("b", "", el.teks));
      const fb = bdlEl("small", "", "");
      (el.opsi || Array.of()).forEach((op, oi) => kb.appendChild(bdlBtn(op, "#0f172a;text-align:left;padding:4px 7px", () => {
        const ok = oi === Number(el.benar); fb.textContent = ok ? "✅ Benar!" : "❌ Salah"; if (ok) run(el.script);
      })));
      kb.appendChild(fb); stage.appendChild(kb); return;
    }
    const dom = bdlEl(el.jenis === "tombol" ? "button" : "div", css, el.teks);
    if (el.jenis === "tombol" || el.script) {
      dom.style.cursor = "pointer";
      dom.onclick = () => { run(el.script); if (el.aksi === "goto" && el.targetPageId) wbRenderWebPlayer(bundleObj, el.targetPageId); };
    }
    stage.appendChild(dom);
  });
  outer.appendChild(stage); view.appendChild(outer);
}
// =========================================================
// PATCH PERBAIKAN AI CHAT & INPUT ISIAN (TEMPEL PALING BAWAH)
// =========================================================
(function () {
  const hostAI = ["https:/", "gen.pollinations.ai", "text"].join("/");

  // 1. Perbaikan AI Pembuat Halaman Otomatis di Studio
  window.cs3AiPage = async function (curPg) {
    const q = prompt("Topik halaman yang ingin dibuat AI:");
    if (!q) return;
    if (typeof cs3Hist === "function") cs3Hist();
    try {
      const p = `Buat JSON materi singkat "${q}": {"j":"judul","m":"penjelasan","t":"soal","o":["A","B","C","D"],"b":0}`;
      const r = await fetch(hostAI + "/" + encodeURIComponent(p));
      const m = r.ok ? (await r.text()).match(/\{[\s\S]*\}/) : null;
      const d = m ? JSON.parse(m[0]) : null;
      if (d) {
        curPg.nama = q.slice(0, 15);
        curPg.elemen = Array.of(
          cs3El({ jenis: "judul", x: 40, y: 25, w: 500, h: 46, teks: d.j || q, ukuran: 22, bold: true, warna: "#38bdf8", bg: "transparent" }),
          cs3El({ jenis: "teks", x: 40, y: 80, w: 500, h: 85, teks: d.m || "Materi.", borderW: 1 }),
          cs3El({ jenis: "kuis", x: 40, y: 180, w: 500, h: 200, teks: d.t || "Kuis?", opsi: d.o || Array.of("A", "B", "C", "D"), benar: Number(d.b) || 0, borderW: 1 })
        );
        bdlBukaMakerPage();
        return;
      }
    } catch (e) {}
    alert("AI gagal merespons, coba cek koneksi internet.");
  };

  // 2. Perbaikan AI Chat & Input Isian di Web Player
  const playerAsal = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playerAsal(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    if (!view) return;

    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!curPg) return;

    const stage = view.firstElementChild?.firstElementChild;
    if (!stage) return;

    const doms = Array.from(stage.children);
    let idxDom = 0;

    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idxDom++];
      if (!dom) return;

      // Perbaiki kotak Input Isian
      if (el.jenis === "isian") {
        dom.style.display = "flex";
        dom.style.flexDirection = "column";
        dom.style.justifyContent = "center";
        dom.style.gap = "6px";
        dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "font-size:13px;", el.teks));

        const row = bdlEl("div", "display:flex;gap:5px;width:100%;");
        const inp = document.createElement("input");
        inp.type = "text";
        inp.placeholder = "Ketik jawaban...";
        inp.style.cssText = "flex:1;min-width:0;padding:6px 8px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:12px;";

        const fb = bdlEl("small", "font-weight:700;min-height:14px;", "");
        const cek = () => {
          const jwb = inp.value.trim().toLowerCase();
          const knc = String(el.teks2 || "").trim().toLowerCase();
          if (!jwb) return;
          const ok = jwb === knc;
          fb.style.color = ok ? "#4ade80" : "#f87171";
          fb.textContent = ok ? "✅ Jawaban Benar!" : "❌ Belum tepat, coba lagi.";
          if (ok && el.script) {
            try { new Function("bukaHalaman", "keHub", "notif", el.script)(t => wbRenderWebPlayer(bundleObj, t), bdlBukaPortal, m => alert(m)); } catch (e) {}
          }
        };
        inp.onkeydown = e => { if (e.key === "Enter") cek(); };
        row.append(inp, bdlBtn("Cek", "#10b981;color:#022c22;font-weight:800;padding:6px 10px;border-radius:6px", cek));
        dom.append(row, fb);
      }

      // Perbaiki kotak AI Chat
      if (el.jenis === "ai") {
        dom.style.display = "grid";
        dom.style.gridTemplateRows = "auto 1fr auto";
        dom.style.gap = "6px";
        dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "color:#c084fc;font-size:13px;", "🤖 " + el.teks));

        const out = bdlEl("div", "font-size:12px;color:#e2e8f0;background:#090d16;padding:8px;border-radius:8px;overflow-y:auto;line-height:1.45;", "Halo! Tanyakan apa saja di bawah ini.");
        const row = bdlEl("div", "display:flex;gap:5px;");
        const inp = document.createElement("input");
        inp.type = "text";
        inp.placeholder = "Tanya AI...";
        inp.style.cssText = "flex:1;min-width:0;padding:6px 8px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:12px;";

        const kirim = async () => {
          const q = inp.value.trim();
          if (!q) return;
          inp.value = "";
          out.style.color = "#94a3b8";
          out.textContent = "⏳ AI sedang menjawab...";
          const prompt = (el.script || "Jawab singkat, ramah, dan jelas.") + "\nTanya: " + q;
          try {
            const res = await fetch(hostAI + "/" + encodeURIComponent(prompt));
            if (res.ok) {
              out.style.color = "#86efac";
              out.textContent = (await res.text()).trim() || "Coba tanya lagi ya.";
              return;
            }
          } catch (e) {}
          out.style.color = "#fde68a";
          out.textContent = "💡 (Offline) Periksa kembali materi pada halaman ini untuk menjawab: " + q;
        };
        inp.onkeydown = e => { if (e.key === "Enter") kirim(); };
        row.append(inp, bdlBtn("Kirim", "#9333ea;color:#fff;font-weight:700;padding:6px 10px;border-radius:6px", kirim));
        dom.append(row, out);
      }
    });
  };
})();
// =========================================================
// PATCH: TAB PRIVATE (PER AKUN) VS PUBLIC + TOMBOL EXIT (X)
// =========================================================
(function () {
  let hubTab = "private"; // "private" | "public"

  // 1. Pisahkan fungsi Save Draft (Private) vs Publish (Public)
  window.bdlSimpanPublishMaker = function (publish) {
    if (!bdlDraft) return;
    bdlLoad();
    const salinan = JSON.parse(JSON.stringify(bdlDraft));
    salinan.authorId = bdlUser().userId;
    salinan.author = bdlUser().displayName;
    salinan.isPublic = Boolean(publish);

    // Selalu simpan ke daftar Private milik akun aktif
    const idx = bdlMyList.findIndex(x => x.id === salinan.id);
    if (idx > -1) bdlMyList.splice(idx, 1, salinan);
    else bdlMyList.push(salinan);

    // Hanya masuk ke daftar Public jika tombol Publish (🚀) ditekan
    if (publish) {
      const pIdx = bdlPubList.findIndex(x => x.id === salinan.id);
      if (pIdx > -1) bdlPubList.splice(pIdx, 1, JSON.parse(JSON.stringify(salinan)));
      else bdlPubList.unshift(JSON.parse(JSON.stringify(salinan)));
    }

    bdlSave();
    alert(publish ? "🚀 Berhasil di-Publish ke Tab Public!" : "💾 Tersimpan di Private (Khusus Akunmu)!");
    bdlHidePage("bdl-maker-page");
    hubTab = publish ? "public" : "private";
    bdlBukaPortal();
  };

  // 2. Perbarui Tampilan Bundle Hub dengan Tab Private vs Public
  window.bdlBukaPortal = function () {
    bdlLoad();
    bdlHidePage("bdl-web-home");
    bdlHidePage("bdl-maker-page");
    const me = bdlUser();
    const isDev = typeof window.isDevAccount === "function" && window.isDevAccount();
    const page = bdlGetPage("bdl-portal-page", 9950);
    const wrap = bdlEl("div", "max-width:1000px;margin:0 auto;display:grid;gap:14px;");

    // Header & Tombol Aksi
    const nav = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#0f172a;border:1px solid #1e293b;padding:14px 16px;border-radius:14px;");
    const brand = bdlEl("div");
    brand.append(
      bdlEl("b", "font-size:17px;color:#38bdf8;display:block;", "BUNDLE HUB & WEB STUDIO"),
      bdlEl("small", "color:#94a3b8;", "Akun aktif: @" + (me.username || "user"))
    );
    const acts = bdlEl("div", "display:flex;gap:6px;flex-wrap:wrap;");
    acts.append(
      bdlBtn("+ Buat Web Bundle", "#10b981;color:#022c22;font-weight:800", () => bdlBuatDraftBaru(null)),
      bdlBtn("Import JSON", "#1e293b", bdlImportJson)
    );
    nav.append(brand, acts);
    wrap.appendChild(nav);

    // Tab Switcher: Private (Milik Akun) vs Public (Jelajah)
    const tabBar = bdlEl("div", "display:flex;gap:8px;background:#0f172a;padding:6px;border-radius:12px;border:1px solid #1e293b;width:fit-content;");
    const bPriv = bdlBtn("🔒 Private Akunku (" + bdlMyList.length + ")", hubTab === "private" ? "#0284c7;color:#fff;font-weight:800" : "transparent;color:#94a3b8", () => {
      hubTab = "private"; bdlBukaPortal();
    });
    const bPub = bdlBtn("🌐 Public Jelajah (" + bdlPubList.length + ")", hubTab === "public" ? "#10b981;color:#022c22;font-weight:800" : "transparent;color:#94a3b8", () => {
      hubTab = "public"; bdlBukaPortal();
    });
    tabBar.append(bPriv, bPub);
    wrap.appendChild(tabBar);

    const daftar = hubTab === "private" ? bdlMyList : bdlPubList;
    if (daftar.length === 0) {
      const kosong = bdlEl("div", "background:#0f172a;border:1px dashed #334155;border-radius:16px;padding:40px 20px;text-align:center;display:grid;gap:8px;justify-items:center;");
      kosong.append(
        bdlEl("b", "font-size:15px;color:#e2e8f0;", hubTab === "private" ? "Belum Ada Proyek Private di Akun Ini" : "Belum Ada Web Public yang Di-publish"),
        bdlEl("small", "color:#94a3b8;", hubTab === "private" ? "Klik '+ Buat Web Bundle' lalu simpan sebagai draft private." : "Publish proyek dari studiomu agar muncul di halaman jelajah ini.")
      );
      wrap.appendChild(kosong);
      page.appendChild(wrap);
      return;
    }

    const grid = bdlEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;");
    daftar.forEach(b => {
      const milik = isDev || hubTab === "private" || b.authorId === me.userId;
      const sudahPub = bdlPubList.some(x => x.id === b.id);
      const card = bdlEl("div", "background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;");
      const top = bdlEl("div", "display:grid;gap:5px;");
      top.append(
        bdlEl("span", "width:fit-content;font-size:10px;font-weight:700;padding:2px 9px;border-radius:999px;background:#1e293b;color:" + (sudahPub ? "#34d399" : "#facc15") + ";", sudahPub ? "🌐 PUBLIC" : "🔒 PRIVATE"),
        bdlEl("h3", "margin:2px 0;font-size:15px;", b.judul),
        bdlEl("small", "color:#94a3b8;", "Oleh " + (b.author || "Creator")),
        bdlEl("p", "margin:0;font-size:12px;color:#cbd5e1;", b.deskripsi || "")
      );

      const rowBtn = bdlEl("div", "display:flex;gap:5px;flex-wrap:wrap;");
      rowBtn.appendChild(bdlBtn("▶ Buka", "#0284c7;flex:1;color:#fff;font-weight:800", () => bdlMasukWebBundle(b.id)));
      if (milik) rowBtn.appendChild(bdlBtn("Edit", "#1e293b", () => bdlEditBundle(b.id)));
      rowBtn.append(
        bdlBtn("Remix", "#1e293b", () => bdlBuatDraftBaru(b)),
        bdlBtn("JSON", "#1e293b", () => bdlExportJson(b.id))
      );
      if (milik) {
        rowBtn.appendChild(bdlBtn("Hapus", "#dc2626;color:#fff", () => {
          if (!confirm("Hapus '" + b.judul + "'?")) return;
          if (hubTab === "private") {
            bdlMyList = bdlMyList.filter(x => x.id !== b.id);
            bdlPubList = bdlPubList.filter(x => x.id !== b.id);
          } else {
            bdlPubList = bdlPubList.filter(x => x.id !== b.id);
          }
          bdlSave();
          bdlBukaPortal();
        }));
      }
      card.append(top, rowBtn);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    page.appendChild(wrap);
  };

  // 3. Tambahkan Tombol Exit Kecil (✕) di Pojok Kanan Atas Web Player
  const playerLama = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playerLama(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    if (!view) return;

    let btnExit = document.getElementById("wb-exit-hub-btn");
    if (!btnExit) {
      btnExit = document.createElement("button");
      btnExit.id = "wb-exit-hub-btn";
      btnExit.type = "button";
      btnExit.textContent = "✕";
      btnExit.title = "Keluar ke Menu Utama";
      btnExit.style.cssText = "position:fixed;top:12px;right:14px;z-index:9999;width:32px;height:32px;border-radius:50%;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.75);backdrop-filter:blur(6px);color:#f8fafc;font-size:14px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;";
      btnExit.onmouseenter = () => { btnExit.style.background = "#dc2626"; btnExit.style.borderColor = "#f87171"; };
      btnExit.onmouseleave = () => { btnExit.style.background = "rgba(15,23,42,0.75)"; btnExit.style.borderColor = "rgba(148,163,184,0.35)"; };
      btnExit.onclick = () => bdlBukaPortal();
    }
    view.appendChild(btnExit);
  };

  if (document.getElementById("bdl-portal-page")?.style.display !== "none") {
    bdlBukaPortal();
  }
})();
// =========================================================
// PATCH: MULTI-LANGUAGE CODE LAB (C++, JAVA, PYTHON, JS, DLL)
// =========================================================
(function () {
  const TPL_KODE = {
    cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n  int a = 5;\n  cout << "Hasil: " << a + 3;\n  return 0;\n}',
    java: 'public class Main {\n  public static void main(String[] args) {\n    int a = 5;\n    System.out.println("Hasil: " + (a + 3));\n  }\n}',
    python: 'a = 5\nprint("Hasil:", a + 3)',
    js: 'let a = 5;\nconsole.log("Hasil:", a + 3);',
    csharp: 'using System;\nclass Program {\n  static void Main() {\n    int a = 5;\n    Console.WriteLine("Hasil: " + (a + 3));\n  }\n}',
    php: '<?php\n$a = 5;\necho "Hasil: " . ($a + 3);\n?>',
    go: 'package main\nimport "fmt"\nfunc main() {\n  a := 5\n  fmt.Println("Hasil:", a + 3)\n}'
  };

  // 1. Tambahkan tombol "💻 Code Lab" ke Panel Kiri Studio
  const leftAsal = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftAsal(work, t, curPg);
    if (cs3LTab !== "aset") return;
    const gridAset = work.querySelector("div > div:nth-child(2)");
    if (!gridAset) return;

    const btnCode = bdlBtn("💻 Code Lab", "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #10b981;color:#6ee7b7;", () => {
      cs3Hist();
      const el = cs3El({
        jenis: "codelab",
        x: 40, y: 70, w: 480, h: 280,
        teks: TPL_KODE.cpp,
        teks2: "Hasil: 8", // Target output kunci jawaban
        lang: "cpp",
        bg: "#090d16", borderW: 1, borderC: "#10b981"
      });
      el.z = curPg.elemen.length + 1;
      curPg.elemen.push(el);
      cs3Sels = Array.of(el.id);
      bdlBukaMakerPage();
    });
    gridAset.appendChild(btnCode);
  };

  // 2. Tambahkan kolom "Target Output" di Panel Kanan Studio saat Code Lab dipilih
  const rightAsal = window.cs3RightPanel;
  window.cs3RightPanel = function (work, t, curPg, sel, selList) {
    rightAsal(work, t, curPg, sel, selList);
    if (!sel || sel.jenis !== "codelab" || cs3RTab !== "gaya") return;
    const box = work.lastElementChild;
    if (!box) return;

    const sLang = document.createElement("select");
    sLang.style.margin = "0";
    Array.of(
      Array.of("cpp", "Bahasa: C++"), Array.of("java", "Bahasa: Java"),
      Array.of("python", "Bahasa: Python"), Array.of("js", "Bahasa: JavaScript"),
      Array.of("csharp", "Bahasa: C#"), Array.of("php", "Bahasa: PHP"), Array.of("go", "Bahasa: Go")
    ).forEach(l => sLang.appendChild(new Option(l.at(1), l.at(0), false, (sel.lang || "cpp") === l.at(0))));
    sLang.onchange = () => {
      sel.lang = sLang.value;
      sel.teks = TPL_KODE[sLang.value] || "";
      bdlBukaMakerPage();
    };

    const iOut = document.createElement("input");
    iOut.type = "text"; iOut.value = sel.teks2 || ""; iOut.placeholder = "Target Output Lulus (misal: Hasil: 8)";
    iOut.style.cssText = "margin:0;padding:5px;background:#0f172a;color:#4ade80;border:1px solid #334155;border-radius:6px;";
    iOut.oninput = () => { sel.teks2 = iOut.value; };

    box.insertBefore(iOut, box.children[2]);
    box.insertBefore(sLang, box.children[2]);
  };

  // 3. Engine Simulator Multi-Bahasa di Web Player
  function evaluasiMultiBahasa(code, lang) {
    const lines = String(code || "").split("\n");
    const vars = {};
    const out = Array.of();

    // Cek titik koma wajib untuk C++, Java, C#, PHP, JS
    if (Array.of("cpp", "java", "csharp", "php").includes(lang) && !code.includes(";")) {
      return { err: "Compilation Error: Lupa tanda titik koma (;) di akhir baris perintah." };
    }

    // Jika JavaScript murni, tangkap console.log langsung
    if (lang === "js") {
      try {
        const logs = Array.of();
        new Function("console", code)({ log: (...a) => logs.push(a.join(" ")) });
        return { text: logs.join("\n") };
      } catch (e) {
        return { err: "Runtime Error: " + e.message };
      }
    }

    // Parser variabel & output universal (C++, Java, Python, C#, PHP, Go)
    const hitungEkspresi = expr => {
      let bersih = expr.trim();
      Object.keys(vars).forEach(k => {
        const re = new RegExp("\\b" + k.replace("$", "\\$") + "\\b", "g");
        bersih = bersih.replace(re, JSON.stringify(vars[k]));
      });
      try { return Function("return (" + bersih + ")")(); } catch (e) { return bersih.replace(/^["']|["']$/g, ""); }
    };

    for (let raw of lines) {
      const l = raw.trim().replace(/;$/, "");
      if (!l || l.startsWith("//") || l.startsWith("#") || l.startsWith("import") || l.startsWith("using") || l.startsWith("package")) continue;

      // Deteksi deklarasi variabel (int a = 5 / a = 5 / $a = 5 / a := 5)
      const mVar = l.match(/^(?:int|double|float|String|string|var|let|const)?\s*(\$?[a-zA-Z_]\w*)\s*:?=\s*(.+)$/);
      if (mVar && !l.startsWith("cout") && !l.startsWith("System") && !l.startsWith("print") && !l.startsWith("echo") && !l.startsWith("fmt") && !l.startsWith("Console")) {
        vars[mVar[1]] = hitungEkspresi(mVar[2]);
        continue;
      }

      // Deteksi perintah cetak (cout, System.out, print, Console.WriteLine, echo, fmt.Println)
      let isiCetak = null;
      if (l.startsWith("cout")) isiCetak = l.replace(/^cout\s*<<\s*/, "").split("<<").map(s => s.trim()).filter(s => s !== "endl");
      else if (/^System\.out\.print/.test(l)) isiCetak = l.replace(/^System\.out\.print(?:ln)?\s*\(|\)$/g, "").split("+");
      else if (/^Console\.Write/.test(l)) isiCetak = l.replace(/^Console\.Write(?:Line)?\s*\(|\)$/g, "").split("+");
      else if (/^print\s*\(/.test(l)) isiCetak = l.replace(/^print\s*\(|\)$/g, "").split(",");
      else if (/^fmt\.Print/.test(l)) isiCetak = l.replace(/^fmt\.Print(?:ln|f)?\s*\(|\)$/g, "").split(",");
      else if (/^echo\s+/.test(l)) isiCetak = l.replace(/^echo\s+/, "").split(".");

      if (isiCetak) {
        const barisOut = isiCetak.map(bag => {
          const b = bag.trim();
          if ((b.startsWith('"') && b.endsWith('"')) || (b.startsWith("'") && b.endsWith("'"))) return b.slice(1, -1);
          return String(hitungEkspresi(b));
        }).join(lang === "python" || lang === "go" ? " " : "");
        out.push(barisOut);
      }
    }
    return { text: out.join("\n") };
  }

  const playerAsal = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playerAsal(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    const stage = view?.firstElementChild?.firstElementChild;
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom || el.jenis !== "codelab") return;

      let langAktif = el.lang || "cpp";
      dom.style.cssText += "display:grid;grid-template-rows:auto 1fr auto 76px;gap:6px;padding:10px;font-family:monospace;";
      dom.innerHTML = "";

      const head = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#38bdf8;", "💻 CODE LAB SIMULATOR");
      const pick = document.createElement("select");
      pick.style.cssText = "background:#1e293b;color:#38bdf8;border:1px solid #334155;border-radius:5px;padding:2px 6px;font-size:11px;";
      Array.of(Array.of("cpp", "C++"), Array.of("java", "Java"), Array.of("python", "Python"), Array.of("js", "JavaScript"), Array.of("csharp", "C#"), Array.of("php", "PHP"), Array.of("go", "Go"))
        .forEach(p => pick.appendChild(new Option(p.at(1), p.at(0), false, langAktif === p.at(0))));
      head.appendChild(pick);

      const editor = document.createElement("textarea");
      editor.value = el.teks || "";
      editor.spellcheck = false;
      editor.style.cssText = "width:100%;height:100%;resize:none;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:8px;font-family:monospace;font-size:12px;line-height:1.4;";

      pick.onchange = () => {
        langAktif = pick.value;
        editor.value = TPL_KODE[langAktif] || "";
      };

      const bar = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;gap:6px;");
      const status = bdlEl("small", "font-family:system-ui;font-weight:700;color:#94a3b8;", el.teks2 ? ("Target: " + el.teks2) : "Mode Bebas");
      const consoleOut = bdlEl("div", "background:#000;color:#4ade80;padding:7px 9px;border-radius:6px;font-size:12px;overflow-y:auto;white-space:pre-wrap;border:1px solid #1e293b;", "> Tekan Run Code untuk simulasi...");

      bar.append(status, bdlBtn("▶ Run Code", "#10b981;color:#022c22;font-weight:800;padding:5px 12px;border-radius:6px", () => {
        const res = evaluasiMultiBahasa(editor.value, langAktif);
        if (res.err) {
          consoleOut.style.color = "#f87171";
          consoleOut.textContent = "❌ " + res.err;
          return;
        }
        const hasil = res.text || "(Program selesai tanpa output)";
        consoleOut.style.color = "#4ade80";
        consoleOut.textContent = "> Output [" + langAktif.toUpperCase() + "]:\n" + hasil;

        if (el.teks2 && hasil.trim() === String(el.teks2).trim()) {
          status.style.color = "#4ade80";
          status.textContent = "✅ Berhasil! Target tercapai.";
          if (el.script) {
            try { new Function("bukaHalaman", "keHub", "notif", el.script)(t => wbRenderWebPlayer(bundleObj, t), bdlBukaPortal, m => alert(m)); } catch (e) {}
          }
        }
      }));

      dom.append(head, editor, bar, consoleOut);
    });
  };
})();
// =========================================================
// PATCH: PERBAIKAN SIMPAN PRIVATE, PUBLISH, UPDATE & UNPUBLISH
// =========================================================
(function () {
  let hubTab = "private";

  // 1. Pastikan pembuatan draft baru langsung tersimpan di akun aktif
  window.bdlBuatDraftBaru = function (klon) {
    bdlLoad();
    const me = bdlUser();
    const id = "bdl_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    bdlDraft = klon
      ? JSON.parse(JSON.stringify(klon))
      : {
          id: id,
          judul: "Web Bundle #" + (bdlMyList.length + 1),
          kategori: "Edukasi Interaktif",
          author: me.displayName,
          authorId: me.userId,
          deskripsi: "Materi pembelajaran interaktif",
          pages: Array.of()
        };
    bdlDraft.id = id;
    bdlDraft.author = me.displayName;
    bdlDraft.authorId = me.userId;
    bdlDraft.isPublic = false;
    cs3Pg = 0;
    cs3Sels = Array.of();
    bdlBukaMakerPage();
  };

  // 2. Simpan Draft (Private) atau Publish / Update Public
  window.bdlSimpanPublishMaker = function (publish) {
    if (!bdlDraft) return;
    bdlLoad();
    const me = bdlUser();
    const salinan = JSON.parse(JSON.stringify(bdlDraft));
    salinan.authorId = salinan.authorId || me.userId;
    salinan.author = salinan.author || me.displayName;

    // Jika sedang edit proyek yang sudah Public dan menekan Save Draft, pertahankan status Public-nya
    const sudahPub = bdlPubList.some(x => x.id === salinan.id);
    salinan.isPublic = Boolean(publish || sudahPub);

    // Simpan ke daftar Private milik akun
    const idx = bdlMyList.findIndex(x => x.id === salinan.id);
    if (idx > -1) bdlMyList.splice(idx, 1, salinan);
    else bdlMyList.unshift(salinan);

    // Jika Publish ditekan ATAU proyek memang sudah Public, perbarui versi Public-nya
    if (publish || sudahPub) {
      const pIdx = bdlPubList.findIndex(x => x.id === salinan.id);
      if (pIdx > -1) bdlPubList.splice(pIdx, 1, JSON.parse(JSON.stringify(salinan)));
      else bdlPubList.unshift(JSON.parse(JSON.stringify(salinan)));
    }

    bdlSave();
    alert(
      publish
        ? "🚀 Berhasil di-Publish & Diperbarui ke Public!"
        : sudahPub
        ? "🔄 Perubahan disimpan & versi Public ikut diperbarui!"
        : "💾 Tersimpan di Private Akunku!"
    );
    bdlHidePage("bdl-maker-page");
    hubTab = publish ? "public" : "private";
    bdlBukaPortal();
  };

  // 3. Tampilan Bundle Hub dengan tombol Publish, Update & Kembalikan ke Private
  window.bdlBukaPortal = function () {
    bdlLoad();
    bdlHidePage("bdl-web-home");
    bdlHidePage("bdl-maker-page");
    const me = bdlUser();
    const isDev = typeof window.isDevAccount === "function" && window.isDevAccount();
    const page = bdlGetPage("bdl-portal-page", 9950);
    const wrap = bdlEl("div", "max-width:1000px;margin:0 auto;display:grid;gap:14px;");

    const nav = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#0f172a;border:1px solid #1e293b;padding:14px 16px;border-radius:14px;");
    const brand = bdlEl("div");
    brand.append(
      bdlEl("b", "font-size:17px;color:#38bdf8;display:block;", "BUNDLE HUB & WEB STUDIO"),
      bdlEl("small", "color:#94a3b8;", "Akun aktif: @" + (me.username || "user"))
    );
    const acts = bdlEl("div", "display:flex;gap:6px;flex-wrap:wrap;");
    acts.append(
      bdlBtn("+ Buat Web Bundle", "#10b981;color:#022c22;font-weight:800", () => bdlBuatDraftBaru(null)),
      bdlBtn("Import JSON", "#1e293b", bdlImportJson)
    );
    nav.append(brand, acts);
    wrap.appendChild(nav);

    const tabBar = bdlEl("div", "display:flex;gap:8px;background:#0f172a;padding:6px;border-radius:12px;border:1px solid #1e293b;width:fit-content;");
    tabBar.append(
      bdlBtn("🔒 Private Akunku (" + bdlMyList.length + ")", hubTab === "private" ? "#0284c7;color:#fff;font-weight:800" : "transparent;color:#94a3b8", () => {
        hubTab = "private"; bdlBukaPortal();
      }),
      bdlBtn("🌐 Public Jelajah (" + bdlPubList.length + ")", hubTab === "public" ? "#10b981;color:#022c22;font-weight:800" : "transparent;color:#94a3b8", () => {
        hubTab = "public"; bdlBukaPortal();
      })
    );
    wrap.appendChild(tabBar);

    const daftar = hubTab === "private" ? bdlMyList : bdlPubList;
    if (daftar.length === 0) {
      const kosong = bdlEl("div", "background:#0f172a;border:1px dashed #334155;border-radius:16px;padding:40px 20px;text-align:center;display:grid;gap:8px;justify-items:center;");
      kosong.append(
        bdlEl("b", "font-size:15px;color:#e2e8f0;", hubTab === "private" ? "Belum Ada Web di Akun Ini" : "Belum Ada Web Public"),
        bdlEl("small", "color:#94a3b8;", hubTab === "private" ? "Klik '+ Buat Web Bundle' lalu tekan Simpan Draft (💾)." : "Publish proyek dari tab Private untuk menampilkannya di sini.")
      );
      wrap.appendChild(kosong);
      page.appendChild(wrap);
      return;
    }

    const grid = bdlEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px;");
    daftar.forEach(b => {
      const milik = isDev || hubTab === "private" || b.authorId === me.userId;
      const sudahPub = bdlPubList.some(x => x.id === b.id);
      const card = bdlEl("div", "background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;");
      const top = bdlEl("div", "display:grid;gap:5px;");
      top.append(
        bdlEl("span", "width:fit-content;font-size:10px;font-weight:700;padding:2px 9px;border-radius:999px;background:#1e293b;color:" + (sudahPub ? "#34d399" : "#facc15") + ";", sudahPub ? "🌐 PUBLIC" : "🔒 PRIVATE"),
        bdlEl("h3", "margin:2px 0;font-size:15px;", b.judul),
        bdlEl("small", "color:#94a3b8;", "Oleh " + (b.author || "Creator")),
        bdlEl("p", "margin:0;font-size:12px;color:#cbd5e1;", b.deskripsi || "")
      );

      const rowBtn = bdlEl("div", "display:flex;gap:5px;flex-wrap:wrap;");
      rowBtn.appendChild(bdlBtn("▶ Buka", "#0284c7;flex:1;color:#fff;font-weight:800", () => bdlMasukWebBundle(b.id)));
      if (milik) {
        rowBtn.appendChild(bdlBtn("Edit", "#1e293b", () => bdlEditBundle(b.id)));
        if (!sudahPub) {
          rowBtn.appendChild(bdlBtn("🚀 Publish", "#10b981;color:#022c22;font-weight:800", () => {
            b.isPublic = true;
            bdlPubList.unshift(JSON.parse(JSON.stringify(b)));
            bdlSave();
            bdlBukaPortal();
          }));
        } else {
          rowBtn.appendChild(bdlBtn("🔒 Private-kan", "#f59e0b;color:#090d16;font-weight:800", () => {
            b.isPublic = false;
            bdlPubList = bdlPubList.filter(x => x.id !== b.id);
            const mIdx = bdlMyList.findIndex(x => x.id === b.id);
            if (mIdx > -1) bdlMyList[mIdx].isPublic = false;
            bdlSave();
            bdlBukaPortal();
          }));
        }
      }
      rowBtn.append(
        bdlBtn("Remix", "#1e293b", () => bdlBuatDraftBaru(b)),
        bdlBtn("JSON", "#1e293b", () => bdlExportJson(b.id))
      );
      if (milik) {
        rowBtn.appendChild(bdlBtn("Hapus", "#dc2626;color:#fff", () => {
          if (!confirm("Hapus '" + b.judul + "'?")) return;
          bdlMyList = bdlMyList.filter(x => x.id !== b.id);
          bdlPubList = bdlPubList.filter(x => x.id !== b.id);
          bdlSave();
          bdlBukaPortal();
        }));
      }
      card.append(top, rowBtn);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    page.appendChild(wrap);
  };

  if (document.getElementById("bdl-portal-page")?.style.display !== "none") {
    bdlBukaPortal();
  }
})();
// =========================================================
// FIX UTAMA bundle_studio.js — BAGIAN 1 (PRIVATE & PUBLIC)
// =========================================================
window.BDL_UTAMA_MTK = window.BDL_UTAMA_MTK || { id: "__none__" };

(function () {
  let hubTab = "private";

  window.bdlBuatDraftBaru = function (klon) {
    bdlLoad();
    const me = bdlUser();
    const id = "bdl_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    bdlDraft = klon
      ? JSON.parse(JSON.stringify(klon))
      : {
          id: id,
          judul: "Web Bundle #" + (bdlMyList.length + 1),
          kategori: "Edukasi Interaktif",
          author: me.displayName,
          authorId: me.userId,
          deskripsi: "Materi pembelajaran interaktif",
          pages: Array.of()
        };
    bdlDraft.id = id;
    bdlDraft.author = me.displayName;
    bdlDraft.authorId = me.userId;
    bdlDraft.isPublic = false;
    cs3Pg = 0;
    cs3Sels = Array.of();
    bdlBukaMakerPage();
  };

  window.bdlSimpanPublishMaker = function (publish) {
    if (!bdlDraft) return;
    bdlLoad();
    const me = bdlUser();
    const salinan = JSON.parse(JSON.stringify(bdlDraft));
    salinan.authorId = salinan.authorId || me.userId;
    salinan.author = salinan.author || me.displayName;

    const sudahPub = bdlPubList.some(x => x.id === salinan.id);
    salinan.isPublic = Boolean(publish || sudahPub);

    const idx = bdlMyList.findIndex(x => x.id === salinan.id);
    if (idx > -1) bdlMyList.splice(idx, 1, salinan);
    else bdlMyList.unshift(salinan);

    if (publish || sudahPub) {
      const pIdx = bdlPubList.findIndex(x => x.id === salinan.id);
      if (pIdx > -1) bdlPubList.splice(pIdx, 1, JSON.parse(JSON.stringify(salinan)));
      else bdlPubList.unshift(JSON.parse(JSON.stringify(salinan)));
    }

    bdlSave();
    alert(publish ? "🚀 Berhasil di-Publish ke Public!" : "💾 Tersimpan di Private Akunku!");
    bdlHidePage("bdl-maker-page");
    hubTab = publish ? "public" : "private";
    bdlBukaPortal();
  };

  window.bdlBukaPortal = function () {
    bdlLoad();
    bdlHidePage("bdl-web-home");
    bdlHidePage("bdl-maker-page");
    const me = bdlUser();
    const isDev = typeof window.isDevAccount === "function" && window.isDevAccount();
    const page = bdlGetPage("bdl-portal-page", 9950);
    const wrap = bdlEl("div", "max-width:1000px;margin:0 auto;display:grid;gap:14px;");

    const nav = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#0f172a;border:1px solid #1e293b;padding:14px 16px;border-radius:14px;");
    const brand = bdlEl("div");
    brand.append(
      bdlEl("b", "font-size:17px;color:#38bdf8;display:block;", "BUNDLE HUB & WEB STUDIO"),
      bdlEl("small", "color:#94a3b8;", "Akun aktif: @" + (me.username || "user"))
    );
    const acts = bdlEl("div", "display:flex;gap:6px;flex-wrap:wrap;");
    acts.append(
      bdlBtn("+ Buat Web Bundle", "#10b981;color:#022c22;font-weight:800", () => bdlBuatDraftBaru(null)),
      bdlBtn("Import JSON", "#1e293b", bdlImportJson)
    );
    nav.append(brand, acts);
    wrap.appendChild(nav);

    const tabBar = bdlEl("div", "display:flex;gap:6px;background:#0f172a;padding:5px;border-radius:12px;border:1px solid #1e293b;width:fit-content;");
    tabBar.append(
      bdlBtn("🔒 Private Akunku (" + bdlMyList.length + ")", hubTab === "private" ? "#0284c7;color:#fff;font-weight:800" : "transparent;color:#94a3b8", () => { hubTab = "private"; bdlBukaPortal(); }),
      bdlBtn("🌐 Public Jelajah (" + bdlPubList.length + ")", hubTab === "public" ? "#10b981;color:#022c22;font-weight:800" : "transparent;color:#94a3b8", () => { hubTab = "public"; bdlBukaPortal(); })
    );
    wrap.appendChild(tabBar);

    const daftar = hubTab === "private" ? bdlMyList : bdlPubList;
    if (daftar.length === 0) {
      const kosong = bdlEl("div", "background:#0f172a;border:1px dashed #334155;border-radius:16px;padding:40px 20px;text-align:center;display:grid;gap:8px;justify-items:center;");
      kosong.append(
        bdlEl("b", "font-size:15px;color:#e2e8f0;", hubTab === "private" ? "Belum Ada Web di Akun Ini" : "Belum Ada Web Public"),
        bdlEl("small", "color:#94a3b8;", hubTab === "private" ? "Klik '+ Buat Web Bundle' lalu tekan Simpan Draft (💾)." : "Publish proyek dari tab Private untuk menampilkannya di sini.")
      );
      wrap.appendChild(kosong);
      page.appendChild(wrap);
      return;
    }

    const grid = bdlEl("div", "display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px;");
    daftar.forEach(b => {
      const milik = isDev || hubTab === "private" || b.authorId === me.userId;
      const sudahPub = bdlPubList.some(x => x.id === b.id);
      const card = bdlEl("div", "background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;");
      const top = bdlEl("div", "display:grid;gap:5px;");
      top.append(
        bdlEl("span", "width:fit-content;font-size:10px;font-weight:700;padding:2px 9px;border-radius:999px;background:#1e293b;color:" + (sudahPub ? "#34d399" : "#facc15") + ";", sudahPub ? "🌐 PUBLIC" : "🔒 PRIVATE"),
        bdlEl("h3", "margin:2px 0;font-size:15px;", b.judul),
        bdlEl("small", "color:#94a3b8;", "Oleh " + (b.author || "Creator")),
        bdlEl("p", "margin:0;font-size:12px;color:#cbd5e1;", b.deskripsi || "")
      );

      const rowBtn = bdlEl("div", "display:flex;gap:5px;flex-wrap:wrap;");
      rowBtn.appendChild(bdlBtn("▶ Buka", "#0284c7;flex:1;color:#fff;font-weight:800", () => bdlMasukWebBundle(b.id)));
      if (milik) {
        rowBtn.appendChild(bdlBtn("Edit", "#1e293b", () => bdlEditBundle(b.id)));
        if (!sudahPub) {
          rowBtn.appendChild(bdlBtn("🚀 Publish", "#10b981;color:#022c22;font-weight:800", () => {
            b.isPublic = true; bdlPubList.unshift(JSON.parse(JSON.stringify(b))); bdlSave(); bdlBukaPortal();
          }));
        } else {
          rowBtn.appendChild(bdlBtn("🔒 Private-kan", "#f59e0b;color:#090d16;font-weight:800", () => {
            b.isPublic = false; bdlPubList = bdlPubList.filter(x => x.id !== b.id);
            const mIdx = bdlMyList.findIndex(x => x.id === b.id);
            if (mIdx > -1) bdlMyList[mIdx].isPublic = false;
            bdlSave(); bdlBukaPortal();
          }));
        }
      }
      rowBtn.append(
        bdlBtn("Remix", "#1e293b", () => bdlBuatDraftBaru(b)),
        bdlBtn("JSON", "#1e293b", () => bdlExportJson(b.id))
      );
      if (milik) {
        rowBtn.appendChild(bdlBtn("Hapus", "#dc2626;color:#fff", () => {
          if (!confirm("Hapus '" + b.judul + "'?")) return;
          if (hubTab === "private") { bdlMyList = bdlMyList.filter(x => x.id !== b.id); bdlPubList = bdlPubList.filter(x => x.id !== b.id); }
          else { bdlPubList = bdlPubList.filter(x => x.id !== b.id); }
          bdlSave(); bdlBukaPortal();
        }));
      }
      card.append(top, rowBtn);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    page.appendChild(wrap);
  };
})();
// =========================================================
// FIX UTAMA bundle_studio.js — BAGIAN 2 (AI, ISIAN & EXIT X)
// =========================================================
(function () {
  const hostAI = ["https:/", "gen.pollinations.ai", "text"].join("/");

  const playerLama = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playerLama(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    if (!view) return;

    let btnExit = document.getElementById("wb-exit-hub-btn");
    if (!btnExit) {
      btnExit = document.createElement("button");
      btnExit.id = "wb-exit-hub-btn";
      btnExit.type = "button";
      btnExit.textContent = "✕";
      btnExit.title = "Keluar ke Menu Utama";
      btnExit.style.cssText = "position:fixed;top:12px;right:14px;z-index:9999;width:32px;height:32px;border-radius:50%;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.8);backdrop-filter:blur(6px);color:#f8fafc;font-size:14px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;";
      btnExit.onclick = () => bdlBukaPortal();
    }
    view.appendChild(btnExit);

    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    const stage = view.firstElementChild?.firstElementChild;
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;

    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom) return;

      if (el.jenis === "isian") {
        dom.style.cssText += "display:flex;flex-direction:column;justify-content:center;gap:6px;";
        dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "font-size:13px;", el.teks));
        const row = bdlEl("div", "display:flex;gap:5px;width:100%;");
        const inp = document.createElement("input");
        inp.type = "text"; inp.placeholder = "Ketik jawaban...";
        inp.style.cssText = "flex:1;min-width:0;padding:6px 8px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:12px;";
        const fb = bdlEl("small", "font-weight:700;min-height:14px;", "");
        const cek = () => {
          const jwb = inp.value.trim().toLowerCase();
          const knc = String(el.teks2 || "").trim().toLowerCase();
          if (!jwb) return;
          const ok = jwb === knc;
          fb.style.color = ok ? "#4ade80" : "#f87171";
          fb.textContent = ok ? "✅ Jawaban Benar!" : "❌ Belum tepat, coba lagi.";
          if (ok && el.script) {
            try { new Function("bukaHalaman", "keHub", "notif", el.script)(t => wbRenderWebPlayer(bundleObj, t), bdlBukaPortal, m => alert(m)); } catch (e) {}
          }
        };
        inp.onkeydown = e => { if (e.key === "Enter") cek(); };
        row.append(inp, bdlBtn("Cek", "#10b981;color:#022c22;font-weight:800;padding:6px 10px;border-radius:6px", cek));
        dom.append(row, fb);
      }

      if (el.jenis === "ai") {
        dom.style.cssText += "display:grid;grid-template-rows:auto 1fr auto;gap:6px;";
        dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "color:#c084fc;font-size:13px;", "🤖 " + el.teks));
        const out = bdlEl("div", "font-size:12px;color:#e2e8f0;background:#090d16;padding:8px;border-radius:8px;overflow-y:auto;line-height:1.45;", "Halo! Tanyakan apa saja di bawah ini.");
        const row = bdlEl("div", "display:flex;gap:5px;");
        const inp = document.createElement("input");
        inp.type = "text"; inp.placeholder = "Tanya AI...";
        inp.style.cssText = "flex:1;min-width:0;padding:6px 8px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:12px;";
        const kirim = async () => {
          const q = inp.value.trim();
          if (!q) return;
          inp.value = ""; out.style.color = "#94a3b8"; out.textContent = "⏳ AI sedang menjawab...";
          try {
            const res = await fetch(hostAI + "/" + encodeURIComponent((el.script || "Jawab singkat, ramah, dan jelas.") + "\nTanya: " + q));
            if (res.ok) { out.style.color = "#86efac"; out.textContent = (await res.text()).trim() || "Coba tanya lagi ya."; return; }
          } catch (e) {}
          out.style.color = "#fde68a";
          out.textContent = "💡 (Offline) Periksa kembali catatan di halaman ini untuk menjawab: " + q;
        };
        inp.onkeydown = e => { if (e.key === "Enter") kirim(); };
        row.append(inp, bdlBtn("Kirim", "#9333ea;color:#fff;font-weight:700;padding:6px 10px;border-radius:6px", kirim));
        dom.append(row, out);
      }
    });
  };

  setTimeout(() => {
    if (document.getElementById("bdl-portal-page")?.style.display !== "none") {
      bdlBukaPortal();
    }
  }, 60);
})();
// =========================================================
// EKSPANSI 1: KURIKULUM (LEVEL LOCK, XP, NYAWA) & SERTIFIKAT
// =========================================================
(function () {
  window.cs3Game = {
    xp: Number(localStorage.getItem("CS3_XP") || 0),
    nyawa: 5,
    unlocked: JSON.parse(localStorage.getItem("CS3_UNLOCK") || "{}")
  };

  window.cs3SimpanGame = () => {
    localStorage.setItem("CS3_XP", cs3Game.xp);
    localStorage.setItem("CS3_UNLOCK", JSON.stringify(cs3Game.unlocked));
  };

  window.cs3BukaSertifikat = (judulBundle) => {
    const nama = bdlUser().displayName || "Siswa Hebat";
    const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    const pop = bdlEl("div", "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:16px;");
    const card = bdlEl("div", "background:linear-gradient(135deg,#0f172a,#1e293b);border:3px solid #facc15;border-radius:18px;padding:28px;max-width:480px;width:100%;text-align:center;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.8);display:grid;gap:10px;");
    card.innerHTML = `
      <div style="font-size:38px">🎓</div>
      <div style="font-size:11px;letter-spacing:2px;color:#facc15;font-weight:800">SERTIFIKAT KELULUSAN</div>
      <div style="font-size:12px;color:#94a3b8">Diberikan dengan bangga kepada:</div>
      <div style="font-size:24px;font-weight:800;color:#38bdf8;border-bottom:1px dashed #334155;padding-bottom:6px">${nama}</div>
      <div style="font-size:12.5px;color:#cbd5e1">Telah menyelesaikan seluruh tahapan pembelajaran pada modul:<br><b style="color:#4ade80;font-size:15px">"${judulBundle}"</b></div>
      <div style="font-size:11px;color:#64748b;margin-top:4px">Total XP: ${cs3Game.xp} XP • ${tgl}</div>
    `;
    card.appendChild(bdlBtn("Tutup Sertifikat", "#facc15;color:#090d16;font-weight:800;margin-top:8px", () => pop.remove()));
    pop.appendChild(card);
    document.body.appendChild(pop);
  };

  // Tambahkan tombol aset "🎓 Sertifikat" & "🔒 Kunci Bab" di Panel Kiri Studio
  const leftLama = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftLama(work, t, curPg);
    if (cs3LTab !== "aset") return;
    const g = work.querySelector("div > div:nth-child(2)");
    if (!g) return;

    const add = (ico, lbl, cfg) => g.appendChild(bdlBtn(ico + " " + lbl, "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #334155;", () => {
      cs3Hist();
      const el = cs3El(cfg);
      el.z = curPg.elemen.length + 1;
      curPg.elemen.push(el);
      cs3Sels = Array.of(el.id);
      bdlBukaMakerPage();
    }));

    add("🎓", "Sertifikat", { jenis: "sertifikat", teks: "🎓 Klaim Sertifikat", w: 200, h: 44, bold: true, align: "center", bg: "#f59e0b", warna: "#090d16" });
    add("🔗", "Jodohkan", { jenis: "jodoh", teks: "Kubus=6 Sisi,Segitiga=3 Sisi,Lingkaran=1 Sisi", w: 340, h: 175, borderW: 1 });
    add("📊", "Tabel/Grafik", { jenis: "grafik", teks: "Tahap 1:70,Tahap 2:85,Tahap 3:100", w: 320, h: 165, borderW: 1 });
  };
})();
// =========================================================
// EKSPANSI 2: SEARCH BAR, KATEGORI & RATING DI BUNDLE HUB
// =========================================================
(function () {
  let hubCari = "";
  let hubKat = "Semua";
  const portalLama = window.bdlBukaPortal;

  window.bdlBukaPortal = function () {
    portalLama();
    const page = document.getElementById("bdl-portal-page");
    const wrap = page?.firstElementChild;
    if (!wrap || wrap.children.length < 2) return;

    // Sisipkan Bar Pencarian & Kategori di bawah Tab Private/Public
    const barCari = bdlEl("div", "display:flex;gap:6px;flex-wrap:wrap;align-items:center;");
    const inp = document.createElement("input");
    inp.type = "text"; inp.value = hubCari; inp.placeholder = "🔍 Cari judul atau pembuat...";
    inp.style.cssText = "flex:1;min-width:180px;padding:7px 11px;border-radius:9px;background:#0f172a;color:#fff;border:1px solid #334155;font-size:12px;";

    const sKat = document.createElement("select");
    sKat.style.cssText = "padding:7px 10px;border-radius:9px;background:#0f172a;color:#38bdf8;border:1px solid #334155;font-size:12px;font-weight:700;";
    Array.of("Semua", "Koding", "Matematika", "Sains", "Bahasa", "Edukasi Interaktif").forEach(k => sKat.appendChild(new Option("Kategori: " + k, k, false, hubKat === k)));

    const filterKartu = () => {
      hubCari = inp.value;
      hubKat = sKat.value;
      const grid = wrap.lastElementChild;
      if (!grid) return;
      Array.from(grid.children).forEach(card => {
        const txt = card.textContent.toLowerCase();
        const cocokTeks = !hubCari.trim() || txt.includes(hubCari.trim().toLowerCase());
        const cocokKat = hubKat === "Semua" || txt.includes(hubKat.toLowerCase());
        card.style.display = cocokTeks && cocokKat ? "flex" : "none";
      });
    };

    inp.oninput = filterKartu;
    sKat.onchange = filterKartu;
    barCari.append(inp, sKat);
    wrap.insertBefore(barCari, wrap.children[2]);

    // Tambahkan Tombol Rating Bintang (⭐) di setiap kartu
    const grid = wrap.lastElementChild;
    if (grid && grid.children.length > 0 && grid.firstElementChild.tagName === "DIV") {
      Array.from(grid.children).forEach(card => {
        const judul = card.querySelector("h3")?.textContent || "web";
        const keyRate = "CS3_RATE_" + judul;
        const skor = Number(localStorage.getItem(keyRate) || 5);
        const rowBtn = card.lastElementChild;
        if (!rowBtn) return;
        const bStar = bdlBtn("⭐ " + skor + ".0", "#1e293b;color:#facc15;font-size:11px;padding:5px 8px", () => {
          const baru = skor >= 5 ? 4 : 5;
          localStorage.setItem(keyRate, baru);
          bStar.textContent = "⭐ " + baru + ".0";
        });
        rowBtn.appendChild(bStar);
      });
    }
    filterKartu();
  };
})();
// =========================================================
// EKSPANSI 3: HUD NYAWA/XP, JODOHKAN, GRAFIK & LEVEL LOCK
// =========================================================
(function () {
  const playerLama = window.wbRenderWebPlayer;

  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    const pages = bundleObj.pages || Array.of();
    const idxPg = typeof pageIdOrNum === "number" ? pageIdOrNum - 1 : pages.findIndex(p => p.id === pageIdOrNum);
    const keyLock = bundleObj.id + "_pg_" + Math.max(0, idxPg);

    // Cek Level Lock (Halaman 1 selalu terbuka, halaman berikutnya terbuka setelah lulus tahap sebelumnya)
    if (idxPg > 0 && !cs3Game.unlocked[keyLock]) {
      const bukaPaksa = confirm("🔒 Tahap " + (idxPg + 1) + " masih terkunci!\nSelesaikan kuis/tantangan di tahap sebelumnya, atau klik OK untuk membuka sekarang.");
      if (!bukaPaksa) return;
      cs3Game.unlocked[keyLock] = true;
      cs3SimpanGame();
    }

    playerLama(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    if (!view) return;

    // HUD Gamifikasi (Nyawa ❤️, XP & Peta Tahapan) di Pojok Kiri Atas
    let hud = document.getElementById("cs3-game-hud");
    if (!hud) {
      hud = bdlEl("div", "position:fixed;top:12px;left:14px;z-index:9998;display:flex;gap:8px;align-items:center;background:rgba(15,23,42,.85);backdrop-filter:blur(6px);border:1px solid #334155;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:800;");
      hud.id = "cs3-game-hud";
    }
    hud.innerHTML = `<span style="color:#f43f5e">❤️ ${cs3Game.nyawa}</span><span style="color:#facc15">⚡ ${cs3Game.xp} XP</span><span style="color:#38bdf8">Tahap ${Math.max(1, idxPg + 1)}/${pages.length}</span>`;
    view.appendChild(hud);

    const curPg = pages.at(Math.max(0, idxPg));
    const stage = view.firstElementChild?.firstElementChild;
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let iDom = 0;

    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[iDom++];
      if (!dom) return;

      // 1. Tombol Sertifikat Kelulusan (🎓)
      if (el.jenis === "sertifikat") {
        dom.style.cursor = "pointer";
        dom.onclick = () => cs3BukaSertifikat(bundleObj.judul || "Pembelajaran Interaktif");
      }

      // 2. Game Menjodohkan (🔗) Format teks: "Soal1=Jawab1,Soal2=Jawab2"
      if (el.jenis === "jodoh") {
        dom.style.cssText += "display:grid;gap:6px;align-content:start;overflow-y:auto;";
        dom.innerHTML = "";
        const pairs = String(el.teks || "").split(",").map(s => s.split("=")).filter(a => a.length === 2);
        let pilihKiri = null;
        let benarCount = 0;
        const info = bdlEl("small", "color:#38bdf8;font-weight:700;", "🔗 Klik pasangan kiri lalu kanan:");
        dom.appendChild(info);

        const cols = bdlEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:6px;");
        const cL = bdlEl("div", "display:grid;gap:4px;");
        const cR = bdlEl("div", "display:grid;gap:4px;");

        pairs.forEach(([kiri, kanan]) => {
          const bL = bdlBtn(kiri.trim(), "#0f172a;border:1px solid #334155;font-size:11.5px;padding:6px", () => {
            pilihKiri = { val: kanan.trim(), btn: bL };
            bL.style.borderColor = "#facc15";
          });
          cL.appendChild(bL);
        });

        pairs.slice().sort(() => Math.random() - 0.5).forEach(([, kanan]) => {
          const bR = bdlBtn(kanan.trim(), "#0f172a;border:1px solid #334155;font-size:11.5px;padding:6px", () => {
            if (!pilihKiri) return;
            if (pilihKiri.val === kanan.trim()) {
              pilihKiri.btn.style.background = "#065f46"; bR.style.background = "#065f46";
              pilihKiri.btn.disabled = true; bR.disabled = true;
              pilihKiri = null; benarCount++;
              cs3Game.xp += 10; cs3SimpanGame();
              hud.innerHTML = `<span style="color:#f43f5e">❤️ ${cs3Game.nyawa}</span><span style="color:#facc15">⚡ ${cs3Game.xp} XP</span><span style="color:#38bdf8">Tahap ${idxPg + 1}/${pages.length}</span>`;
              if (benarCount === pairs.length) {
                info.style.color = "#4ade80"; info.textContent = "✅ Semua cocok! +XP & Tahap berikutnya terbuka!";
                cs3Game.unlocked[bundleObj.id + "_pg_" + (idxPg + 1)] = true;
                cs3SimpanGame();
              }
            } else {
              cs3Game.nyawa = Math.max(0, cs3Game.nyawa - 1);
              info.style.color = "#f87171"; info.textContent = "❌ Salah pasangan! Nyawa berkurang.";
              pilihKiri.btn.style.borderColor = "#334155"; pilihKiri = null;
            }
          });
          cR.appendChild(bR);
        });
        cols.append(cL, cR);
        dom.appendChild(cols);
      }

      // 3. Grafik Batang Data (📊) Format teks: "Label1:80,Label2:95"
      if (el.jenis === "grafik") {
        dom.style.cssText += "display:grid;gap:6px;align-content:center;";
        dom.innerHTML = "";
        String(el.teks || "").split(",").forEach(item => {
          const [lbl, valStr] = item.split(":");
          const val = Math.min(100, Math.max(0, Number(valStr) || 0));
          const row = bdlEl("div", "display:grid;gap:2px;font-size:11px;");
          row.appendChild(bdlEl("div", "display:flex;justify-content:space-between;", `${(lbl || "").trim()} (${val}%)`));
          const barBg = bdlEl("div", "height:9px;background:#090d16;border-radius:99px;overflow:hidden;");
          barBg.appendChild(bdlEl("div", "width:" + val + "%;height:100%;background:linear-gradient(90deg,#0284c7,#10b981);"));
          row.appendChild(barBg);
          dom.appendChild(row);
        });
      }
    });
  };
})();
// =========================================================
// FIX JALUR API AI (TEMPEL PALING BAWAH bundle_studio.js)
// =========================================================
(function () {
  const aiGratis = ["https:/", "text.pollinations.ai"].join("/");

  async function panggilAI(promptTeks) {
    const res = await fetch(aiGratis + "/" + encodeURIComponent(promptTeks), {
      method: "GET",
      cache: "no-store"
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return (await res.text()).trim();
  }

  // 1. Perbaiki tombol AI Buat Halaman (✨) di Studio
  window.cs3AiPage = async function (curPg) {
    const q = prompt("Ketik topik pelajaran yang ingin dibuatkan AI:");
    if (!q) return;
    if (typeof cs3Hist === "function") cs3Hist();

    const instruksi = `Buatkan materi belajar singkat bahasa Indonesia tentang "${q}" dalam format JSON murni tanpa markdown: {"j":"Judul","m":"Penjelasan singkat 2 kalimat","t":"Pertanyaan kuis","o":["Pilihan A","Pilihan B","Pilihan C","Pilihan D"],"b":0}`;

    try {
      const hasil = await panggilAI(instruksi);
      const cocok = hasil.match(/\{[\s\S]*\}/);
      const d = cocok ? JSON.parse(cocok[0]) : null;

      if (d && d.j) {
        curPg.nama = q.slice(0, 15);
        curPg.elemen = Array.of(
          cs3El({ jenis: "judul", x: 40, y: 25, w: 520, h: 46, teks: d.j, ukuran: 22, bold: true, warna: "#38bdf8", bg: "transparent" }),
          cs3El({ jenis: "teks", x: 40, y: 80, w: 520, h: 90, teks: d.m || "Materi pembelajaran.", borderW: 1 }),
          cs3El({ jenis: "kuis", x: 40, y: 185, w: 520, h: 205, teks: d.t || "Kuis pemahaman?", opsi: d.o || Array.of("A", "B", "C", "D"), benar: Number(d.b) || 0, borderW: 1 })
        );
        bdlBukaMakerPage();
        return;
      }
    } catch (e) {}

    // Cadangan instan jika server AI sedang antre penuh
    curPg.nama = q.slice(0, 15);
    curPg.elemen = Array.of(
      cs3El({ jenis: "judul", x: 40, y: 25, w: 520, h: 46, teks: "Materi: " + q, ukuran: 22, bold: true, warna: "#38bdf8", bg: "transparent" }),
      cs3El({ jenis: "teks", x: 40, y: 80, w: 520, h: 90, teks: "Silakan pelajari konsep dasar mengenai " + q + " berikut ini sebelum mengerjakan kuis.", borderW: 1 }),
      cs3El({ jenis: "kuis", x: 40, y: 185, w: 520, h: 205, teks: "Apa fokus utama dari materi " + q + "?", opsi: Array.of("Konsep & Penerapan Dasar", "Tidak berkaitan", "Hanya teori kosong", "Semua salah"), benar: 0, borderW: 1 })
    );
    bdlBukaMakerPage();
  };

  // 2. Perbaiki kotak AI Chat (🤖) di Web Player
  const playerAsal = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playerAsal(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    const stage = view?.firstElementChild?.firstElementChild;
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;

    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom || el.jenis !== "ai") return;

      const inp = dom.querySelector("input");
      const btn = dom.querySelector("button");
      const out = dom.children[1];
      if (!inp || !btn || !out) return;

      const kirimBaru = async () => {
        const q = inp.value.trim();
        if (!q) return;
        inp.value = "";
        out.style.color = "#94a3b8";
        out.textContent = "⏳ AI sedang mengetik jawaban...";
        try {
          const jwb = await panggilAI((el.script || "Jawab singkat dan jelas dalam bahasa Indonesia.") + "\nPertanyaan: " + q);
          out.style.color = "#86efac";
          out.textContent = jwb || "Maaf, coba ulangi pertanyaannya.";
        } catch (e) {
          out.style.color = "#f87171";
          out.textContent = "⚠️ Server AI sedang sibuk, klik Kirim sekali lagi.";
        }
      };

      btn.onclick = kirimBaru;
      inp.onkeydown = e => { if (e.key === "Enter") kirimBaru(); };
    });
  };
})();
// =========================================================
// EKSPANSI 4A: VISUAL NODE TOOL (EDITOR ALGORITMA DI STUDIO)
// =========================================================
(function () {
  window.cs3BukaNodeEditor = function (t) {
    if (!Array.isArray(t.nodes)) {
      t.nodes = (t.pages || Array.of()).map((p, i) => ({
        id: "nd_" + p.id, pageId: p.id,
        label: (i === 0 ? "🚀 AWAL: " : i === t.pages.length - 1 ? "🏁 AKHIR: " : "📄 ") + p.nama,
        x: 50 + (i % 3) * 250, y: 70 + Math.floor(i / 3) * 165,
        nextOk: t.pages[i + 1] ? "nd_" + t.pages[i + 1].id : "", nextFail: "", script: ""
      }));
    }

    let modal = document.getElementById("cs3-node-modal");
    if (!modal) {
      modal = bdlEl("div", "position:fixed;inset:0;z-index:99995;background:#050811;color:#f8fafc;display:grid;grid-template-rows:auto 1fr;font-family:system-ui;");
      modal.id = "cs3-node-modal";
      document.body.appendChild(modal);
    }
    modal.style.display = "grid";
    let selNodeId = t.nodes[0]?.id || null;

    function renderNode() {
      modal.innerHTML = "";
      const top = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#0f172a;border-bottom:1px solid #1e293b;gap:8px;");
      const gBtn = bdlEl("div", "display:flex;gap:6px;");
      gBtn.append(
        bdlBtn("+ Node Logika", "#10b981;color:#022c22;font-weight:800", () => {
          const id = "nd_" + Date.now();
          t.nodes.push({ id, pageId: "", label: "⚡ Node Skrip", x: 120, y: 120, nextOk: "", nextFail: "", script: "tambahXP(20);" });
          selNodeId = id; renderNode();
        }),
        bdlBtn("Tutup", "#0284c7;color:#fff;font-weight:800", () => { modal.style.display = "none"; })
      );
      top.append(bdlEl("b", "color:#38bdf8;font-size:13.5px;", "🕸️ VISUAL NODE TOOL — Algoritma & Custom Script"), gBtn);

      const body = bdlEl("div", "display:grid;grid-template-columns:1fr 270px;overflow:hidden;");
      const area = bdlEl("div", "position:relative;overflow:auto;background-image:radial-gradient(rgba(56,189,248,.2) 1px,transparent 1px);background-size:20px 20px;");
      const svg = document.createElementNS("http://w3.org", "svg");
      svg.setAttribute("style", "position:absolute;inset:0;width:1800px;height:1400px;pointer-events:none;");

      const gambarKabel = () => {
        svg.innerHTML = "";
        t.nodes.forEach(n => {
          Array.of({ id: n.nextOk, c: "#10b981", oy: 26 }, { id: n.nextFail, c: "#f43f5e", oy: 50 }).forEach(cn => {
            const dst = t.nodes.find(x => x.id === cn.id);
            if (!dst) return;
            const x1 = n.x + 180, y1 = n.y + cn.oy, x2 = dst.x, y2 = dst.y + 32;
            const p = document.createElementNS("http://w3.org", "path");
            p.setAttribute("d", `M ${x1} ${y1} C ${x1 + 50} ${y1}, ${x2 - 50} ${y2}, ${x2} ${y2}`);
            p.setAttribute("stroke", cn.c); p.setAttribute("stroke-width", "2.5"); p.setAttribute("fill", "none");
            svg.appendChild(p);
          });
        });
      };
      gambarKabel();
      area.appendChild(svg);

      t.nodes.forEach(n => {
        const card = bdlEl("div", `position:absolute;left:${n.x}px;top:${n.y}px;width:180px;background:#0f172a;border:2px solid ${n.id === selNodeId ? "#facc15" : "#334155"};border-radius:10px;padding:8px;cursor:move;user-select:none;font-size:11px;`);
        const pgN = t.pages.find(p => p.id === n.pageId)?.nama || "Skrip Saja";
        card.innerHTML = `<b style="color:#38bdf8;display:block">${n.label}</b><span style="color:#94a3b8">Hal: ${pgN}</span><div style="color:#4ade80;margin-top:3px">✔ ${t.nodes.find(x => x.id === n.nextOk)?.label || "Selesai"}</div>`;
        card.onpointerdown = e => {
          e.stopPropagation();
          if (selNodeId !== n.id) { selNodeId = n.id; renderNode(); return; }
          const sx = e.clientX, sy = e.clientY, ox = n.x, oy = n.y;
          const mv = ev => { n.x = Math.max(10, ox + ev.clientX - sx); n.y = Math.max(10, oy + ev.clientY - sy); card.style.left = n.x + "px"; card.style.top = n.y + "px"; gambarKabel(); };
          const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
          addEventListener("pointermove", mv); addEventListener("pointerup", up);
        };
        area.appendChild(card);
      });

      const side = bdlEl("div", "background:#0f172a;border-left:1px solid #1e293b;padding:10px;display:grid;gap:6px;align-content:start;overflow-y:auto;font-size:11.5px;");
      const cur = t.nodes.find(x => x.id === selNodeId);
      if (cur) {
        const iLbl = document.createElement("input"); iLbl.value = cur.label; iLbl.style.cssText = "padding:5px;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;";
        iLbl.oninput = () => { cur.label = iLbl.value; };

        const sPg = document.createElement("select"); sPg.style.cssText = "padding:5px;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;";
        sPg.appendChild(new Option("-- Tanpa Halaman --", "", false, !cur.pageId));
        t.pages.forEach(p => sPg.appendChild(new Option("Hal: " + p.nama, p.id, false, cur.pageId === p.id)));
        sPg.onchange = () => { cur.pageId = sPg.value; renderNode(); };

        const sOk = document.createElement("select"); sOk.style.cssText = "padding:5px;background:#1e293b;color:#4ade80;border:1px solid #334155;border-radius:6px;";
        sOk.appendChild(new Option("✔ Sukses -> Selesai", "", false, !cur.nextOk));
        t.nodes.filter(x => x.id !== cur.id).forEach(x => sOk.appendChild(new Option("✔ Ke: " + x.label, x.id, false, cur.nextOk === x.id)));
        sOk.onchange = () => { cur.nextOk = sOk.value; renderNode(); };

        const sFail = document.createElement("select"); sFail.style.cssText = "padding:5px;background:#1e293b;color:#f87171;border:1px solid #334155;border-radius:6px;";
        sFail.appendChild(new Option("✖ Salah -> Tetap", "", false, !cur.nextFail));
        t.nodes.filter(x => x.id !== cur.id).forEach(x => sFail.appendChild(new Option("✖ Ke: " + x.label, x.id, false, cur.nextFail === x.id)));
        sFail.onchange = () => { cur.nextFail = sFail.value; renderNode(); };

        const ta = document.createElement("textarea"); ta.rows = 4; ta.value = cur.script || ""; ta.placeholder = "tambahXP(25); bunyi(880);";
        ta.style.cssText = "padding:5px;background:#060913;color:#4ade80;border:1px solid #334155;border-radius:6px;font-family:monospace;";
        ta.oninput = () => { cur.script = ta.value; };

        side.append(bdlEl("b", "color:#facc15;", "EDIT NODE"), iLbl, sPg, sOk, sFail, bdlEl("small", "", "Script Node:"), ta,
          bdlBtn("Refresh Kabel", "#0284c7", renderNode),
          bdlBtn("Hapus Node", "#dc2626", () => { t.nodes = t.nodes.filter(x => x.id !== cur.id); selNodeId = t.nodes[0]?.id || null; renderNode(); })
        );
      }
      body.append(area, side); modal.append(top, body);
    }
    renderNode();
  };

  const makerLama = window.bdlBukaMakerPage;
  window.bdlBukaMakerPage = function () {
    makerLama();
    const gL = document.getElementById("bdl-maker-page")?.querySelector("div > div > div");
    if (gL && !document.getElementById("btn-node-tool")) {
      const b = bdlBtn("🕸️ Alur Node", "#7c3aed;color:#fff;font-weight:800;padding:5px 9px;font-size:11px;border-radius:7px", () => cs3BukaNodeEditor(bdlDraft));
      b.id = "btn-node-tool"; gL.appendChild(b);
    }
  };
})();
// =========================================================
// EKSPANSI 4B: DUOLINGO PROGRESS, KAHOOT 4 WARNA & NODE RUNNER
// =========================================================
(function () {
  const playerLama = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playerLama(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const pages = bundleObj.pages || Array.of();
    const idxPg = typeof pageIdOrNum === "number" ? pageIdOrNum - 1 : Math.max(0, pages.findIndex(p => p.id === pageIdOrNum));
    const curPg = pages[idxPg];
    if (!view || !curPg) return;

    // 1. Progress Bar Duolingo di Atas
    let pBar = document.getElementById("cs3-duo-progress");
    if (!pBar) {
      pBar = bdlEl("div", "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:9997;width:min(380px,42vw);height:11px;background:#1e293b;border-radius:999px;overflow:hidden;border:1px solid #334155;");
      pBar.id = "cs3-duo-progress";
      pBar.appendChild(bdlEl("div", "height:100%;background:linear-gradient(90deg,#22c55e,#4ade80);transition:width .35s ease;"));
    }
    pBar.firstElementChild.style.width = Math.round(((idxPg + 1) / Math.max(1, pages.length)) * 100) + "%";
    view.appendChild(pBar);

    // 2. Fungsi Eksekusi Alur Node (Sukses / Gagal)
    const aktifNode = (bundleObj.nodes || Array.of()).find(n => n.pageId === curPg.id);
    const jalanNode = isOk => {
      if (!aktifNode) return;
      const nextNode = (bundleObj.nodes || Array.of()).find(n => n.id === (isOk ? aktifNode.nextOk : aktifNode.nextFail));
      if (!nextNode) return;
      if (nextNode.script) {
        try { new Function("bukaHalaman", "keHub", "notif", "tambahXP", nextNode.script)(t => wbRenderWebPlayer(bundleObj, t), bdlBukaPortal, m => alert(m), p => { cs3Game.xp += (p || 10); cs3SimpanGame(); }); } catch (e) {}
      }
      if (nextNode.pageId) {
        const nIdx = pages.findIndex(p => p.id === nextNode.pageId);
        if (nIdx > -1) cs3Game.unlocked[bundleObj.id + "_pg_" + nIdx] = true;
        cs3SimpanGame();
        wbRenderWebPlayer(bundleObj, nextNode.pageId);
      }
    };

    // 3. Kuis Gaya Kahoot (4 Tombol Warna + Bonus Skor Kecepatan)
    const stage = view.firstElementChild?.firstElementChild;
    if (!stage) return;
    const tMulai = Date.now();
    const warnaK = Array.of("#e11d48", "#0284c7", "#d97706", "#16a34a");
    const ikonK = Array.of("▲ ", "◆ ", "● ", "■ ");
    const doms = Array.from(stage.children);
    let iDom = 0;

    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[iDom++];
      if (!dom || el.jenis !== "kuis") return;

      dom.style.cssText += "display:grid;gap:6px;align-content:start;";
      dom.innerHTML = "";
      dom.appendChild(bdlEl("b", "font-size:13.5px;", el.teks));

      const grid = bdlEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:6px;");
      const fb = bdlEl("small", "font-weight:800;", "");

      (el.opsi || Array.of()).forEach((op, oi) => {
        grid.appendChild(bdlBtn(ikonK[oi % 4] + op, `${warnaK[oi % 4]};color:#fff;font-weight:800;text-align:left;padding:8px 10px;border-radius:8px;font-size:12px;`, () => {
          if (oi === Number(el.benar)) {
            const bonus = Math.max(10, 50 - Math.floor((Date.now() - tMulai) / 1000) * 2);
            cs3Game.xp += bonus;
            cs3Game.unlocked[bundleObj.id + "_pg_" + (idxPg + 1)] = true;
            cs3SimpanGame();
            fb.style.color = "#4ade80";
            fb.textContent = `✅ Benar! +${bonus} XP (Skor Kecepatan)`;
            setTimeout(() => jalanNode(true), 700);
          } else {
            cs3Game.nyawa = Math.max(0, cs3Game.nyawa - 1);
            fb.style.color = "#f87171";
            fb.textContent = "❌ Salah! Nyawa berkurang.";
            if (aktifNode?.nextFail) setTimeout(() => jalanNode(false), 700);
          }
        }));
      });
      dom.append(grid, fb);
    });
  };
})();
// =========================================================
// CLOUD SHORT LINK FINAL (SIAP PAKAI - AUTO UPDATE - LOCKED)
// =========================================================
(function () {
  const SB_URL = "https://" + "buqxgefldkjkjxtmlzxp" + ".supabase.co";
  const SB_KEY = "sb_publishable_33cL9Tx9PhQATpU6Zm8_Rw_jzO2025M";

  const getParamId = () => new URLSearchParams(location.search).get("id");
  const isSharedVisitor = () => Boolean(getParamId());

  // 1. Simpan / Update Bundle ke Cloud Supabase
  async function simpanKeCloud(bundleObj) {
    const res = await fetch(`${SB_URL}/rest/v1/bundles`, {
      method: "POST",
      headers: {
        "apikey": SB_KEY,
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates"
      },
      body: JSON.stringify({ id: bundleObj.id, data: bundleObj, updated_at: new Date().toISOString() })
    });
    if (!res.ok) throw new Error("Gagal simpan ke Cloud (" + res.status + ")");
  }

  // 2. Ambil Bundle dari Cloud berdasarkan ID
  async function ambilDariCloud(id) {
    const res = await fetch(`${SB_URL}/rest/v1/bundles?id=eq.${encodeURIComponent(id)}&select=data`, {
      headers: { "apikey": SB_KEY }
    });
    if (!res.ok) throw new Error("Gagal memuat bundle (" + res.status + ")");
    const rows = await res.json();
    return rows[0]?.data || null;
  }

  // 3. Buat Link Pendek & Munculkan Kotak Salin Link
  window.bdlShareLink = async function (id) {
    bdlLoad();
    const b = bdlAll().find(x => x.id === id);
    if (!b) return;

    let pubUrl = localStorage.getItem("FAZMATH_SITE_URL") || "";
    if (location.protocol === "file:" && !pubUrl) {
      const contohUrl = "https://" + "username.github.io/fazmath/indexo.html";
      const inp = prompt("Masukkan link website GitHub Pages kamu sekali saja\n(Contoh: " + contohUrl + "):");
      if (inp && inp.startsWith("http")) {
        pubUrl = inp.trim();
        localStorage.setItem("FAZMATH_SITE_URL", pubUrl);
      }
    }

    try {
      await simpanKeCloud(b);
      const baseUrl = (location.protocol === "file:" && pubUrl)
        ? pubUrl
        : (location.origin + location.pathname);
      const shortUrl = `${baseUrl}?id=${encodeURIComponent(b.id)}`;

      const pop = bdlEl("div", "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui;");
      const card = bdlEl("div", "background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:18px;max-width:440px;width:100%;color:#fff;display:grid;gap:10px;");
      const inLink = document.createElement("input");
      inLink.readOnly = true;
      inLink.value = shortUrl;
      inLink.style.cssText = "width:100%;padding:9px;border-radius:8px;background:#060913;color:#4ade80;border:1px solid #334155;font-size:12px;box-sizing:border-box;";
      inLink.onclick = () => inLink.select();

      const btnCopy = bdlBtn("📋 Salin Link", "#10b981;color:#022c22;font-weight:800;flex:1", async () => {
        inLink.select();
        try { await navigator.clipboard.writeText(shortUrl); } catch (e) { document.execCommand("copy"); }
        btnCopy.textContent = "✅ Tersalin!";
      });

      const row = bdlEl("div", "display:flex;gap:6px;");
      row.append(btnCopy, bdlBtn("Tutup", "#334155", () => pop.remove()));

      card.append(
        bdlEl("b", "font-size:15px;color:#38bdf8;", "🔗 Link Siap Dibagikan!"),
        bdlEl("small", "color:#94a3b8;", "Klik tombol Salin Link di bawah lalu kirim ke WhatsApp:"),
        inLink,
        row
      );
      pop.appendChild(card);
      document.body.appendChild(pop);
      inLink.select();
    } catch (e) {
      alert("Error Share Link: " + e.message);
    }
  };

  // 4. Auto-Update ke Cloud tiap kali kamu tekan Save / Publish
  const saveOrigin = window.bdlSimpanPublishMaker;
  window.bdlSimpanPublishMaker = function (publish) {
    saveOrigin(publish);
    if (bdlDraft) simpanKeCloud(bdlDraft).catch(() => {});
  };

  // 5. Mode Terkunci (Pengunjung langsung main, tanpa login & tanpa tombol edit/keluar)
  function terapkanModeTerkunci() {
    if (!isSharedVisitor()) return;
    const authGate = document.getElementById("sync-auth-gate");
    if (authGate) authGate.style.display = "none";
    const btnExit = document.getElementById("wb-exit-hub-btn");
    if (btnExit) btnExit.style.display = "none";
    const fabProfil = document.getElementById("sync-profil-fab");
    if (fabProfil) fabProfil.style.display = "none";
  }

  // 6. Langsung buka bundle saat link (?id=...) diklik orang lain
  async function cekShortLinkMasuk() {
    const id = getParamId();
    if (!id) return;
    terapkanModeTerkunci();

    try {
      const bundleCloud = await ambilDariCloud(id);
      if (!bundleCloud || !bundleCloud.pages) {
        return alert("⚠️ Modul tidak ditemukan atau sudah dihapus.");
      }
      bundleCloud.lockedShare = true;
      bdlAktif = bundleCloud;
      wbRenderWebPlayer(bundleCloud, bundleCloud.pages[0]?.id);
      terapkanModeTerkunci();
    } catch (e) {
      alert("⚠️ Gagal memuat modul: " + e.message);
    }
  }

  // 7. Blokir Studio & Hub untuk pengunjung link + pasang tombol "🔗 Link" di Hub
  const makerOrigin = window.bdlBukaMakerPage;
  window.bdlBukaMakerPage = function () {
    if (isSharedVisitor() && !window.isDevAccount?.()) return;
    makerOrigin();
  };

  const portalOrigin = window.bdlBukaPortal;
  window.bdlBukaPortal = function () {
    if (isSharedVisitor() && !window.isDevAccount?.()) {
      if (window.bdlAktif) {
        wbRenderWebPlayer(window.bdlAktif, window.bdlAktif.pages?.[0]?.id);
        terapkanModeTerkunci();
      }
      return;
    }
    portalOrigin();

    const portal = document.getElementById("bdl-portal-page");
    if (!portal) return;
    portal.querySelectorAll("h3").forEach(h3 => {
      const card = h3.closest("div")?.parentElement;
      const rowBtn = card?.lastElementChild;
      if (!rowBtn || rowBtn.dataset.hasShare) return;
      rowBtn.dataset.hasShare = "1";

      const judul = h3.textContent.trim();
      const found = bdlAll().find(x => x.judul === judul);
      if (found) {
        rowBtn.appendChild(bdlBtn("🔗 Link", "#8b5cf6;color:#fff;font-weight:700", () => bdlShareLink(found.id)));
      }
    });
  };

  const playerOrigin = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playerOrigin(bundleObj, pageIdOrNum);
    terapkanModeTerkunci();
  };

  setTimeout(cekShortLinkMasuk, 100);
})();
// =========================================================
// GDEVELOP OBJECTS — KOTAK 1: PROPERTIES, GROUP & RENAME
// =========================================================
window.cs3BukaObjProperties = function (t, curPg, el) {
  if (!el) return;
  let pop = document.getElementById("cs3-obj-prop-modal");
  if (!pop) {
    pop = bdlEl("div", "position:fixed;inset:0;z-index:99996;background:rgba(5,8,17,.85);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui;");
    pop.id = "cs3-obj-prop-modal";
    document.body.appendChild(pop);
  }
  pop.style.display = "flex";
  pop.innerHTML = "";

  const card = bdlEl("div", "background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:16px;width:420px;max-width:95vw;max-height:88vh;overflow-y:auto;display:grid;gap:10px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,.85);");

  const head = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #1e293b;padding-bottom:8px;");
  const inName = document.createElement("input");
  inName.value = el.namaObjek || el.id;
  inName.placeholder = "Nama Objek (misal: Tombol_Mulai)";
  inName.style.cssText = "flex:1;padding:6px 9px;background:#1e293b;color:#facc15;font-weight:800;border:1px solid #475569;border-radius:7px;font-size:13px;";
  inName.oninput = () => { el.namaObjek = inName.value.trim() || el.id; };

  head.append(
    bdlEl("span", "font-size:16px;", "⚙️"),
    inName,
    bdlBtn("✕", "#dc2626;padding:5px 10px;font-weight:800", () => { pop.style.display = "none"; bdlBukaMakerPage(); })
  );
  card.appendChild(head);

  curPg.objGroups = curPg.objGroups || Array.of();
  const rowGrp = bdlEl("div", "display:flex;gap:6px;align-items:center;font-size:12px;");
  const sGrp = document.createElement("select");
  sGrp.style.cssText = "flex:1;padding:6px;background:#1e293b;color:#38bdf8;border:1px solid #334155;border-radius:7px;";
  sGrp.appendChild(new Option("-- Tanpa Group (Utama) --", "", false, !el.groupId));
  curPg.objGroups.forEach(g => sGrp.appendChild(new Option("📁 Group: " + g.nama, g.id, false, el.groupId === g.id)));
  sGrp.onchange = () => { el.groupId = sGrp.value; };
  rowGrp.append(bdlEl("b", "color:#94a3b8;", "Group:"), sGrp);
  card.appendChild(rowGrp);

  const taTeks = document.createElement("textarea");
  taTeks.rows = 2; taTeks.value = el.teks || "";
  taTeks.placeholder = "Isi teks / URL...";
  taTeks.style.cssText = "width:100%;padding:7px;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:7px;box-sizing:border-box;font-size:12px;";
  taTeks.oninput = () => { el.teks = taTeks.value; };
  card.append(bdlEl("small", "color:#94a3b8;font-weight:700;", "Teks / Konten Utama:"), taTeks);

  if (el.teks2 !== undefined) {
    const inT2 = document.createElement("input");
    inT2.value = el.teks2 || "";
    inT2.placeholder = "Teks 2 / Kunci Jawaban / Variabel...";
    inT2.style.cssText = "padding:6px 8px;background:#1e293b;color:#4ade80;border:1px solid #334155;border-radius:7px;font-size:12px;";
    inT2.oninput = () => { el.teks2 = inT2.value; };
    card.append(bdlEl("small", "color:#94a3b8;font-weight:700;", "Teks Tambahan / Target:"), inT2);
  }

  const gridPos = bdlEl("div", "display:grid;grid-template-columns:repeat(4,1fr);gap:5px;font-size:11px;");
  Array.of(["X", "x"], ["Y", "y"], ["W", "w"], ["H", "h"]).forEach(([lbl, key]) => {
    const w = bdlEl("label", "display:grid;gap:2px;", lbl);
    const inp = document.createElement("input");
    inp.type = "number"; inp.value = el[key] || 0;
    inp.style.cssText = "width:100%;padding:4px;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:5px;box-sizing:border-box;";
    inp.oninput = () => { el[key] = Number(inp.value); };
    w.appendChild(inp); gridPos.appendChild(w);
  });
  card.append(bdlEl("small", "color:#94a3b8;font-weight:700;", "Posisi & Ukuran:"), gridPos);

  const foot = bdlEl("div", "display:flex;gap:6px;margin-top:6px;");
  if (typeof window.cs3BukaEditorVariabel === "function") {
    foot.appendChild(bdlBtn("🎯 Instance Vars", "#7c3aed;color:#fff;font-weight:700;font-size:11.5px", () => {
      cs3BukaEditorVariabel(t, "instance", el.id);
    }));
  }
  foot.appendChild(bdlBtn("✅ Terapkan & Tutup", "#10b981;color:#022c22;font-weight:800;flex:1;font-size:12px", () => {
    pop.style.display = "none";
    bdlBukaMakerPage();
  }));
  card.appendChild(foot);
  pop.appendChild(card);
};
// =========================================================
// GDEVELOP OBJECTS — KOTAK 2: LAYER EXPLORER & QUICK RENAME
// =========================================================
(function () {
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "layer") return;

    const box = work.firstElementChild;
    if (!box) return;
    const tabs = box.firstElementChild;
    box.innerHTML = "";
    box.appendChild(tabs);

    curPg.objGroups = curPg.objGroups || Array.of();

    const topAct = bdlEl("div", "display:flex;gap:4px;");
    topAct.appendChild(bdlBtn("+ Buat Group Objek", "#0284c7;color:#fff;font-weight:800;font-size:11px;flex:1;padding:6px", () => {
      const nm = prompt("Nama Group Objek (contoh: Tombol_Kuis, Soal_1):", "Group_" + (curPg.objGroups.length + 1));
      if (!nm) return;
      curPg.objGroups.push({ id: "grp_" + Date.now(), nama: nm.trim(), collapsed: false });
      bdlBukaMakerPage();
    }));
    box.appendChild(topAct);

    const renderItemObjek = (el, indent = false) => {
      const aktif = cs3Sels.includes(el.id);
      const r = bdlEl("div", `display:flex;justify-content:space-between;align-items:center;padding:5px 7px;border-radius:7px;cursor:pointer;font-size:11px;margin-left:${indent ? "12px" : "0"};background:${aktif ? "#0284c7" : "#1e293b"};border:1px solid ${aktif ? "#38bdf8" : "#334155"};`);
      const namaTampil = el.namaObjek || `${el.jenis}_${el.id.slice(-4)}`;
      const lb = bdlEl("span", "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:105px;font-weight:700;", (el.locked ? "🔒 " : "") + namaTampil);
      lb.title = namaTampil + " (Klik pilih, Double-klik Properties)";
      lb.onclick = () => { cs3Sels = Array.of(el.id); bdlBukaMakerPage(); };
      lb.ondblclick = () => cs3BukaObjProperties(t, curPg, el);

      const ac = bdlEl("div", "display:flex;gap:2px;align-items:center;");
      const bProp = bdlBtn("⚙️", "#0f172a;color:#facc15;padding:2px 5px;font-size:10.5px;border-radius:5px", e => {
        e.stopPropagation();
        cs3BukaObjProperties(t, curPg, el);
      });
      bProp.title = "Properties & Rename";

      const bEye = bdlBtn(el.hidden ? "🙈" : "👁️", "transparent;padding:2px;font-size:11px", e => {
        e.stopPropagation();
        el.hidden = !el.hidden;
        bdlBukaMakerPage();
      });
      ac.append(bProp, bEye);
      r.append(lb, ac);
      box.appendChild(r);
    };

    curPg.objGroups.forEach((grp, gi) => {
      const members = curPg.elemen.filter(e => e.groupId === grp.id);
      const gRow = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;background:#172554;border:1px solid #1d4ed8;padding:5px 7px;border-radius:7px;font-size:11px;margin-top:2px;");
      const gLbl = bdlEl("b", "color:#93c5fd;cursor:pointer;", `${grp.collapsed ? "▶" : "▼"} 📁 ${grp.nama} (${members.length})`);
      gLbl.onclick = () => { grp.collapsed = !grp.collapsed; bdlBukaMakerPage(); };

      const gCtrl = bdlEl("div", "display:flex;gap:3px;");
      gCtrl.append(
        bdlBtn("✏️", "transparent;padding:1px 3px;font-size:10px", () => {
          const baru = prompt("Ubah nama Group:", grp.nama);
          if (baru) { grp.nama = baru.trim(); bdlBukaMakerPage(); }
        }),
        bdlBtn("×", "transparent;color:#f87171;padding:1px 4px;font-weight:800", () => {
          members.forEach(m => { m.groupId = ""; });
          curPg.objGroups.splice(gi, 1);
          bdlBukaMakerPage();
        })
      );
      gRow.append(gLbl, gCtrl);
      box.appendChild(gRow);

      if (!grp.collapsed) members.forEach(m => renderItemObjek(m, true));
    });

    const bebas = curPg.elemen.filter(e => !e.groupId || !curPg.objGroups.some(g => g.id === e.groupId));
    if (!bebas.length && !curPg.objGroups.length) {
      box.appendChild(bdlEl("small", "color:#64748b;text-align:center;padding:10px;", "Belum ada objek di halaman ini."));
    }
    bebas.slice().reverse().forEach(el => renderItemObjek(el, false));
  };

  const rightPrev = window.cs3RightPanel;
  window.cs3RightPanel = function (work, t, curPg, sel, selList) {
    rightPrev(work, t, curPg, sel, selList);
    if (!sel) return;
    const box = work.lastElementChild;
    if (!box || document.getElementById("cs3-quick-prop-bar")) return;

    const bar = bdlEl("div", "display:flex;gap:4px;align-items:center;background:#090d16;border:1px solid #334155;padding:4px 6px;border-radius:7px;");
    bar.id = "cs3-quick-prop-bar";
    const inNm = document.createElement("input");
    inNm.value = sel.namaObjek || sel.id;
    inNm.title = "Klik untuk mengganti nama objek";
    inNm.style.cssText = "flex:1;min-width:0;padding:3px 6px;background:#1e293b;color:#facc15;font-weight:700;border:1px solid #334155;border-radius:5px;font-size:11px;";
    inNm.oninput = () => { sel.namaObjek = inNm.value.trim() || sel.id; };

    bar.append(
      inNm,
      bdlBtn("⚙️ Props", "#0284c7;color:#fff;font-size:10.5px;padding:4px 7px;font-weight:700", () => cs3BukaObjProperties(t, curPg, sel))
    );
    box.insertBefore(bar, box.children[1]);
  };
})();
// =========================================================
// GDEVELOP OBJECTS — KOTAK 3: DROPDOWN EVENT SHEET & GROUP ACTION
// =========================================================
(function () {
  const renderSheetPrev = window._esRenderSheet;
  if (typeof renderSheetPrev === "function") {
    window._esRenderSheet = function () {
      renderSheetPrev();
      const modal = document.getElementById("es-gd-modal");
      const draft = window.bdlDraft;
      if (!modal || !draft) return;

      modal.querySelectorAll("input[placeholder='id_objek']").forEach(inp => {
        if (inp.dataset.upgradedPicker) return;
        inp.dataset.upgradedPicker = "1";
        inp.style.display = "none";

        const wrapPick = bdlEl("span", "display:inline-flex;gap:3px;align-items:center;");
        const sPg = document.createElement("select");
        sPg.className = "gd5-sel";
        sPg.style.maxWidth = "95px";

        const sObj = document.createElement("select");
        sObj.className = "gd5-sel";
        sObj.style.cssText = "max-width:135px;color:#1d4ed8;background:#eff6ff;border-color:#93c5fd;";

        let initPgId = draft.pages?.[0]?.id || "";
        (draft.pages || Array.of()).forEach(p => {
          if ((p.elemen || Array.of()).some(e => e.id === inp.value) || (p.objGroups || Array.of()).some(g => g.id === inp.value)) {
            initPgId = p.id;
          }
          sPg.appendChild(new Option("Hal: " + p.nama, p.id, false, p.id === initPgId));
        });

        const isiDropdownObjek = (pgId) => {
          sObj.innerHTML = "";
          sObj.appendChild(new Option("-- Pilih Objek --", "", false, !inp.value));
          const pg = (draft.pages || Array.of()).find(p => p.id === pgId);
          if (!pg) return;

          (pg.objGroups || Array.of()).forEach(g => {
            sObj.appendChild(new Option(`📁 [Group] ${g.nama}`, g.id, false, inp.value === g.id));
          });
          (pg.elemen || Array.of()).forEach(e => {
            const label = e.namaObjek || `${e.jenis} (${(e.teks || "").slice(0, 10)})`;
            sObj.appendChild(new Option(`🧱 ${label}`, e.id, false, inp.value === e.id));
          });
        };

        isiDropdownObjek(initPgId);
        sPg.onchange = () => isiDropdownObjek(sPg.value);
        sObj.onchange = () => {
          inp.value = sObj.value;
          inp.dispatchEvent(new Event("input"));
        };

        wrapPick.append(sPg, sObj);
        inp.parentNode.insertBefore(wrapPick, inp.nextSibling);
      });
    };
  }

  // Jalankan aksi massal jika target di Event Sheet adalah ID Group (grp_...)
  if (window.ES_ENGINE && window.ES_ENGINE.actions) {
    ["show_obj", "hide_obj", "toggle_obj", "pulse_obj", "shake_obj"].forEach(actKey => {
      const actAsli = ES_ENGINE.actions[actKey];
      if (!actAsli) return;
      const fnLama = actAsli.fn;
      actAsli.fn = function (ctx, p) {
        const targetId = p[0];
        if (String(targetId).startsWith("grp_")) {
          const pg = ctx.bundle?.pages?.[ctx.pageIndex];
          (pg?.elemen || Array.of()).filter(el => el.groupId === targetId).forEach(el => {
            fnLama(ctx, [el.id, ...p.slice(1)]);
          });
          return;
        }
        fnLama(ctx, p);
      };
    });
  }
})();
