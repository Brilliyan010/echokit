# Analisis Pemenang Hackathon Kiro / Kiroween — untuk Desain Entry Kiroween 2026

**Tanggal riset:** 18 November 2026
**Status Kiroween 2026 saat riset:** submission masih berjalan (30 Okt–4 Des 2026, 14:00 PT); pemenang diumumkan sekitar 3 Feb 2027. **Jadi belum ada pemenang Kiroween 2026.**
**Aturan penulisan:** semua klaim di bawah ini bersumber dari halaman yang dibaca langsung pada 18 Nov 2026 (lihat § Sumber). Apa pun yang tidak berhasil diverifikasi ditandai **"belum terverifikasi"** — jangan jadikan dasar keputusan sebelum dicek ulang.

---

## 1. Ringkasan pola pemenang (8 butir yang bisa ditindaklanjuti)

### 1. Template / tool untuk builder adalah jalur juara — pertimbangkan serius kategori Skeleton Crew
Juara 1 Kiroween 2025 adalah **InteractionKit, sebuah template** (bukan satu app jadi), dan pemenang Best Skeleton Crew + Most Creative (**Impulse Kit**) juga template. Polanya: bangun fondasi yang bisa dipakai orang lain, lalu **buktikan versatilitasnya dengan 2 app berbeda yang benar-benar jalan** (aturan Skeleton Crew memang mewajibkan 2 app). Template menang karena ia sekaligus membuktikan penguasaan Kiro (specs, hooks, steering) dan memberi nilai ke komunitas, bukan cuma ke juri.

### 2. Satu masalah nyata, satu audiens spesifik — bukan "AI chatbot generik"
Semua pemenang yang terverifikasi menjawab satu pertanyaan tajam untuk orang yang jelas:
- Faxi: lansia Jepang yang tidak pernah memakai internet tapi masih punya mesin fax.
- Denarii: "Should I buy this?" untuk orang yang ingin mandiri finansial.
- InteractionKit: developer/pemula yang ingin bikin app computer-vision tapi takut dengan MediaPipe.
- Impulse Kit: orang yang ingin berhenti dari kebiasaan buruk, berbasis riset neuropsikologi Swiss (mekanisme go/no-go).
Juri Kiroween 2026 menilai **Potential Impact (20%)**: "credible case for solving a real problem for a real audience… Would someone actually use this?" — jawaban yang kabur di sini kalah sebelum dinilai teknis.

### 3. Kiro dipakai dalam-dalam di SEMUA fitur — dan setiap fitur punya pekerjaan konkret yang diceritakan
Pemenang tidak cuma "memakai Kiro", mereka memakai **vibe coding + specs + hooks + steering + MCP**, masing-masing dengan alasan yang ditulis eksplisit di halaman Devpost mereka (aturan memang meminta write-up per fitur). Pola yang berulang:
- **Specs: banyak spec kecil, bukan satu spec raksasa.** Denarii 5 spec; Faxi 16+ spec; InteractionKit 2 spec (satu per app). Pelajaran dari pemenang Denarii: *"many small specs beat one giant one."*
- **Hooks: mengotomasi rasa sakit yang nyata, bukan contoh generik.** InteractionKit: 3 hook yang mengintegrasikan gesture baru otomatis (import, controller, test, docs) — pekerjaan 17 langkah yang manualnya melelahkan. Denarii: "Budget Health Guard" — setiap model keputusan berubah, hook memeriksa bobot tetap berjumlah 1 dan threshold tidak tumpang tindih, lalu memperbarui test + README. Faxi: 4 hook (auto-translate i18n, deteksi error TypeScript, update help/FAQ, update docs/spec saat kode berubah). Pembawa acara Kiro Show bahkan bertanya langsung: *"what are good scenarios for hooks other than creating documentation or help create tests"* — artinya hook sekadar auto-README adalah jawaban klise yang lemah.
- **Steering: aturan arsitektur yang membuat agen konsisten.** Denarii: satu file `development-philosophy.md` (scope control, YAGNI, vertical slices). InteractionKit: 2 steering doc (arsitektur game Python, cara mengetes modul CV). Impulse Kit: steering doc mendeskripsikan struktur repo multi-folder sehingga agen tidak bingung.
- **MCP: memecahkan masalah yang tanpa MCP mustahil/sulit.** InteractionKit: Context7 MCP untuk dokumentasi MediaPipe/PyGame yang akurat — menghentikan halusinasi agen soal fungsi yang tidak ada. Faxi: MCP server kustom buatan sendiri — Spec Validator MCP (cek kode terhadap spec, tandai implementasi yang hilang, buat test scaffold) dan Auto-Docs MCP (Playwright: navigasi UI, screenshot, generate panduan Markdown) — plus MCP layanan nyata: Email (SES), Amazon.jp (Playwright), Payments (Stripe). Aturan 2026 bertanya persis: *"What sort of features or workflow improvements did MCP enable that otherwise would have been difficult or impossible?"* — MCP yang ditempel tanpa jawaban atas pertanyaan itu bernilai nol.

### 4. Demo harus end-to-end, hidup, dan bisa dicoba juri — bukan slide
- Faxi memberi **nomor fax asli yang bisa dihubungi juri** (+1-302-400-8899 dan +81-50-5050-8899): kirim fax, terima balasan fax.
- InteractionKit didemokan **live dengan webcam** di livestream Kiro Show (game Math-O-Lantern dimainkan dengan pinch gesture di depan kamera).
- Aturan 2026: video demo **< 3 menit** (juri tidak wajib menonton lebih dari itu), harus menampilkan app berfungsi di perangkat tujuannya, dan app **harus bisa diinstal dan berjalan konsisten seperti yang digambarkan di video**. Kriteria Presentation berbobot 20% — sama besar dengan implementasi teknis.

### 5. Scope sempit-dalam: satu mekanisme inti, dieksekusi sampai tuntas
- Faxi: satu halaman fax = satu aksi, tanpa sesi, tanpa klarifikasi.
- Impulse Kit: satu mekanisme (go/no-go) diterapkan ke 3 contoh (minuman manis, gender gramatikal Prancis/Jerman, pola candlestick trading).
- Denarii: satu pertanyaan ("Should I buy this?") + satu model keputusan (WDM + MCDA).
- Steering Denarii secara eksplisit menegakkan YAGNI dan scope control. Juri menilai Design 20%: *"a complete, coherent product experience, not just a technical proof of concept."* Produk yang selesai dan koheren mengalahkan prototipe luas yang setengah jadi.

### 6. Kesesuaian kategori harus harfiah, bukan dipaksakan
- **Resurrection** menang saat teknologinya benar-benar mati *tetapi masih dipakai orang nyata*: fax (Faxi — lansia Jepang) dan flip phone (BlueKai — flip phone + protokol Bluesky; **belum terverifikasi** apakah menang). Jangan pilih teknologi mati yang tidak punya pengguna tersisa.
- **Frankenstein** = gabungan teknologi yang tampak tidak kompatibel menjadi satu app yang kuat (contoh 2026 dari pemenang Code with Kiro: Franki — avatar assistant yang menjahit inbox + kalender + makanan + uang; itu rencana entry 2026, bukan pemenang).
- **Skeleton Crew** = template ramping + 2 app berbeda (lihat butir 1).
- **Costume Contest** = UI-nya sendiri adalah pengalaman: Spook B&B (parodi Airbnb yang mode gelapnya berubah menjadi gelap secara psikologis — kursor jadi senter/lilin, escape room; **status hadiahnya belum terverifikasi**, tapi juri menampilkannya sebagai favorit). Desain seram harus *meningkatkan fungsi*, bukan sekadar tema.

### 7. Desain, polish, dan presentasi masing-masing 20% — teknis saja tidak cukup
Lima kriteria Kiroween 2026 berbobot **sama besar (20% tiap-tiap)**: Potential Impact, Technological Implementation, Design, Innovation/Idea, Presentation. Entry yang kuat teknis tapi videonya berantakan atau UI-nya seadanya kehilangan 40% nilai. InteractionKit menyertakan GIF demo kedua app; Faxi menyertakan dashboard admin real-time; Impulse Kit punya habit tracker + statistik sebagai fitur pelengkap yang membuat produk terasa selesai.

### 8. Bonus prize adalah EV murah — ambil semuanya
Aturan 2026 memberi hadiah bonus yang sebagian besar hanya butuh usaha kecil di samping entry utama:
- **Blog Post: 100 pemenang** × 2.000 kredit Kiro — tulis dan publikasikan satu blog post tentang Kiro + proyek selama periode submission, sebutkan Kiroween 2026.
- **Social Blitz: 5 pemenang** × langganan Kiro Pro+ 3 bulan — satu postingan sosial yang diawali hashtag `#KiroweenHackathon26`, dinilai dari orisinalitas (bukan tulisan AI) dan insight tentang Kiro.
- **Best Demo: $1.000** — untuk skor Presentation tertinggi di antara 10% teratas keseluruhan.
- **Best Student Project** (per kategori, langganan Kiro Pro Max 1 tahun senilai $1.500), **Best Startup Project $10.000**, **Best Ghost of Kiroween Past $2.000** (untuk peserta Kiroween 2025 — verifikasi ke catatan Devpost 2025), **Best Kiro Crew App $1.000** (fitur baru 2026: app Kiro Crew + write-up + repo GitHub publik).
- Satu proyek bisa menang 1 Overall ATAU 1 Category **DAN** sejumlah Bonus Prize sekaligus.

---

## 2. Kriteria juri Kiroween 2026 (terverifikasi dari Official Rules)

| Kriteria | Bobot | Yang dinilai (ringkasan aturan) |
|---|---|---|
| Potential Impact | 20% (10 poin) | Masalah nyata untuk audiens nyata; berguna, intuitif, mudah diakses; apakah orang sungguh akan memakainya? |
| Technological Implementation | 20% (10 poin) | Seberapa mendalam dan terampil pemakaian Kiro; strategi pengembangan AI yang thoughtful; variasi tool Kiro yang dipakai secara berdampak; pemahaman mendalam atas fitur Kiro; eksperimen |
| Design | 20% (10 poin) | Produk lengkap dan koheren, bukan sekadar proof of concept; desain intuitif, polished, intentional |
| Innovation/Idea | 20% (10 poin) | Kreativitas dan kebaruan konsep; beda dari konsep yang ada; teknologi/dataset tak biasa yang dikombinasikan secara unik |
| Presentation | 20% (10 poin) | Video menunjukkan proyek bekerja end-to-end; pitch menjelaskan masalah, untuk siapa, dan kenapa penting; mudah diikuti; kreatif dan memorable |

- **Stage One (pass/fail):** ide memenuhi baseline viability — cukup sesuai tema dan cukup menerapkan tool yang diwajibkan. Gagal di sini = tidak dinilai sama sekali.
- **"Insufficient use of Kiro will result in disqualification at the Judges' sole discretion."** (aturan §4)
- Tie-break: juri menilai ulang dengan skala 20 poin per kriteria, lalu +10 tiap ronde sampai ada pemenang.

**Persyaratan submission (terverifikasi, aturan 2026 §4):**
- App yang berfungsi, dibangun dengan Kiro (IDE, CLI, Web, dan/atau Kiro Crew), masuk 1 dari 4 kategori.
- Repo **GitHub publik** (BUKAN GitLab/BitBucket), lisensi open source terdeteksi, dan **direktori `/.kiro` di root repo** — jangan masukkan ke `.gitignore`, bisa didiskualifikasi.
- URL app yang berfungsi (+ kredensial login untuk juri bila perlu).
- Video demo **< 3 menit, publik di YouTube**.
- Deskripsi teks + identifikasi kategori dan bonus yang diikuti.
- **Proyek baru saja** — dibuat setelah 30 Okt 2026 09:00 PT; memakai framework/starter template boleh, tapi harus diungkapkan kode pra-eksis yang dipakai.
- Tim maks. 3 orang. Pendaftaran 13 Okt–4 Des 2026; submission 30 Okt–4 Des 2026 14:00 PT (tidak ada perpanjangan); penjurian 16 Des 2026–29 Jan 2027; pemenang sekitar 3 Feb 2027.
- Total hadiah $100.000: 1st $30.000, 2nd $20.000, 3rd $10.000, tiap kategori $5.000, sisanya bonus (lihat butir 8 di atas).
- Kredit: 4.000 kredit Kiro satu kali per peserta (minta via form sebelum 1 Des 2026 12:00 PT, redeem sebelum 4 Des).

**Catatan eligibilitas — perlu verifikasi ulang sebelum submit:** daftar negara yang dikecualikan pada halaman Rules yang dibaca 18 Nov 2026 (Quebec, Argentina, Brazil, Italia, Filipina, Rusia, Kuba, Iran, Korea Utara, Suriah, Belarus, Crimea, DNR, LNR, UEA, dan wilayah sanksi OFAC) **tidak mencantumkan Indonesia**. Namun, sebuah audit pihak ketiga yang membaca Rules pada 2 Nov 2026 mencatat Indonesia termasuk yang dikecualikan — dan Rules diperbarui 16 Nov 2026 (untuk memasukkan Australia), jadi daftarnya berubah dari waktu ke waktu. **Status eligibilitas Indonesia: belum terverifikasi final — cek ulang halaman Rules persis sebelum submit.**

**Kriteria Kiroween 2025 (untuk perbandingan):** hanya 3 kriteria yang tercantum di halaman event 2025 — Potential Value, Implementation (seberapa baik memanfaatkan Kiro), Quality and Design — tanpa bobot yang ditampilkan. Jadi 2026 lebih eksplisit dan lebih berat ke presentasi/dampak (masing-masing 20%).

---

## 3. Detail per pemenang / contoh terverifikasi

### 3.1 InteractionKit — Juara 1 / Grand Prize Kiroween 2025 ($30.000), kategori Skeleton Crew
- **Siapa:** Harpita & Harpith Pandian, saudara kembar, mahasiswa tahun kedua Honors College, Rutgers University (New Brunswick). Berpengalaman hackathon (HackHarvard, PennApps).
- **Apa:** Template Python + MediaPipe untuk membangun game/app yang dikontrol gesture (tangan, wajah, kepala). 17 gesture siap pakai (pinch, thumbs up/down, anggukan, kedipan, dll.). Dua app demo dibangun di atas template: **Math-O-Lantern** (game matematika — jawab soal dengan pinch gesture, tema Halloween) dan **Holo-Board** (lightboard: menggambar di udara dengan gesture tangan, untuk konten kreator).
- **Kenapa menang (bukti dari juri & pembawa acara):** pembawa acara Kiro Show menyebutnya *"our first place winner"*; juri memuji template yang membuat computer vision — yang biasanya mengintimidasi — bisa dipakai pemula maupun developer untuk prototipe cepat; ada sudut aksesibilitas yang kuat (bahasa isyarat, mobilitas terbatas — "even a nod or a subtle blink gesture can become a voice"); dan dua app demo membuktikan template benar-benar serbaguna.
- **Pemakaian Kiro (ditulis rinci di halaman Devpost mereka):**
  - *Vibe coding:* brainstorming + desain arsitektur (tracking loop MediaPipe, transisi state gesture) lewat chat; Kiro menulis modul penuh dari penjelasan natural.
  - *Specs:* 2 spec sederhana (satu per app demo) — gameplay, input gesture, struktur UI.
  - *Agent Hooks:* 3 hook kustom — saat gesture baru didefinisikan, hook otomatis memperbarui import, memasang state field, mengaitkan logika ke tracking loop, memperbarui test, dan mendokumentasikan gesture. Pekerjaan manualnya ~17 langkah.
  - *Steering docs:* 2 dokumen — arsitektur game Python yang bersih, dan cara mengetes modul CV.
  - *MCP (Context7):* dokumentasi MediaPipe + PyGame yang akurat — menghilangkan halusinasi agen (mis. indeks landmark wajah seperti EAR/MAR).
- **Demo:** live di livestream dengan webcam; repo GitHub `Harpita-P/Kiro-InteractionKit` (deskripsi fork menyebut *"Winner of the Kiroween 2025 Grand Prize"*); Devpost dipublikasikan 1 Des 2025.
- **Pelajaran desain:** pilih masalah developer yang nyata (CV sulit di-vibe-code), abstraksi kompleksitasnya lewat template, buktikan dengan 2 app yang *beda genre* (game + alat produktivitas), dan sisipkan narasi aksesibilitas.

### 3.2 Impulse Kit — Best Skeleton Crew + Most Creative, Kiroween 2025
- **Siapa:** Sonia, software engineer, "hackathon addict", penutur Prancis/Jerman (Swiss).
- **Apa:** Template game brain-training berbasis mekanisme **go/no-go** dari riset neuropsikologi Swiss (reverse marketing: melatih otak merasa jijik/menolak terhadap pemicu kebiasaan buruk, bukan tertarik). Tiga contoh di atas satu template: (1) minuman manis vs sehat, (2) gender gramatikal Prancis/Jerman (artikel benar → swipe, salah → jangan bereaksi), (3) pola candlestick trading (menahan diri dari pola "jebakan" yang menggoda). Plus habit tracker + statistik (hari tanpa kebiasaan buruk, menit bermain).
- **Kenapa menang:** satu mekanisme sederhana yang terbukti secara ilmiah, diterapkan ke tiga domain yang tidak terduga (kebiasaan → bahasa → trading); template mudah dikloning dan diganti asetnya; ada jejak riset yang nyata (studi di rumah sakit Swiss).
- **Pemakaian Kiro (dari wawancara livestream):** mulai dari prompt pertama yang berantakan — *"create the minimum possible version"* — lalu Kiro menghasilkan requirements + desain; spec per game (3 dokumen spec); steering docs dibuat belakangan untuk mendeskripsikan struktur repo multi-folder agar agen tidak bingung antar folder. Tipsnya yang dikutip: *"don't really overthink it… just get your hands dirty right away… Kiro creates the specs documents for you… it's a translation layer between your messy brain and structured AI."*
- **Pelajaran desain:** riset di luar coding (psikologi, sains) adalah pembeda yang murah dan kuat; satu mekanisme + banyak penerapan > banyak fitur dangkal.

### 3.3 Faxi — favorit juri Kiroween 2025, kategori Resurrection
- **Apa:** Jembatan fax-ke-internet bertenaga AI untuk lansia Jepang yang offline: tulis tangan → fax → Gemini Vision membaca tulisan → agen MCP mengeksekusi (email, belanja Amazon.jp, cuaca, janji) → fax balasan yang rapi. Setiap pengguna mendapat alamat email pribadi yang terikat nomor fax-nya. Ada dashboard admin Next.js 14 (live pipeline, metrik biaya, monitoring keamanan).
- **Kenapa dipuji juri (Ania Kubow + host):** *"tackled the theme of resurrection so well"* — menghidupkan hardware 1980-an (mesin fax) **dan** memecahkan masalah sosial nyata (lansia Jepang yang tertinggal digital). Host menyebutnya *"a cool mashup of different technologies that made just a lot of sense."*
- **Pemakaian Kiro (paling dalam dari semua contoh yang dibaca):** 16+ spec di `.kiro/specs/`; 4 hook (auto-translate file lokalisasi, deteksi error TypeScript, update help/FAQ saat fungsi berubah, update docs/spec saat kode berubah); steering docs (product intent, arsitektur, constraint); **dua MCP server kustom**: Spec Validator MCP (cek kode terhadap spec, tandai implementasi hilang, buat test scaffold) dan Auto-Docs MCP (Playwright: navigasi UI, screenshot, generate panduan Markdown). Satu baris spec menjadi "north star" arsitektur: *"WHEN a user circles an option on a fax THEN the system SHALL complete the action with no additional steps, no accounts, and no digital UI."*
- **Keamanan sebagai fitur (penting untuk audiens rentan):** pembayaran via aliran transfer bank furikomi Jepang (tidak ada tagihan otomatis), human-in-the-loop untuk pesanan, inbox yang hanya menerima kontak tepercaya (anti spam/phishing).
- **Stack:** Telnyx (fax-over-IP), Express + TypeScript, Gemini 2.0 Flash, BullMQ, MCP (SES email, Playwright Amazon.jp, Stripe, chat/Q&A), S3, Next.js 14.
- **Status hadiah: belum terverifikasi** apakah Faxi memenangkan Best Resurrection ($5.000) atau hadiah lain — juri memujinya di livestream, tetapi tidak ditemukan label pemenang pada halaman Devpost-nya dalam riset ini. Jangan klaim Faxi sebagai pemenang kategori sebelum dicek di galeri pemenang Devpost.
- **Pelajaran desain:** Resurrection terbaik = teknologi mati + pengguna nyata yang masih memakainya + masalah yang tidak bisa diselesaikan dengan "belajar smartphone". Dan: bangun MCP kustom yang memecahkan masalah *proses development sendiri* (validasi spec, dokumentasi otomatis) — itu menunjukkan pemahaman Kiro tingkat lanjut.

### 3.4 Denarii — pemenang Code with Kiro Hackathon 2025 (hackathon Kiro pertama)
- **Konteks event:** Code with Kiro, 14 Jul–15 Sep 2025, ~9.949 peserta, $100.000; 1st $30.000 / 2nd $15.000 / 3rd $10.000; penjurian 29 Sep–20 Okt 2025, pemenang diumumkan ~24 Okt 2025.
- **Siapa:** Mateo Cocco, fresh graduate ilmu komputer; kemudian mendirikan studio satu orang (Data Spark Web) dengan Kiro.
- **Apa:** AI purchase advisor — menjawab "Should I buy this?" dengan Weighted Decision Matrix + Multi-Criteria Decision Analysis (affordability, utility, risk, opportunity cost), plus voice advisor dan chat advisor AI.
- **Pemakaian Kiro:** 5 spec kecil (satu per fitur); satu steering file `development-philosophy.md` (scope control, YAGNI, vertical slices, satu fokus per spec); hook "Budget Health Guard" (cek bobot berjumlah 1, threshold tidak tumpang tindih, update test + README saat model berubah); vibe mode untuk perbaikan kecil tanpa menulis ulang spec.
- **Status hadiah: belum terverifikasi** hadiah persis apa yang dimenangkan Denarii — artikel penulisnya (dev.to, 30 Okt 2026) hanya menyebut *"it was a winner at the Code with Kiro Hackathon"* tanpa nama hadiah/kategori. Jangan klaim Denarii juara 1/2/3.
- **Pelajaran desain (langsung dari penulisnya, untuk Kiroween 2026):** (1) generate steering docs dulu, lalu tambah satu file per aturan penting; (2) banyak spec kecil, bukan satu besar; requirements benar sebelum desain; (3) ubah setiap "I always forget to…" menjadi hook; (4) tulis property-based tests untuk aturan yang tidak boleh dilanggar; (5) beri Kiro dokumentasi dan tool nyata via MCP dan Powers (70+ Powers, mis. Stripe, Figma, Context7); (6) serahkan pekerjaan paralel ke subagents dan pipeline berulang ke Workflows. Fitur 2026 yang ia soroti: subagents (`.kiro/agents/`), Workflows, Memory (baru Okt 2026), Kiro Web/CLI `/goal`, Powers, dan property-based tests dari spec.

### 3.5 Contoh lain yang disebut juri / relevan
- **Spook B&B** (Kiroween 2025, disebut juri sebagai favorit; **status hadiah belum terverifikasi**): parodi Airbnb — dark mode yang berubah menjadi gelap secara psikologis, kursor seperti senter/lilin, escape room. Pelajaran: di Costume Contest, UI yang interaktif dan mengubah pengalaman adalah pemenang, bukan sekadar skin seram.
- **BlueKai** (Kiroween 2025, Resurrection; **status hadiah belum terverifikasi**): flip phone lawas yang dihidupkan kembali dengan protokol Bluesky. Pelajaran: Resurrection tidak harus "teknologi kantor" — perangkat personal yang punya komunitas juga valid.
- **HackerDen** (Code with Kiro 2025): workspace hackathon kolaboratif — "Stop juggling Slack, Trello, and Google Docs", kontribusi yang terlihat. **Terverifikasi memenangkan Social Blitz Prize** (email Devpost 25 Okt 2025). Pelajaran: hadiah bonus bisa dimenangkan dengan positioning yang tajam + promosi sosial, bahkan tanpa juara utama.
- **Pemenang 1st/2nd/3rd overall Code with Kiro 2025: belum terverifikasi** — tidak ditemukan dalam pencarian ini (galeri pemenang Devpost tidak berhasil dibuka lewat pencarian teks). Jangan mengarang nama pemenangnya.
- **Pemenang 2nd/3rd overall Kiroween 2025: belum terverifikasi** — sama, tidak ditemukan daftarnya dalam riset ini.
- **TASKING / Infineon / DLR** — juara 1 hackathon AWS "Accelerating the V-Cycle with Agentic AI" (Munich, Agu 2026): workflow engineering kendaraan software-defined yang diatur (governed), agen Kiro mengelola protokol di seluruh siklus hidup — spesifikasi perangkat Infineon, analisis standar coding, generate unit test otomatis, eksekusi virtual ECU, analisis coverage, laporan bukti. Skor tertinggi untuk "OEM purchase readiness". Pelajaran lintas-hackathon: juri menghargai workflow end-to-end yang bisa dieksekusi dan *governed* (bukti, compliance, testing), bukan demo sekali jalan.
- **AWS Breaking Barriers Chile** (hackathon AWS, Kiro dipakai di workshop): tiga tim pemenang semuanya memecahkan masalah nyata dari organisasi lokal (daftar tunggu rumah sakit yang dinamis; chatbot yang memangkas waktu laporan guru; panduan pensiun personal). Menguatkan pola butir 2.
- **Kiro Labyrinth Challenge (AWS re:Invent 2025):** tantangan berbeda (navigator maze Python, spec-driven: requirements → desain → task sebelum coding). Pemenang Paul: 1.314 turns. Relevan sebagai bukti bahwa alur spec-driven adalah pembeda Kiro bahkan di luar hackathon app-building.

---

## 4. Pelajaran praktis: apa yang membuat entry kalah / lemah

Semua butir di bawah ini didasarkan pada aturan resmi (yang menyatakan apa yang menyebabkan diskualifikasi atau skor nol) dan pola yang terlihat dari pemenang — bukan dari daftar entry yang kalah, karena **daftar entry yang kalah beserta alasan juri tidak dipublikasikan (belum terverifikasi)**.

1. **Penggunaan Kiro yang dangkal → diskualifikasi.** Aturan: *"Insufficient use of Kiro will result in disqualification at the Judges' sole discretion."* Repo tanpa `/.kiro` di root, atau `/.kiro` masuk `.gitignore`, adalah jalan tercepat menuju diskualifikasi.
2. **MCP asal tempel.** MCP yang hanya membungkus API yang sebenarnya bisa dipanggil langsung, atau MCP yang tidak mengubah apa yang bisa dibangun, tidak menjawab pertanyaan juri ("what did MCP enable that otherwise would have been difficult or impossible?") dan membuang 20% Technological Implementation. Bandingkan dengan pemenang: Context7 menghilangkan halusinasi; Spec Validator MCP menegakkan spec; MCP Faxi mengeksekusi aksi dunia nyata dari selembar fax.
3. **Spec tidak dipakai / satu spec raksasa.** Pemenang berulang kali menekankan banyak spec kecil + review requirements sebelum desain. Entry yang langsung vibe-code tanpa spec kehilangan cerita terkuat di write-up ("How did the spec-driven approach improve your development process? How did this compare to vibe coding?") — pertanyaan yang diajukan aturan secara eksplisit.
4. **Hook generik (auto-README / auto-test saja).** Host Kiro Show secara eksplisit mempertanyakan skenario hook selain dokumentasi/test — sinyal bahwa itu jawaban yang sudah terlalu umum. Hook pemenang mengotomasi pekerjaan domain yang spesifik dan berulang.
5. **Demo tidak jalan / video kepanjangan.** Aturan: app harus berjalan konsisten seperti di video; juri tidak wajib menonton video di atas 3 menit. Video 5 menit yang intinya di menit ke-4 praktis tidak dinilai; app yang tidak bisa dijalankan juri gagal di Functionality.
6. **Proyek lama yang dipakai ulang.** Hanya proyek baru yang dibuat dalam periode submission yang eligible — termasuk proyek Kiroween 2025. Ketahuan memakai ulang = tidak eligible.
7. **Tidak ada masalah nyata / audiens nyata.** Tanpa itu, Potential Impact (20%) dan Innovation (20%) runtuh bersamaan — 40% nilai hilang apa pun kecanggihan teknisnya.
8. **Tidak menulis write-up "How Kiro was used" dengan baik.** Aturan mewajibkan write-up ini dan juri *"must understand how effectively you used Kiro"*. Entry yang hanya menaruh daftar fitur tanpa menjelaskan *kenapa* setiap fitur penting dan apa yang berubah karena memakainya akan kalah dari entry yang menjelaskannya — persis seperti halaman Devpost InteractionKit dan Faxi yang berbentuk tabel fitur → cara pakai → kenapa penting.
9. **Mengabaikan bonus prize.** Blog post (100 slot) dan Social Blitz (5 slot) adalah hadiah dengan kompetisi yang jauh lebih longgar daripada juara utama; melewatkannya berarti membuang EV gratis.

---

## 5. Rekomendasi desain entry (checklist dari analisis ini)

1. Pilih kategori dulu, lalu desain agar definisinya terpenuhi secara harfiah (Skeleton Crew = template + 2 app; Resurrection = teknologi mati + pengguna nyata).
2. Rumuskan satu kalimat masalah: "[Audiens spesifik] tidak bisa [hal penting] karena [hambatan nyata]." Uji: apakah Faxi/Denarii/Impulse Kit punya kalimat seperti ini? Ya.
3. Rancang `.kiro/` sejak hari pertama: beberapa spec kecil (target 3–5 untuk app, 10+ bila sistem multi-service seperti Faxi), 1–2 steering doc (filosofi + arsitektur), 2–4 hook yang mengotomasi pekerjaan domain (bukan sekadar README), minimal 1 MCP yang benar-benar membuka kemampuan baru (Context7 untuk dokumentasi, atau MCP kustom seperti Spec Validator).
4. Bangun 2 artefak demo yang *beda* bila memilih Skeleton Crew — dan pastikan keduanya jalan dengan satu perintah setup yang sederhana (`git clone → setup → run`).
5. Siapkan "momen demo" yang bisa dicoba juri tanpa bantuanmu (nomor telepon, URL publik + kredensial login di form submission, atau video yang menunjukkan alur end-to-end dalam < 3 menit).
6. Tulis write-up Devpost mengikuti struktur pemenang: Inspiration (masalah nyata) → What it does → How we used Kiro (tabel per fitur: cara pakai + kenapa penting) → Challenges → Accomplishments → What we learned → What's next.
7. Ambil semua bonus: blog post, social post `#KiroweenHackathon26`, dan periksa eligibilitas Student/Startup/Ghost-of-Kiroween-Past/Kiro Crew App.
8. Verifikasi sebelum submit: repo publik GitHub + lisensi terdeteksi + `/.kiro` di root dan tidak di-`.gitignore`; video < 3 menit di YouTube publik; app berjalan dari clone bersih; **cek ulang eligibilitas Indonesia di halaman Rules terbaru**.

---

## 6. Sumber (dibaca langsung, 18 Nov 2026)

- Kiroween 2026 Official Rules — https://kiroween.devpost.com/rules (kriteria juri §6, hadiah §8, persyaratan submission §4, tanggal, eligibilitas; dibaca 18 Nov 2026)
- Kiroween 2025 (Devpost) — https://kiroween-2025.devpost.com/ (kategori, hadiah 2025, kriteria 2025, 4.957 peserta; dibaca 18 Nov 2026)
- Code with Kiro Hackathon (Devpost) — https://kiro.devpost.com/ dan https://kiro.devpost.com/rules (tanggal, hadiah, ~9.949 peserta; dibaca 18 Nov 2026)
- InteractionKit (Devpost) — https://devpost.com/software/kiro-interactionkit (dipublikasikan 1 Des 2025; dibaca 18 Nov 2026)
- Faxi (Devpost) — https://devpost.com/software/faxi-16iecy (dipublikasikan 17 Nov 2025; dibaca 18 Nov 2026)
- Denarii (Devpost) — https://devpost.com/software/denarii (dipublikasikan 15 Jul 2025; dibaca 18 Nov 2026)
- "My First Kiro App Was a Winner. Here's How I'm Building a Monster." — Mateo Cocco, dev.to, 30 Okt 2026 — https://dev.to/mateo_cocco_6905648eea0d2/my-first-kiro-app-was-a-winner-heres-how-im-building-a-monster-3ap9 (dibaca 18 Nov 2026)
- "Kiroween Hackathon Wrapped" (transkrip livestream Kiro Show, YouTube) — https://youtubetotranscript.com/transcript?v=q8-bONv7G7E (wawancara juara 1 InteractionKit dan pemenang Best Skeleton Crew + Most Creative Impulse Kit; penilaian juri atas Faxi, Spook B&B, BlueKai; dibaca 18 Nov 2026)
- GitHub API event — deskripsi fork walidshaari/Kiro-InteractionKit: "Winner of the Kiroween 2025 Grand Prize" (https://api.github.com/users/walidshaari/events; dibaca 18 Nov 2026)
- Kiro blog — "This is Kiroween" — https://kiro.dev/blog/kiroween-2025/ (peluncuran Kiroween pertama, $100.000, 12 hadiah, 66 pemenang)
- "TASKING, Infineon, and DLR Earn Top AWS Hackathon Award for Automotive AI Workflow" — Embedded Computing Design, 24 Agu 2026 — https://embeddedcomputing.com/technology/ai-machine-learning/tasking-infineon-and-dlr-earn-top-aws-hackathon-award-for-automotive-ai-workflow
- "AWS Breaking Barriers Chile" — AWS Social Impact Blog — https://aws.amazon.com/blogs/social-impact/aws-breaking-barriers-chile-ai-prototypes-that-can-save-lives-support-teachers-and-reach-retirees/
- "AWS re:Invent 2025 – Crowning the Kiro code champions (DVT221)" — dev.to — https://dev.to/kazuya_dev/aws-reinvent-2025-crowning-the-kiro-code-champions-dvt221-1b47
- Kiroween 2026 — ringkasan aturan — https://reconscribe.com/kiroween-2026-hackathon/ (tanggal penjurian & pengumuman pemenang; dibaca 18 Nov 2026)

## 7. Daftar "belum terverifikasi" (harus dicek sebelum dipakai sebagai fakta)

- Pemenang 2nd dan 3rd overall Kiroween 2025 (nama + proyek).
- Apakah Faxi memenangkan Best Resurrection (atau hadiah lain) di Kiroween 2025.
- Status hadiah Spook B&B dan BlueKai di Kiroween 2025.
- Pemenang 1st/2nd/3rd overall Code with Kiro Hackathon 2025 (nama + proyek).
- Hadiah persis yang dimenangkan Denarii di Code with Kiro 2025.
- Eligibilitas Indonesia untuk Kiroween 2026 (konflik antara Rules yang dibaca 18 Nov 2026 — Indonesia tidak tercantum dalam daftar pengecualian — dan audit pihak ketiga 2 Nov 2026 yang mencatat Indonesia dikecualikan).
- Daftar lengkap alasan entry kalah — juri tidak mempublikasikan alasan penolakan; §4 di atas adalah inferensi dari aturan + pola pemenang, bukan data penjurian.
