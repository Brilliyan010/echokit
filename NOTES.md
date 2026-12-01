# Kiroween 2026 — NOTES (Koordinator)

**Proyek:** Kiroween 2026 (Devpost, AWS Kiro) — bangun app dengan Kiro agentic IDE.
**Status:** Riset rules + analisis pemenang SELESAI (18 Nov 2026). Agen desain sedang jalan → hasil ke `DESIGN.md`, lalu build.
**Deadline submit: 4 Des 2026 14:00 PT = 5 Des 2026 05:00 WIB.** Pemenang diumumkan ~3 Feb 2027.
**Direktori:** `~/workspace/kiroween-2026/` — riset di `research/` (rules.md, winners.md).

---

## 1. Rules terverifikasi (18 Nov 2026, dari rules.md)

- **Hadiah $100.000 persis**: Overall $30rb/$20rb/$10rb; 4 kategori × $5rb (Resurrection, Frankenstein, Skeleton Crew, Costume Contest); bonus tunai $20rb (Startup $10rb, Ghost of Kiroween Past $2rb, Kiro Crew App $1rb, Student 4×$1.500 + Pro Max 1 thn, Demo $1rb) + Blog 100×2.000 kredit + Social Blitz 5×Pro+ 3 bln. Satu proyek hanya bisa menang Overall ATAU Kategori (bukan keduanya) + bonus sebanyak-banyaknya.
- **Eligibility: Indonesia ELIGIBLE.** Daftar pengecualian Rules §3 (Quebec, Argentina, Brazil, Italia, Filipina, Rusia, Kuba, Iran, Korut, Suriah, Belarus, Crimea/DNR/LNR, UAE, sanksi OFAC) tidak memuat Indonesia. Tim maks. 3 orang.
  - ⚠️ KONFLIK DICATAT: audit pihak ketiga 2 Nov 2026 mencatat Indonesia dikecualikan — tapi Rules diperbarui 16 Nov 2026 dan pembacaan LANGSUNG Rules pada 18 Nov 2026 tidak mencantumkan Indonesia. Penilaian koordinator: audit 2 Nov sudah basi (sebelum update 16 Nov); Rules live adalah sumber otoritatif. **Tetap wajib cek ulang halaman Rules persis sebelum submit** (murah, sebagai pengaman akhir).
- **Submission wajib**: URL app berfungsi + deskripsi teks + **video demo <3 menit, YouTube publik** + **repo GitHub publik dengan lisensi open source** + **folder `/.kiro` di root (specs/hooks/steering) — DILARANG masuk `.gitignore`** + write-up pemakaian Kiro. Semua materi Bahasa Inggris.
- **Penjurian**: Stage 1 pass/fail; Stage 2 lima kriteria masing-masing 20% (Potential Impact, Technological Implementation, Design, Innovation/Idea, Presentation).
- **Proyek baru**: wajib dibuat 30 Okt–4 Des 2026. Framework/template boleh, kode lama wajib diungkapkan.
- **"Dibangun dengan Kiro"**: repo WAJIB berisi `/.kiro` di root; penggunaan Kiro yang tidak memadai = diskualifikasi (diskresi juri). Write-up wajib membahas: IDE/CLI/Web/Crew, custom agents, hooks, spec-driven, steering, MCP, PBT, Kiro powers.
- **Pajak pemenang non-AS**: mungkin diminta W-8BEN (pengecualian Devpost sudah disetujui Brilliyan 17 Nov — langkah dia nanti).

### Kredit Kiro gratis 4.000 — LINK KLAIM TERVERIFIKASI
- 🔗 **https://forms.gle/ykuadfNyNdWdbJfH9** ("Kiroween 2026 Credits Request Form" — dibuka langsung, judul cocok dengan Rules §4 + tab Resources).
- Minta paling lambat **1 Des 2026 12:00 PT = 2 Des 2026 03:00 WIB**; redeem sebelum 4 Des; kedaluwarsa 31 Des 23:59 PT.
- Syarat: terdaftar di hackathon, akun Kiro + Kiro User ID (di usage dashboard, samping email) atau AWS Account ID, sebutkan kategori (tanpa kategori = ditolak), satu kode per peserta, first-come first-served, review 48 jam kerja.
- ⚠️ **Verifikasi ID wajib: selfie + foto KTP/paspor via Didit, nama profil Devpost harus sama persis dengan nama di ID.** Belum terverifikasi apakah KTP diterima Didit sebagai government ID (Brilliyan tidak punya paspor, hanya KTP — risiko klaim gagal). Ini dilakukan Brilliyan sendiri; Lina tidak meminta/memakai dokumen ID.

---

## 2. Analisis pemenang (dari winners.md)

- **Kiroween 2026 belum ada pemenang** — analisis memakai Kiroween 2025 + Code with Kiro 2025.
- **Juara 1 Kiroween 2025 ($30.000): InteractionKit** — template gesture-control (MediaPipe/Python), kategori Skeleton Crew, 17 gesture, 2 app demo (Math-O-Lantern + Holo-Board). Menang: template yang memberdayakan builder lain + aksesibilitas + pemakaian Kiro lengkap (2 spec, 3 hook, 2 steering doc, Context7 MCP) + demo live webcam.
- **Best Skeleton Crew + Most Creative: Impulse Kit** (Sonia) — template game brain-training go/no-go berbasis riset neuropsikologi Swiss, 3 contoh.
- **Favorit juri: Faxi** (Resurrection) — fax-to-internet untuk lansia Jepang; 16+ spec, 4 hook, 2 MCP server kustom (Spec Validator, Auto-Docs), MCP layanan nyata, nomor fax asli yang bisa dicoba juri. (Status hadiahnya belum terverifikasi — jangan klaim menang kategori.)
- **Code with Kiro 2025: Denarii** (Mateo Cocco) — AI purchase advisor (WDM+MCDA); 5 spec kecil, 1 steering file YAGNI, 1 hook Budget Health Guard. Resep 2026: banyak spec kecil, hook untuk hal yang "selalu lupa", property-based tests, MCP/Powers, subagents + Workflows.

### 8 pola pemenang
1. Template/tool untuk builder adalah jalur juara — pertimbangkan serius Skeleton Crew.
2. Satu masalah nyata, satu audiens spesifik — bukan "AI chatbot generik".
3. Kiro dipakai dalam-dalam di SEMUA fitur (banyak spec kecil; hook untuk rasa sakit nyata; steering arsitektur; MCP memecahkan masalah yang tanpa MCP mustahil/sulit).
4. Demo end-to-end, hidup, bisa dicoba juri — bukan slide.
5. Scope sempit-dalam: satu mekanisme inti, dieksekusi sampai tuntas.
6. Kesesuaian kategori harus harfiah, bukan dipaksakan.
7. Desain + polish + presentasi masing-masing 20% — teknis saja tidak cukup.
8. Bonus prize adalah EV murah — ambil semuanya (Blog 100 slot, Social Blitz, Best Demo $1.000, Student/Startup/Ghost/Kiro Crew App).

### Entry lemah (hindari)
MCP asal tempel; satu spec raksasa/tidak dipakai; hook generik auto-README; demo tidak jalan/video >3 mnt; proyek lama dipakai ulang; tidak ada masalah/audiens nyata; write-up "How Kiro was used" lemah; mengabaikan bonus prize.

---

## 3. Batasan environment (terverifikasi 18 Nov 2026)

- **Kiro TIDAK tersedia di environment ini**: tidak ada CLI `kiro`, tidak ada `~/.kiro`, tidak ada AWS CLI, npm global kosong. Node v24.22.1 tersedia.
- Implikasi: build memakai tools yang ada, distrukturkan secara spec-driven + hooks + MCP sesuai rules; keterbatasan ini dicatat jujur (bukan disembunyikan). Folder `/.kiro` tetap dibuat NYATA dan dipakai (specs, hooks, steering) sebagai artefak repo.
- Video demo TIDAK bisa di-generate — Brilliyan rekam dari HP; siapkan naskah demo saja.

---

## 4. Desain DIPUTUSKAN (18 Nov 2026, DESIGN.md)

- **Konsep: EchoKit** — template (skeleton) TypeScript untuk aplikasi web yang merespons suara lewat mikrofon, tanpa server, tanpa AI. Satu mekanisme inti: suara → event (`clap`, `shout`, `whisper`, `silence`, `hum:note`) via Web Audio API + kalibrasi noise ruangan + noise gate + typed event bus + React hooks + Demo Mode (audio sintetis agar juri bisa mencoba tanpa mic).
- **Kategori: Skeleton Crew** — dibuktikan 2 app berbeda dari fondasi sama: **Scream House** (game rumah hantu: teriak usir hantu, bisik menyelinap, tepuk nyalakan lilin) dan **Hush** (monitor kebisingan untuk guru/pustakawan).
- **Alasan utama**: satu-satunya kategori yang polanya memenangkan juara 1 overall Kiroween 2025 (InteractionKit — template + 2 app); definisi kategori harfiah dan terukur; satu mekanisme sempit-dalam yang bisa didemo live juri hanya dengan bertepuk tangan; biaya nol. Alternatif ditolak: Resurrection (infra telepon berbayar/audiens tipis), Frankenstein (mudah jadi gimmick), Costume Contest (paling ramai — tapi polish-nya dipinjam lewat UI seram Scream House).
- **Struktur /.kiro**: 9 spec kecil, 4 hook domain (bukan auto-README generik), 3 steering doc, MCP Context7 + MCP kustom `echokit-mcp`, 5 properti PBT (fast-check), 1 custom agent `sound-tuner`.
- **Stack**: TypeScript strict, Vite + pnpm workspaces, React + Tailwind, Web Audio API native, Vitest + fast-check, GitHub Pages, GitHub Actions CI.
- **Demo**: naskah video 2:50, momen utama teriak mengusir hantu. Bonus ditargetkan: Best Demo ($1.000), Blog (100 slot), Social Blitz; Kiro Crew App stretch; Student/Startup/Ghost tidak memenuhi syarat.
- **Milestone**: repo 18 Nov → spec 19–20 Nov → Pass Kiro #1 21–23 Nov → event bus + Demo Mode 24–25 Nov → Scream House 26–28 Nov → Hush 29–30 Nov → polish 1 Des → deploy + blog/sosial 2 Des → **SUBMIT 3 Des** (buffer sebelum deadline 5 Des 05:00 WIB).
- **Peringatan jujur (dari desain)**: Kiro tidak tersedia di environment ini — build WAJIB mencakup satu pass nyata dengan Kiro di mesin Brilliyan/Kiro Web sebelum submit, dan write-up harus menceritakan pemakaian Kiro yang sebenarnya terjadi (bukan yang direncanakan).

## 5. Build SELESAI & terverifikasi (18 Nov 2026, diverifikasi koordinator)

- **Repo:** `~/workspace/kiroween-2026/` — monorepo pnpm workspaces (React + Vite + TypeScript strict). Public GitHub: https://github.com/Brilliyan010/echokit (pushed 1 Dec 2026; local history rewritten from commit `3eaa195` to `1192510` to exclude `.github/workflows` — the gh token lacks `workflow` scope, so CI/Pages workflows live in `~/workspace/kiroween-2026-workflows/` until the scope is added or the files are uploaded via the web UI). Pages: https://brilliyan010.github.io/echokit/ (branch `gh-pages`, redeploy with `pnpm build` + repush — see REMAINING.md).
- **Yang dibangun**: `packages/echokit` (core: RMS/peak, pitch autocorrelation 60–800 Hz, deteksi transient, kalibrasi noise floor, SoundDetector 5 event, typed event bus, fixture sintetis, adapter mic); `packages/echokit-react` (useEchoKit, useSoundEvent, useNoiseLevel, useCalibrated, CalibrationWizard, NoiseMeter); `apps/scream-house` (3 ruangan, hantu spawn/serang 9 detik, teriak +100, bisik +25, tepuk +10/nyawa lilin maks 3, Demo Mode + keyboard C/S/W/H); `apps/hush` (ghost meter live, quiet streak, statistik sesi, mode kelas + ambang, riwayat localStorage); `tools/create-echokit-app` (CLI scaffolding, smoke OK); `tools/echokit-mcp` (MCP server stdio JSON-RPC: list_events, validate_event_config, generate_fixture, smoke OK).
- **`/.kiro`**: 9 spec × (requirements/design/tasks), 4 hook JSON domain, 3 steering doc, `settings/mcp.json` (Context7 + echokit-mcp), agent `sound-tuner`. Lolos `pnpm validate-kiro`.
- **Dokumen**: README.md (EN), LICENSE MIT, docs/CALIBRATION.md, docs/DEMO-SCRIPT.md (naskah 2:50), BUILD-NOTES.md, CI (test+build+validate) + deploy GitHub Pages (`.github/workflows/`).
- **Verifikasi koordinator (dijalankan sendiri)**: `pnpm test` → **49/49 HIJAU, 8 file** (core 33 incl. 5 properti PBT fast-check, hooks 2, game 10, session 4). Build agent juga melaporkan: `pnpm build` OK (kedua app ~162 KB JS each), `tsc --noEmit` bersih, `vite preview` + `pnpm dev` HTTP 200, smoke test tools OK. Dua bug nyata ditemukan & diperbaiki selama build (fast-check v4 butuh bound float 32-bit; klasifikasi clap-vs-shout butuh uji transient-like sliding-window).
- **Penyimpangan dari desain (dicatat di BUILD-NOTES)**: pnpm tidak tersedia — diinstal via npm (10.34.9); tanpa Tailwind (CSS tulis tangan, hasil visual setara); kalibrasi di app 5 detik (quick) vs default library/spec 30 detik.
- **Kejujuran (BUILD-NOTES.md)**: struktur `/.kiro` ditulis tangan mengikuti format Kiro yang sesungguhnya tapi **belum pernah diproses oleh Kiro** — tidak ada CLI `kiro`/`~/.kiro`/AWS CLI di environment ini, dan pekerjaan ini **tidak boleh diklaim dibuat oleh Kiro**. SEBELUM SUBMIT wajib satu pass nyata dengan Kiro (di mesin Brilliyan / Kiro Web) + langkah-langkahnya terperinci di BUILD-NOTES.md.

## 6. Status & langkah berikut

- [x] Riset rules (research/rules.md)
- [x] Analisis pemenang (research/winners.md)
- [x] Desain (DESIGN.md) — EchoKit, Skeleton Crew
- [x] Build (repo + core + 2 app + /.kiro + test 49/49 hijau — terverifikasi koordinator)
- [ ] Materi submit (README, deskripsi, naskah demo, write-up Kiro — naskah demo sudah ada di docs/DEMO-SCRIPT.md; write-up Devpost menunggu pass Kiro nyata agar jujur)
- [ ] Submit — BUTUH Brilliyan (lihat bawah). Jangan submit tanpa persetujuan eksplisit dia.

**Yang butuh Brilliyan (segera):**
1. Klaim kredit Kiro gratis 4.000 via https://forms.gle/ykuadfNyNdWdbJfH9 SEBELUM 2 Des 03:00 WIB (butuh: terdaftar di hackathon + akun Kiro + Kiro User ID + kategori; verifikasi ID selfie + KTP/paspor via Didit).
2. Daftar ke hackathon di kiroween.devpost.com (akun Devpost gratis).
3. Nanti: rekam video demo <3 menit + submit di Devpost (setelah build selesai dan dia setuju).
