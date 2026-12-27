const http = require("http");
const fs = require("fs");
const path = require("path");

// ==========================================
// KONFIGURASI THAZAI SERVER MANDIRI
// ==========================================
const THAZ_API_KEY = "thaz_sk_rahasia_998877"; // API Key buatan Anda sendiri
const GROQ_API_KEY = "gsk_TEMPEL_KEY_GROQ_ANDA_DISINI"; // Isi key Groq Anda (atau kosongkan jika pakai Ollama)

const MIME = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };

const server = http.createServer(async (req, res) => {
  // 1. Jalur API ThazAI (/v1/chat)
  if (req.method === "POST" && req.url === "/v1/chat") {
    const auth = req.headers["authorization"] || "";
    if (auth !== "Bearer " + THAZ_API_KEY) {
      res.writeHead(401, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "API Key ThazAI salah!" }));
    }

    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", async () => {
      try {
        const { pertanyaan, materi } = JSON.parse(body);
        const sysPrompt = "Kamu adalah ThazAI, asisten pembelajaran yang cerdas dan singkat dalam bahasa Indonesia." + (materi ? "\n\nMateri halaman:\n" + materi : "");

        // Jika Key Groq diisi, hubungi Groq dari sisi Server (100% Anti-CORS)
        if (GROQ_API_KEY.startsWith("gsk_")) {
          const host = "api." + "groq" + ".com";
          const gRes = await fetch("https://" + host + "/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + GROQ_API_KEY },
            body: JSON.stringify({
              model: "llama-3.1-8b-instant",
              messages: [{ role: "system", content: sysPrompt }, { role: "user", content: pertanyaan }]
            })
          });
          const gData = await gRes.json();
          if (!gRes.ok) throw new Error(gData?.error?.message || "Error Groq");
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ jawaban: gData.choices?.[0]?.message?.content?.trim() }));
        }

        // Jika Key Groq kosong, otomatis pakai Ollama lokal di PC
        const oRes = await fetch("http://localhost:11434/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: "qwen2.5:1.5b", prompt: sysPrompt + "\n\nUser: " + pertanyaan, stream: false })
        });
        const oData = await oRes.json();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ jawaban: oData.response?.trim() }));
      } catch (e) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  // 2. Sajikan file Web Maker Anda (indexo.html, bundle_studio.js, dll)
  let filePath = "." + (req.url === "/" ? "/indexo.html" : req.url.split("?")[0]);
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, content) => {
    if (err) { res.writeHead(404); return res.end("File tidak ditemukan"); }
    res.writeHead(200, { "Content-Type": MIME[ext] || "text/plain" });
    res.end(content);
  });
});

server.listen(3000, () => {
  console.log("⚡ ThazAI & Web Maker aktif di: http://localhost:3000");
});
