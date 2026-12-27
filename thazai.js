// =========================================================
// thazai.js — VERSI AMAN UNTUK GITHUB PAGES (AUTO-DETECT)
// =========================================================
(function () {
  const isLocalServer = location.hostname === "localhost" || location.hostname === "127.0.0.1";

  const playThaz = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playThaz(bundleObj, pageIdOrNum);
    const stage = document.getElementById("bdl-web-home")?.firstElementChild?.firstElementChild;
    if (!stage) return;

    const inp = stage.querySelector("input[type='text']");
    const boxJawaban = Array.from(stage.children).find(el => el.dataset.aiOut === "1" || el.textContent.includes("{global.jawaban_ai}"));
    if (!inp || !boxJawaban) return;

    boxJawaban.dataset.aiOut = "1";
    if (boxJawaban.textContent.includes("{global.jawaban_ai}")) {
      boxJawaban.textContent = "⚡ ThazAI siap membantu! Ketik pertanyaan lalu tekan Enter...";
    }

    const jalankan = async () => {
      const q = inp.value.trim();
      if (!q) return;
      const materi = Array.from(stage.children)
        .filter(d => d !== boxJawaban && !d.querySelector("input,button"))
        .map(d => d.textContent.trim())
        .join("\n");

      // 1. Jika dibuka di laptop Anda (localhost:3000), pakai Server ThazAI Node.js
      if (isLocalServer) {
        boxJawaban.textContent = "⚡ ThazAI sedang berpikir...";
        try {
          const res = await fetch("/v1/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer thaz_sk_rahasia_998877" },
            body: JSON.stringify({ pertanyaan: q, materi })
          });
          if (res.ok) {
            const data = await res.json();
            boxJawaban.textContent = "⚡ ThazAI:\n" + data.jawaban;
            return;
          }
        } catch (e) {}
      }

      // 2. Jika dibuka di GitHub Pages oleh orang lain, otomatis pakai Mesin Lokal Aman
      if (typeof window.cariJawabanMateri === "function") {
        boxJawaban.textContent = "⚡ ThazAI:\n" + window.cariJawabanMateri(q, materi);
      }
    };

    inp.onkeydown = e => { if (e.key === "Enter") jalankan(); };
    stage.querySelectorAll("button").forEach(b => { if (!b.onclick) b.onclick = jalankan; });
  };
})();
