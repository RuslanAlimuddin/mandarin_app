# DESAIN PENGALAMAN BELAJAR KOMUNIKATIF v1

Tanggal: 2026-12-09
Status: rancangan produk untuk implementasi bertahap
Target branch: `audit-pengembangan`

## 1. Sasaran produk

Mandarin Interaktif diarahkan menjadi aplikasi latihan komunikasi Mandarin untuk penutur bahasa Indonesia. Keberhasilan utama bukan jumlah halaman, jumlah kosakata yang dibaca, atau banyaknya materi tata bahasa yang dibuka, melainkan kemampuan pengguna untuk:
- memahami ungkapan yang lazim dipakai dalam situasi nyata;
- membentuk kalimat sederhana dengan pola yang dapat digunakan ulang;
- merespons pertanyaan tanpa selalu melihat contoh;
- menjalankan percakapan singkat dengan pergantian peran.

Empat kemampuan inti menjadi navigasi utama: **Ungkapan**, **Pola Kalimat**, **Tanya-Jawab**, dan **Percakapan**.

## 2. Prinsip desain pembelajaran

1. Mulai dari fungsi komunikasi, bukan urutan HSK semata.
2. Satu materi inti harus dapat dipakai lintas empat mode. Hindari menyalin ungkapan yang sama ke banyak JSON yang kemudian berbeda.
3. Pengguna harus menghasilkan respons, bukan hanya membaca atau menekan tombol audio.
4. Bantuan ditampilkan bertahap: petunjuk → kata kunci → pola → contoh jawaban. Jangan langsung membocorkan jawaban.
5. Hanzi, pinyin, arti Indonesia, konteks, dan audio tersedia, tetapi pinyin/terjemahan dapat disembunyikan untuk latihan mengingat.
6. Kesalahan adalah bahan latihan. Berikan koreksi singkat dan contoh perbaikan, bukan sekadar tanda benar/salah.
7. Materi dasar berjalan offline. TTS (suara sintetis) adalah bantuan opsional; kegagalan suara tidak boleh menghentikan latihan.
8. Latihan inti harus nyaman di layar HP: satu tugas utama per layar, tombol besar, teks terbaca, tanpa sidebar desktop yang memaksa gulir horizontal.
9. HSK dipakai sebagai metadata perkiraan tingkat, bukan satu-satunya pengatur urutan.
10. Materi lama dipertahankan sebagai sumber pendukung selama masih bermanfaat; tidak ada penghapusan massal dalam tahap transisi.

## 3. Peta navigasi yang dituju

### Navigasi utama
- **Mulai Berlatih** — beranda yang langsung menawarkan satu latihan berikutnya, target singkat, dan akses cepat ke empat mode.
- **Ungkapan** — potongan kalimat siap pakai berdasarkan situasi dan maksud.
- **Pola Kalimat** — struktur kalimat dari dasar ke lanjutan, dengan komponen yang dapat diganti.
- **Tanya-Jawab** — latihan memahami pertanyaan lalu menghasilkan jawaban cepat.
- **Percakapan** — simulasi dialog dua pihak dengan giliran pengguna.

### Perpustakaan pendukung
Dapat diakses melalui menu “Perpustakaan” atau tautan kontekstual, bukan bersaing dengan empat mode utama:
- Kamus: mencari arti kata saat belajar.
- Flashcard/ulangan: mengulang ungkapan dan jawaban yang sulit.
- Word Builder: mencoba variasi kalimat dari pola.
- Tata Bahasa dan Peta Bahasa: penjelasan ketika diperlukan.
- Bacaan: penguatan pemahaman konteks.
- Nada dan audio: pendukung pelafalan dan pendengaran.

### Alur pengguna
Beranda → pilih latihan yang direkomendasikan → selesaikan 5–10 menit → lihat ringkasan kesalahan/ungkapan yang perlu diulang → lanjutkan latihan terkait.

Setiap materi harus menyediakan tautan kontekstual. Contoh: dari ungkapan “我想喝水” pengguna dapat membuka pola 想 + kata kerja, berlatih menjawab “你想喝什么？”, lalu memakainya dalam percakapan memesan minuman.

## 4. Definisi empat mode inti

### A. Ungkapan (Communication Chunks)
Daftar ungkapan siap pakai yang dikelompokkan berdasarkan situasi dan fungsi:
- menyapa dan berpamitan;
- memperkenalkan diri;
- bertanya identitas dan asal;
- menyatakan kebutuhan/keinginan;
- meminta bantuan dan klarifikasi;
- membeli/memesan;
- bertanya lokasi dan arah;
- waktu, jadwal, dan kegiatan sehari-hari.

Setiap kartu ungkapan menampilkan Hanzi, pinyin, arti alami dalam bahasa Indonesia, audio jika tersedia, konteks pemakaian, tingkat kesopanan, dan variasi. Berikan tombol “Latih jawabannya” dan “Lihat pola”.

### B. Pola Kalimat
Ajarkan pola sebagai alat untuk menghasilkan banyak kalimat, bukan definisi tata bahasa saja. Setiap pola berisi:
- formula yang mudah dipahami;
- fungsi komunikatif;
- slot yang dapat diganti (subjek, kata kerja, objek, waktu, tempat);
- 3–6 contoh alami;
- catatan kesalahan umum penutur Indonesia;
- latihan membangun kalimat;
- tautan ke ungkapan, drill, dan dialog yang memakai pola tersebut.

Urutan awal: 是, 有, 在, S+V, S+V+O, 想, 要, 可以, 吗, 什么, 谁, 哪里/哪儿, 怎么, 多少/几, 请. Pola kompleks seperti 把, 被, 不仅…而且, 虽然…但是 ditempatkan setelah kemampuan percakapan dasar.

### C. Tanya-Jawab (Q&A Drilling)
Satu sesi berisi pertanyaan singkat dan kesempatan menjawab. Bentuk latihan bertahap:
1. pilih jawaban yang tepat untuk memahami makna;
2. susun kata menjadi jawaban;
3. ketik jawaban sendiri;
4. jawab tanpa melihat contoh;
5. variasikan satu unsur agar tidak hanya menghafal satu kalimat.

Setiap item memiliki pertanyaan, jawaban inti, alternatif jawaban yang diterima, petunjuk, pola terkait, dan tingkat kesulitan. Waktu respons dapat dicatat sebagai informasi latihan, tetapi jangan menghukum pemula dengan batas waktu ketat. Mulai tanpa timer; mode kecepatan menjadi opsi setelah pengguna menguasai materi.

### D. Percakapan (Conversation Patterns)
Dialog dibagi menjadi giliran. Pengguna memilih atau memegang satu peran; giliran lawan bicara tampil sebagai stimulus, lalu pengguna harus merespons. Mode bantuan:
- pemula: pilihan jawaban dan pinyin/arti terlihat;
- berkembang: kata kunci/pola tersedia;
- mandiri: Hanzi atau audio saja, bantuan disembunyikan.

Sediakan audio per baris dan audio dialog jika TTS tersedia. Beri kesempatan mengulang giliran, mencoba variasi, dan menukar peran. Dialog tidak dianggap selesai hanya karena audio diputar; pengguna harus mengisi giliran aktifnya.

## 5. Kurikulum awal: jalur komunikasi pemula

Jangan mulai dengan seluruh HSK1. Buat jalur bertahap yang mengutamakan frekuensi dan kegunaan.

| Tahap | Fungsi komunikasi | Contoh target |
|---|---|---|
| 1 | Salam dan respons dasar | 你好, 早上好, 再见, 谢谢 |
| 2 | Memperkenalkan diri | 我叫…, 我是…, 你叫什么名字？ |
| 3 | Asal dan tempat tinggal | 我是印尼人, 我住在…, 你住在哪儿？ |
| 4 | Identitas dan orang | 他是谁？, 这是我朋友 |
| 5 | Kebutuhan dan keinginan | 我要…, 我想…, 你想要什么？ |
| 6 | Kemampuan dan izin | 我会…, 我不会…, 可以…吗？ |
| 7 | Angka, jumlah, dan waktu | 几点？, 多少钱？, 一个/两个 |
| 8 | Lokasi dan arah | 在哪儿？, 怎么去？, 左边/右边 |
| 9 | Membeli dan memesan | 我要这个, 请给我…, 还有吗？ |
| 10 | Rutinitas sederhana | 我每天…, 你什么时候…？ |

Setiap tahap idealnya memiliki 8–15 ungkapan inti, 2–4 pola, 8–12 pertanyaan drill, dan 1–3 percakapan pendek. Angka ini target kurasi, bukan syarat untuk menerbitkan tahap pertama. Utamakan kualitas, kealamian bahasa, dan konsistensi pinyin/terjemahan.

## 6. Model data terpadu

Buat satu sumber data kanonis untuk materi komunikatif, misalnya `data/communication/`:
- `chunks.json`: ungkapan siap pakai;
- `patterns.json`: pola dan slot kalimat;
- `drills.json`: pertanyaan dan jawaban latihan;
- `conversations.json`: dialog dan definisi giliran;
- `curriculum.json`: urutan tahap dan relasi antar materi.

Setiap objek memiliki ID stabil. Referensi antar-file memakai ID, bukan menyalin ulang teks.

### Kontrak data minimum

**Chunk**
- id, situation_id, function, hanzi, pinyin, meaning_id
- context, politeness, variants[]
- pattern_ids[], vocabulary_ids[]
- audio_text, level_estimate, tags[]

**Pattern**
- id, title_id, function, formula
- slots[] (nama, tipe, contoh nilai)
- examples[] (hanzi, pinyin, meaning_id)
- common_mistakes[], chunk_ids[], drill_ids[], conversation_ids[]
- difficulty, prerequisites[]

**Drill**
- id, prompt_hanzi, prompt_pinyin, prompt_meaning_id
- expected_answers[] (teks, normalisasi, catatan)
- hint, pattern_ids[], chunk_ids[]
- response_type (choice, build, text, recall)
- difficulty, feedback_correct, feedback_incorrect

**Conversation**
- id, situation_id, title_id, objective
- roles[], turns[]
- Setiap turn: speaker, hanzi, pinyin, meaning_id, audio_text, expected_user_response_ids[] atau response_options[]
- support_level, pattern_ids[], chunk_ids[], estimated_duration

**Curriculum**
- stage_id, title_id, objective, order
- chunk_ids[], pattern_ids[], drill_ids[], conversation_ids[]
- prerequisites[], completion_criteria

Teks Indonesia dan Mandarin harus disimpan sebagai konten data, bukan dirakit dari label UI. Gunakan ID stabil dan validasi referensi agar perubahan satu ungkapan tidak membuat empat mode berbeda.

### Aturan jawaban
Bahasa alami memungkinkan banyak jawaban benar. Jangan memakai pencocokan string mentah sebagai satu-satunya penilaian. Tahap awal dapat memakai daftar alternatif eksplisit dan normalisasi ringan (spasi/tanda baca); jawaban bebas yang tidak cocok harus diberi status “perlu ditinjau/lihat contoh”, bukan otomatis salah mutlak. Hindari normalisasi yang menghapus perbedaan makna atau urutan kata Mandarin.

## 7. Rancangan layar

### Beranda “Mulai Berlatih”
1. Header ringkas dan sapaan.
2. Kartu utama “Latihan berikutnya” dengan tujuan konkret dan tombol mulai.
3. Empat pintu masuk inti.
4. “Lanjutkan terakhir” bila ada sesi tersimpan.
5. Ulangan singkat yang jatuh tempo.
Statistik detail dipindahkan ke halaman progres; jangan mendominasi beranda.

### Halaman mode
- Filter situasi/tingkat secukupnya.
- Daftar materi ringkas dengan status: baru, sedang dipelajari, perlu diulang, dikuasai.
- Panel latihan fokus dengan navigasi sebelumnya/berikutnya.
- Tautan ke materi terkait tanpa memaksa pengguna keluar dari latihan.

### Navigasi perangkat
Di layar lebar: header sederhana dan navigasi horizontal/side rail bila dibutuhkan. Di HP: navigasi bawah atau menu ringkas; area konten satu kolom, tombol utama mudah disentuh. Hindari layout Word Builder dua panel sebagai pola untuk semua mode.

## 8. Penyimpanan progres dan offline

Gunakan penyimpanan lokal yang sudah kompatibel dengan browser target (utamakan localStorage/IndexedDB sesuai volume). Simpan progres latihan terpisah dari konten:
- item_seen, item_mastered, last_practiced;
- attempts, correct_count, incorrect_count;
- difficult_items dan due_review;
- last_session untuk melanjutkan latihan.

Jika penyimpanan gagal, latihan tetap dapat berlangsung dalam sesi aktif dan tampilkan pemberitahuan bahwa progres tidak tersimpan. Jangan membuat sinkronisasi server sebagai prasyarat.

Audio memakai helper yang ada bila sesuai. Periksa dukungan TTS dan suara Mandarin; bila tidak tersedia, sembunyikan atau nonaktifkan kontrol audio dengan penjelasan yang jelas. Jangan membuat klaim pelafalan otomatis dinilai karena speech recognition belum tersedia.

## 9. Tahapan implementasi

**Fase 1 — fondasi dan prototipe**
- Tambahkan halaman pengalaman baru terpisah, misalnya `latihan.html`, dengan beranda “Mulai Berlatih”.
- Tambahkan CSS/JS modular baru di folder `communication/` atau `shared/communication/`.
- Tambahkan satu paket data contoh yang kecil tetapi lengkap dan terhubung: 1 tahap, 8–12 ungkapan, 3 pola, 8 drill, 2 percakapan.
- Implementasikan Ungkapan, Pola, Tanya-Jawab, Percakapan menggunakan data yang sama.
- Jangan mengganti halaman utama lama sebelum prototipe dapat diuji.

**Fase 2 — evaluasi**
- Uji navigasi HP dan desktop, offline, penyimpanan progres, TTS fallback, dan validitas referensi data.
- Uji bahasa dengan pemeriksaan Mandarin: kealamian, pinyin, terjemahan, tingkat kesopanan, alternatif jawaban.
- Pastikan drill mengharuskan respons aktif dan dialog memiliki giliran pengguna.

**Fase 3 — integrasi**
- Jadikan pengalaman baru sebagai halaman utama setelah lulus uji.
- Pertahankan tautan ke fitur lama sebagai perpustakaan pendukung.
- Migrasikan materi percakapan lama yang layak, kurasi ulang berdasarkan fungsi komunikasi dan kesulitan nyata.
- Jangan menghapus data lama selama migrasi.

## 10. Kriteria penerimaan

Prototipe belum dianggap berhasil jika hanya tampak menarik. Minimal:
1. Empat mode inti dapat dibuka dan berjalan.
2. Satu ID ungkapan dapat ditelusuri ke pola, drill, dan dialog.
3. Pengguna dapat menyembunyikan bantuan dan menghasilkan jawaban sendiri.
4. Percakapan meminta input pengguna pada giliran yang tepat.
5. Seluruh latihan dasar dapat dipakai offline setelah file tersedia lokal.
6. Ketiadaan TTS tidak memblokir latihan.
7. Progres tersimpan lokal dan tidak menghilangkan data saat halaman dimuat ulang.
8. Layout responsif di HP dan desktop.
9. Materi lulus pemeriksaan kualitas Mandarin.
10. Halaman dan fitur lama tetap dapat diakses selama masa transisi.

## 11. Batasan keselamatan perubahan

- Semua perubahan hanya pada `audit-pengembangan`.
- Jangan mengubah `main` atau melakukan merge.
- Jangan menganggap file yang tidak ada di backup GitHub pasti tidak ada di PC.
- Jangan menjalankan skrip Python lama yang bersifat migrasi/one-off.
- Jangan menghapus atau menimpa dataset lama sebagai bagian dari prototipe.
- Catat setiap tahap pada dokumen checkpoint.
