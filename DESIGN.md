# DESAIN ENTRY — Kiroween 2026

**Tanggal desain:** 18 November 2026
**Deadline submit:** Jumat, 4 Des 2026 14:00 PT = **Sabtu, 5 Des 2026 05:00 WIB**
**Target submit internal:** 3 Des 2026 (buffer 2 hari)
**Status:** Desain — belum ada kode

---

## 1. Konsep & kategori yang dipilih

### Konsep: **EchoKit — Skeleton Template untuk Aplikasi yang Digerakkan Suara**

EchoKit adalah template (skeleton) TypeScript untuk membangun **aplikasi web yang merespons suara lewat mikrofon** — tanpa server, tanpa AI, tanpa hardware khusus. Satu mekanisme inti: **suara → event**.

Pipeline inti template:

```
mikrofon → Web Audio API → ekstraksi fitur (volume, pitch, transient)
→ kalibrasi (noise floor ruangan) → detektor event → typed event bus → aplikasi
```

Event yang disediakan template (typed, terdokumentasi, teruji):

| Event | Pemicu | Contoh pemakaian |
|---|---|---|
| `clap` | transient tajam (tepukan, jentik) | aksi / konfirmasi / nyalakan lampu |
| `shout` | energi vokal tinggi & tiba-tiba | "usir hantu", alarm |
| `whisper` | energi rendah tapi terdeteksi | mode diam-diam / sneak |
| `silence` | di bawah noise floor selama N detik | reward diam / idle |
| `hum:note` | pitch stabil (autocorrelation) | kontrol nada / theremin sederhana |

Builder yang memakai template mendapat: kalibrasi otomatis 30 detik, noise gate, event bus + React hooks (`useSoundEvent`, `useNoiseLevel`), **Demo Mode** (audio sintetis — app tetap bisa dicoba juri tanpa mikrofon), dan suite property-based tests untuk detektor.

### Kategori: **Skeleton Crew**

Template ramping + **dibuktikan dengan 2 aplikasi berbeda dari fondasi yang sama** (wajib aturan kategori):

1. **Scream House** (game) — game rumah hantu: teriak untuk mengusir hantu, berbisik untuk menyelinap, tepuk tangan untuk menyalakan lilin. Genre: game, UI seram penuh.
2. **Hush — the Quiet Guardian** (utilitas) — monitor kebisingan untuk kelas/perpustakaan: meter hantu yang bereaksi terhadap suara, streak diam, statistik sesi, mode kelas. Genre: produktivitas.

Dua genre berbeda (game + alat kerja) dari satu fondasi — persis pola InteractionKit 2025 (game + lightboard).

### Kenapa Skeleton Crew (dan bukan yang lain)

| Kategori | Putusan | Alasan |
|---|---|---|
| **Skeleton Crew** | **PILIH** | Pola pemenang paling kuat: juara 1 overall Kiroween 2025 (InteractionKit) dan Best Skeleton Crew (Impulse Kit) sama-sama template. Template memberdayakan builder lain (pola 1), definisi kategorinya harfiah dan terukur (template + 2 app), dan nilai komunitasnya jelas bagi juri. |
| Resurrection | Tolak | Sisa teknologi mati yang masih punya pengguna nyata (fax sudah dimenangkan Faxi; pager/BBS/telegram) butuh infrastruktur telepon berbayar (Twilio/Telnyx) atau audiensnya terlalu tipis — biaya & risiko tinggi untuk 2 minggu. EchoKit justru "menghidupkan" The Clapper (1980-an) sebagai *rasa* di dalam template, tanpa membayar harga Resurrection. |
| Frankenstein | Tolak | Gabungan teknologi yang tampak tidak kompatibel mudah jadi gimmick ("X + Y karena bisa") dan sulit membuktikan satu masalah nyata. Tidak ada pola pemenang 2025 yang bisa ditiru di kategori ini. |
| Costume Contest | Tolak sebagai kategori utama | Kategori paling ramai — "app apa saja + UI seram" adalah diferensiasi terlemah dan tidak ada pola pemenang yang bisa ditiru. Tapi kita **meminjam kekuatannya**: Scream House memakai UI seram yang dipoles penuh, jadi polish Costume Contest tetap masuk ke nilai Design 20%. |

### Kenapa konsep ini menang (uji 8 pola pemenang)

1. **Template > app sekali pakai** — EchoKit dipakai builder lain; 2 app hanya bukti.
2. **Satu masalah nyata + audiens spesifik** — lihat §2.
3. **Kiro dalam-dalam di semua fitur** — 9 spec kecil, 4 hook domain, 3 steering doc, 2 MCP (satu kustom), 1 custom agent, PBT — lihat §5.
4. **Demo hidup end-to-end** — juri cukup bertepuk tangan / berteriak ke mikrofon; Demo Mode sintetis bila tanpa mic; deploy statis publik.
5. **Scope sempit-dalam** — satu mekanisme (sound → event), dieksekusi sampai tuntas; YAGNI ditegakkan steering.
6. **Kategori harfiah** — template + 2 app di 2 folder terpisah, sesuai aturan Skeleton Crew.
7. **Polish + presentasi 40%** — Scream House = UI seram interaktif; video <3 menit dengan momen demo yang tidak terlupakan (teriak mengusir hantu).
8. **Bonus prize EV murah** — Best Demo, Blog, Social Blitz ditargetkan (lihat §7).

---

## 2. Masalah nyata + audiens spesifik

**Satu kalimat masalah:**

> Developer indie dan guru/pendidik **tidak bisa membangun aplikasi yang merespons suara** karena Web Audio API itu rumit dan rapuh (kalibrasi noise ruangan, false positive, permission mikrofon, beda perangkat) — padahal interaksi suara adalah satu-satunya input yang bisa dipakai anak kecil, penyandang disabilitas motorik, dan ruangan tanpa keyboard/layar sentuh.

**Audiens primer — builder (pengguna template):**

- Developer indie / mahasiswa yang ingin membuat game atau alat interaktif berbasis suara tapi tidak mau menulis ulang deteksi audio, kalibrasi, dan noise gate dari nol.
- Developer aksesibilitas: interaksi suara = input hands-free untuk pengguna dengan keterbatasan motorik (sudut aksesibilitas ini yang dipuji juri pada InteractionKit).

**Audiens sekunder — pengguna 2 app demo:**

- **Scream House:** pemain casual / anak-anak / pengunjung pesta Halloween yang ingin game yang dimainkan dengan suara, bukan keyboard.
- **Hush:** guru SD dan pustakawan yang butuh cara visual & menyenangkan untuk menjaga kelas/perpustakaan tetap tenang — tanpa membeli perangkat khusus, cukup laptop + mikrofon bawaan.

**Kenapa ini nyata (bukan karangan):** Web Audio API memang terkenal sulit dikalibrasi — tiap ruangan punya noise floor berbeda, tiap mikrofon punya sensitivitas berbeda, dan detektor naive (threshold tetap) gagal di ruangan bising. Itulah yang diselesaikan template: kalibrasi + noise gate + event yang teruji. Masalah ini tidak selesai dengan "belajar smartphone" atau "pakai AI" — ia butuh engineering yang tepat, dan itu yang dijual template.

---

## 3. Daftar fitur (inti vs nice-to-have, diprioritaskan)

### P0 — Wajib (tanpa ini tidak ada submission)

**Template (`packages/echokit` + `packages/echokit-react`):**

1. Mic capture + UX izin mikrofon yang ramah (penjelasan kenapa mic dibutuhkan, retry, fallback).
2. Analyser: volume envelope, pitch (autocorrelation), deteksi transient.
3. Kalibrasi 30 detik: ukur noise floor ruangan → threshold adaptif per event.
4. Noise gate + debouncing (anti double-trigger).
5. Typed event bus + React hooks (`useSoundEvent`, `useNoiseLevel`, `useCalibrated`).
6. Demo Mode: fixture audio sintetis (tepukan, teriakan, hening) agar app bisa dicoba **tanpa mikrofon** — kritis untuk juri.
7. CLI/template scaffolding: satu perintah membuat app baru dari template (`create-echokit-app`).

**Scream House (`apps/scream-house`):**

8. 3 ruangan, hantu muncul acak; teriak (`shout`) mengusir hantu, bisik (`whisper`) menyelinap melewati penjaga, tepuk (`clap`) menyalakan lilin (cahaya = nyawa).
9. Skor + level + layar game over / menang; UI seram (gelap, lilin, kabut, suara visual).
10. Fallback keyboard (tombol mensimulasikan event) agar bisa dimainkan tanpa mic.

**Hush (`apps/hush`):**

11. Noise meter live ("ghost meter") + ambang kelas yang bisa diatur guru.
12. Quiet streak (detik/menit diam berturut-turut) + statistik sesi (rata-rata, puncak, total waktu tenang).
13. Mode kelas: target kebisingan + peringatan visual lembut saat melewati ambang.

**Infrastruktur submission:**

14. Repo GitHub publik + lisensi MIT terdeteksi + `/.kiro` di root (tidak di-`.gitignore`).
15. Deploy statis publik (GitHub Pages) untuk kedua app + README + instruksi jalan dari clone bersih.
16. Video demo <3 menit di YouTube publik + write-up Devpost "How Kiro was used".

### P1 — Penting bila waktu cukup

17. Suite property-based tests lengkap (5 properti, lihat §5) — target selesai di P0 bila memungkinkan, karena ini pembeda Technological Implementation.
18. Custom MCP server `echokit-mcp` (validasi config + generator fixture).
19. Custom agent `sound-tuner` (tuning threshold dari sesi kalibrasi).
20. Riwayat sesi Hush (grafik kebisingan per sesi, tersimpan lokal).
21. Level 4–5 Scream House + variasi hantu.

### P2 — Nice-to-have (potong tanpa ragu bila waktu mepet)

22. Leaderboard (butuh backend — **potong dulu**; bila dipaksa, localStorage saja).
23. PWA / offline install.
24. i18n (Indonesia/Inggris).
25. Event `hum:note` dipakai untuk mini-theremin di Scream House.
26. Kiro Crew app "EchoCrew" (bonus $1.000 — stretch, lihat §7).

**Aturan pemotongan:** bila tanggal 30 Nov belum selesai P0, potong semua P1–P2 kecuali PBT (no. 17) dan MCP kustom (no. 18). Jangan pernah memotong Demo Mode, kalibrasi, atau fallback keyboard — ketiganya menentukan apakah juri bisa mencoba app.

---

## 4. Arsitektur + stack

```
echokit/                          ← repo GitHub publik (MIT)
├── .kiro/                        ← specs, hooks, steering, agents, MCP config
├── apps/
│   ├── scream-house/             ← React + Vite (game)
│   └── hush/                     ← React + Vite (utilitas)
├── packages/
│   ├── echokit/                  ← core: framework-free TypeScript (audio engine)
│   └── echokit-react/            ← hooks + komponen (CalibrationWizard, NoiseMeter)
├── tools/
│   ├── create-echokit-app/       ← scaffolding CLI (template → app baru)
│   └── echokit-mcp/              ← MCP server kustom (Node)
├── .github/workflows/            ← CI: test + deploy GitHub Pages
└── README.md, LICENSE (MIT)
```

**Stack (dipilih karena gratis, cepat, dan tanpa server):**

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa | TypeScript (strict) | Satu bahasa untuk core + app + MCP + test |
| Build/bundler | Vite + pnpm workspaces | Monorepo ringan, HMR cepat |
| UI | React + Tailwind CSS | Komponen cepat; styling seram Scream House mudah |
| Audio | Web Audio API (native, tanpa library) | Tanpa dependensi; semua pemrosesan on-device (privasi: audio tidak pernah direkam/disimpan/dikirim) |
| Test | Vitest + **fast-check** (PBT) | PBT adalah pembeda yang ditanya aturan secara eksplisit |
| Deploy | GitHub Pages (statis) | Gratis, URL publik stabil, tanpa backend = tanpa biaya operasional |
| CI | GitHub Actions | Test + deploy otomatis tiap push |

**Keputusan arsitektur kunci (ditulis di steering `architecture.md`):**

- **Core tidak boleh import app; app hanya bicara lewat event bus.** Event schema adalah kontrak — bila event berubah, hook `on-new-sound-event` memaksa scaffold ikut berubah.
- **Tanpa backend.** Semua pemrosesan audio on-device. Ini bukan keterbatasan — ini fitur privasi dan alasan deploy-nya gratis & instan.
- **Demo Mode adalah warga kelas satu, bukan jalan pintas.** Fixture audio sintetis melewati pipeline yang sama dengan mic asli, jadi demo juri menguji detektor sungguhan.
- **Satu perintah jalan:** `git clone → pnpm install → pnpm dev` menjalankan kedua app; `pnpm test` menjalankan unit + PBT.

---

## 5. Struktur `/.kiro` (nyata & dipakai, bukan generik)

Format mengikuti struktur Kiro yang sesungguhnya: spec = `requirements.md` + `design.md` + `tasks.md`; hooks = file JSON di `.kiro/hooks/`; steering = Markdown di `.kiro/steering/`; MCP = `.kiro/settings/mcp.json`; custom agent = `.kiro/agents/`.

### 5.1 Specs — 9 spec kecil (pelajaran Denarii: banyak spec kecil > satu raksasa)

| # | Spec | Tujuan konkret |
|---|---|---|
| 1 | `sound-engine-core` | Mic capture, `AnalyserNode`, ekstraksi fitur (RMS envelope, pitch autocorrelation, transient). Kriteria: latensi event <150 ms di laptop biasa. |
| 2 | `event-detector` | Aturan tiap event (clap/shout/whisper/silence/hum), threshold adaptif dari kalibrasi, debouncing. Kriteria: 0 false-positive clap pada 60 detik hening (diuji PBT). |
| 3 | `calibration-wizard` | Alur kalibrasi 30 detik: ukur noise floor → hitung threshold → simpan per perangkat (localStorage). Kriteria: pengguna baru selesai kalibrasi tanpa membaca manual. |
| 4 | `event-bus-react` | Typed event bus + hooks `useSoundEvent`, `useNoiseLevel`; API yang dipakai kedua app. Kriteria: app baru bisa subscribe event dalam <10 baris kode. |
| 5 | `scream-house` | Game: 3 ruangan, spawn hantu, skor, nyawa lilin, game over/menang, fallback keyboard. |
| 6 | `hush` | Noise meter, quiet streak, statistik sesi, mode kelas + ambang. |
| 7 | `demo-mode` | Fixture audio sintetis (clap/shout/silence) yang melewati pipeline asli; tombol "Try without mic" di kedua app. |
| 8 | `testing-pbt` | Suite fast-check; 5 properti (lihat 5.5). |
| 9 | `deploy-docs` | GitHub Pages deploy, README, instruksi clone-bersih, naskah video, write-up Devpost. |

### 5.2 Hooks — 4 hook domain (bukan auto-README generik)

| Hook (event pemicu) | Pekerjaan yang diotomasi |
|---|---|
| `on-detector-threshold-change` (file `packages/echokit/src/detector/*.ts` berubah) | Jalankan suite PBT detektor + regenerasi tabel kalibrasi di `docs/CALIBRATION.md` dari threshold baru. Tanpa ini, docs dan kode drift diam-diam. |
| `on-new-sound-event` (event baru ditambahkan ke `event-schema.ts`) | Scaffold otomatis: stub detektor + React hook + fixture Demo Mode + kasus PBT untuk event itu. Menambah event baru tanpa hook ini = 4 tempat yang harus diingat manual. |
| `on-app-scaffold` (folder baru di `apps/`) | Wire otomatis: `package.json`, config Vite, import event bus, wiring Demo Mode, checklist README app. Bukti template benar-benar mempercepat builder. |
| `on-spec-change` (`requirements.md` spec mana pun berubah) | Tandai item `tasks.md` yang merujuk requirement yang dihapus/diubah (drift guard — versi ringan Spec Validator MCP ala Faxi). |

### 5.3 Steering docs — 3 dokumen

| File | Isi |
|---|---|
| `product-philosophy.md` | Scope control, YAGNI, vertical slices; satu mekanisme (sound → event); larangan: jangan tambah AI generatif, backend, atau akun pengguna "karena keren". |
| `architecture.md` | Aturan monorepo (§4): core ↛ app, event schema = kontrak, tanpa backend, Demo Mode kelas satu. |
| `audio-safety.md` | Privasi: mic hanya setelah gesture pengguna; audio tidak direkam/disimpan/dikirim; permission ditolak → Demo Mode otomatis ditawarkan, bukan error mentah. |

### 5.4 MCP servers — 2 (satu kustom, satu Context7)

| MCP | Yang dimungkinkan — jawaban atas pertanyaan juri |
|---|---|
| **Context7** | Dokumentasi akurat Web Audio API / MDN / fast-check — menghentikan halusinasi agen soal `AnalyserNode`, `getFloatTimeDomainData`, dan API pitch detection (persis pola InteractionKit + MediaPipe). |
| **`echokit-mcp` (kustom, `tools/echokit-mcp/`)** | Tools: `validate_event_config` (cek threshold config terhadap spec — menolak config yang melanggar batas), `generate_fixture` (hasilkan buffer audio sintetis: impuls tepukan, envelope teriakan, hening — bahan bakar Demo Mode + PBT), `list_events` (introspeksi schema event). Tanpa MCP ini, fixture dibuat manual dan validasi config hanya "semoga benar". |

(Opsional P1: Playwright MCP untuk screenshot otomatis kedua app ke docs — pola Auto-Docs Faxi.)

### 5.5 Property-based tests (fast-check) — 5 properti

1. **Hening tidak pernah jadi tepukan:** untuk semua buffer dengan energi di bawah noise floor, detektor tidak pernah emit `clap`.
2. **Monotonik energi:** bila energi burst dinaikkan (semua faktor lain sama), confidence detektor tidak turun.
3. **Tepukan butuh transient:** setiap event `clap` didahului spike energi dalam jendela 120 ms sebelumnya.
4. **Kalibrasi idempotent:** noise floor yang sama diukur dua kali → threshold yang sama.
5. **Event bus tepat-satu-kali & berurutan:** tiap event terkirim tepat sekali, dalam urutan, ke semua subscriber.

### 5.6 Custom agent

- **`sound-tuner`** (`.kiro/agents/sound-tuner.md`): membaca hasil sesi kalibrasi + laporan false positive, mengusulkan penyesuaian threshold, dan menulis kasus PBT baru yang mereproduksi false positive itu — lalu threshold baru hanya diterima bila PBT lolos.

### 5.7 Keterbatasan yang jujur — Kiro tidak tersedia di environment ini

**Fakta:** di environment kerja saat ini **tidak ada CLI Kiro, tidak ada `~/.kiro`, tidak ada AWS CLI** (hanya Node v24). Maka:

- Struktur `/.kiro` di atas **ditulis tangan mengikuti format Kiro yang sesungguhnya** (spec requirements/design/tasks, hooks JSON, steering Markdown, `mcp.json`), sehingga valid saat dibuka di Kiro IDE/Web.
- Validasi lokal yang bisa dilakukan tanpa Kiro: lint struktur (script kecil Node: tiap spec punya 3 file, tiap hook JSON valid, tidak ada `/.kiro` di `.gitignore`).
- **Rencana build wajib mencakup satu pass nyata dengan Kiro** (di mesin Brilliyan / Kiro Web, memakai kredit 4.000 — lihat §9) di mana spec-spec di atas dieksekusi oleh Kiro untuk mengimplementasikan fitur. Tanpa pass itu, klaim "dibangun dengan Kiro" di write-up tidak jujur dan skor Technological Implementation (20%) — bahkan eligibilitas ("insufficient use of Kiro" = diskualifikasi) — terancam.
- Write-up Devpost harus **menceritakan pemakaian Kiro yang sebenarnya terjadi**, bukan yang direncanakan: mana yang dikerjakan Kiro IDE vs Web vs CLI, apa yang dilakukan hooks/MCP/PBT, dan apa yang berbeda dibanding vibe coding. Jangan mengarang.

---

## 6. Rencana demo <3 menit (naskah video, total 2:50)

Rekam layar + webcam kecil (narator terlihat saat momen teriak — itu momen yang diingat juri). Semua aksi live, tanpa slide.

| Waktu | Adegan | Yang terlihat / terjadi |
|---|---|---|
| 0:00–0:15 | Masalah | "Membangun app yang merespons suara itu sulit: tiap ruangan bisingnya beda." Tampilkan 3 baris kode template vs 200 baris Web Audio mentah. |
| 0:15–0:45 | Kalibrasi + template | Jalankan Calibration Wizard 30 detik (dipercepat di edit); tunjukkan threshold terbentuk dari noise ruangan nyata; cuplikan `useSoundEvent('clap', ...)` — 3 baris. |
| 0:45–1:30 | **Scream House (momen utama)** | Game jalan; narator **bertepuk tangan → lilin menyala**; hantu muncul → narator **berteriak → hantu kabur** (efek visual + skor naik); bisik untuk menyelinap; level selesai. |
| 1:30–2:10 | Hush (bukti kedua genre) | Noise meter bereaksi saat narator bertepuk; lalu diam → quiet streak berjalan, "ghost meter" tenang; tunjukkan mode kelas + ambang. |
| 2:10–2:40 | Template-nya | `npx create-echokit-app my-app` → app baru jalan; tunjukkan folder `/.kiro` (specs, hooks, steering) dan satu hook bekerja (ubah threshold → PBT jalan otomatis). |
| 2:40–2:50 | Penutup | URL kedua app + repo GitHub di layar; kalimat penutup: "One sound. Any app. EchoKit." |

**Cadangan bila mic gagal saat rekaman:** Demo Mode (fixture sintetis) — tombol "Try without mic" ditekan di depan kamera, event yang sama tetap terpicu lewat pipeline asli. Jangan pernah merekam ulang dengan pura-pura mic jalan.

---

## 7. Bonus prize yang ditargetkan

| Bonus | Syarat | Rencana |
|---|---|---|
| **Best Demo — $1.000** | Otomatis; skor Presentation tertinggi di 10% teratas | Video §6 + momen teriak yang memorable; target masuk 10% teratas lewat kualitas keseluruhan. |
| **Bonus Blog — 2.000 kredit Kiro (100 slot)** | Blog publik tentang Kiro + proyek selama Submission Period, sebutkan Kiroween 2026 | Satu artikel (Dev.to/Medium/Hashnode) minggu terakhir: "How I built a sound-reactive template with Kiro specs, hooks, and property-based tests" + URL di form submission. |
| **Social Blitz — Kiro Pro+ 3 bulan (5 slot)** | Postingan sosial selama Submission Period, **diawali `#KiroweenHackathon26`**, tentang hal favorit dari Kiro | Satu postingan (X/LinkedIn) berisi insight orisinal + klip 20 detik momen teriak; ditulis dengan suara sendiri, bukan template AI. |
| **Best Kiro Crew App — $1.000** | (Stretch, P2) Repo GitHub publik app Kiro Crew + deskripsi | Bila P0 selesai sebelum 30 Nov: **EchoCrew** — Crew app yang men-scaffold app EchoKit baru dari deskripsi ("buatkan game tepuk-tangan untuk anak TK"). Bila tidak sempat, lewati tanpa penyesalan. |
| Best Student / Best Startup / Best Ghost of Kiroween Past | — | **Tidak ditargetkan** (tidak memenuhi syarat: bukan mahasiswa, bukan startup, tidak ikut Kiroween 2025). Jangan buang waktu. |

---

## 8. Risiko + mitigasi

| # | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| R1 | Mikrofon juri tidak ada / izin ditolak / ruangan bising → detektor gagal saat penjurian | Demo mati, skor Design & Presentation jatuh | **Demo Mode sintetis + fallback keyboard** di kedua app; instruksi testing di Devpost menjelaskan ketiganya; video menunjukkan ketiganya. |
| R2 | False positive detektor (tepukan terdeteksi dari suara lain) | Game terasa rusak | Kalibrasi + noise gate + debouncing; PBT properti 1–3; sesi uji di 3 ruangan berbeda sebelum submit. |
| R3 | Scope merayap: 2 app + template dalam 17 hari | P0 tidak selesai | Steering YAGNI; aturan pemotongan §3; template dulu, app tipis dulu, polish terakhir; submit 3 Des (buffer 2 hari). |
| R4 | Kiro tidak tersedia di environment ini → klaim pemakaian Kiro lemah | Diskualifikasi / skor Tech Implementation rendah | Pass nyata dengan Kiro di mesin Brilliyan / Kiro Web (§5.7, §9); write-up jujur; struktur `/.kiro` valid & lengkap. |
| R5 | Kredit Kiro 4.000 butuh verifikasi ID (selfie + foto KTP/paspor via Didit) dan nama profil Devpost harus sama persis dengan ID | Kredit tidak didapat → pass Kiro (§9) terhambat | **Brilliyan isi form sendiri** (https://forms.gle/ykuadfNyNdWdbJfH9) paling lambat **1 Des 12:00 PT = 2 Des 03:00 WIB**; cek nama profil Devpost vs KTP sekarang; alternatif: bangun tanpa kredit bila verifikasi gagal (Kiro Web/CLI tetap bisa dipakai bertahap). |
| R6 | Eligibilitas Indonesia: Rules 18 Nov 2026 tidak mencantumkan Indonesia di daftar pengecualian, tapi ada audit pihak ketiga 2 Nov 2026 yang mencatat sebaliknya, dan Rules berubah 16 Nov 2026 | Diskualifikasi di akhir | **Cek ulang halaman Rules persis sebelum submit** (3 Des); bila status berubah, keputusan lanjut/berhenti diambil saat itu dengan fakta terbaru. |
| R7 | Web Audio API beda perilaku antar browser/perangkat | Juri di Safari/perangkat lain dapat pengalaman buruk | Target utama Chrome/Edge (dukungan penuh); uji juga Firefox; catat browser yang didukung di README; Demo Mode menutupi celah ini. |
| R8 | Video >3 menit / app tidak jalan dari clone bersih | Juri tidak wajib menonton / gagal Functionality | Naskah §6 dikunci 2:50; uji clone-bersih di mesin kedua sebelum submit (checklist §9). |

---

## 9. Rencana build bertahap (18 Nov → 4 Des)

Hari kerja efektif ±17 hari; tim kecil (1–3 orang). **Kredit Kiro: minta sebelum 1 Des 12:00 PT (2 Des 03:00 WIB). Submit: 3 Des.**

| Tanggal | Milestone | Keluaran |
|---|---|---|
| 18 Nov | Desain ini selesai; repo dibuat (publik, MIT, `/.kiro` skeleton) | Repo + DESIGN.md ini |
| 19–20 Nov | Spec 1–4 ditulis (requirements → design → tasks); steering 3 doc; `mcp.json` (Context7 + echokit-mcp stub) | `/.kiro` lengkap di atas kertas |
| 21–23 Nov | **Pass Kiro #1** (mesin Brilliyan / Kiro Web): eksekusi spec 1–3 → core audio engine + detektor; PBT properti 1–3 mulai jalan | `packages/echokit` bekerja (mic → event di console) |
| 24–25 Nov | Spec 4 + 7: event bus + React hooks + Demo Mode; scaffolding CLI | App hello-world dari template merespons tepukan |
| 26–28 Nov | Spec 5: Scream House lengkap (3 ruangan, skor, fallback keyboard) | App 1 bisa dimainkan end-to-end |
| 29–30 Nov | Spec 6: Hush lengkap; **Pass Kiro #2**: hooks diuji (ubah threshold → PBT + docs jalan); custom agent `sound-tuner` | App 2 jalan; hooks terbukti bekerja |
| 1 Des | Polish: UI seram Scream House, ghost meter Hush; uji 3 ruangan; **batas minta kredit 12:00 PT** | Kedua app terasa selesai |
| 2 Des | Deploy GitHub Pages; uji clone-bersih di mesin kedua; tulis blog post + posting Social Blitz | URL publik + blog + sosial live |
| 3 Des | Rekam video 2:50; tulis write-up Devpost; **SUBMIT** (buffer sebelum deadline 5 Des 05:00 WIB) | Submission masuk |
| 4 Des | Cadangan: perbaikan terakhir bila ada yang ditolak form; **cek ulang eligibilitas Indonesia di Rules** | — |
| 5 Des 05:00 WIB | Deadline resmi | — |

**Checklist verifikasi sebelum tekan submit (3 Des):**

- [ ] Repo GitHub publik, lisensi MIT terdeteksi di About, `/.kiro` di root, **tidak** ada di `.gitignore`
- [ ] Kedua app jalan dari `git clone` bersih (`pnpm install && pnpm dev`) + URL GitHub Pages live
- [ ] Video <3 menit, publik di YouTube, tanpa musik berhak cipta
- [ ] Kategori Skeleton Crew dipilih; deskripsi + write-up "How Kiro was used" lengkap (Inggris)
- [ ] Blog post + Social Blitz URL dimasukkan di form
- [ ] Eligibilitas Indonesia dicek ulang di https://kiroween.devpost.com/rules
- [ ] Semua materi submission dalam Bahasa Inggris

---

## 10. Ringkasan keputusan (untuk koordinator)

- **Konsep:** EchoKit — template aplikasi yang digerakkan suara (sound → event), tanpa server, tanpa AI.
- **Kategori:** Skeleton Crew — template + 2 app (Scream House, game; Hush, utilitas kelas/perpustakaan).
- **Alasan utama:** satu-satunya kategori yang polanya memenangkan juara 1 overall 2025 (InteractionKit, template + 2 app); definisi kategorinya harfiah dan terukur; satu mekanisme sempit-dalam yang bisa didemo live oleh juri hanya dengan bertepuk tangan; dan biaya nol (tanpa backend, tanpa telepon berbayar).
- **Satu peringatan jujur:** Kiro tidak tersedia di environment ini — build wajib mencakup pass nyata dengan Kiro di mesin Brilliyan/Kiro Web sebelum submit, dan kredit 4.000 butuh verifikasi ID oleh Brilliyan sendiri sebelum 1 Des 12:00 PT.
