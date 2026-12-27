// =========================================================
// event_sheet.js — KOTAK 1: ENGINE & 55+ CONDITIONS (KONDISI)
// =========================================================
window.ES_ENGINE = {
  // Daftar 55+ Kondisi Siap Pakai (Bisa diperluas kapan saja)
  conditions: {
    // 1. Pemicu Halaman & Waktu (1-10)
    on_scene_start: { kat: "Halaman & Waktu", label: "Saat Halaman Baru Dibuka", params: [], fn: (ctx) => ctx.event === "start" },
    on_every_tick: { kat: "Halaman & Waktu", label: "Setiap Detik (Timer Loop)", params: ["detik"], fn: (ctx, p) => ctx.event === "tick" && (ctx.sec % (Number(p[0]) || 1) === 0) },
    time_greater: { kat: "Halaman & Waktu", label: "Waktu di Halaman > X Detik", params: ["detik"], fn: (ctx, p) => ctx.sec > Number(p[0]) },
    time_less: { kat: "Halaman & Waktu", label: "Waktu di Halaman < X Detik", params: ["detik"], fn: (ctx, p) => ctx.sec < Number(p[0]) },
    time_exact: { kat: "Halaman & Waktu", label: "Waktu di Halaman Tepat X Detik", params: ["detik"], fn: (ctx, p) => ctx.sec === Number(p[0]) },
    is_mobile_view: { kat: "Halaman & Waktu", label: "Dibuka di Layar HP (Mobile)", params: [], fn: () => window.innerWidth <= 600 },
    is_desktop_view: { kat: "Halaman & Waktu", label: "Dibuka di Layar PC (Desktop)", params: [], fn: () => window.innerWidth > 600 },
    is_fullscreen: { kat: "Halaman & Waktu", label: "Sedang Mode Layar Penuh", params: [], fn: () => !!document.fullscreenElement },
    page_number_is: { kat: "Halaman & Waktu", label: "Sedang Berada di Halaman Ke-N", params: ["nomor"], fn: (ctx, p) => (ctx.pageIndex + 1) === Number(p[0]) },
    is_online: { kat: "Halaman & Waktu", label: "Perangkat Terhubung Internet", params: [], fn: () => navigator.onLine },

    // 2. Interaksi Elemen & Klik (11-22)
    on_obj_click: { kat: "Interaksi Objek", label: "Saat Objek Diklik", params: ["id_objek"], fn: (ctx, p) => ctx.event === "click" && ctx.targetId === p[0] },
    on_any_btn_click: { kat: "Interaksi Objek", label: "Saat Sembarang Tombol Diklik", params: [], fn: (ctx) => ctx.event === "click" && ctx.targetJenis === "tombol" },
    obj_is_visible: { kat: "Interaksi Objek", label: "Objek Sedang Terlihat", params: ["id_objek"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); return d && d.style.display !== "none"; } },
    obj_is_hidden: { kat: "Interaksi Objek", label: "Objek Sedang Tersembunyi", params: ["id_objek"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); return !d || d.style.display === "none"; } },
    obj_text_equals: { kat: "Interaksi Objek", label: "Teks Objek Sama Dengan", params: ["id_objek", "teks"], fn: (ctx, p) => document.getElementById("wb-el-" + p[0])?.textContent.trim() === String(p[1]) },
    obj_text_contains: { kat: "Interaksi Objek", label: "Teks Objek Mengandung Kata", params: ["id_objek", "kata"], fn: (ctx, p) => (document.getElementById("wb-el-" + p[0])?.textContent || "").includes(String(p[1])) },
    obj_x_greater: { kat: "Interaksi Objek", label: "Posisi X Objek > Nilai", params: ["id_objek", "x"], fn: (ctx, p) => parseFloat(document.getElementById("wb-el-" + p[0])?.style.left || 0) > Number(p[1]) },
    obj_y_greater: { kat: "Interaksi Objek", label: "Posisi Y Objek > Nilai", params: ["id_objek", "y"], fn: (ctx, p) => parseFloat(document.getElementById("wb-el-" + p[0])?.style.top || 0) > Number(p[1]) },
    obj_opacity_less: { kat: "Interaksi Objek", label: "Transparansi Objek < Nilai", params: ["id_objek", "op"], fn: (ctx, p) => parseFloat(document.getElementById("wb-el-" + p[0])?.style.opacity || 1) < Number(p[1]) },
    on_key_pressed: { kat: "Interaksi Objek", label: "Saat Tombol Keyboard Ditekan", params: ["huruf_tombol"], fn: (ctx, p) => ctx.event === "key" && ctx.key?.toLowerCase() === String(p[0]).toLowerCase() },
    on_scroll_bottom: { kat: "Interaksi Objek", label: "Saat Halaman Di-scroll Sampai Bawah", params: [], fn: (ctx) => ctx.event === "scroll_bottom" },
    on_tab_leave: { kat: "Interaksi Objek", label: "Saat Siswa Pindah Tab Browser", params: [], fn: (ctx) => ctx.event === "tab_leave" },

    // 3. Variabel Global, Scene & Instance (23-38)
    gvar_eq: { kat: "Variabel", label: "Global Var == Nilai", params: ["nama_var", "nilai"], fn: (ctx, p) => String(GDVar.get("global", p[0], "", "")) === String(p[1]) },
    gvar_neq: { kat: "Variabel", label: "Global Var != Nilai", params: ["nama_var", "nilai"], fn: (ctx, p) => String(GDVar.get("global", p[0], "", "")) !== String(p[1]) },
    gvar_gt: { kat: "Variabel", label: "Global Var > Angka", params: ["nama_var", "angka"], fn: (ctx, p) => Number(GDVar.get("global", p[0], "", 0)) > Number(p[1]) },
    gvar_gte: { kat: "Variabel", label: "Global Var >= Angka", params: ["nama_var", "angka"], fn: (ctx, p) => Number(GDVar.get("global", p[0], "", 0)) >= Number(p[1]) },
    gvar_lt: { kat: "Variabel", label: "Global Var < Angka", params: ["nama_var", "angka"], fn: (ctx, p) => Number(GDVar.get("global", p[0], "", 0)) < Number(p[1]) },
    gvar_lte: { kat: "Variabel", label: "Global Var <= Angka", params: ["nama_var", "angka"], fn: (ctx, p) => Number(GDVar.get("global", p[0], "", 0)) <= Number(p[1]) },
    gvar_true: { kat: "Variabel", label: "Global Boolean Bernilai TRUE", params: ["nama_var"], fn: (ctx, p) => Boolean(GDVar.get("global", p[0], "", false)) === true },
    gvar_false: { kat: "Variabel", label: "Global Boolean Bernilai FALSE", params: ["nama_var"], fn: (ctx, p) => Boolean(GDVar.get("global", p[0], "", false)) === false },
    gvar_contains: { kat: "Variabel", label: "Global Text/Array Mengandung", params: ["nama_var", "item"], fn: (ctx, p) => { const v = GDVar.get("global", p[0], "", ""); return Array.isArray(v) ? v.includes(p[1]) : String(v).includes(String(p[1])); } },
    gvar_len_gte: { kat: "Variabel", label: "Jumlah Isi Array/Teks >= N", params: ["nama_var", "jumlah"], fn: (ctx, p) => (GDVar.get("global", p[0], "", "")?.length || 0) >= Number(p[1]) },
    svar_eq: { kat: "Variabel", label: "Scene Var == Nilai", params: ["nama_var", "nilai"], fn: (ctx, p) => String(GDVar.get("scene", p[0], "", "")) === String(p[1]) },
    svar_gt: { kat: "Variabel", label: "Scene Var > Angka", params: ["nama_var", "angka"], fn: (ctx, p) => Number(GDVar.get("scene", p[0], "", 0)) > Number(p[1]) },
    svar_lt: { kat: "Variabel", label: "Scene Var < Angka", params: ["nama_var", "angka"], fn: (ctx, p) => Number(GDVar.get("scene", p[0], "", 0)) < Number(p[1]) },
    svar_true: { kat: "Variabel", label: "Scene Boolean Bernilai TRUE", params: ["nama_var"], fn: (ctx, p) => Boolean(GDVar.get("scene", p[0], "", false)) === true },
    ivar_eq: { kat: "Variabel", label: "Instance Var Objek == Nilai", params: ["id_objek", "nama_var", "nilai"], fn: (ctx, p) => String(GDVar.get("instance", p[1], p[0], "")) === String(p[2]) },
    ivar_true: { kat: "Variabel", label: "Instance Boolean Objek TRUE", params: ["id_objek", "nama_var"], fn: (ctx, p) => Boolean(GDVar.get("instance", p[1], p[0], false)) === true },

    // 4. Evaluasi Kuis, Matematika & Logika Acak (39-55)
    on_quiz_correct: { kat: "Evaluasi Belajar", label: "Saat Jawaban Soal BENAR", params: [], fn: (ctx) => ctx.event === "quiz_ok" },
    on_quiz_wrong: { kat: "Evaluasi Belajar", label: "Saat Jawaban Soal SALAH", params: [], fn: (ctx) => ctx.event === "quiz_fail" },
    chance_percent: { kat: "Logika & Matematika", label: "Peluang Acak X% Berhasil", params: ["persen"], fn: (ctx, p) => (Math.random() * 100) <= Number(p[0]) },
    is_even_number: { kat: "Logika & Matematika", label: "Global Var Adalah Bilangan Genap", params: ["nama_var"], fn: (ctx, p) => Number(GDVar.get("global", p[0], "", 0)) % 2 === 0 },
    is_odd_number: { kat: "Logika & Matematika", label: "Global Var Adalah Bilangan Ganjil", params: ["nama_var"], fn: (ctx, p) => Math.abs(Number(GDVar.get("global", p[0], "", 0)) % 2) === 1 },
    compare_two_gvars: { kat: "Logika & Matematika", label: "Global Var A > Global Var B", params: ["var_a", "var_b"], fn: (ctx, p) => Number(GDVar.get("global", p[0], "", 0)) > Number(GDVar.get("global", p[1], "", 0)) },
    save_exists: { kat: "Sistem & Akun", label: "Data Save Tersedia di Browser", params: [], fn: (ctx) => !!localStorage.getItem("GD_SAVE_" + (ctx.bundle?.id || "default") + "_" + bdlUser().userId) },
    user_is_logged_in: { kat: "Sistem & Akun", label: "Siswa Sudah Login Akun", params: [], fn: () => bdlUser().userId !== "guest" }
  }
};
// =========================================================
// event_sheet.js — KOTAK 2A: AKSI VARIABEL & TIPE DATA
// =========================================================
ES_ENGINE.actions = {
  set_gvar_num: { kat: "Variabel", label: "Set Global Number =", params: ["nama_var", "angka"], fn: (ctx, p) => GDVar.set("global", p[0], p[1], "number") },
  add_gvar_num: { kat: "Variabel", label: "Tambah Global Number (+=)", params: ["nama_var", "angka"], fn: (ctx, p) => GDVar.set("global", p[0], Number(GDVar.get("global", p[0], "", 0)) + Number(p[1]), "number") },
  sub_gvar_num: { kat: "Variabel", label: "Kurangi Global Number (-=)", params: ["nama_var", "angka"], fn: (ctx, p) => GDVar.set("global", p[0], Number(GDVar.get("global", p[0], "", 0)) - Number(p[1]), "number") },
  mul_gvar_num: { kat: "Variabel", label: "Kalikan Global Number (*=)", params: ["nama_var", "angka"], fn: (ctx, p) => GDVar.set("global", p[0], Number(GDVar.get("global", p[0], "", 0)) * Number(p[1]), "number") },
  div_gvar_num: { kat: "Variabel", label: "Bagi Global Number (/=)", params: ["nama_var", "angka"], fn: (ctx, p) => { const b = Number(p[1]) || 1; GDVar.set("global", p[0], Number(GDVar.get("global", p[0], "", 0)) / b, "number"); } },
  rand_gvar_num: { kat: "Variabel", label: "Isi Global Number Acak (Min..Max)", params: ["nama_var", "min", "max"], fn: (ctx, p) => { const mn = Number(p[1]), mx = Number(p[2]); GDVar.set("global", p[0], Math.floor(Math.random() * (mx - mn + 1)) + mn, "number"); } },
  clamp_gvar: { kat: "Variabel", label: "Batasi Global Number (Min..Max)", params: ["nama_var", "min", "max"], fn: (ctx, p) => { const v = Number(GDVar.get("global", p[0], "", 0)); GDVar.set("global", p[0], Math.min(Number(p[2]), Math.max(Number(p[1]), v)), "number"); } },
  set_gvar_text: { kat: "Variabel", label: "Set Global Text =", params: ["nama_var", "teks"], fn: (ctx, p) => GDVar.set("global", p[0], p[1], "text") },
  append_gvar_text: { kat: "Variabel", label: "Gabung Teks ke Global Text", params: ["nama_var", "teks_tambahan"], fn: (ctx, p) => GDVar.set("global", p[0], String(GDVar.get("global", p[0], "", "")) + String(p[1]), "text") },
  set_gvar_bool: { kat: "Variabel", label: "Set Global Boolean (true/false)", params: ["nama_var", "true_atau_false"], fn: (ctx, p) => GDVar.set("global", p[0], p[1], "boolean") },
  toggle_gvar_bool: { kat: "Variabel", label: "Balikkan Global Boolean (Toggle)", params: ["nama_var"], fn: (ctx, p) => GDVar.set("global", p[0], !GDVar.get("global", p[0], "", false), "boolean") },
  array_push: { kat: "Variabel", label: "Tambah Item ke Global Array", params: ["nama_array", "item"], fn: (ctx, p) => { const a = GDVar.parseVal(GDVar.get("global", p[0], "", []), "array"); a.push(p[1]); GDVar.set("global", p[0], a, "array"); } },
  array_remove: { kat: "Variabel", label: "Hapus Item dari Global Array", params: ["nama_array", "item"], fn: (ctx, p) => { const a = GDVar.parseVal(GDVar.get("global", p[0], "", []), "array").filter(x => String(x) !== String(p[1])); GDVar.set("global", p[0], a, "array"); } },
  array_clear: { kat: "Variabel", label: "Kosongkan Global Array", params: ["nama_array"], fn: (ctx, p) => GDVar.set("global", p[0], [], "array") },
  set_svar: { kat: "Variabel", label: "Set Scene Variable =", params: ["nama_var", "nilai"], fn: (ctx, p) => GDVar.set("scene", p[0], isNaN(p[1]) ? p[1] : Number(p[1])) },
  add_svar: { kat: "Variabel", label: "Tambah Scene Number (+=)", params: ["nama_var", "angka"], fn: (ctx, p) => GDVar.set("scene", p[0], Number(GDVar.get("scene", p[0], "", 0)) + Number(p[1]), "number") },
  set_ivar: { kat: "Variabel", label: "Set Instance Variable Objek", params: ["id_objek", "nama_var", "nilai"], fn: (ctx, p) => GDVar.set("instance", p[1], isNaN(p[2]) ? p[2] : Number(p[2]), "auto", p[0]) },
  save_all_vars: { kat: "Variabel", label: "Simpan Semua Variabel (Save Data)", params: [], fn: (ctx) => GDVar.saveAll(ctx.bundle?.id) }
};
// =========================================================
// event_sheet.js — KOTAK 2B: AKSI KONTROL OBJEK & TAMPILAN
// =========================================================
Object.assign(ES_ENGINE.actions, {
  show_obj: { kat: "Objek & Tampilan", label: "Tampilkan Objek (Show)", params: ["id_objek"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.style.display = "block"; } },
  hide_obj: { kat: "Objek & Tampilan", label: "Sembunyikan Objek (Hide)", params: ["id_objek"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.style.display = "none"; } },
  toggle_obj: { kat: "Objek & Tampilan", label: "Toggle Tampil/Sembunyi Objek", params: ["id_objek"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.style.display = d.style.display === "none" ? "block" : "none"; } },
  set_obj_text: { kat: "Objek & Tampilan", label: "Ubah Teks Objek", params: ["id_objek", "teks_baru"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.textContent = p[1]; } },
  set_obj_pos: { kat: "Objek & Tampilan", label: "Pindahkan Posisi Objek (X, Y)", params: ["id_objek", "x", "y"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) { d.style.left = p[1] + "px"; d.style.top = p[2] + "px"; } } },
  move_obj_by: { kat: "Objek & Tampilan", label: "Geser Objek Sebesar (dX, dY)", params: ["id_objek", "dx", "dy"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) { d.style.left = (parseFloat(d.style.left || 0) + Number(p[1])) + "px"; d.style.top = (parseFloat(d.style.top || 0) + Number(p[2])) + "px"; } } },
  set_obj_size: { kat: "Objek & Tampilan", label: "Ubah Ukuran Objek (W, H)", params: ["id_objek", "w", "h"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) { d.style.width = p[1] + "px"; d.style.height = p[2] + "px"; } } },
  rotate_obj: { kat: "Objek & Tampilan", label: "Putar Rotasi Objek (Derajat)", params: ["id_objek", "derajat"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.style.transform = `rotate(${p[1]}deg)`; } },
  set_obj_color: { kat: "Objek & Tampilan", label: "Ubah Warna Teks Objek", params: ["id_objek", "warna_hex"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.style.color = p[1]; } },
  set_obj_bg: { kat: "Objek & Tampilan", label: "Ubah Warna Latar Objek", params: ["id_objek", "warna_hex"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.style.background = p[1]; } },
  set_obj_opacity: { kat: "Objek & Tampilan", label: "Ubah Opacity Objek (0..1)", params: ["id_objek", "opacity"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.style.opacity = p[1]; } },
  pulse_obj: { kat: "Objek & Tampilan", label: "Efek Animasi Denyut pada Objek", params: ["id_objek"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 350 }); } },
  shake_obj: { kat: "Objek & Tampilan", label: "Efek Getar (Salah) pada Objek", params: ["id_objek"], fn: (ctx, p) => { const d = document.getElementById("wb-el-" + p[0]); if (d) d.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 300 }); } },
  set_page_bg: { kat: "Objek & Tampilan", label: "Ubah Warna Latar Halaman", params: ["warna_hex"], fn: (ctx, p) => { const v = document.getElementById("bdl-web-home"); if (v) v.style.background = p[0]; } },
  scroll_to_top: { kat: "Objek & Tampilan", label: "Scroll Halaman ke Paling Atas", params: [], fn: () => { const v = document.getElementById("bdl-web-home"); if (v) v.scrollTo({ top: 0, behavior: "smooth" }); } },
  scroll_to_y: { kat: "Objek & Tampilan", label: "Scroll Halaman ke Posisi Y", params: ["y"], fn: (ctx, p) => { const v = document.getElementById("bdl-web-home"); if (v) v.scrollTo({ top: Number(p[0]), behavior: "smooth" }); } },
  refresh_ui: { kat: "Objek & Tampilan", label: "Segarkan Tampilan Teks Variabel", params: [], fn: () => { if (typeof gdRefreshTampilan === "function") gdRefreshTampilan(); } },
  open_certificate: { kat: "Objek & Tampilan", label: "Tampilkan Sertifikat Kelulusan", params: [], fn: (ctx) => { if (typeof cs3BukaSertifikat === "function") cs3BukaSertifikat(ctx.bundle?.judul || "Modul"); } }
});
// =========================================================
// event_sheet.js — KOTAK 2C: AKSI NAVIGASI, AUDIO & SISTEM
// =========================================================
Object.assign(ES_ENGINE.actions, {
  goto_page_num: { kat: "Navigasi & Sistem", label: "Pindah ke Halaman Nomor N", params: ["nomor_halaman"], fn: (ctx, p) => wbRenderWebPlayer(ctx.bundle, Number(p[0])) },
  next_page: { kat: "Navigasi & Sistem", label: "Lanjut ke Halaman Berikutnya", params: [], fn: (ctx) => wbRenderWebPlayer(ctx.bundle, ctx.pageIndex + 2) },
  prev_page: { kat: "Navigasi & Sistem", label: "Kembali ke Halaman Sebelumnya", params: [], fn: (ctx) => { if (ctx.pageIndex > 0) wbRenderWebPlayer(ctx.bundle, ctx.pageIndex); } },
  restart_page: { kat: "Navigasi & Sistem", label: "Muat Ulang Halaman Ini", params: [], fn: (ctx) => wbRenderWebPlayer(ctx.bundle, ctx.pageIndex + 1) },
  back_to_hub: { kat: "Navigasi & Sistem", label: "Keluar ke Menu Utama (Hub)", params: [], fn: () => bdlBukaPortal() },
  submit_lb: { kat: "Navigasi & Sistem", label: "Kirim Global Var ke Leaderboard", params: ["nama_var", "label_kolom"], fn: (ctx, p) => { GDVar.submitLeaderboard(ctx.bundle?.id, "global", p[0], p[1]); } },
  play_beep: { kat: "Audio & Suara", label: "Bunyikan Efek Nada (Hz)", params: ["frekuensi_hz"], fn: (ctx, p) => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.frequency.value = Number(p[0]) || 740; o.connect(a.destination); o.start(); o.stop(a.currentTime + 0.15); } catch (e) {} } },
  speak_tts: { kat: "Audio & Suara", label: "Bacakan Teks dengan Suara AI (TTS)", params: ["kalimat"], fn: (ctx, p) => { const u = new SpeechSynthesisUtterance(String(p[0])); u.lang = "id-ID"; speechSynthesis.speak(u); } },
  stop_tts: { kat: "Audio & Suara", label: "Hentikan Suara AI (TTS)", params: [], fn: () => speechSynthesis.cancel() },
  show_alert: { kat: "Pesan & Pop-up", label: "Tampilkan Pesan Pop-up (Alert)", params: ["pesan"], fn: (ctx, p) => alert(String(p[0])) },
  show_banner: { kat: "Pesan & Pop-up", label: "Tampilkan Notifikasi Toast di Bawah", params: ["pesan"], fn: (ctx, p) => { const t = bdlEl("div", "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:99999;background:#0284c7;color:#fff;padding:8px 16px;border-radius:999px;font-weight:800;font-size:12px;", p[0]); document.body.appendChild(t); setTimeout(() => t.remove(), 2200); } },
  prompt_to_gvar: { kat: "Pesan & Pop-up", label: "Minta Input Siswa -> Simpan ke Global Var", params: ["pertanyaan", "nama_var"], fn: (ctx, p) => { const j = prompt(p[0]); if (j !== null) GDVar.set("global", p[1], j, "text"); } },
  open_url: { kat: "Navigasi & Sistem", label: "Buka Tautan Website Baru", params: ["url"], fn: (ctx, p) => window.open(p[0], "_blank") },
  enter_fullscreen: { kat: "Navigasi & Sistem", label: "Aktifkan Layar Penuh (Fullscreen)", params: [], fn: () => document.documentElement.requestFullscreen?.() },
  exit_fullscreen: { kat: "Navigasi & Sistem", label: "Keluar dari Layar Penuh", params: [], fn: () => document.exitFullscreen?.() },
  print_page: { kat: "Navigasi & Sistem", label: "Cetak Halaman / Simpan PDF", params: [], fn: () => window.print() },
  exec_custom_js: { kat: "Lanjutan", label: "Jalankan Kode JavaScript Kustom", params: ["kode_js"], fn: (ctx, p) => { try { new Function("ctx", "GDVar", p[0])(ctx, GDVar); } catch (e) {} } }
});
// =========================================================
// event_sheet.js — KOTAK 3: GDEVELOP EVENT TREE & EXPRESSION ENGINE
// =========================================================
window.GD_ES = {
  triggeredOnce: new Set(),
  disabledGroups: new Set(),

  // Evaluasi Expression Dinamis (misal: "GlobalVar(skor) + 10", "Random(1, 100)", "ObjX(el_1)")
  evalExpr(raw, ctx) {
    if (typeof raw !== "string") return raw;
    let s = raw.trim();
    if (!s) return "";
    // Jika hanya angka atau teks biasa tanpa fungsi ekspresi
    if (!/\b(GlobalVar|SceneVar|ObjX|ObjY|ObjText|Random|Time|PageNum)\s*\(/.test(s)) {
      return isNaN(s) ? s : Number(s);
    }
    try {
      const expr = s
        .replace(/GlobalVar\(([^)]+)\)/g, (_, k) => JSON.stringify(GDVar.get("global", k.trim(), "", 0)))
        .replace(/SceneVar\(([^)]+)\)/g, (_, k) => JSON.stringify(GDVar.get("scene", k.trim(), "", 0)))
        .replace(/ObjX\(([^)]+)\)/g, (_, id) => parseFloat(document.getElementById("wb-el-" + id.trim())?.style.left || 0))
        .replace(/ObjY\(([^)]+)\)/g, (_, id) => parseFloat(document.getElementById("wb-el-" + id.trim())?.style.top || 0))
        .replace(/ObjText\(([^)]+)\)/g, (_, id) => JSON.stringify(document.getElementById("wb-el-" + id.trim())?.textContent || ""))
        .replace(/Random\(([^,]+),([^)]+)\)/g, (_, a, b) => Math.floor(Math.random() * (Number(b) - Number(a) + 1)) + Number(a))
        .replace(/Time\(\)/g, () => ctx.sec || 0)
        .replace(/PageNum\(\)/g, () => (ctx.pageIndex || 0) + 1);
      return Function("return (" + expr + ")")();
    } catch (e) { return s; }
  },

  // Cek Kondisi dengan dukungan AND, OR, NOT, dan Trigger Once
  checkConds(node, ctx) {
    const list = node.conds || Array.of();
    if (!list.length) return true;
    const isOr = node.logicMode === "OR";

    const hasilList = list.map(c => {
      const def = ES_ENGINE.conditions[c.type];
      if (!def) return false;
      const parsedArgs = (c.args || Array.of()).map(a => this.evalExpr(a, ctx));
      let ok = Boolean(def.fn(ctx, parsedArgs));
      if (c.invert) ok = !ok; // Operator NOT (Invert Condition)
      return ok;
    });

    const cocok = isOr ? hasilList.some(Boolean) : hasilList.every(Boolean);

    // Logika Trigger Once (Hanya eksekusi 1 kali saat kondisi berubah menjadi True)
    if (node.triggerOnce) {
      if (cocok) {
        if (this.triggeredOnce.has(node.id)) return false;
        this.triggeredOnce.add(node.id);
        return true;
      } else {
        this.triggeredOnce.delete(node.id);
        return false;
      }
    }
    return cocok;
  },

  // Jalankan Aksi pada Node Event
  runActs(node, ctx) {
    (node.acts || Array.of()).forEach(a => {
      const def = ES_ENGINE.actions[a.type];
      if (!def) return;
      const parsedArgs = (a.args || Array.of()).map(arg => this.evalExpr(arg, ctx));
      def.fn(ctx, parsedArgs);
    });
  },

  // Eksekusi Rekursif Pohon Event (Standard, Group, Sub-events, Repeat, While, ForEach, JS Block, External Link)
  execTree(nodes, ctx, bundleObj) {
    (nodes || Array.of()).forEach(node => {
      if (node.disabled) return; // Event di-disable (dicoret) dilewati
      if (node.kind === "comment") return;

      // Event Group (Folder Event)
      if (node.kind === "group") {
        if (this.disabledGroups.has(node.nama)) return;
        this.execTree(node.children, ctx, bundleObj);
        return;
      }

      // Link External Event Sheet
      if (node.kind === "link") {
        const ext = (bundleObj.externalSheets || Array.of()).find(x => x.id === node.extId);
        if (ext) this.execTree(ext.events, ctx, bundleObj);
        return;
      }

      // Custom Function Call
      if (node.kind === "call_func") {
        const fnDef = (bundleObj.customFuncs || Array.of()).find(x => x.nama === node.funcName);
        if (fnDef) this.execTree(fnDef.events, ctx, bundleObj);
        return;
      }

      // JavaScript Code Block langsung di tengah Event Sheet
      if (node.kind === "js") {
        if (this.checkConds(node, ctx)) {
          try { new Function("ctx", "GDVar", "wbRenderWebPlayer", node.code || "")(ctx, GDVar, wbRenderWebPlayer); } catch (e) {}
          this.execTree(node.children, ctx, bundleObj);
        }
        return;
      }

      // Repeat Loop (Ulangi sebanyak N kali)
      if (node.kind === "repeat") {
        if (this.checkConds(node, ctx)) {
          const max = Math.min(500, Math.max(0, Number(this.evalExpr(node.count || "1", ctx))));
          for (let i = 0; i < max; i++) {
            this.runActs(node, Object.assign({}, ctx, { loopIndex: i }));
            this.execTree(node.children, Object.assign({}, ctx, { loopIndex: i }), bundleObj);
          }
        }
        return;
      }

      // While Loop (Ulangi selama kondisi masih True, batas aman 200 iterasi)
      if (node.kind === "while") {
        let guard = 0;
        while (this.checkConds(node, ctx) && guard++ < 200) {
          this.runActs(node, ctx);
          this.execTree(node.children, ctx, bundleObj);
        }
        return;
      }

      // For Each Object (Ulangi untuk setiap objek dengan jenis tertentu di halaman)
      if (node.kind === "foreach") {
        if (this.checkConds(node, ctx)) {
          const pg = bundleObj.pages?.[ctx.pageIndex];
          (pg?.elemen || Array.of()).filter(el => el.jenis === node.objJenis && !el.hidden).forEach(el => {
            const subCtx = Object.assign({}, ctx, { currentObjId: el.id });
            this.runActs(node, subCtx);
            this.execTree(node.children, subCtx, bundleObj);
          });
        }
        return;
      }

      // Standard Event + Sub-events bersarang
      if (this.checkConds(node, ctx)) {
        this.runActs(node, ctx);
        if (Array.isArray(node.children) && node.children.length) {
          this.execTree(node.children, ctx, bundleObj);
        }
      }
    });
  }
};
// =========================================================
// event_sheet.js — KOTAK 4A: TOOLBAR & TAB MODULAR GDEVELOP
// =========================================================
window.cs3BukaEventSheet = function (t) {
  t.eventSheet = t.eventSheet || Array.of();
  t.externalSheets = t.externalSheets || Array.of();
  t.customFuncs = t.customFuncs || Array.of();

  let aktifTab = "main";
  let cariTeks = "";

  let modal = document.getElementById("es-gd-modal");
  if (!modal) {
    modal = bdlEl("div", "position:fixed;inset:0;z-index:99997;background:#11131a;color:#e2e8f0;display:grid;grid-template-rows:auto auto 1fr;font-family:system-ui;");
    modal.id = "es-gd-modal";
    document.body.appendChild(modal);
  }
  modal.style.display = "grid";

  const getListAktif = () => {
    if (aktifTab === "main") return t.eventSheet;
    if (aktifTab.startsWith("ext_")) return t.externalSheets.find(x => x.id === aktifTab)?.events || t.eventSheet;
    if (aktifTab.startsWith("func_")) return t.customFuncs.find(x => x.id === aktifTab)?.events || t.eventSheet;
    return t.eventSheet;
  };

  window._esOpenExpr = (targetInput) => {
    const rumus = prompt(
      "📐 EXPRESSIONS EDITOR (Pilih/Ketik Rumus Dinamis):\n" +
      "• GlobalVar(skor)   -> Ambil variabel global\n" +
      "• SceneVar(waktu)   -> Ambil variabel scene\n" +
      "• ObjX(id_objek)    -> Koordinat X objek\n" +
      "• ObjText(id_objek) -> Teks dari objek\n" +
      "• Random(1, 100)    -> Angka acak 1 s/d 100\n" +
      "• Time()            -> Detik berjalan di halaman\n\n" +
      "Contoh: GlobalVar(skor) + Random(5, 15)",
      targetInput.value || "GlobalVar(skor) + 10"
    );
    if (rumus !== null) { targetInput.value = rumus; targetInput.dispatchEvent(new Event("input")); }
  };

  window._esRenderSheet = function () {
    modal.innerHTML = "";
    const listAktif = getListAktif();

    // 1. TOP TOOLBAR
    const bar1 = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#181b24;border-bottom:1px solid #2a2f3d;gap:6px;flex-wrap:wrap;");
    const leftTools = bdlEl("div", "display:flex;gap:5px;align-items:center;flex-wrap:wrap;");

    const addNode = (kind, extra = {}) => {
      listAktif.push(Object.assign({
        id: "ev_" + Date.now() + "_" + Math.floor(Math.random() * 999),
        kind, disabled: false, logicMode: "AND", triggerOnce: false,
        conds: Array.of(), acts: Array.of(), children: Array.of()
      }, extra));
      window._esRenderSheet();
    };

    leftTools.append(
      bdlBtn("+ Event", "#2563eb;color:#fff;font-weight:700;font-size:11.5px", () => addNode("event", { conds: Array.of({ type: "on_scene_start", args: Array.of() }), acts: Array.of({ type: "show_banner", args: Array.of("Halo!") }) })),
      bdlBtn("📁 Group", "#4f46e5;color:#fff;font-weight:700;font-size:11.5px", () => addNode("group", { nama: "Grup Logika Baru", warna: "#3b82f6" })),
      bdlBtn("💬 Comment", "#ca8a04;color:#fff;font-weight:700;font-size:11.5px", () => addNode("comment", { teks: "// Tulis catatan penjelasan alur di sini..." })),
      bdlBtn("🔁 Repeat", "#0d9488;color:#fff;font-weight:700;font-size:11.5px", () => addNode("repeat", { count: "5", acts: Array.of({ type: "add_gvar_num", args: Array.of("skor", "1") }) })),
      bdlBtn("🔄 While", "#0891b2;color:#fff;font-weight:700;font-size:11.5px", () => addNode("while", { conds: Array.of({ type: "gvar_lt", args: Array.of("skor", "10") }), acts: Array.of({ type: "add_gvar_num", args: Array.of("skor", "1") }) })),
      bdlBtn("🎯 For Each", "#7c3aed;color:#fff;font-weight:700;font-size:11.5px", () => addNode("foreach", { objJenis: "tombol", acts: Array.of({ type: "pulse_obj", args: Array.of("") }) })),
      bdlBtn("📜 JS Block", "#334155;color:#4ade80;font-weight:700;font-size:11.5px", () => addNode("js", { code: 'GDVar.set("global", "skor", 100, "number");' })),
      bdlBtn("🔗 Link External", "#1e293b;color:#38bdf8;font-size:11px", () => {
        if (!t.externalSheets.length) return alert("Buat External Event Sheet dulu di tab atas (+ External)!");
        addNode("link", { extId: t.externalSheets[0].id });
      })
    );

    const rightTools = bdlEl("div", "display:flex;gap:5px;align-items:center;");
    const inCari = document.createElement("input");
    inCari.placeholder = "🔍 Cari di Event Sheet...";
    inCari.value = cariTeks;
    inCari.style.cssText = "padding:5px 8px;background:#0f1117;color:#fff;border:1px solid #2a2f3d;border-radius:6px;font-size:11px;width:150px;";
    inCari.oninput = () => { cariTeks = inCari.value.toLowerCase(); window._esRenderSheet(); };

    const bReplace = bdlBtn("⇄ Replace", "#1e293b;font-size:11px;padding:5px 8px", () => {
      const lama = prompt("Teks / nama variabel lama yang ingin diganti:");
      if (!lama) return;
      const baru = prompt(`Ganti semua "${lama}" menjadi:`);
      if (baru === null) return;
      const hasil = JSON.parse(JSON.stringify(listAktif).split(lama).join(baru));
      listAktif.splice(0, listAktif.length, ...hasil);
      window._esRenderSheet();
    });

    rightTools.append(inCari, bReplace, bdlBtn("✕ Tutup", "#dc2626;font-weight:800;font-size:11.5px", () => { modal.style.display = "none"; }));
    bar1.append(leftTools, rightTools);

    // 2. TAB MODULARITAS
    const bar2 = bdlEl("div", "display:flex;gap:5px;align-items:center;padding:6px 14px;background:#0f1117;border-bottom:1px solid #2a2f3d;overflow-x:auto;");
    bar2.appendChild(bdlBtn("⚡ Main Event Sheet", aktifTab === "main" ? "#2563eb;color:#fff;font-weight:800;font-size:11px;padding:4px 10px" : "#1e293b;color:#94a3b8;font-size:11px;padding:4px 10px", () => { aktifTab = "main"; window._esRenderSheet(); }));

    t.externalSheets.forEach(ext => {
      bar2.appendChild(bdlBtn("🔗 Ext: " + ext.nama, aktifTab === ext.id ? "#0284c7;color:#fff;font-weight:800;font-size:11px;padding:4px 10px" : "#1e293b;color:#38bdf8;font-size:11px;padding:4px 10px", () => { aktifTab = ext.id; window._esRenderSheet(); }));
    });
    t.customFuncs.forEach(fn => {
      bar2.appendChild(bdlBtn("🧩 Func: " + fn.nama, aktifTab === fn.id ? "#7c3aed;color:#fff;font-weight:800;font-size:11px;padding:4px 10px" : "#1e293b;color:#c084fc;font-size:11px;padding:4px 10px", () => { aktifTab = fn.id; window._esRenderSheet(); }));
    });

    bar2.append(
      bdlBtn("+ External", "#1e293b;color:#4ade80;font-size:10.5px;padding:4px 8px", () => {
        const nm = prompt("Nama External Event Sheet:", "External_" + (t.externalSheets.length + 1));
        if (!nm) return;
        const id = "ext_" + Date.now();
        t.externalSheets.push({ id, nama: nm, events: Array.of() });
        aktifTab = id; window._esRenderSheet();
      }),
      bdlBtn("+ Custom Function", "#1e293b;color:#e879f9;font-size:10.5px;padding:4px 8px", () => {
        const nm = prompt("Nama Custom Function:", "Fungsi_" + (t.customFuncs.length + 1));
        if (!nm) return;
        const id = "func_" + Date.now();
        t.customFuncs.push({ id, nama: nm, events: Array.of() });
        aktifTab = id; window._esRenderSheet();
      })
    );

    const workspace = bdlEl("div", "overflow-y:auto;padding:12px 16px;display:grid;gap:6px;align-content:start;");
    if (typeof window._esRenderTree === "function") {
      window._esRenderTree(t, listAktif, workspace, 0, cariTeks);
    }
    modal.append(bar1, bar2, workspace);
  };

  window._esRenderSheet();
};
// =========================================================
// event_sheet.js — KOTAK 4B-1: POHON EVENT & KOLOM CONDITIONS
// =========================================================
window._esRenderTree = function (t, arr, container, depth, cariTeks) {
  arr.forEach((ev, idx) => {
    if (cariTeks && !JSON.stringify(ev).toLowerCase().includes(cariTeks)) return;

    const indent = depth * 26;
    const wrap = bdlEl("div", `margin-left:${indent}px;border-left:${depth > 0 ? "2px solid #3b82f6" : "none"};padding-left:${depth > 0 ? "8px" : "0"};display:grid;gap:4px;`);

    // 1. Comment
    if (ev.kind === "comment") {
      const cBar = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;background:#292516;border:1px solid #854d0e;border-radius:6px;padding:5px 10px;");
      const inp = document.createElement("input");
      inp.value = ev.teks || "";
      inp.style.cssText = "flex:1;background:transparent;border:none;color:#fde047;font-family:monospace;font-size:12px;outline:none;";
      inp.oninput = () => { ev.teks = inp.value; };
      cBar.append(inp, bdlBtn("✕", "transparent;color:#f87171;padding:2px 6px", () => { arr.splice(idx, 1); window._esRenderSheet(); }));
      wrap.appendChild(cBar);
      container.appendChild(wrap);
      return;
    }

    // 2. Event Group
    if (ev.kind === "group") {
      const gHead = bdlEl("div", `display:flex;justify-content:space-between;align-items:center;background:${ev.warna || "#2563eb"};color:#fff;padding:6px 12px;border-radius:7px;font-weight:800;font-size:12px;opacity:${ev.disabled ? "0.45" : "1"};`);
      const gInp = document.createElement("input");
      gInp.value = ev.nama || "Group";
      gInp.style.cssText = "background:transparent;border:none;color:#fff;font-weight:800;font-size:12px;outline:none;width:230px;";
      gInp.oninput = () => { ev.nama = gInp.value; };

      const gActs = bdlEl("div", "display:flex;gap:4px;");
      gActs.append(
        bdlBtn("+ Sub-Event", "rgba(0,0,0,.3);color:#fff;font-size:10.5px;padding:3px 7px", () => {
          ev.children.push({ id: "ev_" + Date.now(), kind: "event", disabled: false, logicMode: "AND", triggerOnce: false, conds: Array.of({ type: "on_scene_start", args: Array.of() }), acts: Array.of(), children: Array.of() });
          window._esRenderSheet();
        }),
        bdlBtn(ev.disabled ? "Enable" : "Disable", "rgba(0,0,0,.3);color:#fff;font-size:10.5px;padding:3px 7px", () => { ev.disabled = !ev.disabled; window._esRenderSheet(); }),
        bdlBtn("🗑️", "#dc2626;font-size:10.5px;padding:3px 7px", () => { arr.splice(idx, 1); window._esRenderSheet(); })
      );
      gHead.append(gInp, gActs);
      wrap.appendChild(gHead);
      window._esRenderTree(t, ev.children, wrap, depth + 1, cariTeks);
      container.appendChild(wrap);
      return;
    }

    // 3. Baris Event 2 Kolom (Conditions + Actions + Kontrol)
    const card = bdlEl("div", `display:grid;grid-template-columns:1fr 1fr auto;background:#181b24;border:1px solid #2a2f3d;border-radius:7px;overflow:hidden;opacity:${ev.disabled ? "0.42" : "1"};text-decoration:${ev.disabled ? "line-through" : "none"};`);

    // KOLOM KIRI: CONDITIONS
    const colL = bdlEl("div", "padding:8px 10px;border-right:1px solid #2a2f3d;display:grid;gap:5px;align-content:start;background:#151821;");
    const headL = bdlEl("div", "display:flex;justify-content:space-between;align-items:center;gap:4px;flex-wrap:wrap;");
    const badgeKind = { event: "EVENT", repeat: "🔁 REPEAT", while: "🔄 WHILE", foreach: "🎯 FOR EACH", js: "📜 JS BLOCK", link: "🔗 LINK" }[ev.kind] || "EVENT";

    const toolsL = bdlEl("div", "display:flex;gap:3px;");
    toolsL.append(
      bdlBtn(ev.logicMode === "OR" ? "OR" : "AND", ev.logicMode === "OR" ? "#d97706;font-size:9.5px;padding:2px 6px" : "#1e293b;color:#94a3b8;font-size:9.5px;padding:2px 6px", () => { ev.logicMode = ev.logicMode === "OR" ? "AND" : "OR"; window._esRenderSheet(); }),
      bdlBtn("1x Trigger Once", ev.triggerOnce ? "#10b981;color:#022c22;font-weight:800;font-size:9.5px;padding:2px 6px" : "#1e293b;color:#94a3b8;font-size:9.5px;padding:2px 6px", () => { ev.triggerOnce = !ev.triggerOnce; window._esRenderSheet(); })
    );
    headL.append(bdlEl("span", "font-size:10px;font-weight:800;color:#60a5fa;", badgeKind), toolsL);
    colL.appendChild(headL);

    if (ev.kind === "repeat") {
      const iCnt = document.createElement("input");
      iCnt.value = ev.count || "5"; iCnt.placeholder = "Jumlah ulang (misal: 5)";
      iCnt.style.cssText = "padding:4px 7px;background:#0f1117;color:#facc15;border:1px solid #334155;border-radius:5px;font-size:11px;";
      iCnt.oninput = () => { ev.count = iCnt.value; };
      colL.appendChild(iCnt);
    } else if (ev.kind === "foreach") {
      const sObj = document.createElement("select");
      sObj.style.cssText = "padding:4px;background:#0f1117;color:#c084fc;border:1px solid #334155;border-radius:5px;font-size:11px;";
      Array.of("tombol", "kuis", "teks", "kartu", "gambar").forEach(jn => sObj.appendChild(new Option("Tiap objek: " + jn, jn, false, ev.objJenis === jn)));
      sObj.onchange = () => { ev.objJenis = sObj.value; };
      colL.appendChild(sObj);
    } else if (ev.kind === "link") {
      const sExt = document.createElement("select");
      sExt.style.cssText = "padding:4px;background:#0f1117;color:#38bdf8;border:1px solid #334155;border-radius:5px;font-size:11px;";
      t.externalSheets.forEach(ex => sExt.appendChild(new Option("External: " + ex.nama, ex.id, false, ev.extId === ex.id)));
      sExt.onchange = () => { ev.extId = sExt.value; };
      colL.appendChild(sExt);
    }

    (ev.conds || Array.of()).forEach((c, ci) => {
      const cRow = bdlEl("div", "display:grid;gap:3px;background:#1e222d;padding:5px;border-radius:5px;border-left:2px solid #3b82f6;");
      const topC = bdlEl("div", "display:flex;gap:3px;");
      const bNot = bdlBtn(c.invert ? "NOT !" : "IF", c.invert ? "#dc2626;font-size:9.5px;padding:2px 5px;font-weight:800" : "#0f1117;color:#60a5fa;font-size:9.5px;padding:2px 5px", () => { c.invert = !c.invert; window._esRenderSheet(); });
      const sel = document.createElement("select");
      sel.style.cssText = "flex:1;min-width:0;padding:3px;background:#0f1117;color:#e2e8f0;border:1px solid #334155;border-radius:4px;font-size:11px;";
      Object.entries(ES_ENGINE.conditions).forEach(([k, def]) => sel.appendChild(new Option(`[${def.kat}] ${def.label}`, k, false, c.type === k)));
      sel.onchange = () => { c.type = sel.value; c.args = Array.of(); window._esRenderSheet(); };
      topC.append(bNot, sel, bdlBtn("×", "transparent;color:#94a3b8;padding:0 4px", () => { ev.conds.splice(ci, 1); window._esRenderSheet(); }));
      cRow.appendChild(topC);

      const def = ES_ENGINE.conditions[c.type];
      if (def?.params?.length) {
        const pRow = bdlEl("div", "display:flex;gap:3px;flex-wrap:wrap;");
        def.params.forEach((pn, pi) => {
          const inp = document.createElement("input");
          inp.placeholder = pn; inp.value = c.args[pi] ?? "";
          inp.style.cssText = "flex:1;min-width:65px;padding:3px 5px;background:#0f1117;color:#facc15;border:1px solid #334155;border-radius:4px;font-size:10.5px;";
          inp.oninput = () => { c.args[pi] = inp.value; };
          pRow.append(inp, bdlBtn("∑", "#0f1117;color:#38bdf8;font-size:10px;padding:2px 5px;border:1px solid #334155", () => window._esOpenExpr(inp)));
        });
        cRow.appendChild(pRow);
      }
      colL.appendChild(cRow);
    });

    if (ev.kind !== "link") {
      colL.appendChild(bdlBtn("+ Add condition", "transparent;color:#60a5fa;text-align:left;font-size:11px;padding:2px 4px", () => {
        ev.conds.push({ type: "gvar_gt", args: Array.of("skor", "0"), invert: false });
        window._esRenderSheet();
      }));
    }

    // Panggil Kotak 4B-2 untuk merender Kolom Kanan (Actions) & Sub-events
    window._esRenderRightAndSub(t, arr, idx, ev, card, colL, wrap, container, depth, cariTeks);
  });
};
// =========================================================
// event_sheet.js — KOTAK 4B-2: KOLOM ACTIONS & SUB-EVENTS
// =========================================================
window._esRenderRightAndSub = function (t, arr, idx, ev, card, colL, wrap, container, depth, cariTeks) {
  const colR = bdlEl("div", "padding:8px 10px;display:grid;gap:5px;align-content:start;background:#181b24;");

  if (ev.kind === "js") {
    const taJs = document.createElement("textarea");
    taJs.rows = 4; taJs.value = ev.code || "";
    taJs.style.cssText = "width:100%;background:#090b10;color:#4ade80;border:1px solid #334155;border-radius:5px;padding:6px;font-family:monospace;font-size:11px;box-sizing:border-box;";
    taJs.oninput = () => { ev.code = taJs.value; };
    colR.appendChild(taJs);
  } else if (ev.kind !== "link") {
    (ev.acts || Array.of()).forEach((a, ai) => {
      const aRow = bdlEl("div", "display:grid;gap:3px;background:#1e222d;padding:5px;border-radius:5px;border-left:2px solid #10b981;");
      const topA = bdlEl("div", "display:flex;gap:3px;");
      const sel = document.createElement("select");
      sel.style.cssText = "flex:1;min-width:0;padding:3px;background:#0f1117;color:#e2e8f0;border:1px solid #334155;border-radius:4px;font-size:11px;";
      Object.entries(ES_ENGINE.actions).forEach(([k, def]) => sel.appendChild(new Option(`[${def.kat}] ${def.label}`, k, false, a.type === k)));
      sel.onchange = () => { a.type = sel.value; a.args = Array.of(); window._esRenderSheet(); };
      topA.append(sel, bdlBtn("×", "transparent;color:#94a3b8;padding:0 4px", () => { ev.acts.splice(ai, 1); window._esRenderSheet(); }));
      aRow.appendChild(topA);

      const def = ES_ENGINE.actions[a.type];
      if (def?.params?.length) {
        const pRow = bdlEl("div", "display:flex;gap:3px;flex-wrap:wrap;");
        def.params.forEach((pn, pi) => {
          const inp = document.createElement("input");
          inp.placeholder = pn; inp.value = a.args[pi] ?? "";
          inp.style.cssText = "flex:1;min-width:65px;padding:3px 5px;background:#0f1117;color:#4ade80;border:1px solid #334155;border-radius:4px;font-size:10.5px;";
          inp.oninput = () => { a.args[pi] = inp.value; };
          pRow.append(inp, bdlBtn("∑", "#0f1117;color:#38bdf8;font-size:10px;padding:2px 5px;border:1px solid #334155", () => window._esOpenExpr(inp)));
        });
        aRow.appendChild(pRow);
      }
      colR.appendChild(aRow);
    });

    colR.appendChild(bdlBtn("+ Add action", "transparent;color:#4ade80;text-align:left;font-size:11px;padding:2px 4px", () => {
      ev.acts.push({ type: "add_gvar_num", args: Array.of("skor", "10") });
      window._esRenderSheet();
    }));
  }

  // KOLOM KONTROL KANAN (Sub-Event, Disable/Coret, Hapus)
  const colCtrl = bdlEl("div", "display:flex;flex-direction:column;gap:3px;padding:6px;background:#12151c;border-left:1px solid #2a2f3d;");
  colCtrl.append(
    bdlBtn("↳ Sub", "#1e293b;color:#38bdf8;font-size:10px;padding:3px 5px", () => {
      ev.children = ev.children || Array.of();
      ev.children.push({ id: "ev_" + Date.now(), kind: "event", disabled: false, logicMode: "AND", triggerOnce: false, conds: Array.of(), acts: Array.of(), children: Array.of() });
      window._esRenderSheet();
    }),
    bdlBtn(ev.disabled ? "👁️" : "🚫", "#1e293b;font-size:10px;padding:3px 5px", () => { ev.disabled = !ev.disabled; window._esRenderSheet(); }),
    bdlBtn("🗑️", "#dc2626;font-size:10px;padding:3px 5px", () => { arr.splice(idx, 1); window._esRenderSheet(); })
  );

  card.append(colL, colR, colCtrl);
  wrap.appendChild(card);

  if (Array.isArray(ev.children) && ev.children.length) {
    window._esRenderTree(t, ev.children, wrap, depth + 1, cariTeks);
  }
  container.appendChild(wrap);
};
// =========================================================
// event_sheet.js — KOTAK 5: TOMBOL STUDIO & RUNTIME EXECUTOR
// =========================================================
(function () {
  // 1. Munculkan Tombol "⚡ Event Sheet GDevelop" di Tab "⚙️ Halaman" Studio
  const leftPrev = window.cs3LeftPanel;
  window.cs3LeftPanel = function (work, t, curPg) {
    leftPrev(work, t, curPg);
    if (cs3LTab !== "hal") return;
    const box = work.lastElementChild;
    if (!box || document.getElementById("btn-open-es")) return;

    const jml = (t.eventSheet || Array.of()).length;
    const bEs = bdlBtn(`⚡ Event Sheet GDevelop (${jml})`, "#2563eb;color:#fff;font-weight:800;font-size:11px;padding:7px;text-align:left;margin-top:4px", () => {
      cs3BukaEventSheet(t);
    });
    bEs.id = "btn-open-es";
    box.appendChild(bEs);
  };

  // 2. Jalankan Mesin Pohon Event GDevelop saat Web Player Aktif
  let esTimer = null;
  const playPrev = window.wbRenderWebPlayer;
  window.wbRenderWebPlayer = function (bundleObj, pageIdOrNum) {
    playPrev(bundleObj, pageIdOrNum);
    const view = document.getElementById("bdl-web-home");
    const stage = view?.firstElementChild?.firstElementChild;
    const pages = bundleObj.pages || Array.of();
    const pageIndex = typeof pageIdOrNum === "number" ? pageIdOrNum - 1 : Math.max(0, pages.findIndex(p => p.id === pageIdOrNum));
    const curPg = pages[pageIndex];
    if (!stage || !curPg) return;

    // Pasang ID DOM pada setiap objek di halaman agar bisa ditargetkan Event Sheet
    const doms = Array.from(stage.children);
    let iDom = 0;
    curPg.elemen.forEach(el => {
      if (el.hidden) return;
      const dom = doms[iDom++];
      if (dom) dom.id = "wb-el-" + el.id;
    });

    const jalankan = (ctxExtra) => {
      const ctx = Object.assign({ bundle: bundleObj, pageIndex, sec: 0 }, ctxExtra);
      GD_ES.execTree(bundleObj.eventSheet || Array.of(), ctx, bundleObj);
    };

    // Reset Trigger Once saat pindah halaman baru & picu "On Scene Start"
    GD_ES.triggeredOnce.clear();
    jalankan({ event: "start", sec: 0 });

    clearInterval(esTimer);
    let detik = 0;
    esTimer = setInterval(() => {
      if (!document.body.contains(stage)) return clearInterval(esTimer);
      detik++;
      jalankan({ event: "tick", sec: detik });
    }, 1000);

    // Pemicu Klik pada Setiap Objek
    curPg.elemen.forEach(el => {
      const dom = document.getElementById("wb-el-" + el.id);
      if (dom) dom.addEventListener("click", () => jalankan({ event: "click", targetId: el.id, targetJenis: el.jenis, sec: detik }));
    });
  };
})();
// =========================================================
// REDESIGN UI GDEVELOP 5 — KOTAK 2A: CSS & KOLOM CONDITIONS
// =========================================================
(function () {
  if (!document.getElementById("gd5-es-css")) {
    const st = document.createElement("style");
    st.id = "gd5-es-css";
    st.textContent = `
      .gd5-sheet{background:#f3f4f6;color:#1f2937;font-family:'Segoe UI',system-ui,sans-serif}
      .gd5-row{display:grid;grid-template-columns:1fr 1fr 28px;background:#ffffff;border:1px solid #d1d5db;border-radius:3px;box-shadow:0 1px 2px rgba(0,0,0,.04);margin-bottom:4px}
      .gd5-row.dis{opacity:.45;text-decoration:line-through;background:#e5e7eb}
      .gd5-col-l{padding:7px 10px;border-right:1px solid #d1d5db;background:#f9fafb;display:grid;gap:4px;align-content:start}
      .gd5-col-r{padding:7px 10px;background:#ffffff;display:grid;gap:4px;align-content:start}
      .gd5-item{display:flex;align-items:center;gap:5px;font-size:12px;color:#111827;flex-wrap:wrap}
      .gd5-sel{padding:2px 5px;border:1px solid #cbd5e1;border-radius:3px;background:#fff;color:#1e293b;font-size:11.5px;font-weight:600}
      .gd5-inp{padding:2px 6px;border:1px solid #93c5fd;border-radius:3px;background:#eff6ff;color:#1d4ed8;font-size:11.5px;font-weight:600;width:85px}
      .gd5-link{background:none;border:none;color:#2563eb;font-size:11.5px;font-weight:600;cursor:pointer;padding:2px 0;text-align:left;width:fit-content}
      .gd5-link:hover{text-decoration:underline}
      .gd5-comment{background:#fef9c3;border:1px solid #fde047;color:#713f12;padding:6px 10px;border-radius:3px;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center}
      .gd5-group{background:#3b82f6;color:#fff;padding:5px 10px;border-radius:3px;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:12.5px}
    `;
    document.head.appendChild(st);
  }

  window._esRenderTree = function (t, arr, container, depth, cariTeks) {
    arr.forEach((ev, idx) => {
      if (cariTeks && !JSON.stringify(ev).toLowerCase().includes(cariTeks)) return;
      const indent = depth * 24;
      const wrap = bdlEl("div", `margin-left:${indent}px;${depth > 0 ? "border-left:2px solid #93c5fd;padding-left:8px;" : ""}`);

      if (ev.kind === "comment") {
        const c = bdlEl("div", ""); c.className = "gd5-comment";
        const inp = document.createElement("input"); inp.value = ev.teks || "";
        inp.style.cssText = "flex:1;background:transparent;border:none;color:#713f12;font-size:12px;font-weight:600;outline:none;";
        inp.oninput = () => { ev.teks = inp.value; };
        c.append(inp, bdlBtn("×", "transparent;color:#991b1b;padding:0 5px", () => { arr.splice(idx, 1); window._esRenderSheet(); }));
        wrap.appendChild(c); container.appendChild(wrap); return;
      }

      if (ev.kind === "group") {
        const g = bdlEl("div", ""); g.className = "gd5-group";
        const inp = document.createElement("input"); inp.value = ev.nama || "Group";
        inp.style.cssText = "background:transparent;border:none;color:#fff;font-weight:700;font-size:12.5px;outline:none;width:240px;";
        inp.oninput = () => { ev.nama = inp.value; };
        const act = bdlEl("div", "display:flex;gap:4px;");
        act.append(
          bdlBtn("+ Sub-event", "rgba(0,0,0,.25);color:#fff;font-size:10.5px;padding:2px 7px", () => {
            ev.children.push({ id: "ev_" + Date.now(), kind: "event", disabled: false, logicMode: "AND", triggerOnce: false, conds: Array.of(), acts: Array.of(), children: Array.of() });
            window._esRenderSheet();
          }),
          bdlBtn("×", "rgba(0,0,0,.25);color:#fff;font-size:10.5px;padding:2px 6px", () => { arr.splice(idx, 1); window._esRenderSheet(); })
        );
        g.append(inp, act); wrap.appendChild(g);
        window._esRenderTree(t, ev.children, wrap, depth + 1, cariTeks);
        container.appendChild(wrap); return;
      }

      const row = bdlEl("div", ""); row.className = "gd5-row" + (ev.disabled ? " dis" : "");
      const colL = bdlEl("div", ""); colL.className = "gd5-col-l";

      if (ev.kind !== "event" || ev.logicMode === "OR" || ev.triggerOnce) {
        colL.appendChild(bdlEl("div", "font-size:10.5px;font-weight:700;color:#4f46e5;", `${ev.kind.toUpperCase()} ${ev.logicMode === "OR" ? "[OR]" : ""} ${ev.triggerOnce ? "[Trigger Once]" : ""}`));
      }

      (ev.conds || Array.of()).forEach((c, ci) => {
        const it = bdlEl("div", ""); it.className = "gd5-item";
        const bNot = bdlBtn(c.invert ? "NOT" : "▸", c.invert ? "#dc2626;color:#fff;font-size:9px;padding:1px 4px" : "transparent;color:#3b82f6;padding:0;font-weight:800", () => { c.invert = !c.invert; window._esRenderSheet(); });
        const sel = document.createElement("select"); sel.className = "gd5-sel";
        Object.entries(ES_ENGINE.conditions).forEach(([k, d]) => sel.appendChild(new Option(d.label, k, false, c.type === k)));
        sel.onchange = () => { c.type = sel.value; c.args = Array.of(); window._esRenderSheet(); };
        it.append(bNot, sel);

        (ES_ENGINE.conditions[c.type]?.params || Array.of()).forEach((pn, pi) => {
          const inp = document.createElement("input"); inp.className = "gd5-inp"; inp.placeholder = pn; inp.value = c.args[pi] ?? "";
          inp.oninput = () => { c.args[pi] = inp.value; };
          it.appendChild(inp);
        });
        it.appendChild(bdlBtn("×", "transparent;color:#9ca3af;padding:0 3px", () => { ev.conds.splice(ci, 1); window._esRenderSheet(); }));
        colL.appendChild(it);
      });

      const addCond = document.createElement("button"); addCond.type = "button"; addCond.className = "gd5-link";
      addCond.textContent = "Add condition";
      addCond.onclick = () => { ev.conds.push({ type: "on_scene_start", args: Array.of() }); window._esRenderSheet(); };
      colL.appendChild(addCond);

      window._gd5FinishRow(t, arr, idx, ev, row, colL, wrap, container, depth, cariTeks);
    });
  };
})();
// =========================================================
// REDESIGN UI GDEVELOP 5 — KOTAK 2B: KOLOM ACTIONS & WORKSPACE
// =========================================================
(function () {
  window._gd5FinishRow = function (t, arr, idx, ev, row, colL, wrap, container, depth, cariTeks) {
    const colR = bdlEl("div", ""); colR.className = "gd5-col-r";

    if (ev.kind === "js") {
      const ta = document.createElement("textarea"); ta.rows = 3; ta.value = ev.code || "";
      ta.style.cssText = "width:100%;font-family:monospace;font-size:11.5px;background:#1e293b;color:#4ade80;border-radius:4px;padding:5px;box-sizing:border-box;";
      ta.oninput = () => { ev.code = ta.value; };
      colR.appendChild(ta);
    } else {
      (ev.acts || Array.of()).forEach((a, ai) => {
        const it = bdlEl("div", ""); it.className = "gd5-item";
        const sel = document.createElement("select"); sel.className = "gd5-sel";
        Object.entries(ES_ENGINE.actions).forEach(([k, d]) => sel.appendChild(new Option(d.label, k, false, a.type === k)));
        sel.onchange = () => { a.type = sel.value; a.args = Array.of(); window._esRenderSheet(); };
        it.append(bdlEl("span", "color:#10b981;font-weight:800;", "•"), sel);

        (ES_ENGINE.actions[a.type]?.params || Array.of()).forEach((pn, pi) => {
          const inp = document.createElement("input"); inp.className = "gd5-inp"; inp.placeholder = pn; inp.value = a.args[pi] ?? "";
          inp.oninput = () => { a.args[pi] = inp.value; };
          it.append(inp, bdlBtn("∑", "#e0f2fe;color:#0284c7;font-size:10px;padding:1px 4px", () => window._esOpenExpr(inp)));
        });
        it.appendChild(bdlBtn("×", "transparent;color:#9ca3af;padding:0 3px", () => { ev.acts.splice(ai, 1); window._esRenderSheet(); }));
        colR.appendChild(it);
      });

      const addAct = document.createElement("button"); addAct.type = "button"; addAct.className = "gd5-link";
      addAct.textContent = "Add action";
      addAct.onclick = () => { ev.acts.push({ type: "add_gvar_num", args: Array.of("skor", "10") }); window._esRenderSheet(); };
      colR.appendChild(addAct);
    }

    const ctrl = bdlEl("div", "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:#f3f4f6;border-left:1px solid #d1d5db;");
    ctrl.append(
      bdlBtn("↳", "transparent;color:#2563eb;padding:1px;font-size:11px;font-weight:800", () => {
        ev.children.push({ id: "ev_" + Date.now(), kind: "event", disabled: false, logicMode: "AND", triggerOnce: false, conds: Array.of(), acts: Array.of(), children: Array.of() });
        window._esRenderSheet();
      }),
      bdlBtn("1x", ev.triggerOnce ? "#10b981;color:#fff;padding:1px 2px;font-size:9px" : "transparent;color:#6b7280;padding:1px;font-size:9px", () => { ev.triggerOnce = !ev.triggerOnce; window._esRenderSheet(); }),
      bdlBtn("⊘", "transparent;color:#6b7280;padding:1px;font-size:10px", () => { ev.disabled = !ev.disabled; window._esRenderSheet(); }),
      bdlBtn("×", "transparent;color:#dc2626;padding:1px;font-size:11px;font-weight:800", () => { arr.splice(idx, 1); window._esRenderSheet(); })
    );

    row.append(colL, colR, ctrl);
    wrap.appendChild(row);
    if (ev.children?.length) window._esRenderTree(t, ev.children, wrap, depth + 1, cariTeks);
    container.appendChild(wrap);
  };

  const openPrev = window.cs3BukaEventSheet;
  window.cs3BukaEventSheet = function (t) {
    openPrev(t);
    const m = document.getElementById("es-gd-modal");
    if (m) m.classList.add("gd5-sheet");
  };
})();
