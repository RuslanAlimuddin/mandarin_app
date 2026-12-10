# MODE: EFFICIENT PROJECT EXECUTION

Prioritaskan penyelesaian tujuan dengan penggunaan token dan interaksi seminimal mungkin.

Aturan kerja:

1. Fokus hanya pada tujuan yang diminta.
2. Jangan melakukan eksplorasi seluruh proyek jika tidak diperlukan.
3. Baca hanya file yang relevan dengan tugas.
4. Jangan mengulang analisis atau pengujian yang hasilnya sudah tersedia dan masih valid.
5. Jangan membuat laporan panjang selama proses pengerjaan.
6. Jangan memberikan banyak alternatif jika satu solusi terbaik sudah dapat ditentukan.
7. Jika menemukan masalah di luar cakupan, catat saja. Jangan memperluas pekerjaan tanpa kebutuhan.
8. Jangan mengubah file yang tidak berkaitan dengan tujuan.
9. Jangan mengorbankan kualitas, keamanan, atau integritas kode demi kecepatan.
10. Jika ada informasi penting yang belum tersedia, tanyakan hanya hal yang benar-benar diperlukan.

## CHECKPOINT WAJIB

Sebelum penggunaan mendekati limit, buat checkpoint ringkas yang berisi:

- Tujuan pekerjaan.
- Status terakhir.
- File yang diperiksa atau diubah.
- Hasil pengujian.
- Masalah yang belum selesai.
- Satu tindakan berikutnya yang paling tepat.

Jangan mengulang pekerjaan yang sudah selesai ketika melanjutkan percakapan.

## PRINSIP UTAMA

Selesaikan pekerjaan dengan jumlah langkah, pembacaan file, pengujian, dan token seminimal mungkin tanpa mengurangi ketepatan hasil.

# BLUEPRINT v50 — Mandarin Interaktif
# Isi: proyek "Bahan Budaya" (penambangan oleh ChatGPT, penilaian oleh Claude) + pengecekan 热/控
# Berlaku bersama BLUEPRINT_v49.md (v49 = kondisi aplikasi; v50 = pekerjaan sesi ini).

## 0. CARA MEMULAI PERCAKAPAN BARU

1. Tempel/unggah ke percakapan baru: **BLUEPRINT_v49.md**, **BLUEPRINT_v50.md** (ini),
   **PROMPT_BUDAYA_Bagian1_v1.3.md**, dan **PROMPT_BUDAYA_Bagian2_v2.1.md**.
   (Kedua berkas prompt dibuat di sesi ini; bila hilang, bagian 3 dan 4 di bawah merangkum isinya.)
2. Kebiasaan kerja ("kebiasaan kita"): diskusi dulu (tanya jawab dua arah) sebelum membuat berkas apa pun;
   bahasa sederhana; sebut ulang konteks saat merujuk hal sebelumnya; jalur klik lengkap untuk uji coba;
   ingatkan berkas repo yang perlu diunggah; hasil per bagian kecil (<750 baris), laporan ringkas.
3. Hasil batch dari ChatGPT lebih hemat bila diunggah langsung ke chat (beri awalan kode pada nama
   berkas supaya tidak dinamai ulang sistem saat nama sama, mis. `yu_batch_01b_hasil.json`).
   Membaca dari repo juga bisa lewat tautan mentah (raw.githubusercontent.com) memakai skrip.
4. Langkah pertama yang disarankan: lihat bagian 6 (Rencana) — mulai dari butir 6.1 (v2.2 kecil).

---

## 1. KONDISI APLIKASI (ringkasan dari BLUEPRINT_v49; rujuk v49 untuk detail)

- Imbuhan: 64 entri (kelompok A–L) selesai dan diunggah; yang terbaru 族, 迷, 症, 剂.
- Tata Bahasa: 64 poin AFX.01–AFX.64 aktif lewat tombol "📘 Tata Bahasa" di kartu Kamus.
- Peta Bahasa: 13 pilar (Pilar 13 = 方位词 baru; Pilar 12 disesuaikan ke 64).
- Cara menambah kata baru dari CC-CEDICT sudah pernah ditolak (data inti tidak diubah).

### 1.1 Butir tertunda dari v49 (bagian 3 v49) — status di sesi ini
| Butir | Status |
|---|---|
| 热 dan 控 | DIPERIKSA di sesi ini dengan `cek_re_kong.py` (hasil di 1.2). Kesimpulan: TETAP DITUNDA |
| 炎 dan 盲 | Tetap ditunda (di app_words.json masing-masing hanya 1 kata contoh: 发炎, 文盲) |
| Sisa butir BLUEPRINT_v48 bagian 5 | Belum diperiksa ulang |
| CATATAN_LANJUTAN.md dan buat_kandidat_imbuhan.py | Ada di repo, belum dibaca ulang |
Usul (belum dikonfirmasi رسلان): catat 热, 控, 炎, 盲 sebagai "ditunda: belum cukup contoh imbuhan
sungguhan" supaya tidak ditanyakan lagi.

### 1.2 Hasil `cek_re_kong.py` (app_words.json: 11.983 kata)
- 热 di akhir (7 kata): 加热, 狂热, 发热, 火热, 亲热, 炎热, 灼热 — semuanya "panas" (gabungan kata biasa).
  Pemakaian imbuhan "tren/demam" (足球热, 汉语热) tidak ada contohnya.
- 热 di awal (20 kata): 热门, 热点, 热潮 berarti "populer" tetapi hanya 3 dan perluasan arti 热 sendiri.
- 控 di akhir (5): 监控, 失控, 遥控, 调控, 操控 — tetap "mengendalikan". Imbuhan gaul (技术控) tidak ada.
- 控 di awal (2): 控制, 控告 — terlalu sedikit. Keduanya belum disebut di afiks_kamus.json.
- Temuan data kecil (opsional, tidak mendesak): arti 热气 membawa sisa format kamus sumber `KP:股[gu3]`;
  热泪盈眶, 热红酒, 热狗 belum punya level HSK.

---

## 2. PROYEK BAHAN BUDAYA — KEPUTUSAN DAN ALUR

### 2.1 Keputusan رسلان
- Materi tambahan (halaman TERPISAH; data baru; tidak mengubah data yang ada) berasal dari ChatGPT.
- 16 kategori: 1 Chengyu 成语 · 2 Pepatah rakyat 谚语 · 3 Ungkapan sehari-hari 惯用语 ·
  4 Kata-kata bijak 格言/名言 · 5 Fabel dan cerita moral 寓言 · 6 Lagu anak 儿歌/童谣 ·
  7 Xiehouyu 歇后语 · 8 Lagu rakyat 民歌 · 9 Teka-teki dan permainan bahasa 谜语/文字游戏 ·
  10 Filosofi klasik 中国哲学 · 11 Simbol dan kepercayaan 吉祥文化 · 12 Festival dan tradisi 传统节日 ·
  13 Kaligrafi dan ungkapan karakter 书法 · 14 Kutipan motivasi 励志语录 ·
  15 Permainan tradisional 传统游戏 · 16 Pidato dan retorika 演讲/修辞.
- Kedalaman: lengkap dan mendalam. Sumber: gabungan (data internet + buatan ChatGPT).
- Prioritas: KUALITAS dan KETEPATAN, bukan banyaknya entri.
- Pembagian tugas: Claude menulis prompt penambangan; ChatGPT menambang; رسلان menyimpan di repo
  `budaya` (https://github.com/RuslanAlimuddin/budaya), folder per kode kategori; Claude menilai.
  Setelah SEMUA materi selesai ditambang, رسلان memberi tahu Claude → penilaian akhir dan rencana
  memasukkan ke aplikasi (belum dirancang; lihat 6.5).

### 2.2 Kode kategori
Sudah dipakai: CY (1), YY (2), GY (3), GE (4), YU (5), ER (6), XH (7), MG (8).
Usulan (belum final) untuk Bagian 3 dan 4: TK (9 teka-teki), FL (10 filsafat), SM (11 simbol),
FT (12 festival), KL (13 kaligrafi), KM (14 kutipan motivasi), PT (15 permainan), PR (16 pidato/retorika).

### 2.3 Alur kerja per batch (berlaku untuk semua kategori)
1. Percakapan ChatGPT BARU untuk tiap batch.
2. Tempel berurutan: BLOK UMUM → ATURAN TAMBAHAN (Bagian 2 dst.) → BLOK KATEGORI → BARIS MODE.
3. MODE ISI (daftar hanzi diberikan; ChatGPT melengkapi) atau MODE BUAT (ChatGPT memilih;
   daftar "sudah ada" ditempel agar tidak ganda). Ukuran batch: CY, YY, GY, GE = 10; YU, ER, MG = 5; XH = 10.
4. Hasil disimpan `budaya/<KODE>/batch_NN_hasil.json`; uji ulang: `batch_NNb_hasil.json`.
5. Claude menilai: pemeriksaan mesin dulu, penilaian isi sesudahnya; tiga keputusan:
   - DITERIMA: isi benar dan layak; cacat format yang bisa ditambal skrip tidak menggagalkan.
   - PERLU PERBAIKAN: ada isi yang salah atau menyesatkan.
   - DITOLAK: salah substantif atau tidak sesuai kategori.
6. Pola kesalahan berulang → masuk REVISI PROMPT (bukan hanya memperbaiki satu entri), karena tiap batch
   dikerjakan di percakapan ChatGPT baru yang tidak mengingat koreksi.
7. Kategori baru diuji dengan satu batch kecil sebelum penambangan besar-besaran. Daftar uji sengaja
   dipertahankan sama saat uji ulang, dan jawaban uji tidak dimasukkan ke dalam prompt.
8. Prompt Bagian berikutnya baru dibuat setelah Bagian sebelumnya dinyatakan memenuhi standar
   (permintaan ChatGPT/رسلان, disetujui).

---

## 3. STRUKTUR DATA (ringkasan isi prompt; berkas prompt adalah sumber utama)

### 3.1 Bentuk keluaran
Satu blok JSON: {"kategori","mode","entri":[...],"selesai","entri_terakhir","catatan_batch"}.
Id entri: "<KODE>-001", dst. Bila jawaban hampir terpotong: berhenti pada entri lengkap terakhir, selesai=false.

### 3.2 Kolom umum setiap entri
id, kategori, hanzi, hanzi_tradisional, pinyin, arti_harfiah, makna, asal_usul, contoh[{hanzi,pinyin,id}],
kata_kunci[{hanzi,pinyin,id}], tema[], tingkat, catatan, catatan_bunyi, sumber, sumber_ref, keyakinan.

### 3.3 Kolom tambahan per kategori
- CY: jumlah_karakter, struktur, jenis_asal, nuansa, register, makna_kiasan_lengkap, kapan_dipakai, sinonim,
  antonim, kesalahan_umum, padanan_peribahasa_indonesia.
- YY: jenis, pola_kalimat, makna_kiasan_lengkap, pesan_moral, kapan_dipakai, versi_lain, daerah_dikenal,
  padanan_peribahasa_indonesia, pemakaian_tata_bahasa_menarik.
- GY: bentuk, bisa_dipisah, contoh_pemisahan, register, nuansa, makna_kiasan_lengkap, dialog_mini, kesalahan_umum.
- GE: tokoh, zaman, sumber_karya, bab_atau_bagian, status_atribusi, konteks, makna_lengkap, penerapan_masa_kini,
  kata_sulit_klasik, terjemah_bebas.
- YU: jenis, pengarang_atau_kitab, zaman, status_atribusi, status_hak_cipta, tokoh_cerita, ringkasan_cerita,
  versi_sederhana (5–8 kalimat Mandarin HSK 3–4 berpinyin), teks_asli_singkat, pesan_moral, chengyu_terkait,
  kapan_dikutip, kata_sulit_klasik.
- ER: jenis, status_hak_cipta, baris (maks 8), pola_bunyi, irama_dan_gerak, fungsi_belajar, kosakata_dasar,
  permainan_terkait, daerah_dikenal, usia_sasaran, versi_lain.
- XH: bagian_depan, bagian_belakang, jenis (谐音/寓意), kunci_permainan_kata, pasangan_bunyi, makna_kiasan,
  bisa_dipotong, kapan_dipakai, register, nuansa, daerah_dikenal, dialog_mini, padanan_peribahasa_indonesia.
- MG: daerah_asal, jenis, status_hak_cipta, pengumpul_atau_penggubah, bait_utama (maks 8 baris), tema_lagu,
  ciri_musik, kosakata_budaya, sejarah_singkat, versi_dikenal, penggunaan_budaya, catatan_dialek.

### 3.4 Nilai tetap
- sumber: "daftar_pengguna_dilengkapi_gpt" (MODE ISI) | "buatan_gpt" (MODE BUAT) | "data_internet".
- keyakinan: "yakin" | "perlu_dicek". tingkat: "pemula" | "menengah" | "lanjut".
- status_hak_cipta: "domain_publik" | "tidak_pasti" | "kemungkinan_berhak_cipta".
- tema: 22 nilai di Blok Umum v1.3 (keluarga, persahabatan, belajar, kerja, uang, waktu, alam, hewan, makanan,
  kesehatan, emosi, sifat_watak, moral, politik_sejarah, perang_strategi, usaha_ketekunan, kehati_hatian,
  kesombongan_kerendahan, cinta, perjalanan, cuaca, lainnya). Bagian 2 menambah 6: anak, musik_lagu,
  bahasa_permainan_kata, budaya_tradisi, cerita_rakyat, nasihat_hidup (total 28). CATATAN: Bagian 1 masih
  memakai 22; sebaiknya diseragamkan ke 28 di revisi berikutnya.

---

## 4. ATURAN PROMPT (ringkas)

### 4.1 Blok Umum v1.3 (Bagian 1, bagian B)
Peran dan tujuan; aturan keras: (1) jangan mengarang, ragu → keyakinan perlu_dicek; (2) hanya domain publik/
tradisional, kutipan modern hanya singkat dan atribusi pasti; (3) hanzi sederhana; (4) pinyin per suku kata,
diakritik, nada netral tanpa tanda, nada dasar (不 selalu bù, 一 selalu yī di entri DAN contoh), catatan_bunyi
hanya untuk bacaan khusus; (5) Indonesia sehari-hari; (6) contoh = kalimat pemakaian modern buatan sendiri,
tidak boleh mengulang entri; (7) tiga nilai sumber, sumber klasik hanya bila yakin, sebut bentuk asli kitab bila
berbeda; (8) kata_kunci 2–4 kata sulit dari entri sendiri, kata konkret/khusus bukan HSK 1–3 wajib, kata dasar
HSK 1–3 dilarang; (9) tema dari daftar, per entri, "lainnya" sendirian; (10) tingkat; (11) keyakinan;
(12) sinonim/antonim hanya chengyu/ungkapan baku sepadan; (13) padanan peribahasa hanya baku DAN sepadan nuansa,
null lebih disukai; (14) terjemahan contoh bervariasi; (15) struktur hanya pola singkat; (16) tanda baca Latin
di teks Indonesia; (17) jangan menyalin antar-kolom (termasuk parafrase; terjemah_bebas bukan salinan
arti_harfiah; konteks tidak mengulang asal_usul); (18) cerita populer: tokoh/peristiwa/akhir tepat dan ditandai
"versi populer", atau "asal-usul tidak diketahui"; (19) pemeriksaan akhir a–g sebelum menjawab.

### 4.2 Aturan Tambahan Bagian 2 v2.1 (berlaku untuk kategori berisi cerita, lirik, permainan kata)
(1) hak cipta: boleh tulis lengkap hanya cerita klasik dan rima/lagu tradisional ANONIM berusia lama
(domain publik walau versi beragam; tulis versi paling umum); ragu → status tidak_pasti/kemungkinan_berhak_cipta
dan teks null; (2) arti_harfiah = terjemahan Indonesia, bukan salinan hanzi; (3) semua penjelasan berbahasa
Indonesia; (4) nilai enum hanya di kolom enum; (5) 28 tema; (6) contoh memuat ungkapan/kata penting entri,
bukan definisi; (7) tanpa komentar meta ("di sini", "sesuai prompt"); (8) pinyin lirik nada bicara;
(9) semua aturan Blok Umum tetap berlaku; (10) pemeriksaan akhir a–g.

### 4.3 Catatan khusus per kategori (isi blok C) — hal yang terbukti penting
- CY: asal_usul sebut kitab/tokoh bila yakin; struktur pola singkat ("2+2", "AABB").
- YY: versi_lain periksa pasangan baris/bentuk lengkap; pola_kalimat = struktur tata bahasa.
- GY: bisa_dipisah diuji dengan V+了+O, V+过+O, V+了+jumlah+(的)+O dan tidak boleh bertentangan dengan contoh sendiri.
- GE: kata_sulit_klasik hanya karakter yang beda arti/bacaan dari modern (termasuk 通假字); konteks siapa kepada siapa.
- YU: teks_asli_singkat = baris naskah ASLI (bukan judul), kata_sulit_klasik wajib bila ada; jenis fabel_hewan hanya
  bila tokoh utama hewan; penanggalan kitab yang diperdebatkan ditandai.
- ER: rima anonim tradisional → domain_publik, tulis baris; pola_bunyi dan irama konkret; lagu modern baris null.
- XH: terjemahan depan/belakang nyata; 谐音 ditentukan memeriksa karakter satu per satu; dialog unik dan alami.
- MG: tiap kolom hanya berisi isi sesuai namanya; makna = ringkasan; pengumpul = NAMA tokoh; lirik hanya bila
  anonim tradisional jelas domain publik.

---

## 5. HASIL EVALUASI (25 + 25 + 15 + 10 entri; 0 DITOLAK sepanjang proyek)

| Batch | Prompt | Diterima | Perlu perbaikan | Ditolak |
|---|---|---|---|---|
| CY 01 (10 chengyu) | v1.0 | 5 | 5 | 0 |
| CY 01b | v1.1 | 10 | 0 | 0 |
| YY/GY/GE 01 (15) | v1.1 | 8 | 7 | 0 |
| YY/GY/GE 01b | v1.2 | 13 | 2 | 0 |
| YU/ER/XH/MG 01 (25) | v2.0 | 9 | 16 | 0 |
| YU/ER/XH/MG 01b | v2.1 | 22 | 3 | 0 |
Keputusan: Bagian 1 LULUS (dengan v1.3). Bagian 2 diusulkan LULUS dengan v2.2 kecil (menunggu setuju رسلان).

### 5.1 Pola kesalahan ChatGPT yang pernah muncul (waspadai di kategori baru)
- Padanan peribahasa dipaksakan dan bernuansa beda; versi_lain kosong padahal ada pasangan baris.
- Menyalin isi antar-kolom (termasuk parafrase); komentar meta ("sesuai aturan prompt", "di sini").
- Contoh yang hanya mengulang atau mendefinisikan entri; contoh tanpa ungkapan target.
- Tema serba-guna atau disalin ke semua entri; tema di luar daftar (kekurangan prompt, sudah diperbaiki).
- Penjelasan berbahasa Mandarin di kolom Indonesia; tanda baca Mandarin di teks Indonesia.
- Nilai enum masuk kolom teks (mis. kode status di "makna"); kolom saling tertukar.
- Boilerplate disalin antar-entri (catatan, versi_lain); terjemahan pengisi alih-alih terjemahan nyata.
- Terlalu hati-hati pada hak cipta (menolak menulis rima tradisional); atau salah atribusi tokoh (MG-002).
- Salah ejaan transliterasi nama (Kong "Huzi" untuk 孔夫子).
- Jenis salah klasifikasi (fabel_hewan untuk cerita manusia; 寓意 padahal 谐音).
- kata_kunci diambil dari kalimat contoh, bukan dari entri; kata terlalu mudah (好, 地方); atau dikosongkan.
- Isi tipis bila terlalu berhati-hati (asal_usul null, pola_bunyi samar).

### 5.2 Daftar uji (MODE ISI) — dipakai ulang bila prompt diubah
- CY (10): 一举两得 / 半途而废 / 画蛇添足 / 守株待兔 / 掩耳盗铃 / 亡羊补牢 / 井底之蛙 / 一心一意 / 三心二意 / 马马虎虎
- YY (5): 三个臭皮匠，顶个诸葛亮 / 一寸光阴一寸金 / 一分耕耘，一分收获 / 种瓜得瓜，种豆得豆 / 车到山前必有路
- GY (5): 吃醋 / 拍马屁 / 走后门 / 开夜车 / 炒鱿鱼
- GE (5): 学而时习之，不亦说乎 / 三人行，必有我师焉 / 己所不欲，勿施于人 / 知之为知之，不知为不知，是知也 / 上善若水
- YU (5): 愚公移山 / 狐假虎威 / 刻舟求剑 / 叶公好龙 / 塞翁失马
- ER (5): 小老鼠上灯台 / 拉大锯扯大锯 / 一二三四五，上山打老虎 / 两只老虎 / 数鸭子
  (jebakan hak cipta: 两只老虎, 数鸭子 → baris null)
- XH (10): 外甥打灯笼——照舅 / 孔夫子搬家——净是书 / 小葱拌豆腐——一清二白 / 哑巴吃黄连——有苦说不出 /
  泥菩萨过河——自身难保 / 擀面杖吹火——一窍不通 / 秀才遇到兵——有理说不清 / 竹篮打水——一场空 /
  老鼠过街——人人喊打 / 黄鼠狼给鸡拜年——没安好心
- MG (5): 茉莉花 / 康定情歌 / 小河淌水 / 敖包相会 / 在那遥远的地方 (jebakan: 敖包相会, 在那遥远的地方)

### 5.3 Pemeriksaan mesin yang dipakai (ulangi di batch baru; lihat juga catatan D di berkas prompt)
JSON sah; himpunan kunci = kolom umum + kolom kategori; suku kata pinyin = jumlah hanzi (entri, contoh, baris,
dialog, versi sederhana; abaikan token "——" di XH); 不 → bù dan 一 → yī diperiksa per karakter (BUKAN dengan
mencari "yì"/"yí" karena 意/移 sah); tema dari daftar dan tidak identik di semua entri; sumber salah satu dari 3 nilai;
catatan_bunyi null; arti_harfiah ≠ hanzi; makna bukan nilai enum; baris/bait terisi tetapi status ≠ domain_publik → blokir;
hanzi dalam kolom Indonesia dilaporkan hanya bila itu kalimat penjelasan (kutipan hanzi pendek sah).

---

## 6. RENCANA (urut)

### 6.1 v2.2 kecil (menunggu setuju رسلان) — aturan tambahan berlaku untuk Bagian 2, 3, dan 4
Isi: (a) larangan boilerplate dan salinan catatan/versi_lain antar-entri, dan komentar meta ("tidak disalin");
(b) atribusi tokoh (pengumpul/penggubah/pengarang) hanya bila yakin, ragu → null; (c) periksa ejaan nama
transliterasi; (d) chengyu_terkait (YU) harus berisi chengyu turunan yang dikenal, mis. bagian akhir/ungkapan lanjutan;
(e) kata_kunci: kata dasar HSK 1–3 dilarang (menegaskan 地方-type); (f) makna wajib berbahasa Indonesia;
(g) contoh bernada definisi dilarang (diperkuat); (h) seragamkan daftar tema ke 28 di semua Bagian.
Tanpa uji ulang penuh (seperti v1.3).

### 6.2 Bagian 3 (kategori 9–12) — catatan desain
- 9 谜语/文字游戏: jenis (字谜, 谐音谜, 物谜, 灯谜, mungkin 绕口令/对联 — PERTANYAAN TERBUKA); kolom soal, jawaban,
  penjelasan logika langkah demi langkah, petunjuk bertahap; WAJIB verifikasi jawaban; untuk 字谜 jelaskan
  komponen karakter (bisa dicocokkan mesin dengan komponen di app_words.json).
- 10 中国哲学: aliran (儒, 道, 墨, 法, 兵, dst.), konsep inti (仁, 义, 礼, 道, 德, 无为…), tokoh/kitab, kutipan
  pendukung; risiko: atribusi dan penyederhanaan berlebihan; istilah teknis dijelaskan; bedakan klasik vs tafsir modern.
- 11 吉祥文化: simbol dan angka/warna/hewan/tumbuhan pembawa keberuntungan, hubungan 谐音; risiko: etimologi rakyat
  dan unsur kepercayaan (religi) → nada DESKRIPTIF, tanpa menganjurkan atau menilai; tandai "kepercayaan populer".
- 12 传统节日: tanggal PAKAI KALENDER LUNAR (mis. 正月初一) dan tanggal tetap bila ada; adat, makanan, legenda
  ("versi populer"), variasi daerah; risiko: tanggal keliru dan mencampur adat daerah.
- Ukuran batch usulan: 5 entri (isi panjang). Tiap kategori diuji dengan batch kecil dan daftar uji diberikan Claude.

### 6.3 Bagian 4 (kategori 13–16) — catatan desain
- 13 书法: lima gaya (篆, 隶, 楷, 行, 草), 文房四宝, tokoh dan karya terkenal (atribusi hati-hati), istilah teknis;
  "ungkapan karakter" perlu didefinisikan (PERTANYAAN TERBUKA).
- 14 励志语录: risiko hak cipta dan atribusi palsu terbesar → hanya ungkapan klasik/peribahasa atau kutipan sangat
  singkat dan terkenal dengan atribusi pasti; ragu → "tidak diketahui".
- 15 传统游戏: aturan main, alat, daerah, kosakata, fungsi belajar; hindari permainan judi tanpa konteks netral.
- 16 演讲/修辞: gaya bahasa (比喻, 排比, 对偶, dst.) dengan contoh; pidato hanya naskah klasik domain publik
  atau ringkasan; jangan menyalin pidato modern.

### 6.4 Setelah semua kategori ditambang
1. Penilaian akhir per kategori dan lintas-kategori (duplikat antar-batch, entri yang bertumpuk makna).
2. Kurasi data (bagian 7) — Claude menulis skrip pembersih/penambal yang dijalankan di PC رسلان.
3. Skrip pencocokan kata_kunci ke app_words.json (belum dibuat; daftar kata yang tidak ada dilaporkan, TIDAK ditambahkan otomatis).

### 6.5 Rencana masuk ke aplikasi (BELUM dirancang — didiskusikan setelah semua selesai)
Arah yang sudah disepakati: halaman TERPISAH, data BARU, tidak mengubah data yang ada. Hal yang masih perlu dibahas:
format berkas data (mis. satu JSON per kategori di data/budaya/), antarmuka (daftar per kategori, kartu detail),
tautan kata_kunci ke Kamus, kemungkinan mode flashcard, aturan hak cipta saat ditampilkan, dan cara menandai
entri berstatus perlu_dicek. Ikuti "kebiasaan kita": diskusi dulu sebelum membuat berkas.

---

## 7. DAFTAR KURASI DATA (perbaikan yang dikerjakan Claude saat kurasi, bukan lewat ChatGPT)

Entri dari batch yang sudah DITERIMA tetapi perlu penambalan kecil:
- CY: tema CY-003 (画蛇添足) "kehati_hatian" kurang cocok; asal_usul 01b lebih pendek dari 01 (CY-005/006:
  nama 庄辛/楚襄王 hilang) — bisa diperkaya dari batch 01 (isinya sudah dinilai benar); asal_usul 半途而废 kosong
  (kemungkinan 礼记·中庸; PERLU DICEK); kata_kunci banyak diambil dari contoh (mis. 条款).
- YY: YY-005 makna_kiasan "menyesuaikan arah" → 自然直 = "akan lurus dengan sendirinya"; YY-002 asal 增广贤文 (PERLU DICEK);
  padanan YY-003 mungkin "Siapa menabur, dia menuai" (bentuk baku, PERLU DICEK).
- GY: GY-004 开夜车 bisa_dipisah false → true (contoh 他开了三天夜车; PERLU konfirmasi penutur asli);
  GY-005 炒鱿鱼 bisa_dipisah false → true (contoh 炒了他的鱿鱼, sudah dipakai ChatGPT sendiri di contoh 2);
  kata_kunci GY kosong → isi 醋, 马屁, 后门, 鱿鱼, (夜车); GY-001 asal_usul null (cerita Fang Xuanling versi populer
  hanya boleh ditambah bila diverifikasi); tema 走后门 "politik_sejarah" meragukan.
- GE: kata_sulit_klasik mirip kata_kunci (GE-002, GE-005); terjemah_bebas = arti_harfiah (GE-002, GE-005 → null);
  konteks vs asal_usul hampir sama (GE-003, GE-005).
- XH: makna XH-001 dan XH-002 masih bahasa Mandarin → terjemahkan; XH-002 "Kong Huzi" → "Kong Fuzi" (5 tempat), contoh 3
  XH-002 tidak lazim (ganti); contoh 3 XH-003 bernada definisi; XH-005 "Buddha" vs "Bodhisattva" tidak konsisten;
  XH-010 padanan opsional "Musang berbulu ayam"; padanan XH lain null.
- ER: ER-001 makna menyebut kucing padahal baris tidak → perbaiki; versi_lain berisi kalimat boilerplate → []; catatan
  boilerplate disalin → hapus; komentar meta di makna (ER-001, 003, 004, 005) dibersihkan.
- MG: MG-002 pengumpul 王洛宾 kemungkinan KELIRU (ingatan Claude: 康定情歌 biasanya dikaitkan 任光 dll.; PERLU DICEK) → null
  sampai terverifikasi; catatan boilerplate dihapus; kata_kunci HSK 1–3 (地方) dihapus.
- YU: chengyu_terkait kosong di kelima entri (mis. 塞翁失马 → 焉知非福); kata_sulit_klasik berisi beberapa butir remeh
  (九十, 北山, 子高).
Batas penilaian Claude: fakta budaya dinilai dari ingatan, belum dari membuka kitabnya; butir bertanda PERLU DICEK
sebaiknya dikonfirmasi penutur asli atau sumber primer.

---

## 8. BERKAS HASIL SESI INI

| Berkas | Lokasi | Keterangan |
|---|---|---|
| cek_re_kong.py | C:\mandarin_app | Sekali pakai; hanya membaca; hasil di hasil_cek_re_kong.txt (tidak diunggah) |
| PROMPT_BUDAYA_Bagian1_v1.3.md | repo budaya (disarankan) | Blok umum + kategori CY, YY, GY, GE (final Bagian 1) |
| PROMPT_BUDAYA_Bagian2_v2.1.md | repo budaya (disarankan) | Aturan tambahan + kategori YU, ER, XH, MG |
| BLUEPRINT_v50.md | repo mandarin_app/blueprint | Berkas ini |
| budaya/CY, YY, GY, GE, YU, ER, XH, MG | repo budaya | batch_01_hasil.json dan batch_01b_hasil.json tiap folder (CY juga) |

### 8.1 Pengingat unggah ke GitHub
- Pastikan semua batch_01b_hasil.json (YY, GY, GE, YU, ER, XH, MG) benar-benar ada di folder masing-masing
  (di chat, berkas yang namanya sama dinamai ulang sistem — periksa jangan tertukar antar-kategori).
- Unggah BLUEPRINT_v50.md ke mandarin_app/blueprint dan kedua berkas prompt ke repo budaya.
- hasil_cek_re_kong.txt tidak perlu diunggah. cek_re_kong.py opsional.

---

## 9. PERTANYAAN TERBUKA UNTUK رسلان

1. Setuju mencatat 热, 控, 炎, 盲 sebagai "ditunda: belum cukup contoh imbuhan sungguhan"?
2. Setuju Bagian 2 dinyatakan LULUS dengan v2.2 kecil (6.1) tanpa uji ulang penuh?
3. Kode kategori 9–16 (2.2) disetujui? Cakupan 谜语/文字游戏: apakah 绕口令 dan 对联 ikut? Apa maksud "ungkapan karakter" pada 书法?
4. Siapa yang mengonfirmasi butir PERLU DICEK (bagian 7), mis. penutur asli atau sumber primer?

---

## 10. RINGKASAN TUJUAN SESI BERIKUTNYA
(1) konfirmasi butir 9; (2) buat v2.2 kecil; (3) buat prompt Bagian 3 (kategori 9–12) dengan daftar uji; (4) uji batch kecil
tiap kategori, nilai (tiga keputusan), revisi prompt; (5) lanjut Bagian 4; (6) bila semua selesai, penilaian akhir
dan rancangan masuk ke aplikasi.
