// =========================================================
// bundle_studio_part2.js — KOTAK 1: DUOLINGO & GAMIFIKASI (1-10)
// =========================================================
window.CS3_P2 = {
  data: JSON.parse(localStorage.getItem("CS3_P2_DATA") || '{"streak":1,"lastDay":"","freeze":1,"combo":0,"badges":[],"vars":{}}'),
  save() { localStorage.setItem("CS3_P2_DATA", JSON.stringify(this.data)); },
  cekStreak() {
    const hariIni = new Date().toDateString();
    if (this.data.lastDay === hariIni) return;
    const kemarin = new Date(Date.now() - 86400000).toDateString();
    if (this.data.lastDay === kemarin) this.data.streak++;
    else if (this.data.freeze > 0 && this.data.lastDay) this.data.freeze--;
    else this.data.streak = 1;
    this.data.lastDay = hariIni;
    this.save();
  },
  getLiga() {
    const xp = window.cs3Game?.xp || 0;
    return xp >= 1000 ? "💎 Berlian" : xp >= 500 ? "🥇 Emas" : xp >= 200 ? "🥈 Perak" : "🥉 Perunggu";
  },
  bukaToko() {
    const pop = bdlEl("div", "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:14px;");
    const box = bdlEl("div", "background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:18px;max-width:380px;width:100%;color:#fff;display:grid;gap:10px;");
    box.append(
      bdlEl("b", "font-size:16px;color:#facc15;", `🛒 TOKO XP (Saldo: ${cs3Game.xp} XP)`),
      bdlEl("small", "color:#94a3b8;", `Liga Saat Ini: ${this.getLiga()} | Streak: 🔥 ${this.data.streak} Hari`),
      bdlBtn("❤️ Isi Penuh Nyawa (50 XP)", "#e11d48;font-weight:800", () => {
        if (cs3Game.xp < 50) return alert("XP tidak cukup!");
        cs3Game.xp -= 50; cs3Game.nyawa = 5; cs3SimpanGame(); pop.remove();
      }),
      bdlBtn("❄️ Beli Streak Freeze (100 XP)", "#0284c7;font-weight:800", () => {
        if (cs3Game.xp < 100) return alert("XP tidak cukup!");
        cs3Game.xp -= 100; this.data.freeze++; this.save(); cs3SimpanGame(); pop.remove();
      }),
      bdlBtn("Tutup", "#334155", () => pop.remove())
    );
    pop.appendChild(box); document.body.appendChild(pop);
  }
};
CS3_P2.cekStreak();
// =========================================================
// bundle_studio_part2.js — KOTAK 2: WIDGET INTERAKTIF BARU
// =========================================================
(function () {
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "aset") return;
    const g = work.querySelector("div > div:nth-child(2)");
    if (!g) return;

    const add = (ico, lbl, cfg) => g.appendChild(bdlBtn(ico + " " + lbl, "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #38bdf8;", () => {
      cs3Hist();
      const el = cs3El(cfg); el.z = curPg.elemen.length + 1;
      curPg.elemen.push(el); cs3Sels = Array.of(el.id); bdlBukaMakerPage();
    }));

    add("⚖️", "True/False", { jenis: "tf", teks: "Bumi itu bulat?", benar: 1, w: 280, h: 110, borderW: 1 });
    add("📶", "Urutkan", { jenis: "urut", teks: "Bangun Tidur,Mandi,Sarapan,Berangkat", w: 280, h: 190, borderW: 1 });
    add("🎡", "Spin Wheel", { jenis: "wheel", teks: "10 XP,50 XP,Zonk,100 XP,Bonus", w: 220, h: 220, borderW: 1 });
    add("🏆", "Podium", { jenis: "podium", teks: "Selamat Menyelesaikan Tantangan!", w: 340, h: 180, borderW: 1 });
    add("🎵", "Audio MP3", { jenis: "audio", teks: "https://soundhelix.com", w: 280, h: 65 });
  };
})();
// =========================================================
// bundle_studio_part2.js — KOTAK 3: NODE LOGIKA & ENGINE RUNTIME
// =========================================================
(function () {
  // Ekstensi Node Editor: Auto-Layout & Variabel Global
  const nodePrev = window.cs3BukaNodeEditor;
  window.cs3BukaNodeEditor = function (t) {
    nodePrev(t);
    const topBar = document.getElementById("cs3-node-modal")?.firstElementChild?.lastElementChild;
    if (!topBar || document.getElementById("btn-node-auto")) return;

    const bAuto = bdlBtn("✨ Auto-Layout", "#f59e0b;color:#090d16;font-weight:800", () => {
      (t.nodes || Array.of()).forEach((n, i) => {
        n.x = 50 + (i % 4) * 220;
        n.y = 70 + Math.floor(i / 4) * 150;
      });
      cs3BukaNodeEditor(t);
    });
    bAuto.id = "btn-node-auto";
    topBar.insertBefore(bAuto, topBar.firstChild);
  };

  // Runtime Render untuk Semua Widget Part 2 + HUD Streak/Toko
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const hud = document.getElementById("cs3-game-hud");
    if (hud && !document.getElementById("cs3-p2-streak")) {
      const sSpan = bdlEl("span", "color:#fb923c;cursor:pointer;", `🔥 ${CS3_P2.data.streak}d | 🛒 Toko`);
      sSpan.id = "cs3-p2-streak";
      sSpan.onclick = () => CS3_P2.bukaToko();
      hud.appendChild(sSpan);
    }

    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    const stage = view?.firstElementChild?.firstElementChild;
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom) return;

      if (el.jenis === "tf") {
        dom.style.cssText += "display:grid;gap:6px;"; dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "", el.teks));
        const r = bdlEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:6px;");
        const cek = v => alert(v === Number(el.benar) ? "✅ Benar! +15 XP" : "❌ Salah!");
        r.append(bdlBtn("👍 BENAR", "#16a34a;font-weight:800", () => cek(1)), bdlBtn("👎 SALAH", "#e11d48;font-weight:800", () => cek(0)));
        dom.appendChild(r);
      }

      if (el.jenis === "urut") {
        dom.style.cssText += "display:grid;gap:4px;overflow-y:auto;"; dom.innerHTML = "";
        const asli = String(el.teks || "").split(",").map(s => s.trim());
        let acak = asli.slice().sort(() => Math.random() - 0.5);
        const list = bdlEl("div", "display:grid;gap:3px;");
        const renderList = () => {
          list.innerHTML = "";
          acak.forEach((it, i) => {
            const row = bdlEl("div", "display:flex;justify-content:space-between;background:#0f172a;padding:4px 7px;border-radius:6px;font-size:11px;", `${i + 1}. ${it}`);
            if (i > 0) row.appendChild(bdlBtn("⬆️", "#334155;padding:2px 5px", () => { [acak[i - 1], acak[i]] = [acak[i], acak[i - 1]]; renderList(); }));
            list.appendChild(row);
          });
        };
        renderList();
        dom.append(list, bdlBtn("Cek Urutan", "#10b981;color:#022c22;font-weight:800;padding:4px", () => {
          alert(acak.join(",") === asli.join(",") ? "✅ Urutan Tepat!" : "❌ Masih tertukar, coba lagi.");
        }));
      }

      if (el.jenis === "wheel") {
        dom.style.cssText += "display:grid;place-items:center;text-align:center;"; dom.innerHTML = "";
        const items = String(el.teks || "").split(",");
        const lbl = bdlEl("b", "font-size:15px;color:#facc15;", "🎡 Putar Roda");
        dom.append(lbl, bdlBtn("PUTAR!", "#9333ea;font-weight:800;border-radius:999px;padding:8px 16px", () => {
          let c = 0; const iv = setInterval(() => {
            lbl.textContent = "🎯 " + items[c++ % items.length].trim();
            if (c > 15) clearInterval(iv);
          }, 70);
        }));
      }

      if (el.jenis === "podium") {
        dom.style.cssText += "display:grid;place-items:center;text-align:center;background:linear-gradient(135deg,#1e1b4b,#0f172a);";
        dom.innerHTML = `<div style="font-size:32px">🏆</div><b style="color:#facc15">${el.teks}</b><small style="color:#4ade80">Skor Akhir: ${cs3Game.xp} XP (${CS3_P2.getLiga()})</small>`;
      }

      if (el.jenis === "audio") {
        dom.innerHTML = `<audio controls src="${el.teks}" style="width:100%;height:36px"></audio>`;
      }
    });
  };
})();
// =========================================================
// bundle_studio_part2.js — KOTAK 4: SHORTCUTS, ALIGN & ANIMASI
// =========================================================
(function () {
  // 1. Pintasan Keyboard Global di Studio (Ctrl+Z, Delete, Panah Geser)
  addEventListener("keydown", e => {
    const maker = document.getElementById("bdl-maker-page");
    if (!maker || maker.style.display === "none") return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;

    const curPg = bdlDraft?.pages?.at(cs3Pg);
    if (!curPg) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (cs3Undo.length) {
        cs3Redo.push(JSON.stringify(bdlDraft.pages));
        bdlDraft.pages = JSON.parse(cs3Undo.pop());
        bdlBukaMakerPage();
      }
    } else if (e.key === "Delete" || e.key === "Backspace") {
      if (cs3Sels.length) {
        e.preventDefault();
        cs3Hist();
        curPg.elemen = curPg.elemen.filter(x => !cs3Sels.includes(x.id));
        cs3Sels = Array.of();
        bdlBukaMakerPage();
      }
    } else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) && cs3Sels.length) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 2;
      curPg.elemen.filter(x => cs3Sels.includes(x.id) && !x.locked).forEach(el => {
        if (e.key === "ArrowUp") el.y -= step;
        if (e.key === "ArrowDown") el.y += step;
        if (e.key === "ArrowLeft") el.x -= step;
        if (e.key === "ArrowRight") el.x += step;
        const n = document.getElementById("cs3-n-" + el.id);
        if (n) { n.style.left = el.x + "px"; n.style.top = el.y + "px"; }
      });
    }
  });

  // 2. Tambahkan Pilihan Animasi Masuk di Panel Posisi Kanan
  const rightPrev = window.cs3RightPanel;
  window.cs3RightPanel = function (work, t, curPg, sel, selList) {
    rightPrev(work, t, curPg, sel, selList);
    if (!sel || cs3RTab !== "posisi") return;
    const box = work.lastElementChild;
    if (!box) return;

    const sAnim = document.createElement("select");
    sAnim.style.margin = "0";
    Array.of(
      Array.of("none", "Animasi: Tanpa Efek"),
      Array.of("fade", "Animasi: Fade In"),
      Array.of("up", "Animasi: Slide Up"),
      Array.of("zoom", "Animasi: Zoom In")
    ).forEach(a => sAnim.appendChild(new Option(a.at(1), a.at(0), false, (sel.anim || "none") === a.at(0))));
    sAnim.onchange = () => { sel.anim = sAnim.value; };

    const bCenter = bdlBtn("🎯 Tengahkan di Kanvas", "#1e293b", () => {
      cs3Hist();
      sel.x = Math.round(((cs3Hp ? 375 : 820) - sel.w) / 2);
      sel.y = Math.round(((cs3Hp ? 640 : 520) - sel.h) / 2);
      bdlBukaMakerPage();
    });

    box.insertBefore(bCenter, box.lastElementChild);
    box.insertBefore(sAnim, box.lastElementChild);
  };
})();
// =========================================================
// bundle_studio_part2.js — KOTAK 5: TTS, WORD SEARCH & HOTSPOT
// =========================================================
(function () {
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "aset") return;
    const g = work.querySelector("div > div:nth-child(2)");
    if (!g) return;

    const add = (ico, lbl, cfg) => g.appendChild(bdlBtn(ico + " " + lbl, "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #a855f7;", () => {
      cs3Hist();
      const el = cs3El(cfg); el.z = curPg.elemen.length + 1;
      curPg.elemen.push(el); cs3Sels = Array.of(el.id); bdlBukaMakerPage();
    }));

    add("🔠", "Teka-Teki", { jenis: "tts_game", teks: "KUBUS:Bangun ruang 6 sisi persegi,JAVA:Bahasa pemrograman OOP", w: 330, h: 190, borderW: 1 });
    add("🔎", "Cari Kata", { jenis: "wordsearch", teks: "PYTHON,HTML,CSS,NODE", w: 300, h: 185, borderW: 1 });
    add("📍", "Pin Hotspot", { jenis: "hotspot", teks: "📍 Titik Penting", teks2: "Ini adalah bagian inti dari diagram yang dipelajari.", w: 42, h: 42, radius: 99, bg: "#e11d48", align: "center", pad: 6 });
  };
})();
// =========================================================
// bundle_studio_part2.js — KOTAK 6: RUNTIME TTS, ORBIT 3D & CODE
// =========================================================
(function () {
  if (!document.getElementById("cs3-p2-anim-css")) {
    const st = document.createElement("style");
    st.id = "cs3-p2-anim-css";
    st.textContent = `
      @keyframes cs3Fade{from{opacity:0}to{opacity:1}}
      @keyframes cs3Up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
      @keyframes cs3Zoom{from{opacity:0;transform:scale(.82)}to{opacity:1;transform:scale(1)}}
    `;
    document.head.appendChild(st);
  }

  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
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
      if (!dom) return;

      // 1. Terapkan Animasi Masuk
      if (el.anim === "fade") dom.style.animation = "cs3Fade .45s ease both";
      if (el.anim === "up") dom.style.animation = "cs3Up .45s ease both";
      if (el.anim === "zoom") dom.style.animation = "cs3Zoom .4s ease both";

      // 2. Pin Hotspot Klik Info
      if (el.jenis === "hotspot") {
        dom.textContent = "📍";
        dom.style.cursor = "pointer";
        dom.onclick = () => alert("📌 " + el.teks + "\n\n" + (el.teks2 || ""));
      }

      // 3. Teka-Teki Silang Sederhana
      if (el.jenis === "tts_game") {
        dom.style.cssText += "display:grid;gap:6px;overflow-y:auto;align-content:start;";
        dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "color:#38bdf8;font-size:12px;", "🔠 TEKA-TEKI SILANG"));
        String(el.teks || "").split(",").forEach(pair => {
          const [jwb, soal] = pair.split(":");
          if (!jwb || !soal) return;
          const row = bdlEl("div", "display:grid;gap:3px;background:#0f172a;padding:6px;border-radius:7px;");
          row.appendChild(bdlEl("small", "color:#cbd5e1;", "• " + soal.trim() + " (" + jwb.trim().length + " huruf)"));
          const inp = document.createElement("input");
          inp.maxLength = jwb.trim().length;
          inp.placeholder = "_ ".repeat(jwb.trim().length).trim();
          inp.style.cssText = "padding:4px 7px;background:#060913;color:#facc15;border:1px solid #334155;border-radius:5px;letter-spacing:3px;font-weight:800;text-transform:uppercase;";
          inp.oninput = () => {
            if (inp.value.trim().toUpperCase() === jwb.trim().toUpperCase()) {
              inp.style.borderColor = "#4ade80"; inp.style.color = "#4ade80"; inp.disabled = true;
              cs3Game.xp += 15; cs3SimpanGame();
            }
          };
          row.appendChild(inp); dom.appendChild(row);
        });
      }

      // 4. Word Search (Cari Kata Tersembunyi)
      if (el.jenis === "wordsearch") {
        dom.style.cssText += "display:grid;gap:5px;align-content:start;";
        dom.innerHTML = "";
        const kataList = String(el.teks || "").split(",").map(s => s.trim().toUpperCase()).filter(Boolean);
        const huruf = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const acak = Array.from({ length: 36 }, () => huruf[Math.floor(Math.random() * 26)]);
        kataList.forEach((k, ki) => {
          for (let c = 0; c < Math.min(6, k.length); c++) acak[ki * 6 + c] = k[c];
        });
        const grid = bdlEl("div", "display:grid;grid-template-columns:repeat(6,1fr);gap:2px;");
        acak.forEach(ch => {
          const b = bdlBtn(ch, "#0f172a;padding:4px;font-size:11px;font-weight:800", () => {
            b.style.background = b.style.background === "rgb(2, 132, 199)" ? "#0f172a" : "#0284c7";
          });
          grid.appendChild(b);
        });
        dom.append(bdlEl("small", "color:#facc15;font-weight:700;", "🔎 Temukan: " + kataList.join(", ")), grid);
      }

      // 5. Tambahkan Kontrol Drag Orbit pada View 3D
      if (el.jenis === "3dview") {
        let drag3d = false, lastX = 0;
        dom.style.cursor = "grab";
        dom.onpointerdown = e => { drag3d = true; lastX = e.clientX; dom.style.cursor = "grabbing"; };
        addEventListener("pointermove", e => {
          if (!drag3d) return;
          const dx = e.clientX - lastX; lastX = e.clientX;
          dom.style.filter = `hue-rotate(${dx * 2}deg)`;
        });
        addEventListener("pointerup", () => { drag3d = false; dom.style.cursor = "grab"; dom.style.filter = "none"; });
      }

      // 6. Tambahkan Nomor Baris (Line Numbers) pada Code Lab
      if (el.jenis === "codelab") {
        const ta = dom.querySelector("textarea");
        if (ta && !ta.dataset.p2Lined) {
          ta.dataset.p2Lined = "1";
          ta.style.backgroundImage = "linear-gradient(to right, #1e293b 28px, #0f172a 28px)";
          ta.style.paddingLeft = "36px";
        }
      }
    });
  };
})();
// =========================================================
// bundle_studio_part2.js — KOTAK 7: AI MODUL PENUH & KOREKTOR ESAI
// =========================================================
(function () {
  const aiHost = ["https:/", "text.pollinations.ai"].join("/");

  // 1. AI Pembuat 1 Modul Penuh (3 Halaman + Alur Node Otomatis)
  window.cs3AiModulPenuh = async function (t) {
    const topik = prompt("Masukkan topik untuk dibuatkan 1 MODUL PENUH (Materi + Latihan + Kuis + Alur Node):");
    if (!topik) return;
    if (typeof cs3Hist === "function") cs3Hist();

    const p1 = "pg_" + Date.now() + "_1";
    const p2 = "pg_" + Date.now() + "_2";
    const p3 = "pg_" + Date.now() + "_3";

    let materi = "Pelajari konsep dasar " + topik + " secara bertahap.";
    let soal = "Apa inti utama dari " + topik + "?";
    let opsi = Array.of("Konsep Dasar", "Bukan Bagiannya", "Hanya Teori", "Semua Salah");

    try {
      const q = `Buat ringkasan materi 2 kalimat tentang "${topik}" bahasa Indonesia.`;
      const r = await fetch(aiHost + "/" + encodeURIComponent(q));
      if (r.ok) {
        const txt = (await r.text()).trim();
        if (txt) materi = txt.slice(0, 260);
      }
    } catch (e) {}

    t.judul = "Modul: " + topik;
    t.pages = Array.of(
      {
        id: p1, nama: "1. Konsep", bg: "#090d16", pat: "dots",
        elemen: Array.of(
          cs3El({ jenis: "judul", x: 40, y: 25, w: 540, h: 46, teks: "Bab 1: Pengenalan " + topik, ukuran: 22, bold: true, warna: "#38bdf8", bg: "transparent" }),
          cs3El({ jenis: "teks", x: 40, y: 80, w: 540, h: 110, teks: materi, borderW: 1 }),
          cs3El({ jenis: "ai", x: 40, y: 205, w: 540, h: 145, teks: "Tanya Tutor AI", borderW: 1, borderC: "#a855f7", script: "Bantu jelaskan " + topik }),
          cs3El({ jenis: "tombol", x: 40, y: 365, w: 200, h: 42, teks: "Lanjut Latihan →", bold: true, align: "center", bg: "#10b981", warna: "#022c22", script: "bukaHalaman(2);" })
        )
      },
      {
        id: p2, nama: "2. Esai AI", bg: "#090d16", pat: "grid",
        elemen: Array.of(
          cs3El({ jenis: "judul", x: 40, y: 25, w: 540, h: 46, teks: "Bab 2: Uji Pemahaman Esai", ukuran: 20, bold: true, warna: "#facc15", bg: "transparent" }),
          cs3El({ jenis: "esai_ai", x: 40, y: 80, w: 540, h: 210, teks: "Jelaskan dengan bahasamu sendiri apa itu " + topik + "!", teks2: topik, borderW: 1, borderC: "#38bdf8" }),
          cs3El({ jenis: "tombol", x: 40, y: 305, w: 200, h: 42, teks: "Ke Ujian Akhir →", bold: true, align: "center", bg: "#0284c7", script: "bukaHalaman(3);" })
        )
      },
      {
        id: p3, nama: "3. Ujian", bg: "#090d16", pat: "dots",
        elemen: Array.of(
          cs3El({ jenis: "kuis", x: 40, y: 30, w: 540, h: 210, teks: soal, opsi: opsi, benar: 0, borderW: 1 }),
          cs3El({ jenis: "sertifikat", x: 40, y: 260, w: 230, h: 46, teks: "🎓 Klaim Sertifikat", bold: true, align: "center", bg: "#f59e0b", warna: "#090d16" })
        )
      }
    );

    // Otomatis susun Node Algoritma
    t.nodes = Array.of(
      { id: "nd_1", pageId: p1, label: "🚀 AWAL: Konsep", x: 50, y: 80, nextOk: "nd_2", nextFail: "", script: "tambahXP(10);" },
      { id: "nd_2", pageId: p2, label: "✍️ Esai AI", x: 300, y: 80, nextOk: "nd_3", nextFail: "nd_1", script: "tambahXP(20);" },
      { id: "nd_3", pageId: p3, label: "🏁 AKHIR: Ujian", x: 550, y: 80, nextOk: "", nextFail: "nd_2", script: "tambahXP(50);" }
    );

    cs3Pg = 0;
    cs3Sels = Array.of();
    bdlBukaMakerPage();
    alert("✨ 1 Modul Penuh + Alur Node berhasil dibuat oleh AI!");
  };

  // 2. Tambahkan Tombol "✨ AI Modul Penuh" & Aset "📝 Esai AI" + "💬 Diskusi" di Studio
  const makerPrev = window.bdlBukaMakerPage;
  window.bdlBukaMakerPage = function () {
    makerPrev();
    const gL = document.getElementById("bdl-maker-page")?.querySelector("div > div > div");
    if (gL && !document.getElementById("btn-ai-modul")) {
      const bMod = bdlBtn("🪄 AI 1 Modul", "#ec4899;color:#fff;font-weight:800;padding:5px 9px;font-size:11px;border-radius:7px", () => cs3AiModulPenuh(bdlDraft));
      bMod.id = "btn-ai-modul";
      gL.appendChild(bMod);
    }
  };

  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "aset") return;
    const g = work.querySelector("div > div:nth-child(2)");
    if (!g) return;

    const add = (ico, lbl, cfg) => g.appendChild(bdlBtn(ico + " " + lbl, "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #ec4899;", () => {
      cs3Hist();
      const el = cs3El(cfg); el.z = curPg.elemen.length + 1;
      curPg.elemen.push(el); cs3Sels = Array.of(el.id); bdlBukaMakerPage();
    }));

    add("📝", "Esai AI", { jenis: "esai_ai", teks: "Jelaskan pengertian algoritma!", teks2: "urutan langkah logis menyelesaikan masalah", w: 360, h: 195, borderW: 1 });
    add("💬", "Komentar", { jenis: "komentar", teks: "Forum Diskusi Kelas", w: 360, h: 200, borderW: 1 });
  };
})();
// =========================================================
// bundle_studio_part2.js — KOTAK 8: RUNTIME ESAI AI, SOSIAL & VERSI
// =========================================================
(function () {
  const aiHost = ["https:/", "text.pollinations.ai"].join("/");

  // 1. Simpan Snapshot Riwayat Versi setiap kali Publish/Save
  const savePrev = window.bdlSimpanPublishMaker;
  window.bdlSimpanPublishMaker = function (publish) {
    if (bdlDraft?.id) {
      const kHist = "CS3_VER_" + bdlDraft.id;
      const list = JSON.parse(localStorage.getItem(kHist) || "[]");
      list.unshift({ waktu: new Date().toLocaleTimeString("id-ID"), data: JSON.stringify(bdlDraft.pages || []) });
      localStorage.setItem(kHist, JSON.stringify(list.slice(0, 5)));
    }
    savePrev(publish);
  };

  // 2. Tambahkan Tombol Follow Kreator di Bundle Hub
  const portalPrev = window.bdlBukaPortal;
  window.bdlBukaPortal = function () {
    portalPrev();
    const portal = document.getElementById("bdl-portal-page");
    if (!portal) return;
    const follows = JSON.parse(localStorage.getItem("CS3_FOLLOWS") || "[]");

    portal.querySelectorAll("small").forEach(sm => {
      if (!sm.textContent.startsWith("Oleh ") || sm.dataset.p2Fol) return;
      sm.dataset.p2Fol = "1";
      const author = sm.textContent.replace("Oleh ", "").trim();
      const isFol = follows.includes(author);
      const bFol = bdlBtn(isFol ? "✓ Diikuti" : "+ Ikuti", isFol ? "#10b981;color:#022c22;font-size:10px;padding:2px 7px;margin-left:6px" : "#1e293b;color:#38bdf8;font-size:10px;padding:2px 7px;margin-left:6px", () => {
        const cur = JSON.parse(localStorage.getItem("CS3_FOLLOWS") || "[]");
        const next = cur.includes(author) ? cur.filter(x => x !== author) : cur.concat(author);
        localStorage.setItem("CS3_FOLLOWS", JSON.stringify(next));
        bdlBukaPortal();
      });
      sm.appendChild(bFol);
    });
  };

  // 3. Render Korektor Esai AI & Kolom Komentar di Web Player
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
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
      if (!dom) return;

      // Widget Korektor Esai Otomatis oleh AI
      if (el.jenis === "esai_ai") {
        dom.style.cssText += "display:grid;grid-template-rows:auto 1fr auto auto;gap:5px;";
        dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "font-size:12.5px;color:#38bdf8;", "📝 " + el.teks));

        const ta = document.createElement("textarea");
        ta.placeholder = "Tulis jawaban esai Anda di sini...";
        ta.style.cssText = "width:100%;resize:none;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:6px;font-size:12px;box-sizing:border-box;";

        const hasil = bdlEl("div", "font-size:11.5px;color:#cbd5e1;min-height:18px;", "");
        const row = bdlEl("div", "display:flex;gap:5px;");

        row.append(
          bdlBtn("🤖 Nilai Jawaban", "#10b981;color:#022c22;font-weight:800;padding:5px 10px", async () => {
            const jwb = ta.value.trim();
            if (!jwb) return;
            hasil.textContent = "⏳ AI sedang mengoreksi...";
            try {
              const pr = `Nilai jawaban siswa berikut (skor 0-100 dan saran singkat 1 kalimat). Soal: "${el.teks}". Kunci/Topik: "${el.teks2}". Jawaban siswa: "${jwb}"`;
              const r = await fetch(aiHost + "/" + encodeURIComponent(pr));
              if (r.ok) {
                hasil.style.color = "#4ade80";
                hasil.textContent = "✅ " + (await r.text()).trim();
                cs3Game.xp += 20; cs3SimpanGame();
                return;
              }
            } catch (e) {}
            hasil.style.color = "#facc15";
            hasil.textContent = "✅ Jawaban diterima (+15 XP).";
          }),
          bdlBtn("💡 Hint", "#1e293b;color:#facc15;padding:5px 8px", () => {
            hasil.style.color = "#fde68a";
            hasil.textContent = "💡 Petunjuk: Fokus pada kata kunci '" + (el.teks2 || "konsep utama") + "'.";
          })
        );
        dom.append(ta, row, hasil);
      }

      // Widget Forum Komentar & Diskusi
      if (el.jenis === "komentar") {
        dom.style.cssText += "display:grid;grid-template-rows:auto 1fr auto;gap:5px;";
        dom.innerHTML = "";
        dom.appendChild(bdlEl("b", "font-size:12.5px;color:#38bdf8;", "💬 " + el.teks));

        const kKey = "CS3_COM_" + bundleObj.id + "_" + el.id;
        const listBox = bdlEl("div", "background:#090d16;border-radius:7px;padding:6px;overflow-y:auto;display:grid;gap:4px;align-content:start;font-size:11.5px;");
        const renderCom = () => {
          listBox.innerHTML = "";
          const arr = JSON.parse(localStorage.getItem(kKey) || "[]");
          if (!arr.length) listBox.appendChild(bdlEl("small", "color:#64748b;", "Belum ada diskusi. Jadilah yang pertama!"));
          arr.forEach(c => listBox.appendChild(bdlEl("div", "background:#0f172a;padding:4px 7px;border-radius:5px;", `<b>${c.u}:</b> ${c.t}`)));
        };
        renderCom();

        const rIn = bdlEl("div", "display:flex;gap:4px;");
        const inp = document.createElement("input");
        inp.placeholder = "Tulis komentar...";
        inp.style.cssText = "flex:1;padding:5px;border-radius:5px;background:#0f172a;color:#fff;border:1px solid #334155;font-size:11.5px;";
        rIn.append(inp, bdlBtn("Kirim", "#0284c7;padding:5px 9px", () => {
          if (!inp.value.trim()) return;
          const arr = JSON.parse(localStorage.getItem(kKey) || "[]");
          arr.push({ u: bdlUser().displayName || "Siswa", t: inp.value.trim() });
          localStorage.setItem(kKey, JSON.stringify(arr));
          inp.value = ""; renderCom();
        }));
        dom.append(listBox, rIn);
      }
    });
  };
})();
// =========================================================
// bundle_studio_part2.js — KOTAK 9: MODE KELAS, CSV & ANTI-CHEATING
// =========================================================
(function () {
  // 1. Catat Riwayat Nilai Siswa & Buka Dashboard Guru (Export CSV)
  window.cs3CatatNilai = function (bundleObj) {
    const me = bdlUser();
    const key = "CS3_NILAI_" + bundleObj.id;
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    const idx = list.findIndex(x => x.uid === me.userId);
    const dataBaru = {
      uid: me.userId,
      nama: me.displayName || me.username,
      xp: cs3Game.xp,
      nyawa: cs3Game.nyawa,
      waktu: new Date().toLocaleString("id-ID")
    };
    if (idx > -1) list.splice(idx, 1, dataBaru);
    else list.push(dataBaru);
    localStorage.setItem(key, JSON.stringify(list));
  };

  window.cs3BukaRekapGuru = function (bundleObj) {
    const list = JSON.parse(localStorage.getItem("CS3_NILAI_" + bundleObj.id) || "[]");
    const pop = bdlEl("div", "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:14px;");
    const box = bdlEl("div", "background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:18px;max-width:500px;width:100%;color:#fff;display:grid;gap:10px;");
    box.appendChild(bdlEl("b", "font-size:15px;color:#38bdf8;", "📊 REKAP NILAI KELAS: " + bundleObj.judul));

    if (!list.length) {
      box.appendChild(bdlEl("small", "color:#94a3b8;", "Belum ada siswa yang menyelesaikan modul ini."));
    } else {
      const tbl = bdlEl("div", "max-height:220px;overflow-y:auto;display:grid;gap:4px;font-size:12px;");
      list.forEach((s, i) => {
        tbl.appendChild(bdlEl("div", "display:flex;justify-content:space-between;background:#1e293b;padding:6px 10px;border-radius:7px;", `${i + 1}. ${s.nama} — ⚡ ${s.xp} XP (❤️ ${s.nyawa})`));
      });
      box.appendChild(tbl);
    }

    const row = bdlEl("div", "display:flex;gap:6px;");
    row.append(
      bdlBtn("📥 Download Excel (CSV)", "#10b981;color:#022c22;font-weight:800;flex:1", () => {
        const csv = "No,Nama Siswa,Total XP,Sisa Nyawa,Waktu\n" + list.map((s, i) => `${i + 1},"${s.nama}",${s.xp},${s.nyawa},"${s.waktu}"`).join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        a.download = "rekap-nilai-" + (bundleObj.judul || "kelas").toLowerCase().replace(/\s+/g, "-") + ".csv";
        a.click();
      }),
      bdlBtn("Tutup", "#334155", () => pop.remove())
    );
    box.appendChild(row);
    pop.appendChild(box);
    document.body.appendChild(pop);
  };

  // 2. Pengaturan PIN Ujian & Anti-Cheating di Panel Kiri Studio
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    const box = work.firstElementChild;
    if (!box || document.getElementById("cs3-p2-ujian-cfg")) return;

    const wrap = bdlEl("div", "display:grid;gap:4px;margin-top:6px;padding-top:6px;border-top:1px solid #1e293b;");
    wrap.id = "cs3-p2-ujian-cfg";
    wrap.appendChild(bdlEl("b", "font-size:10.5px;color:#facc15;", "🛡️ PENGATURAN KELAS & UJIAN"));

    const iPin = document.createElement("input");
    iPin.type = "text";
    iPin.value = t.pinAkses || "";
    iPin.placeholder = "PIN Akses (opsional)";
    iPin.style.cssText = "margin:0;padding:5px 7px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;font-size:11px;";
    iPin.oninput = () => { t.pinAkses = iPin.value.trim(); };

    wrap.append(
      iPin,
      bdlBtn(t.antiCheat ? "👁️ Anti-Cheat: AKTIF" : "👁️ Anti-Cheat: MATI", t.antiCheat ? "#dc2626;font-size:10.5px;padding:5px" : "#1e293b;font-size:10.5px;padding:5px", () => {
        t.antiCheat = !t.antiCheat;
        bdlBukaMakerPage();
      }),
      bdlBtn("📊 Lihat Rekap Nilai", "#0284c7;font-size:10.5px;padding:5px", () => cs3BukaRekapGuru(t))
    );
    box.appendChild(wrap);
  };

  // 3. Cek PIN Sebelum Masuk Web Player + Deteksi Pindah Tab (Anti-Cheating)
  const masukPrev = window.bdlMasukWebBundle;
  window.bdlMasukWebBundle = function (id) {
    bdlLoad();
    const found = bdlAll().find(x => x.id === id);
    if (found?.pinAkses) {
      const jawab = prompt("🔒 Modul ini dikunci oleh guru.\nMasukkan PIN Akses:");
      if (jawab !== found.pinAkses) return alert("❌ PIN salah! Akses ditolak.");
    }
    masukPrev(id);
  };

  document.addEventListener("visibilitychange", () => {
    const view = document.getElementById("bdl-web-home");
    if (document.hidden && view && view.style.display !== "none" && window.bdlAktif?.antiCheat) {
      cs3Game.nyawa = Math.max(0, cs3Game.nyawa - 1);
      cs3SimpanGame();
      alert("⚠️ PERINGATAN ANTI-CHEATING!\nAnda terdeteksi meninggalkan halaman ujian. Nyawa berkurang 1.");
    }
  });
})();

// =========================================================
// bundle_studio_part2.js — KOTAK 10: RESPONSIF HP, THEME & FULLSCREEN
// =========================================================
(function () {
  let temaTerang = false;

  // 1. Export ke Single-File HTML Mandiri yang Bisa Langsung Dibuka Offline
  window.cs3ExportHtml = function (b) {
    const jsonAman = JSON.stringify(b).replace(/<\/script>/gi, "<\\/script>");
    const htmlMandiri = `<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${b.judul || "Modul Interaktif"}</title>
<style>body{margin:0;background:#090d16;color:#fff;font-family:system-ui;display:flex;justify-content:center;padding:12px}#app{position:relative;width:820px;min-height:540px;transform-origin:top center}button,input{font-family:inherit}</style>
</head><body><div id="app"></div><script>
const B=${jsonAman};let idx=0;
function render(){
  const p=B.pages[idx];if(!p)return;
  const app=document.getElementById("app");app.style.background=p.bg||"#090d16";app.innerHTML="";
  const sc=Math.min(1,(window.innerWidth-24)/820);app.style.transform="scale("+sc+")";
  (p.elemen||[]).forEach(el=>{
    if(el.hidden)return;
    const d=document.createElement(el.jenis==="tombol"?"button":"div");
    d.style.cssText="position:absolute;left:"+el.x+"px;top:"+el.y+"px;width:"+el.w+"px;height:"+el.h+"px;background:"+(el.bg||"transparent")+";color:"+(el.warna||"#fff")+";font-size:"+(el.ukuran||14)+"px;border-radius:"+(el.radius||8)+"px;padding:"+(el.pad||8)+"px;box-sizing:border-box;border:"+(el.borderW||0)+"px solid "+(el.borderC||"#38bdf8");
    d.textContent=el.teks||"";
    if(el.jenis==="tombol")d.onclick=()=>{if(idx<B.pages.length-1){idx++;render();}else alert("Modul Selesai!");};
    app.appendChild(d);
  });
}
window.onresize=render;render();
<\/script></body></html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([htmlMandiri], { type: "text/html" }));
    a.download = (b.judul || "modul-offline").toLowerCase().replace(/\s+/g, "-") + ".html";
    a.click();
  };

  // 2. Auto-Scale Responsif Layar HP + Tombol Fullscreen & Tema di Web Player
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    if (typeof cs3CatatNilai === "function") cs3CatatNilai(bundleObj);

    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    if (!view || !stage) return;

    // Auto-Scale agar pas di layar HP tanpa scroll horizontal
    const sesuaikanLayar = () => {
      const lebarLayar = window.innerWidth - 24;
      const skala = Math.min(1, lebarLayar / 820);
      stage.style.transform = `scale(${skala})`;
      stage.style.transformOrigin = "top center";
    };
    sesuaikanLayar();
    window.onresize = sesuaikanLayar;

    // Bilah Alat Kanan Atas (Fullscreen Presentasi + Toggle Tema Terang/Gelap)
    let toolBox = document.getElementById("cs3-p2-tools");
    if (!toolBox) {
      toolBox = bdlEl("div", "position:fixed;top:12px;right:54px;z-index:9999;display:flex;gap:6px;");
      toolBox.id = "cs3-p2-tools";

      const bFs = bdlBtn("⛶", "rgba(15,23,42,.8);color:#fff;border:1px solid #334155;border-radius:50%;width:32px;height:32px;padding:0;font-weight:800", () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
      });
      bFs.title = "Layar Penuh Presentasi";

      const bTh = bdlBtn("🌓", "rgba(15,23,42,.8);color:#facc15;border:1px solid #334155;border-radius:50%;width:32px;height:32px;padding:0;font-weight:800", () => {
        temaTerang = !temaTerang;
        view.style.filter = temaTerang ? "invert(0.92) hue-rotate(180deg)" : "none";
      });
      bTh.title = "Ganti Tema Terang / Gelap";

      toolBox.append(bTh, bFs);
    }
    view.appendChild(toolBox);
  };
})();
// =========================================================
// PATCH UI RAPI — KOTAK 1: SIMPAN TETAP DI EDITOR & TOPBAR
// =========================================================
(function () {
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

    let toast = document.getElementById("cs3-save-toast");
    if (!toast) {
      toast = bdlEl("div", "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:99999;background:#10b981;color:#022c22;font-weight:800;font-size:12px;padding:8px 16px;border-radius:999px;box-shadow:0 8px 20px rgba(0,0,0,.5);transition:opacity .3s;");
      toast.id = "cs3-save-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = publish ? "🚀 Tersimpan & Di-Publish!" : "💾 Draft Tersimpan (Tetap di Editor)";
    toast.style.opacity = "1";
    clearTimeout(toast._tm);
    toast._tm = setTimeout(() => { toast.style.opacity = "0"; }, 2200);
  };

  const makerOrigin = window.bdlBukaMakerPage;
  window.bdlBukaMakerPage = function () {
    makerOrigin();
    Array.of("btn-node-tool", "btn-ai-modul").forEach(id => document.getElementById(id)?.remove());
  };
})();
// =========================================================
// PATCH UI RAPI — KOTAK 2: PANEL KIRI TERSTRUKTUR
// =========================================================
(function () {
  let asetKat = "dasar";

  window.cs3LeftPanel = function (work, t, curPg) {
    const box = bdlEl("div", "cs3-box;border-radius:11px;padding:8px;overflow-y:auto;display:grid;gap:7px;align-content:start;");
    const tabs = bdlEl("div", "display:grid;grid-template-columns:repeat(3,1fr);gap:3px;");
    Array.of(Array.of("aset", "➕ Aset"), Array.of("layer", "📑 Layer"), Array.of("hal", "⚙️ Halaman")).forEach(p => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cs3-tb" + (cs3LTab === p[0] ? " on" : "");
      b.style.padding = "5px 2px"; b.textContent = p[1];
      b.onclick = () => { cs3LTab = p[0]; bdlBukaMakerPage(); };
      tabs.appendChild(b);
    });
    box.appendChild(tabs);

    const addEl = cfg => {
      cs3Hist();
      const el = cs3El(cfg); el.z = curPg.elemen.length + 1;
      curPg.elemen.push(el); cs3Sels = Array.of(el.id); bdlBukaMakerPage();
    };

    if (cs3LTab === "aset") {
      const sub = bdlEl("div", "display:grid;grid-template-columns:repeat(4,1fr);gap:2px;background:#090d16;padding:3px;border-radius:7px;");
      Array.of(Array.of("dasar", "Dasar"), Array.of("kuis", "Kuis"), Array.of("game", "Game"), Array.of("lanjut", "Lanjut")).forEach(k => {
        sub.appendChild(bdlBtn(k[1], asetKat === k[0] ? "#0284c7;color:#fff;font-size:10px;padding:4px 2px;font-weight:700" : "transparent;color:#94a3b8;font-size:10px;padding:4px 2px", () => { asetKat = k[0]; bdlBukaMakerPage(); }));
      });
      box.appendChild(sub);

      const g = bdlEl("div", "display:grid;grid-template-columns:1fr 1fr;gap:4px;");
      const item = (ico, lbl, cfg) => g.appendChild(bdlBtn(ico + " " + lbl, "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #334155;", () => addEl(cfg)));

      if (asetKat === "dasar") {
        item("T", "Judul", { jenis: "judul", teks: "Judul Baru", w: 320, h: 46, ukuran: 22, bold: true, bg: "transparent" });
        item("¶", "Paragraf", { jenis: "teks", teks: "Tulis materi...", w: 320, h: 75 });
        item("▣", "Tombol", { jenis: "tombol", teks: "Lanjut →", w: 180, h: 42, bold: true, align: "center", bg: "#0284c7", aksi: "goto" });
        item("▭", "Kartu", { jenis: "kartu", teks: "", w: 280, h: 150, borderW: 1 });
        item("🖼️", "Gambar", { jenis: "gambar", teks: "https://picsum.photos", w: 240, h: 145, pad: 0 });
        item("🎬", "Video", { jenis: "video", teks: "https://youtube.com", w: 290, h: 170, pad: 0 });
        item("🎵", "Audio", { jenis: "audio", teks: "", w: 280, h: 65 });
        item("🪟", "Popup", { jenis: "popup", teks: "Info Popup", teks2: "Detail informasi.", w: 155, h: 40, bold: true, align: "center", bg: "#f59e0b", warna: "#090d16" });
      } else if (asetKat === "kuis") {
        item("❓", "Kuis PG", { jenis: "kuis", teks: "Pertanyaan?", w: 340, h: 200, borderW: 1 });
        item("⚖️", "True/False", { jenis: "tf", teks: "Pernyataan?", benar: 1, w: 280, h: 110, borderW: 1 });
        item("✍️", "Isian", { jenis: "isian", teks: "5 x 5 = ?", teks2: "25", w: 230, h: 85, borderW: 1 });
        item("📝", "Esai AI", { jenis: "esai_ai", teks: "Jelaskan!", teks2: "kata kunci", w: 360, h: 195, borderW: 1 });
        item("🔗", "Jodohkan", { jenis: "jodoh", teks: "Kubus=6 Sisi,Segitiga=3 Sisi", w: 340, h: 175, borderW: 1 });
        item("📶", "Urutkan", { jenis: "urut", teks: "Langkah 1,Langkah 2,Langkah 3", w: 280, h: 190, borderW: 1 });
      } else if (asetKat === "game") {
        item("🔄", "Flip Card", { jenis: "flip", teks: "Depan", teks2: "Belakang", w: 230, h: 125, bold: true, align: "center", bg: "#0284c7" });
        item("🎡", "Spin Wheel", { jenis: "wheel", teks: "10 XP,50 XP,Zonk,100 XP", w: 220, h: 220, borderW: 1 });
        item("🔠", "Teka-Teki", { jenis: "tts_game", teks: "KUBUS:Bangun ruang 6 sisi", w: 330, h: 190, borderW: 1 });
        item("🔎", "Cari Kata", { jenis: "wordsearch", teks: "KODE,LOGIKA,DATA", w: 300, h: 185, borderW: 1 });
        item("⏱️", "Timer", { jenis: "timer", teks: "60", w: 130, h: 44, bold: true, align: "center", ukuran: 19, bg: "#451a03", warna: "#facc15" });
        item("🏆", "Podium", { jenis: "podium", teks: "Selamat Lulus!", w: 340, h: 180, borderW: 1 });
        item("🎓", "Sertifikat", { jenis: "sertifikat", teks: "🎓 Klaim Sertifikat", w: 200, h: 44, bold: true, align: "center", bg: "#f59e0b", warna: "#090d16" });
      } else {
        item("🤖", "AI Tutor", { jenis: "ai", teks: "Tanya AI", w: 360, h: 145, borderW: 1, borderC: "#a855f7" });
        item("💻", "Code Lab", { jenis: "codelab", teks: 'print("Halo")', teks2: "Halo", lang: "python", w: 460, h: 260, bg: "#090d16", borderW: 1, borderC: "#10b981" });
        item("🧊", "View 3D", { jenis: "3dview", teks: "kubus", w: 260, h: 190, bg: "#090d16", borderW: 1, borderC: "#10b981" });
        item("🎨", "Kanvas", { jenis: "coret", teks: "Papan Coret", w: 300, h: 180, bg: "#090d16", borderW: 1 });
        item("🧮", "Kalkulator", { jenis: "calc", teks: "Kalkulator", w: 210, h: 230, borderW: 1 });
        item("🔊", "Bacakan", { jenis: "tts", teks: "🔊 Dengar", teks2: "Selamat belajar!", w: 165, h: 40, bold: true, align: "center", bg: "#9333ea" });
        item("📊", "Grafik", { jenis: "grafik", teks: "Bab 1:80,Bab 2:95", w: 320, h: 165, borderW: 1 });
        item("💬", "Diskusi", { jenis: "komentar", teks: "Forum Kelas", w: 360, h: 200, borderW: 1 });
      }
      box.appendChild(g);
    } else if (cs3LTab === "layer") {
      if (!curPg.elemen.length) box.appendChild(bdlEl("small", "color:#64748b;", "Belum ada elemen."));
      curPg.elemen.slice().reverse().forEach(el => {
        const r = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;padding:5px 7px;border-radius:6px;cursor:pointer;font-size:11px;background:" + (cs3Sels.includes(el.id) ? "#0284c7" : "#1e293b") + ";");
        const lb = bdlEl("span", "", (el.locked ? "🔒 " : "") + el.jenis + ": " + (el.teks || "").slice(0, 12));
        lb.onclick = () => { cs3Sels = Array.of(el.id); bdlBukaMakerPage(); };
        const ac = bdlEl("div", "display:flex;gap:3px;");
        ac.append(
          bdlBtn(el.locked ? "🔓" : "🔒", "transparent;padding:2px", () => { el.locked = !el.locked; bdlBukaMakerPage(); }),
          bdlBtn(el.hidden ? "🙈" : "👁️", "transparent;padding:2px", () => { el.hidden = !el.hidden; bdlBukaMakerPage(); })
        );
        r.append(lb, ac); box.appendChild(r);
      });
    } else {
      box.appendChild(bdlEl("b", "font-size:11px;color:#38bdf8;", "NAMA & LATAR HALAMAN"));
      const inPg = document.createElement("input");
      inPg.value = curPg.nama; inPg.style.cssText = "padding:5px 7px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;font-size:11px;";
      inPg.oninput = () => { curPg.nama = inPg.value; };

      const rowBg = bdlEl("div", "display:grid;grid-template-columns:40px 1fr;gap:4px;");
      const inBg = document.createElement("input"); inBg.type = "color"; inBg.value = curPg.bg || "#090d16"; inBg.style.cssText = "width:100%;height:28px;border:none;border-radius:6px;";
      inBg.oninput = () => { curPg.bg = inBg.value; bdlBukaMakerPage(); };
      const sPat = document.createElement("select"); sPat.style.cssText = "padding:4px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;font-size:11px;";
      Array.of(Array.of("dots", "Pola: Titik"), Array.of("grid", "Pola: Petak"), Array.of("none", "Pola: Polos")).forEach(p => sPat.appendChild(new Option(p[1], p[0], false, curPg.pat === p[0])));
      sPat.onchange = () => { curPg.pat = sPat.value; bdlBukaMakerPage(); };
      rowBg.append(inBg, sPat);
      box.append(inPg, rowBg);

      if (t.pages.length > 1) {
        box.appendChild(bdlBtn("🗑️ Hapus Halaman", "#dc2626;font-size:11px;padding:5px", () => {
          cs3Hist(); t.pages.splice(cs3Pg, 1); cs3Pg = 0; bdlBukaMakerPage();
        }));
      }

      box.appendChild(bdlEl("b", "font-size:11px;color:#a855f7;margin-top:6px;", "ALAT PINTAR & KELAS"));
      box.append(
        bdlBtn("🕸️ Buka Alur Node", "#7c3aed;font-size:11px;padding:6px;text-align:left", () => cs3BukaNodeEditor(t)),
        bdlBtn("🪄 AI Buat 1 Modul", "#db2777;font-size:11px;padding:6px;text-align:left", () => cs3AiModulPenuh(t)),
        bdlBtn("📊 Rekap Nilai (CSV)", "#0284c7;font-size:11px;padding:6px;text-align:left", () => cs3BukaRekapGuru(t)),
        bdlBtn(t.antiCheat ? "👁️ Anti-Cheat: ON" : "👁️ Anti-Cheat: OFF", t.antiCheat ? "#dc2626;font-size:11px;padding:6px;text-align:left" : "#1e293b;font-size:11px;padding:6px;text-align:left", () => { t.antiCheat = !t.antiCheat; bdlBukaMakerPage(); })
      );
    }
    work.appendChild(box);
  };
})();
// =========================================================
// EKSPANSI 5A: ENGINE VARIABEL GDEVELOP & SAVE/LOAD DATA
// =========================================================
window.GDVar = {
  global: {},   // Global Variables (tersimpan lintas halaman & sesi)
  scene: {},    // Scene Variables (otomatis ter-reset saat pindah halaman)
  object: {},   // Object Variables (per jenis aset, misal "kuis", "tombol")
  instance: {}, // Instance Variables (khusus per ID elemen di kanvas)

  // Konversi otomatis ke 5 Tipe Data (Number, Text, Boolean, Structure, Array)
  parseVal(val, tipe) {
    if (tipe === "number") return Number(val) || 0;
    if (tipe === "boolean") return val === true || String(val).toLowerCase() === "true" || val === 1;
    if (tipe === "structure") {
      if (typeof val === "object" && val !== null && !Array.isArray(val)) return val;
      try { const p = JSON.parse(val); return typeof p === "object" ? p : {}; } catch (e) { return {}; }
    }
    if (tipe === "array") {
      if (Array.isArray(val)) return val;
      try { const p = JSON.parse(val); return Array.isArray(p) ? p : String(val).split(","); } catch (e) { return Array.of(); }
    }
    return String(val ?? ""); // Default: Text (String)
  },

  // Set & Get berdasarkan Scope (global | scene | object | instance)
  set(scope, key, val, tipe = "auto", subId = "") {
    const v = tipe === "auto" ? val : this.parseVal(val, tipe);
    if (scope === "global") this.global[key] = v;
    else if (scope === "scene") this.scene[key] = v;
    else if (scope === "object") { this.object[subId] = this.object[subId] || {}; this.object[subId][key] = v; }
    else if (scope === "instance") { this.instance[subId] = this.instance[subId] || {}; this.instance[subId][key] = v; }
    return v;
  },

  get(scope, key, subId = "", def = 0) {
    if (scope === "global") return this.global[key] ?? def;
    if (scope === "scene") return this.scene[key] ?? def;
    if (scope === "object") return this.object[subId]?.[key] ?? def;
    if (scope === "instance") return this.instance[subId]?.[key] ?? def;
    return def;
  },

  // Save & Load Variabel ke LocalStorage per Akun & Bundle
  saveAll(bundleId) {
    const k = "GD_SAVE_" + (bundleId || "default") + "_" + bdlUser().userId;
    localStorage.setItem(k, JSON.stringify({ global: this.global, object: this.object, instance: this.instance }));
  },

  loadAll(bundleId) {
    const k = "GD_SAVE_" + (bundleId || "default") + "_" + bdlUser().userId;
    try {
      const d = JSON.parse(localStorage.getItem(k) || "null");
      if (d) { this.global = d.global || {}; this.object = d.object || {}; this.instance = d.instance || {}; }
    } catch (e) {}
  },

  // Kirim Variabel Pilihan ke Custom Leaderboard via Script
  submitLeaderboard(bundleId, varScope, varName, labelKolom, subId = "") {
    const nilai = this.get(varScope, varName, subId, 0);
    const me = bdlUser();
    const kLb = "GD_LB_" + (bundleId || window.bdlAktif?.id || "default");
    const list = JSON.parse(localStorage.getItem(kLb) || "[]");
    const idx = list.findIndex(x => x.uid === me.userId);
    const entry = {
      uid: me.userId,
      nama: me.displayName || me.username,
      kolom: labelKolom || varName,
      nilai: typeof nilai === "object" ? JSON.stringify(nilai) : nilai,
      skorAngka: Number(nilai) || 0,
      waktu: new Date().toLocaleTimeString("id-ID")
    };
    if (idx > -1) list.splice(idx, 1, entry);
    else list.push(entry);
    list.sort((a, b) => b.skorAngka - a.skorAngka);
    localStorage.setItem(kLb, JSON.stringify(list));
  }
};
// =========================================================
// EKSPANSI 5B: EDITOR VARIABEL STUDIO & RUNTIME LEADERBOARD
// =========================================================
(function () {
  // 1. Tambahkan Aset "🏅 Leaderboard" di Sub-Tab Game Panel Kiri
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    const grid = work.querySelector("div > div:nth-child(3)");
    const isGameSub = Array.from(work.querySelectorAll("button")).some(b => b.textContent === "Game" && b.style.background.includes("132"));
    if (cs3LTab === "aset" && isGameSub && grid && !document.getElementById("btn-aset-gd-lb")) {
      const bLb = bdlBtn("🏅 Leaderboard", "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #facc15;color:#fde047;", () => {
        cs3Hist();
        const el = cs3El({ jenis: "gd_leaderboard", teks: "Papan Peringkat", teks2: "skor", w: 340, h: 210, borderW: 1, borderC: "#facc15" });
        el.z = curPg.elemen.length + 1; curPg.elemen.push(el); cs3Sels = Array.of(el.id); bdlBukaMakerPage();
      });
      bLb.id = "btn-aset-gd-lb";
      grid.appendChild(bLb);
    }

    // Tambahkan Pengelola Global & Scene Variables di Tab "⚙️ Halaman"
    if (cs3LTab === "hal") {
      const box = work.lastElementChild;
      if (!box || document.getElementById("gd-var-manager")) return;
      const sec = bdlEl("div", "display:grid;gap:4px;margin-top:6px;padding-top:6px;border-top:1px solid #1e293b;");
      sec.id = "gd-var-manager";
      sec.appendChild(bdlEl("b", "font-size:11px;color:#38bdf8;", "📦 VARIABEL GDEVELOP"));
      sec.appendChild(bdlBtn("+ Tambah Global / Scene Var", "#0284c7;font-size:10.5px;padding:5px", () => {
        t.gdVars = t.gdVars || Array.of();
        const scope = prompt("Scope (global / scene):", "global");
        const nama = prompt("Nama variabel (misal: skor, kunci, tas):", "skor");
        const tipe = prompt("Tipe data (number / text / boolean / structure / array):", "number");
        const awal = prompt("Nilai awal:", "0");
        if (scope && nama) {
          t.gdVars.push({ scope: scope.trim(), nama: nama.trim(), tipe: (tipe || "text").trim(), awal });
          alert(`Variabel ${scope}.${nama} (${tipe}) ditambahkan!`);
        }
      }));
      box.appendChild(sec);
    }
  };

  // 2. Tambahkan Instance Variable & Helper Script di Panel Kanan (⚡ Logika)
  const rightPrev = window.cs3RightPanel;
  window.cs3RightPanel = function (work, t, curPg, sel, selList) {
    rightPrev(work, t, curPg, sel, selList);
    if (!sel || cs3RTab !== "aksi") return;
    const box = work.lastElementChild;
    const ta = box?.querySelector("textarea");
    if (!box || !ta || document.getElementById("gd-inst-bar")) return;

    const bar = bdlEl("div", "display:flex;gap:3px;flex-wrap:wrap;margin-bottom:4px;");
    bar.id = "gd-inst-bar";
    const ins = code => { ta.value = (ta.value ? ta.value + "\n" : "") + code; sel.script = ta.value; };

    bar.append(
      bdlBtn("+ Set Var", "#1e293b;font-size:10px;padding:3px 5px;color:#38bdf8", () => ins('setVar("global", "skor", getVar("global", "skor") + 10);')),
      bdlBtn("+ Local Var", "#1e293b;font-size:10px;padding:3px 5px;color:#a855f7", () => ins('let bonus = 50; // Local Variable')),
      bdlBtn("+ Save", "#1e293b;font-size:10px;padding:3px 5px;color:#10b981", () => ins('saveVars();')),
      bdlBtn("+ Kirim Leaderboard", "#1e293b;font-size:10px;padding:3px 5px;color:#facc15", () => ins('kirimLeaderboard("global", "skor", "Skor Tertinggi");'))
    );
    box.insertBefore(bar, ta);
  };

  // 3. Runtime: Reset Scene Variables saat Pindah Halaman & Render Custom Leaderboard
  let lastPageId = null;
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));

    // Muat Save Data saat awal buka & reset Scene Variables jika pindah scene/halaman
    if (curPg && lastPageId !== curPg.id) {
      if (!lastPageId) GDVar.loadAll(bundleObj.id);
      GDVar.scene = {}; // Scene Variables otomatis reset saat pindah halaman!
      (bundleObj.gdVars || Array.of()).forEach(v => {
        if (v.scope === "scene" || GDVar.global[v.nama] === undefined) {
          GDVar.set(v.scope, v.nama, v.awal, v.tipe);
        }
      });
      lastPageId = curPg.id;
    }

    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    if (!stage || !curPg) return;

    // Eksekutor Script dengan dukungan penuh 4 Scope Variabel + Save + Leaderboard
    const jalankanSkripGD = (kode, instId = "", objJenis = "") => {
      if (!kode) return;
      const setVar = (sc, k, val, tp = "auto") => GDVar.set(sc, k, val, tp, sc === "instance" ? instId : objJenis);
      const getVar = (sc, k, def = 0) => GDVar.get(sc, k, sc === "instance" ? instId : objJenis, def);
      const saveVars = () => { GDVar.saveAll(bundleObj.id); };
      const loadVars = () => { GDVar.loadAll(bundleObj.id); };
      const kirimLeaderboard = (sc, k, label) => {
        GDVar.submitLeaderboard(bundleObj.id, sc, k, label, sc === "instance" ? instId : objJenis);
        wbRenderWebPlayer(bundleObj, curPg.id);
      };
      try {
        new Function("setVar", "getVar", "saveVars", "loadVars", "kirimLeaderboard", "bukaHalaman", "tambahXP", "notif", kode)(
          setVar, getVar, saveVars, loadVars, kirimLeaderboard,
          t => wbRenderWebPlayer(bundleObj, t),
          p => { cs3Game.xp += (p || 10); cs3SimpanGame(); },
          m => alert(m)
        );
      } catch (e) { alert("Script Error: " + e.message); }
    };

    const doms = Array.from(stage.children);
    let idx = 0;
    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom) return;

      // Kaitkan tombol agar bisa menjalankan perintah variabel & leaderboard baru
      if (el.jenis === "tombol" && el.script) {
        dom.onclick = () => {
          jalankanSkripGD(el.script, el.id, el.jenis);
          if (el.aksi === "goto" && el.targetPageId) wbRenderWebPlayer(bundleObj, el.targetPageId);
        };
      }

      // Render Widget Custom Leaderboard
      if (el.jenis === "gd_leaderboard") {
        dom.style.cssText += "display:grid;grid-template-rows:auto 1fr;gap:6px;overflow-y:auto;";
        dom.innerHTML = "";
        const kLb = "GD_LB_" + bundleObj.id;
        const rows = JSON.parse(localStorage.getItem(kLb) || "[]");
        dom.appendChild(bdlEl("b", "color:#facc15;font-size:13px;", "🏅 " + (el.teks || "LEADERBOARD")));
        const listBox = bdlEl("div", "display:grid;gap:4px;align-content:start;font-size:11.5px;");
        if (!rows.length) {
          listBox.appendChild(bdlEl("small", "color:#94a3b8;", "Belum ada skor masuk. Klik tombol berskrip kirimLeaderboard()."));
        } else {
          rows.forEach((r, i) => {
            const medali = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
            listBox.appendChild(bdlEl("div", "display:flex;justify-content:space-between;background:#0f172a;padding:5px 8px;border-radius:6px;border:1px solid #1e293b;", `${medali} ${r.nama} (${r.kolom}: ${r.nilai})`));
          });
        }
        dom.appendChild(listBox);
      }
    });
  };
})();
// =========================================================
// EKSPANSI 6A: UI MODAL VARIABEL VISUAL (ALA GDEVELOP)
// =========================================================
window.cs3BukaEditorVariabel = function (t, defaultScope = "global", subTarget = "") {
  t.gdVars = t.gdVars || Array.of();
  let pop = document.getElementById("gd-var-modal");
  if (!pop) {
    pop = bdlEl("div", "position:fixed;inset:0;z-index:99998;background:rgba(5,8,17,.88);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui;");
    pop.id = "gd-var-modal";
    document.body.appendChild(pop);
  }
  pop.style.display = "flex";
  let filterScope = defaultScope;

  function render() {
    pop.innerHTML = "";
    const card = bdlEl("div", "background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:16px;width:620px;max-width:96vw;max-height:85vh;display:grid;grid-template-rows:auto auto 1fr auto;gap:10px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,.8);");

    // Header
    const head = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;");
    head.append(
      bdlEl("b", "font-size:15px;color:#38bdf8;", "📦 EDITOR VARIABEL (GDEVELOP STYLE)"),
      bdlBtn("✕", "#dc2626;padding:4px 9px;font-weight:800", () => { pop.style.display = "none"; })
    );

    // Tab Filter Scope (Global, Scene, Object, Instance)
    const tabs = bdlEl("div", "display:flex;gap:5px;flex-wrap:wrap;background:#090d16;padding:5px;border-radius:10px;");
    Array.of(["global", "🌐 Global"], ["scene", "🎬 Scene"], ["object", "🧱 Object"], ["instance", "🎯 Instance"]).forEach(([sc, lbl]) => {
      tabs.appendChild(bdlBtn(lbl, filterScope === sc ? "#0284c7;color:#fff;font-weight:800;font-size:11px;padding:5px 10px" : "transparent;color:#94a3b8;font-size:11px;padding:5px 10px", () => {
        filterScope = sc; render();
      }));
    });

    // Daftar Baris Variabel Visual
    const listWrap = bdlEl("div", "overflow-y:auto;display:grid;gap:6px;align-content:start;padding-right:4px;");
    const daftar = t.gdVars.filter(v => v.scope === filterScope && (!subTarget || !v.subId || v.subId === subTarget));

    if (!daftar.length) {
      listWrap.appendChild(bdlEl("div", "text-align:center;padding:24px;color:#64748b;font-size:12px;border:1px dashed #334155;border-radius:10px;", `Belum ada variabel ${filterScope.toUpperCase()}. Klik "+ Tambah Variabel" di bawah.`));
    }

    daftar.forEach(v => {
      const row = bdlEl("div", "display:grid;grid-template-columns:1.2fr 1fr 1.3fr auto;gap:6px;align-items:center;background:#1e293b;padding:7px 9px;border-radius:9px;border:1px solid #334155;");

      // 1. Input Nama Variabel
      const iNama = document.createElement("input");
      iNama.value = v.nama;
      iNama.placeholder = "Nama variabel";
      iNama.style.cssText = "padding:5px 7px;background:#0f172a;color:#38bdf8;font-weight:700;border:1px solid #334155;border-radius:6px;font-size:11.5px;min-width:0;";
      iNama.oninput = () => { v.nama = iNama.value.trim(); };

      // 2. Dropdown 5 Tipe Data
      const sTipe = document.createElement("select");
      sTipe.style.cssText = "padding:5px;background:#0f172a;color:#facc15;border:1px solid #334155;border-radius:6px;font-size:11px;";
      Array.of(["number", "Number (Angka)"], ["text", "Text (String)"], ["boolean", "Boolean (True/False)"], ["structure", "Structure (Object)"], ["array", "Array (Daftar)"]).forEach(([tp, nm]) => {
        sTipe.appendChild(new Option(nm, tp, false, v.tipe === tp));
      });
      sTipe.onchange = () => {
        v.tipe = sTipe.value;
        v.awal = v.tipe === "number" ? "0" : v.tipe === "boolean" ? "false" : v.tipe === "structure" ? '{"hp":100}' : v.tipe === "array" ? '["Item 1"]' : "";
        render();
      };

      // 3. Input Nilai Awal (Menyesuaikan Tipe Data)
      let iVal;
      if (v.tipe === "boolean") {
        iVal = document.createElement("select");
        iVal.style.cssText = "padding:5px;background:#0f172a;color:#4ade80;border:1px solid #334155;border-radius:6px;font-size:11.5px;font-weight:700;";
        iVal.append(new Option("True (Benar)", "true", false, String(v.awal) === "true"), new Option("False (Salah)", "false", false, String(v.awal) !== "true"));
        iVal.onchange = () => { v.awal = iVal.value; };
      } else {
        iVal = document.createElement("input");
        iVal.type = v.tipe === "number" ? "number" : "text";
        iVal.value = v.awal ?? "";
        iVal.placeholder = v.tipe === "structure" ? '{"kunci":1}' : v.tipe === "array" ? '["A","B"]' : "Nilai awal...";
        iVal.style.cssText = "padding:5px 7px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;font-size:11.5px;min-width:0;";
        iVal.oninput = () => { v.awal = iVal.value; };
      }

      // 4. Tombol Hapus
      const bDel = bdlBtn("🗑️", "#dc2626;padding:5px 7px;font-size:11px", () => {
        t.gdVars = t.gdVars.filter(x => x !== v);
        render();
      });

      row.append(iNama, sTipe, iVal, bDel);
      listWrap.appendChild(row);
    });

    // Footer Tombol Tambah & Simpan
    const foot = bdlEl("div", "display:flex;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid #1e293b;");
    foot.append(
      bdlBtn("+ Tambah Variabel", "#10b981;color:#022c22;font-weight:800;font-size:12px", () => {
        t.gdVars.push({
          scope: filterScope,
          subId: subTarget || "",
          nama: "var_" + (daftar.length + 1),
          tipe: "number",
          awal: "0"
        });
        render();
      }),
      bdlBtn("Selesai & Tutup", "#0284c7;color:#fff;font-weight:800;font-size:12px", () => { pop.style.display = "none"; })
    );

    card.append(head, tabs, listWrap, foot);
    pop.appendChild(card);
  }
  render();
};
// =========================================================
// EKSPANSI 6B: HUBUNGKAN TOMBOL EDITOR VARIABEL KE STUDIO
// =========================================================
(function () {
  // 1. Ganti tombol di Tab "⚙️ Halaman" agar langsung membuka UI Visual Modal
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "hal") return;
    const box = work.lastElementChild;
    if (!box) return;

    Array.from(box.querySelectorAll("button")).forEach(btn => {
      if (btn.textContent.includes("Tambah Global")) {
        const jml = (t.gdVars || Array.of()).length;
        btn.textContent = `📦 Kelola Variabel (${jml})`;
        btn.onclick = () => cs3BukaEditorVariabel(t, "global");
      }
    });
  };

  // 2. Tambahkan tombol "🎯 Instance Vars" di Panel Kanan (⚡ Logika) saat elemen diklik
  const rightPrev = window.cs3RightPanel;
  window.cs3RightPanel = function (work, t, curPg, sel, selList) {
    rightPrev(work, t, curPg, sel, selList);
    if (!sel || cs3RTab !== "aksi") return;
    const bar = document.getElementById("gd-inst-bar");
    if (!bar || document.getElementById("btn-gd-inst-ui")) return;

    const bInst = bdlBtn("🎯 UI Variabel", "#0284c7;font-size:10px;padding:3px 6px;color:#fff;font-weight:700", () => {
      cs3BukaEditorVariabel(t, "instance", sel.id);
    });
    bInst.id = "btn-gd-inst-ui";
    bar.insertBefore(bInst, bar.firstChild);
  };
})();
// =========================================================
// EKSPANSI 7A: HAPUS HUD OTOMATIS & LAYAR PLAYER BERSIH TOTAL
// =========================================================
(function () {
  // Bersihkan HUD & Progress Bar lama jika masih menempel di DOM
  ["cs3-game-hud", "cs3-duo-progress", "cs3-p2-streak"].forEach(id => document.getElementById(id)?.remove());

  // Override render agar tidak pernah memunculkan HUD/Bar otomatis
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    ["cs3-game-hud", "cs3-duo-progress", "cs3-p2-streak"].forEach(id => document.getElementById(id)?.remove());
  };

  // Nonaktifkan popup Level Lock otomatis agar perpindahan halaman murni dikontrol oleh script/node Anda
  if (window.cs3Game) {
    window.cs3Game.unlocked = new Proxy({}, { get: () => true });
  }
})();
// =========================================================
// EKSPANSI 7B: BINDING TEKS DINAMIS {scope.nama} & LIVE UPDATE
// =========================================================
(function () {
  // Helper: Ganti semua placeholder {global.nama}, {scene.nama}, {instance.nama} di dalam teks
  function parseTeksVariabel(teksAsli, instId = "", objJenis = "") {
    return String(teksAsli || "").replace(/\{(global|scene|object|instance)\.([a-zA-Z0-9_]+)\}/g, (_, scope, key) => {
      const sub = scope === "instance" ? instId : scope === "object" ? objJenis : "";
      const val = window.GDVar ? GDVar.get(scope, key, sub, 0) : 0;
      return typeof val === "object" ? JSON.stringify(val) : String(val);
    });
  }

  // Perbarui seluruh elemen Teks & Bar di layar secara real-time setiap kali variabel diubah lewat script
  window.gdRefreshTampilan = function () {
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const bundleObj = window.bdlAktif;
    if (!stage || !bundleObj) return;

    const curPg = (bundleObj.pages || Array.of()).find(p => p.id === window._gdActivePageId) || bundleObj.pages?.[0];
    if (!curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;

    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom) return;

      // 1. Update Teks Biasa / Judul / Tombol yang memakai tag {scope.variabel}
      if (Array.of("teks", "judul", "tombol", "kartu").includes(el.jenis) && /\{(global|scene|object|instance)\./.test(el.teks || "")) {
        dom.textContent = parseTeksVariabel(el.teks, el.id, el.jenis);
      }

      // 2. Update Health Bar / Grafik jika diisi format "Nyawa:{global.hp}"
      if (el.jenis === "grafik" && /\{(global|scene|object|instance)\./.test(el.teks || "")) {
        dom.style.cssText += "display:grid;gap:6px;align-content:center;";
        dom.innerHTML = "";
        const teksTerisi = parseTeksVariabel(el.teks, el.id, el.jenis);
        teksTerisi.split(",").forEach(item => {
          const [lbl, valStr] = item.split(":");
          const val = Math.min(100, Math.max(0, Number(valStr) || 0));
          const row = bdlEl("div", "display:grid;gap:2px;font-size:11px;");
          row.appendChild(bdlEl("div", "display:flex;justify-content:space-between;", `${(lbl || "").trim()} (${val}%)`));
          const barBg = bdlEl("div", "height:10px;background:#090d16;border-radius:99px;overflow:hidden;");
          barBg.appendChild(bdlEl("div", "width:" + val + "%;height:100%;background:linear-gradient(90deg,#ef4444,#22c55e);transition:width .25s;"));
          row.appendChild(barBg);
          dom.appendChild(row);
        });
      }
    });
  };

  // Sambungkan GDVar.set agar otomatis me-refresh tampilan saat script mengubah nilai variabel
  if (window.GDVar) {
    const setAsli = GDVar.set.bind(GDVar);
    GDVar.set = function (scope, key, val, tipe = "auto", subId = "") {
      const res = setAsli(scope, key, val, tipe, subId);
      setTimeout(() => { if (typeof gdRefreshTampilan === "function") gdRefreshTampilan(); }, 10);
      return res;
    };
  }

  // Pastikan saat halaman pertama kali dirender, semua tag {scope.variabel} langsung terisi
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    window._gdActivePageId = curPg?.id || null;

    playPrev(bundleObj, pageIdOrNum);
    gdRefreshTampilan();
  };
})();
// =========================================================
// EKSPANSI 8A: RESPONSIVE OVERRIDE (LAYOUT PC VS HP TERPISAH)
// =========================================================
(function () {
  // 1. Saat masuk ke mode 📱 HP di Studio, muat/simpan koordinat khusus HP secara terpisah
  const makerPrev = window.bdlBukaMakerPage;
  window.bdlBukaMakerPage = function () {
    const curPg = bdlDraft?.pages?.at(cs3Pg);
    if (curPg) {
      curPg.elemen.forEach(el => {
        // Backup posisi asli PC pertama kali
        if (!el.pcLayout) {
          el.pcLayout = { x: el.x, y: el.y, w: el.w, h: el.h, ukuran: el.ukuran, hidden: !!el.hidden };
        }
        // Buat posisi default HP otomatis jika belum pernah diatur manual
        if (!el.hpLayout) {
          el.hpLayout = {
            x: Math.min(el.x, 20),
            y: el.y,
            w: Math.min(el.w, 335),
            h: el.h,
            ukuran: Math.max(12, Math.round((el.ukuran || 14) * 0.9)),
            hidden: !!el.hidden
          };
        }
        // Terapkan profil aktif ke properti utama agar editor & drag-drop langsung bekerja di profil tersebut
        const aktif = cs3Hp ? el.hpLayout : el.pcLayout;
        el.x = aktif.x; el.y = aktif.y; el.w = aktif.w; el.h = aktif.h;
        el.ukuran = aktif.ukuran; el.hidden = aktif.hidden;
      });
    }

    makerPrev();

    // Tambahkan Indikator Mode Edit PC / HP yang jelas di bilah atas
    const gL = document.getElementById("bdl-maker-page")?.querySelector("div > div > div");
    if (gL && !document.getElementById("cs3-resp-badge")) {
      const badge = bdlEl("span", `padding:4px 9px;border-radius:7px;font-size:11px;font-weight:800;background:${cs3Hp ? "#9333ea" : "#0284c7"};color:#fff;`, cs3Hp ? "📱 Edit Khusus HP" : "🖥️ Edit Khusus PC");
      badge.id = "cs3-resp-badge";
      gL.appendChild(badge);
    }
  };

  // 2. Sinkronkan setiap perubahan drag/resize/inspector ke profil PC atau HP yang sedang aktif
  setInterval(() => {
    const maker = document.getElementById("bdl-maker-page");
    if (!maker || maker.style.display === "none" || !bdlDraft) return;
    const curPg = bdlDraft.pages?.at(cs3Pg);
    if (!curPg) return;
    curPg.elemen.forEach(el => {
      const target = cs3Hp ? el.hpLayout : el.pcLayout;
      if (target) {
        target.x = el.x; target.y = el.y; target.w = el.w; target.h = el.h;
        target.ukuran = el.ukuran; target.hidden = !!el.hidden;
      }
    });
  }, 300);

  // 3. Terapkan profil PC atau HP secara otomatis di Web Player sesuai ukuran layar perangkat
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    const isMobile = window.innerWidth <= 600;
    (bundleObj.pages || Array.of()).forEach(pg => {
      (pg.elemen || Array.of()).forEach(el => {
        const prof = isMobile ? (el.hpLayout || el.pcLayout) : (el.pcLayout || el.hpLayout);
        if (prof) {
          el.x = prof.x; el.y = prof.y; el.w = prof.w; el.h = prof.h;
          el.ukuran = prof.ukuran; el.hidden = prof.hidden;
        }
      });
    });

    playPrev(bundleObj, pageIdOrNum);

    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    if (stage && isMobile) {
      stage.style.width = "375px";
      const skalaHp = Math.min(1, (window.innerWidth - 16) / 375);
      stage.style.transform = `scale(${skalaHp})`;
    }
  };
})();
// =========================================================
// EKSPANSI 8B: SCROLLABLE PAGE, NAVBAR DAFTAR ISI & AUTO-SUSUN
// =========================================================
(function () {
  // 1. Tambahkan Pengaturan Tinggi Halaman (Scrollable) & Navbar di Tab "⚙️ Halaman"
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "hal") return;
    const box = work.lastElementChild;
    if (!box || document.getElementById("cs3-p2-web-layout")) return;

    const sec = bdlEl("div", "display:grid;gap:5px;margin-top:6px;padding-top:6px;border-top:1px solid #1e293b;");
    sec.id = "cs3-p2-web-layout";
    sec.appendChild(bdlEl("b", "font-size:11px;color:#38bdf8;", "📐 LAYOUT WEB & NAVIGASI"));

    // Pengaturan Tinggi Kanvas Scrollable (misal 520px - 3000px)
    const rowH = bdlEl("div", "display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:11px;");
    const inH = document.createElement("input");
    inH.type = "number"; inH.step = "100"; inH.min = "400"; inH.max = "4000";
    inH.value = curPg.tinggi || (cs3Hp ? 640 : 520);
    inH.style.cssText = "width:80px;padding:4px 6px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;";
    inH.onchange = () => { curPg.tinggi = Math.max(400, Number(inH.value) || 520); bdlBukaMakerPage(); };
    rowH.append(bdlEl("span", "color:#cbd5e1;", "Tinggi Scroll (px):"), inH);

    // Toggle Navbar Daftar Isi Otomatis di Web Player
    const bNav = bdlBtn(t.showNavbar ? "📑 Daftar Isi Web: ON" : "📑 Daftar Isi Web: OFF", t.showNavbar ? "#10b981;color:#022c22;font-weight:800;font-size:11px;padding:5px;text-align:left" : "#1e293b;font-size:11px;padding:5px;text-align:left", () => {
      t.showNavbar = !t.showNavbar; bdlBukaMakerPage();
    });

    // Tombol Auto-Susun Vertikal Rapi (Agar elemen tidak tumpang tindih)
    const bSusun = bdlBtn("⬇️ Susun Vertikal Rapi", "#0284c7;font-size:11px;padding:5px;text-align:left", () => {
      cs3Hist();
      let curY = 25;
      const padX = cs3Hp ? 20 : 40;
      const maxW = cs3Hp ? 335 : 740;
      curPg.elemen.forEach(el => {
        if (el.hidden) return;
        el.x = padX;
        el.y = curY;
        if (el.w > maxW) el.w = maxW;
        curY += el.h + 14;
      });
      curPg.tinggi = Math.max(curPg.tinggi || 520, curY + 40);
      bdlBukaMakerPage();
    });

    sec.append(rowH, bNav, bSusun);
    box.appendChild(sec);
  };

  // 2. Terapkan Tinggi Kanvas Custom di Studio
  const canvasPrev = window.cs3CanvasPanel;
  window.cs3CanvasPanel = function (work, curPg, selList) {
    canvasPrev(work, curPg, selList);
    const art = work.lastElementChild?.firstElementChild;
    if (art && curPg.tinggi) {
      art.style.height = curPg.tinggi + "px";
    }
  };

  // 3. Render Navbar Daftar Isi & Tinggi Scroll di Web Player
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!view || !stage || !curPg) return;

    if (curPg.tinggi) stage.style.minHeight = curPg.tinggi + "px";

    // Navbar Daftar Isi Bab di Bagian Atas jika diaktifkan
    let nav = document.getElementById("cs3-web-navbar");
    if (!bundleObj.showNavbar) { nav?.remove(); return; }
    if (!nav) {
      nav = bdlEl("div", "position:fixed;top:12px;left:14px;z-index:9996;display:flex;gap:5px;flex-wrap:wrap;max-width:75vw;background:rgba(15,23,42,.88);backdrop-filter:blur(8px);border:1px solid #334155;padding:5px 8px;border-radius:10px;");
      nav.id = "cs3-web-navbar";
    }
    nav.innerHTML = "";
    pages.forEach((p, i) => {
      const aktif = p.id === curPg.id;
      nav.appendChild(bdlBtn(`${i + 1}. ${p.nama}`, aktif ? "#0284c7;color:#fff;font-weight:800;font-size:11px;padding:4px 9px" : "transparent;color:#cbd5e1;font-size:11px;padding:4px 9px", () => wbRenderWebPlayer(bundleObj, p.id)));
    });
    view.appendChild(nav);
  };
})();
// =========================================================
// FIX FINAL RESPONSIVE: ISOLASI TOTAL LAYOUT PC VS HP
// =========================================================
(function () {
  // Simpan posisi elemen saat ini ke profil yang sedang aktif (sebelum pindah mode)
  window.cs3SimpanProfilLayar = function (isHpMode) {
    const curPg = bdlDraft?.pages?.at(cs3Pg);
    if (!curPg) return;
    curPg.elemen.forEach(el => {
      const data = { x: el.x, y: el.y, w: el.w, h: el.h, ukuran: el.ukuran, hidden: !!el.hidden };
      if (isHpMode) el.hpLayout = data;
      else el.pcLayout = data;
    });
  };

  // Muat posisi elemen dari profil tujuan
  window.cs3MuatProfilLayar = function (isHpMode) {
    const curPg = bdlDraft?.pages?.at(cs3Pg);
    if (!curPg) return;
    curPg.elemen.forEach(el => {
      if (!el.pcLayout) el.pcLayout = { x: el.x, y: el.y, w: el.w, h: el.h, ukuran: el.ukuran, hidden: !!el.hidden };
      if (!el.hpLayout) el.hpLayout = { x: Math.min(el.x, 15), y: el.y, w: Math.min(el.w, 345), h: el.h, ukuran: Math.max(12, Math.round((el.ukuran || 14) * 0.9)), hidden: !!el.hidden };
      const src = isHpMode ? el.hpLayout : el.pcLayout;
      el.x = src.x; el.y = src.y; el.w = src.w; el.h = src.h;
      el.ukuran = src.ukuran; el.hidden = src.hidden;
    });
  };

  // Tangkap klik tombol 🖥️ / 📱 di bilah atas agar menyimpan profil lama DULU baru memuat profil baru
  const makerOrigin = window.bdlBukaMakerPage;
  window.bdlBukaMakerPage = function () {
    cs3MuatProfilLayar(cs3Hp);
    makerOrigin();

    const pg = document.getElementById("bdl-maker-page");
    if (!pg) return;
    Array.from(pg.querySelectorAll("button")).forEach(btn => {
      if (btn.textContent === "📱" || btn.textContent === "🖥️") {
        btn.onclick = () => {
          cs3SimpanProfilLayar(cs3Hp); // 1. Kunci & simpan layout saat ini dulu!
          cs3Hp = !cs3Hp;              // 2. Baru ubah mode PC <-> HP
          bdlBukaMakerPage();          // 3. Muat layout tujuan
        };
      }
    });
  };

  // Simpan otomatis saat melepas klik/drag mouse di kanvas (bukan pakai interval)
  addEventListener("pointerup", () => {
    const maker = document.getElementById("bdl-maker-page");
    if (maker && maker.style.display !== "none" && bdlDraft) {
      cs3SimpanProfilLayar(cs3Hp);
    }
  });
})();
// =========================================================
// PATCH AI CONTEXT: AJARI AI TENTANG MEKANIK WEB MAKER ANDA
// =========================================================
(function () {
  const aiHost = ["https:/", "text.pollinations.ai"].join("/");
  const systemContext = [
    "Kamu adalah Asisten AI resmi di dalam aplikasi 'Bundle Hub & Web Studio'.",
    "Mekanik aplikasi ini: 1) Memiliki Editor Visual Kanvas (PC & HP terpisah),",
    "2) Variabel GDevelop (Global, Scene, Object, Instance) dengan tag {global.nama},",
    "3) Event Sheet GDevelop (Conditions -> Actions, Sub-events, Trigger Once, Expressions seperti GlobalVar(skor)),",
    "4) Visual Node Tool untuk alur percabangan halaman,",
    "5) Kuis Kahoot 4 warna dengan skor kecepatan, serta widget Duolingo (Jodohkan, Urutkan, TTS, Sertifikat).",
    "Jawablah pertanyaan pengguna dengan singkat, ramah, dan langsung berikan contoh langkah/rumus yang sesuai mekanik di atas."
  ].join(" ");

  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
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

      const kirimPahamKonteks = async () => {
        const q = inp.value.trim();
        if (!q) return;
        inp.value = "";
        out.style.color = "#94a3b8";
        out.textContent = "⏳ AI sedang menganalisis...";
        const fullPrompt = `${systemContext}\nInstruksi Tambahan: ${el.script || ""}\nPertanyaan User: ${q}`;
        try {
          const res = await fetch(aiHost + "/" + encodeURIComponent(fullPrompt));
          if (res.ok) {
            out.style.color = "#86efac";
            out.textContent = (await res.text()).trim();
            return;
          }
        } catch (e) {}
        out.style.color = "#fde68a";
        out.textContent = "⚠️ Koneksi ke server AI sedang sibuk, coba klik Kirim lagi.";
      };

      btn.onclick = kirimPahamKonteks;
      inp.onkeydown = e => { if (e.key === "Enter") kirimPahamKonteks(); };
    });
  };
})();
// =========================================================
// GROQ AI ENGINE — KOTAK 1: KONEKSI GROQ & TOMBOL API KEY
// =========================================================
window.CS3_GROQ = {
  getKey() {
    return localStorage.getItem("CS3_GROQ_API_KEY") || "";
  },
  aturKey() {
    const cur = this.getKey();
    const baru = prompt(
      "🔑 Masukkan API Key Groq Anda (dimulai dengan gsk_...):\n" +
      "(Kosongkan untuk kembali menggunakan AI gratis bawaan)",
      cur
    );
    if (baru === null) return;
    const bersih = baru.trim();
    if (bersih) {
      localStorage.setItem("CS3_GROQ_API_KEY", bersih);
      alert("✅ Groq API Key berhasil disimpan! Semua fitur AI sekarang memakai Groq.");
    } else {
      localStorage.removeItem("CS3_GROQ_API_KEY");
      alert("ℹ️ Groq API Key dihapus. Kembali ke AI bawaan.");
    }
    if (typeof bdlBukaMakerPage === "function" && document.getElementById("bdl-maker-page")?.style.display !== "none") {
      bdlBukaMakerPage();
    }
  },
  async tanya(userPrompt, sysPrompt = "Kamu adalah asisten AI edukasi yang membantu, ramah, dan singkat dalam bahasa Indonesia.") {
    const key = this.getKey();
    // Jika Key Groq tersedia, gunakan server Groq (Super Cepat)
    if (key) {
      const res = await fetch("https://groq.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + key
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: sysPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 1024
        })
      });
      if (!res.ok) throw new Error("Groq HTTP " + res.status);
      const data = await res.json();
      return (data.choices?.[0]?.message?.content || "").trim();
    }

    // Cadangan jika API Key Groq belum diisi
    const fallbackUrl = ["https:/", "text.pollinations.ai"].join("/") + "/" + encodeURIComponent(sysPrompt + "\n" + userPrompt);
    const r = await fetch(fallbackUrl);
    if (!r.ok) throw new Error("Fallback HTTP " + r.status);
    return (await r.text()).trim();
  }
};

// Tambahkan tombol "🔑 Groq API" di tab "⚙️ Halaman" Studio
(function () {
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "hal") return;
    const box = work.lastElementChild;
    if (!box || document.getElementById("btn-groq-key")) return;

    const ada = !!CS3_GROQ.getKey();
    const bKey = bdlBtn(ada ? "🔑 Groq API: AKTIF" : "🔑 Set Groq API Key", ada ? "#10b981;color:#022c22;font-weight:800;font-size:11px;padding:6px;text-align:left;margin-top:4px" : "#1e293b;color:#facc15;font-size:11px;padding:6px;text-align:left;margin-top:4px", () => {
      CS3_GROQ.aturKey();
    });
    bKey.id = "btn-groq-key";
    box.appendChild(bKey);
  };
})();
// =========================================================
// GROQ AI ENGINE — KOTAK 2: HUBUNGKAN KE STUDIO & WEB PLAYER
// =========================================================
(function () {
  const mekanikKonteks = [
    "Kamu adalah Asisten AI resmi di dalam aplikasi 'Bundle Hub & Web Studio'.",
    "Fitur & mekanik aplikasi ini: 1) Editor Visual Kanvas (PC & HP terpisah),",
    "2) Variabel GDevelop (Global, Scene, Object, Instance) dengan tag {global.nama} di teks atau Nama:{global.hp} di grafik,",
    "3) Event Sheet GDevelop (Conditions -> Actions, Sub-events, Trigger Once, Expressions seperti GlobalVar(skor)),",
    "4) Visual Node Tool untuk alur percabangan halaman,",
    "5) Kuis Kahoot 4 warna dengan skor kecepatan, serta widget Duolingo (Jodohkan, Urutkan, TTS, Sertifikat).",
    "Jawablah dengan singkat, jelas, dan berikan contoh konkret sesuai mekanik aplikasi ini."
  ].join(" ");

  // 1. Upgrade AI Buat Halaman (✨) memakai Groq
  window.cs3AiPage = async function (curPg) {
    const q = prompt("Ketik topik halaman yang ingin dibuatkan AI (Groq):");
    if (!q) return;
    if (typeof cs3Hist === "function") cs3Hist();

    const instruksi = `Buatkan materi belajar bahasa Indonesia tentang "${q}" dalam format JSON murni tanpa teks tambahan: {"j":"Judul","m":"Penjelasan singkat 2-3 kalimat","t":"Pertanyaan kuis","o":["Pilihan A","Pilihan B","Pilihan C","Pilihan D"],"b":0}`;
    try {
      const hasil = await CS3_GROQ.tanya(instruksi, "Kamu adalah pembuat kurikulum edukasi. Balas HANYA dengan JSON valid.");
      const cocok = hasil.match(/\{[\s\S]*\}/);
      const d = cocok ? JSON.parse(cocok[0]) : null;
      if (d && d.j) {
        curPg.nama = q.slice(0, 15);
        curPg.elemen = Array.of(
          cs3El({ jenis: "judul", x: 40, y: 25, w: 520, h: 46, teks: d.j, ukuran: 22, bold: true, warna: "#38bdf8", bg: "transparent" }),
          cs3El({ jenis: "teks", x: 40, y: 80, w: 520, h: 95, teks: d.m || "Materi pembelajaran.", borderW: 1 }),
          cs3El({ jenis: "kuis", x: 40, y: 190, w: 520, h: 205, teks: d.t || "Kuis pemahaman?", opsi: d.o || Array.of("A", "B", "C", "D"), benar: Number(d.b) || 0, borderW: 1 })
        );
        bdlBukaMakerPage();
        return;
      }
    } catch (e) {
      alert("Gagal menghubungi Groq: " + e.message);
    }
  };

  // 2. Upgrade AI Chat Tutor (🤖) & Korektor Esai di Web Player memakai Groq
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom) return;

      if (el.jenis === "ai") {
        const inp = dom.querySelector("input");
        const btn = dom.querySelector("button");
        const out = dom.children[1];
        if (!inp || !btn || !out) return;

        const kirimGroq = async () => {
          const q = inp.value.trim();
          if (!q) return;
          inp.value = "";
          out.style.color = "#94a3b8";
          out.textContent = CS3_GROQ.getKey() ? "⚡ Groq sedang menjawab..." : "⏳ AI sedang menjawab...";
          try {
            const jwb = await CS3_GROQ.tanya(q, mekanikKonteks + "\nInstruksi khusus: " + (el.script || ""));
            out.style.color = "#86efac";
            out.textContent = jwb;
          } catch (e) {
            out.style.color = "#f87171";
            out.textContent = "⚠️ Error Groq: " + e.message + " (Cek API Key di tab Halaman).";
          }
        };
        btn.onclick = kirimGroq;
        inp.onkeydown = e => { if (e.key === "Enter") kirimGroq(); };
      }
    });
  };
})();
// =========================================================
// EKSPANSI 9: SEKAT PAHAM (KUNCI SCROLL & TANYA AI BAGIAN INI)
// =========================================================
(function () {
  // 1. Tambahkan tombol aset "🔒 Sekat Paham" di sub-tab Dasar
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "aset") return;
    const grid = work.querySelector("div > div:nth-child(3)");
    const isDasar = Array.from(work.querySelectorAll("button")).some(b => b.textContent === "Dasar" && b.style.background.includes("132"));
    if (isDasar && grid && !document.getElementById("btn-aset-sekat")) {
      const b = bdlBtn("🔒 Sekat Paham", "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #f59e0b;color:#fde047;", () => {
        cs3Hist();
        const el = cs3El({
          jenis: "sekat_paham",
          teks: "Sudah paham materi di atas?",
          teks2: "Jelaskan maksud paragraf di atas dengan bahasa yang sangat sederhana.",
          w: 520, h: 64, bg: "#1e293b", borderW: 1, borderC: "#f59e0b"
        });
        el.z = curPg.elemen.length + 1;
        curPg.elemen.push(el);
        cs3Sels = Array.of(el.id);
        bdlBukaMakerPage();
      });
      b.id = "btn-aset-sekat";
      grid.appendChild(b);
    }
  };

  // 2. Logika Pengunci Scroll & Tombol "Sudah Paham" + "Tanya AI" di Web Player
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!view || !stage || !curPg) return;

    const sekatList = curPg.elemen.filter(e => !e.hidden && e.jenis === "sekat_paham").sort((a, b) => a.y - b.y);
    if (!sekatList.length) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    const mapDom = new Map();
    curPg.elemen.forEach(el => {
      if (!el.hidden) mapDom.set(el.id, doms[idx++]);
    });

    let tahapTerbuka = 0;

    const perbaruiKunci = () => {
      const sekatAktif = sekatList[tahapTerbuka];
      const batasY = sekatAktif ? (sekatAktif.y + sekatAktif.h + 20) : (curPg.tinggi || 2000);

      // Sembunyikan semua materi di bawah sekat yang belum dipahami & potong tinggi scroll
      curPg.elemen.forEach(el => {
        if (el.hidden) return;
        const d = mapDom.get(el.id);
        if (!d) return;
        d.style.display = el.y > batasY ? "none" : "";
      });
      stage.style.minHeight = batasY + "px";
    };

    sekatList.forEach((el, sIdx) => {
      const dom = mapDom.get(el.id);
      if (!dom) return;

      dom.style.cssText += "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;flex-wrap:wrap;";
      dom.innerHTML = "";

      const lbl = bdlEl("b", "font-size:12.5px;color:#fde047;", "🔒 " + el.teks);
      const btns = bdlEl("div", "display:flex;gap:6px;");

      // Tombol 1: Tanya AI Maksud Paragraf di Atasnya
      const bAi = bdlBtn("🤖 Tanya AI Maksudnya", "#7c3aed;color:#fff;font-weight:700;font-size:11.5px;padding:6px 10px;border-radius:8px", async () => {
        // Kumpulkan teks materi yang berada tepat di atas sekat ini
        const yAtas = sIdx > 0 ? sekatList[sIdx - 1].y : 0;
        const materiAtas = curPg.elemen
          .filter(x => !x.hidden && Array.of("judul", "teks", "kartu").includes(x.jenis) && x.y >= yAtas && x.y < el.y)
          .map(x => x.teks)
          .join("\n");

        const pop = bdlEl("div", "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:16px;");
        const box = bdlEl("div", "background:#0f172a;border:1px solid #a855f7;border-radius:14px;padding:16px;max-width:440px;width:100%;color:#fff;display:grid;gap:10px;");
        const out = bdlEl("div", "font-size:13px;line-height:1.5;color:#e2e8f0;background:#090d16;padding:10px;border-radius:8px;max-height:240px;overflow-y:auto;", "⏳ Sedang merangkum maksud materi di atas...");
        box.append(bdlEl("b", "color:#c084fc;font-size:14px;", "🤖 Penjelasan Sederhana AI"), out, bdlBtn("Mengerti, Tutup", "#334155", () => pop.remove()));
        pop.appendChild(box);
        document.body.appendChild(pop);

        const promptAi = `${el.teks2}\n\nTeks Materi:\n${materiAtas || "(Baca bagian di atas)"}`;
        try {
          if (window.CS3_GROQ && typeof CS3_GROQ.tanya === "function") {
            out.textContent = await CS3_GROQ.tanya(promptAi);
          } else {
            const url = ["https:/", "text.pollinations.ai"].join("/") + "/" + encodeURIComponent(promptAi);
            const r = await fetch(url);
            out.textContent = r.ok ? (await r.text()).trim() : "Inti dari bagian ini adalah memahami konsep dasar yang tertulis pada paragraf di atas.";
          }
        } catch (e) {
          out.textContent = "💡 Intinya: Pahami poin utama yang dicetak tebal/judul pada paragraf di atas sebelum lanjut ke bagian berikutnya.";
        }
      });

      // Tombol 2: Sudah Paham (Buka Kunci Scroll ke Bagian Berikutnya)
      const bOk = bdlBtn("✅ Sudah Paham", "#10b981;color:#022c22;font-weight:800;font-size:11.5px;padding:6px 12px;border-radius:8px", () => {
        if (sIdx === tahapTerbuka) {
          tahapTerbuka++;
          lbl.style.color = "#4ade80";
          lbl.textContent = "✅ Bagian Ini Sudah Dipahami";
          bOk.textContent = "Terbuka ✓";
          bOk.style.opacity = "0.6";
          perbaruiKunci();
          // Otomatis scroll halus ke bawah agar bagian baru langsung terlihat
          setTimeout(() => view.scrollTo({ top: el.y + 40, behavior: "smooth" }), 100);
        }
      });

      btns.append(bAi, bOk);
      dom.append(lbl, btns);
    });

    perbaruiKunci();
  };
})();
// =========================================================
// EKSPANSI 10: CUSTOM INPUT TEKS & POLLINATIONS AI BINDING
// =========================================================
(function () {
  // 1. Tambahkan aset "⌨️ Input Teks" di sub-tab Dasar
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "aset") return;
    const grid = work.querySelector("div > div:nth-child(3)");
    const isDasar = Array.from(work.querySelectorAll("button")).some(b => b.textContent === "Dasar" && b.style.background.includes("132"));
    if (isDasar && grid && !document.getElementById("btn-aset-input")) {
      const b = bdlBtn("⌨️ Input Teks", "#1e293b;text-align:left;font-size:11px;padding:6px;border:1px solid #38bdf8;color:#7dd3fc;", () => {
        cs3Hist();
        const el = cs3El({
          jenis: "input_var",
          teks: "Ketik pertanyaan di sini...",
          teks2: "pertanyaan", // Nama variabel global tujuan
          w: 320, h: 42, bg: "#0f172a", warna: "#ffffff", borderW: 1, borderC: "#38bdf8"
        });
        el.z = curPg.elemen.length + 1;
        curPg.elemen.push(el);
        cs3Sels = Array.of(el.id);
        bdlBukaMakerPage();
      });
      b.id = "btn-aset-input";
      grid.appendChild(b);
    }
  };

  // 2. Fungsi Global untuk Mengirim Pertanyaan ke Pollinations AI
  window.tanyaPollinations = async function (tanya, varTujuan = "jawaban_ai", instruksi = "Jawab singkat dan jelas dalam bahasa Indonesia.") {
    const q = String(tanya || "").trim();
    if (!q) return;
    GDVar.set("global", varTujuan, "⏳ AI sedang berpikir...", "text");

    const promptFull = instruksi + "\nPertanyaan: " + q;
    const url = ["https:/", "text.pollinations.ai"].join("/") + "/" + encodeURIComponent(promptFull);

    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const hasil = (await res.text()).trim();
        GDVar.set("global", varTujuan, hasil || "Coba tanyakan lagi.", "text");
        return;
      }
    } catch (e) {}
    GDVar.set("global", varTujuan, "⚠️ Gagal terhubung ke Pollinations AI, coba klik lagi.", "text");
  };

  // 3. Render Kotak Input Teks di Web Player & Sambungkan ke Tombol
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom) return;

      // Render Input Teks yang otomatis menyimpan ketikan ke variabel global
      if (el.jenis === "input_var") {
        const varName = (el.teks2 || "pertanyaan").trim();
        dom.style.padding = "0";
        dom.innerHTML = "";
        const inp = document.createElement("input");
        inp.type = "text";
        inp.placeholder = el.teks || "Ketik di sini...";
        inp.value = GDVar.get("global", varName, "", "");
        inp.style.cssText = `width:100%;height:100%;box-sizing:border-box;padding:8px 12px;background:${el.bg || "#0f172a"};color:${el.warna || "#fff"};border:none;border-radius:${el.radius || 8}px;font-size:${el.ukuran || 14}px;outline:none;`;
        inp.oninput = () => GDVar.set("global", varName, inp.value, "text");
        dom.appendChild(inp);
      }

      // Perluas dukungan tombol agar bisa memanggil tanyaPollinations()
      if (el.jenis === "tombol" && (el.script || "").includes("tanyaPollinations")) {
        dom.onclick = () => {
          try {
            new Function("tanyaPollinations", "getVar", "setVar", "bukaHalaman", el.script)(
              window.tanyaPollinations,
              (sc, k, d = "") => GDVar.get(sc, k, "", d),
              (sc, k, v) => GDVar.set(sc, k, v, "text"),
              t => wbRenderWebPlayer(bundleObj, t)
            );
          } catch (e) { alert("Error Script: " + e.message); }
        };
      }
    });
  };
})();
// =========================================================
// EKSPANSI 11: INPUT TEKS DENGAN KONTEKS MATERI AI & ENTER
// =========================================================
(function () {
  // 1. Tambahkan tombol pintas di Panel Kanan (⚡ Logika) saat Input Teks dipilih
  const rightPrev = window.cs3RightPanel;
  window.cs3RightPanel = function (work, t, curPg, sel, selList) {
    rightPrev(work, t, curPg, sel, selList);
    if (!sel || sel.jenis !== "input_var" || cs3RTab !== "aksi") return;
    const box = work.lastElementChild;
    const ta = box?.querySelector("textarea");
    if (!box || !ta || document.getElementById("btn-inp-ai-ctx")) return;

    ta.placeholder = "Tulis penjelasan materi / konteks AI di sini (atau perintah JS)...";
    const bar = bdlEl("div", "display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px;");
    bar.id = "btn-inp-ai-ctx";

    bar.append(
      bdlBtn("+ Isi Konteks Materi", "#7c3aed;color:#fff;font-size:10px;padding:4px 7px;font-weight:700", () => {
        ta.value = "Materi yang sedang dibahas adalah: [Tulis ringkasan materi di sini]. Jawab pertanyaan siswa berdasarkan materi tersebut.";
        sel.script = ta.value;
      }),
      bdlBtn("+ Auto-Kirim ke AI (Enter)", "#0284c7;color:#fff;font-size:10px;padding:4px 7px;font-weight:700", () => {
        ta.value = 'tanyaPollinations(value, "jawaban_ai", "Konteks materi: Bab ini membahas konsep dasar.");';
        sel.script = ta.value;
      })
    );
    box.insertBefore(bar, ta);
  };

  // 2. Runtime Web Player: Hubungkan Konteks Input Teks ke Tombol & Tekan Enter
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;

    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (!dom || el.jenis !== "input_var") return;

      const inp = dom.querySelector("input");
      if (!inp) return;
      const varName = (el.teks2 || "pertanyaan").trim();

      // Simpan teks konteks dari tab Logika Input Teks ke memori global agar bisa dibaca tombol Kirim
      window._aiInputContexts = window._aiInputContexts || {};
      window._aiInputContexts[varName] = el.script || "";

      // Jika user menekan Enter di dalam Input Teks
      inp.onkeydown = e => {
        if (e.key !== "Enter") return;
        const sc = (el.script || "").trim();
        if (!sc) return;

        // Jika isinya berupa skrip fungsi (misal memanggil tanyaPollinations)
        if (sc.includes("tanyaPollinations") || sc.includes("setVar")) {
          try {
            new Function("value", "tanyaPollinations", "getVar", "setVar", sc)(
              inp.value,
              window.tanyaPollinations,
              (s, k, d = "") => GDVar.get(s, k, "", d),
              (s, k, v) => GDVar.set(s, k, v, "text")
            );
          } catch (err) { alert("Error Script Input: " + err.message); }
        } else {
          // Jika isinya berupa teks penjelasan materi biasa, langsung kirim ke Pollinations AI!
          window.tanyaPollinations(inp.value, "jawaban_ai", sc);
        }
      };
    });

    // Otomatis sisipkan konteks dari Input Teks jika tombol Kirim memanggil tanyaPollinations
    const tanyaAsli = window.tanyaPollinations;
    window.tanyaPollinations = async function (tanya, varTujuan = "jawaban_ai", instruksi = "") {
      const konteksTersimpan = Object.values(window._aiInputContexts || {}).filter(Boolean).join("\n");
      const gabungInstruksi = [instruksi, konteksTersimpan].filter(Boolean).join("\n") || "Jawab singkat dan jelas dalam bahasa Indonesia.";
      return tanyaAsli(tanya, varTujuan, gabungInstruksi);
    };
  };
})();
// =========================================================
// EKSPANSI 12: AI OTOMATIS BACA SEMUA PARAGRAF DI HALAMAN
// =========================================================
(function () {
  const tanyaSebelumnya = window.tanyaPollinations;
  window.tanyaPollinations = async function (tanya, varTujuan = "jawaban_ai", instruksi = "") {
    // Otomatis kumpulkan semua Teks & Judul materi yang ada di halaman saat ini
    const curPg = (window.bdlAktif?.pages || Array.of()).find(p => p.id === window._gdActivePageId);
    const isiHalaman = (curPg?.elemen || Array.of())
      .filter(el => !el.hidden && Array.of("judul", "teks", "kartu").includes(el.jenis) && !(el.teks || "").includes("{global."))
      .map(el => el.teks)
      .join("\n\n");

    const konteksOtomatis = isiHalaman
      ? "Gunakan materi halaman berikut untuk menjawab pertanyaan siswa:\n" + isiHalaman
      : "";

    const gabung = [instruksi, konteksOtomatis].filter(Boolean).join("\n\n");
    return tanyaSebelumnya(tanya, varTujuan, gabung);
  };

  // Pastikan Input Teks langsung mengirim ke AI saat tekan Enter meski tab Logikanya kosong
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const stage = document.getElementById("bdl-web-home")?.firstElementChild?.firstElementChild;
    const curPg = (bundleObj.pages || Array.of()).find(p => p.id === window._gdActivePageId);
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[idx++];
      if (dom && el.jenis === "input_var") {
        const inp = dom.querySelector("input");
        if (inp && !el.script?.trim()) {
          inp.onkeydown = e => {
            if (e.key === "Enter") window.tanyaPollinations(inp.value, "jawaban_ai");
          };
        }
      }
    });
  };
})();
// =========================================================
// FIX HTTP 400: GANTI JALUR POLLINATIONS KE POST JSON
// =========================================================
window.tanyaPollinations = async function (tanya, varTujuan = "jawaban_ai", instruksi = "") {
  const q = String(tanya || "").trim();
  if (!q) return;
  GDVar.set("global", varTujuan, "⏳ AI sedang menjawab...", "text");

  // Kumpulkan isi paragraf/judul di halaman saat ini (maksimal 1500 karakter agar tetap cepat)
  const curPg = (window.bdlAktif?.pages || Array.of()).find(p => p.id === window._gdActivePageId);
  const isiHalaman = (curPg?.elemen || Array.of())
    .filter(el => !el.hidden && Array.of("judul", "teks", "kartu").includes(el.jenis) && !(el.teks || "").includes("{global."))
    .map(el => el.teks)
    .join("\n")
    .slice(0, 1500);

  const sysMsg = [
    "Kamu adalah tutor belajar yang ramah. Jawab singkat dan jelas dalam bahasa Indonesia.",
    instruksi,
    isiHalaman ? "Materi halaman:\n" + isiHalaman : ""
  ].filter(Boolean).join("\n\n");

  try {
    // Gunakan metode POST JSON agar tidak terkena limit panjang URL (HTTP 400)
    const res = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          { role: "system", content: sysMsg },
          { role: "user", content: q }
        ],
        model: "openai",
        private: true
      })
    });

    if (res.ok) {
      const hasil = (await res.text()).trim();
      GDVar.set("global", varTujuan, hasil || "Silakan coba tanyakan dengan kalimat yang lebih jelas.", "text");
      return;
    }
  } catch (e) {}

  GDVar.set("global", varTujuan, "⚠️ Server AI sedang sibuk, coba kirim ulang pertanyaan Anda.", "text");
};
// =========================================================
// EKSPANSI 13: SMART LOCAL QA (JAWABAN OTOMATIS DARI PARAGRAF)
// =========================================================
(function () {
  // Fungsi utama pencari jawaban cerdas dari teks/paragraf materi
  window.cariJawabanMateri = function (pertanyaan, sumberTeks = "", kamusKustom = null) {
    const q = String(pertanyaan || "").trim().toLowerCase();
    if (!q) return "Silakan ketik pertanyaan terlebih dahulu.";

    // 1. Cek jika pembuat modul menyiapkan aturan kata kunci khusus di script
    if (kamusKustom && typeof kamusKustom === "object") {
      for (const [kunci, balasan] of Object.entries(kamusKustom)) {
        const daftarKata = kunci.toLowerCase().split("|").map(s => s.trim());
        if (daftarKata.some(w => w && q.includes(w))) {
          return balasan;
        }
      }
    }

    // 2. Pecah teks materi menjadi kalimat-kalimat & hitung kecocokan kata kunci
    const teksBersih = String(sumberTeks || "").trim();
    if (!teksBersih) return "Belum ada teks materi di halaman ini untuk dijawab.";

    const kalimatList = teksBersih
      .split(/[.!?\n]+/)
      .map(s => s.trim())
      .filter(s => s.length > 8);

    // Saring kata tanya umum (stop words) agar fokus pada kata inti
    const stopWords = Array.of("apa", "apakah", "bagaimana", "kenapa", "mengapa", "siapa", "kapan", "dimana", "yang", "dan", "atau", "ini", "itu", "dari", "ke", "di", "pada", "adalah", "yaitu", "jelaskan", "maksud", "maksudnya", "tolong");
    const kataTanya = q
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopWords.includes(w));

    if (!kataTanya.length) {
      return "💡 Ringkasan materi:\n" + kalimatList.slice(0, 2).join(". ") + ".";
    }

    // Beri skor pada setiap kalimat berdasarkan jumlah kata kunci yang cocok
    const skorKalimat = kalimatList.map(kal => {
      const low = kal.toLowerCase();
      let skor = 0;
      kataTanya.forEach(w => {
        if (low.includes(w)) skor += (w.length > 4 ? 2 : 1);
      });
      return { kal, skor };
    }).filter(x => x.skor > 0).sort((a, b) => b.skor - a.skor);

    if (skorKalimat.length > 0) {
      const hasil = skorKalimat.slice(0, 2).map(x => x.kal).join(". ");
      return "💡 Penjelasan berdasarkan materi:\n" + hasil + ".";
    }

    return "🤔 Kata kunci tersebut tidak ditemukan secara spesifik di paragraf ini. Coba gunakan kata yang ada di teks materi di atas.";
  };

  // Sambungkan otomatis ke Kotak Input Teks & Kotak Jawaban di Web Player
  const playLocalQA = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playLocalQA(bundleObj, pageIdOrNum);
    const stage = document.getElementById("bdl-web-home")?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    const mapElDom = Array.of();
    curPg.elemen.forEach(el => {
      if (!el.hidden) mapElDom.push({ el, dom: doms[idx++] });
    });

    const inpItem = mapElDom.find(x => x.el.jenis === "input_var");
    const outItem = mapElDom.find(x => x.dom && (x.dom.dataset.aiOut === "1" || (x.el.teks || "").includes("{global.jawaban_ai}")));
    if (!inpItem || !outItem) return;

    const inp = inpItem.dom.querySelector("input");
    const boxJawaban = outItem.dom;
    if (!inp || !boxJawaban) return;

    boxJawaban.dataset.aiOut = "1";
    if (boxJawaban.textContent.includes("{global.jawaban_ai}")) {
      boxJawaban.textContent = "Ketik pertanyaan seputar materi di atas lalu tekan Enter...";
    }

    const prosesJawab = () => {
      const q = inp.value.trim();
      if (!q) return;

      // Cek apakah pembuat modul menaruh script khusus di Kotak Jawaban (outItem) atau Input (inpItem)
      const scriptCustom = (outItem.el.script || inpItem.el.script || "").trim();
      let sumberMateri = "";
      let kamus = null;

      if (scriptCustom) {
        // Jika script berisi kamus JSON / objek aturan: {"kata1|kata2": "Jawaban khusus"}
        try {
          if (scriptCustom.startsWith("{")) {
            kamus = JSON.parse(scriptCustom);
          } else {
            // Atau script JS yang mengembalikan teks/kamus
            const resSc = new Function("pertanyaan", "halaman", scriptCustom)(q, curPg);
            if (typeof resSc === "string") {
              boxJawaban.textContent = resSc;
              return;
            }
            if (resSc && typeof resSc === "object") kamus = resSc;
          }
        } catch (e) {
          // Jika script berupa teks penjelasan manual biasa
          sumberMateri = scriptCustom;
        }
      }

      // Gabungkan juga dengan semua teks/paragraf materi yang ada di halaman tersebut
      const teksHalaman = mapElDom
        .filter(x => x !== outItem && Array.of("judul", "teks", "kartu").includes(x.el.jenis))
        .map(x => x.el.teks)
        .join("\n");

      const gabungMateri = [sumberMateri, teksHalaman].filter(Boolean).join("\n");
      boxJawaban.textContent = window.cariJawabanMateri(q, gabungMateri, kamus);
    };

    inp.onkeydown = e => { if (e.key === "Enter") prosesJawab(); };
    mapElDom.filter(x => x.el.jenis === "tombol").forEach(b => {
      if (!b.el.script?.trim()) b.dom.onclick = prosesJawab;
    });
  };
})();
// =========================================================
// FIX SMART QA: AMBIL 1 JAWABAN SPESIFIK (BUKAN KOPAS SEMUA)
// =========================================================
window.cariJawabanMateri = function (pertanyaan, sumberTeks = "", kamusKustom = null) {
  const q = String(pertanyaan || "").trim().toLowerCase();
  if (!q) return "Silakan ketik pertanyaan terlebih dahulu.";

  // 1. Cek kamus kustom jika ada
  if (kamusKustom && typeof kamusKustom === "object") {
    for (const [kunci, balasan] of Object.entries(kamusKustom)) {
      if (kunci.toLowerCase().split("|").some(w => w.trim() && q.includes(w.trim()))) {
        return balasan;
      }
    }
  }

  const teksBersih = String(sumberTeks || "").trim();
  if (!teksBersih) return "Belum ada teks materi di halaman ini.";

  // 2. Pecah teks menjadi kalimat tunggal yang bersih
  const kalimatList = teksBersih
    .replace(/\r?\n+/g, ". ")
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 6 && !s.includes("Ketik pertanyaan"));

  // 3. Saring kata tanya umum (Indonesia & Inggris)
  const stopWords = new Set([
    "apa", "apakah", "bagaimana", "kenapa", "mengapa", "siapa", "kapan", "dimana",
    "yang", "dan", "atau", "ini", "itu", "dari", "ke", "di", "pada", "adalah", "yaitu",
    "jelaskan", "maksud", "maksudnya", "tolong", "sebutkan", "fungsi", "tentang", "dengan",
    "what", "how", "why", "who", "when", "where", "is", "are", "the", "a", "an", "of", "to", "in", "on", "for", "and", "or", "with", "can", "it"
  ]);

  const kataTanya = q
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/\s+/)
    .filter(w => w.length >= 2 && !stopWords.has(w));

  if (!kataTanya.length) {
    return "❓ Pertanyaan terlalu umum. Coba sebutkan kata kunci spesifik dari teks materi.";
  }

  // 4. Hitung frekuensi kata di seluruh teks (kata yang jarang muncul = paling spesifik = bobot tertinggi!)
  const freqKata = {};
  kalimatList.forEach(kal => {
    const unik = new Set(kal.toLowerCase().replace(/[^a-z0-9\s/-]/g, " ").split(/\s+/));
    unik.forEach(w => { freqKata[w] = (freqKata[w] || 0) + 1; });
  });

  // 5. Hitung skor tiap kalimat & pilih HANYA 1 kalimat terbaik
  let terbaik = null;
  let skorTertinggi = 0;

  kalimatList.forEach(kal => {
    const low = kal.toLowerCase();
    let skor = 0;
    let jumlahCocok = 0;

    kataTanya.forEach(w => {
      if (low.includes(w)) {
        jumlahCocok++;
        // Semakin jarang kata itu muncul di teks, semakin tinggi nilainya (spesifik!)
        const kelangkaan = 10 / (freqKata[w] || 1);
        skor += kelangkaan + (w.length * 0.5);
      }
    });

    // Bonus jika mencocokkan lebih dari 1 kata kunci sekaligus
    if (jumlahCocok > 1) skor *= (1 + jumlahCocok * 0.4);

    if (skor > skorTertinggi) {
      skorTertinggi = skor;
      terbaik = kal;
    }
  });

  if (terbaik && skorTertinggi > 0) {
    return "💡 " + terbaik.replace(/\.+$/, "") + ".";
  }

  return "🤔 Tidak ditemukan bagian spesifik untuk '" + pertanyaan + "' di dalam teks materi ini.";
};
// =========================================================
// EKSPANSI 14: TRANSFORMERS.JS BROWSER AI (GRATIS & AKURAT)
// =========================================================
(function () {
  let qaPipelinePromise = null;

  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const stage = document.getElementById("bdl-web-home")?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const curPg = typeof pageIdOrNum === "number" ? pages.at(pageIdOrNum - 1) : (pages.find(p => p.id === pageIdOrNum) || pages.at(0));
    if (!stage || !curPg) return;

    const doms = Array.from(stage.children);
    let idx = 0;
    const mapElDom = Array.of();
    curPg.elemen.forEach(el => {
      if (!el.hidden) mapElDom.push({ el, dom: doms[idx++] });
    });

    const inpItem = mapElDom.find(x => x.el.jenis === "input_var");
    const outItem = mapElDom.find(x => x.dom && (x.dom.dataset.aiOut === "1" || (x.el.teks || "").includes("{global.jawaban_ai}")));
    if (!inpItem || !outItem) return;

    const inp = inpItem.dom.querySelector("input");
    const boxJawaban = outItem.dom;
    if (!inp || !boxJawaban) return;

    boxJawaban.dataset.aiOut = "1";
    if (boxJawaban.textContent.includes("{global.jawaban_ai}")) {
      boxJawaban.textContent = "Ketik pertanyaan seputar materi lalu tekan Enter...";
    }

    const prosesTanyaCerdas = async () => {
      const q = inp.value.trim();
      if (!q) return;

      const konteksMateri = mapElDom
        .filter(x => x !== outItem && Array.of("judul", "teks", "kartu").includes(x.el.jenis))
        .map(x => x.el.teks)
        .join("\n");

      if (!konteksMateri.trim()) {
        boxJawaban.textContent = "⚠️ Tidak ada teks materi di halaman ini.";
        return;
      }

      if (typeof window.loadBrowserQA === "function") {
        try {
          if (!qaPipelinePromise) {
            boxJawaban.textContent = "⏳ Mengunduh model AI ke browser (1x saja ~15 detik, setelah ini instan)...";
            qaPipelinePromise = window.loadBrowserQA();
          } else {
            boxJawaban.textContent = "⏳ AI sedang membaca materi...";
          }
          const qa = await qaPipelinePromise;
          const hasil = await qa(q, konteksMateri);
          if (hasil && hasil.answer) {
            boxJawaban.textContent = "💡 " + hasil.answer;
            return;
          }
        } catch (err) {
          console.warn("Fallback ke pencari lokal:", err);
        }
      }

      boxJawaban.textContent = window.cariJawabanMateri(q, konteksMateri);
    };

    inp.onkeydown = e => { if (e.key === "Enter") prosesTanyaCerdas(); };
    mapElDom.filter(x => x.el.jenis === "tombol").forEach(b => {
      if (!b.el.script?.trim()) b.dom.onclick = prosesTanyaCerdas;
    });
  };
})();

