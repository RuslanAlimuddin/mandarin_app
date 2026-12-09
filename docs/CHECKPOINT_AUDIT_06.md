# Checkpoint Audit 06 — Audit materi percakapan dan arah struktur baru

Tanggal: 2026-12-09
Branch kerja: audit-pengembangan
Branch main: tidak diubah

## Keputusan arah produk dari pengguna

Empat fitur berikut menjadi inti aplikasi:
1. Communication Chunks — ungkapan siap pakai untuk situasi sehari-hari.
2. Pola kalimat inti — dari pola dasar sampai pola lebih beragam.
3. Q&A Drilling — latihan tanya-jawab berulang untuk mempercepat respons.
4. Conversation Patterns — pola percakapan utuh dalam situasi nyata.

Pengguna memberi izin untuk mengubah struktur navigasi dan UI aplikasi jika struktur baru lebih mendukung tujuan cepat bercakap-cakap. Struktur lama bukan batasan yang wajib dipertahankan. Fitur lama yang bermanfaat harus tetap dipakai/diintegrasikan; jangan menghapus tanpa alasan dan pengujian.

## Audit 10 dialog yang tersedia

Sumber: data/graded_readers.json, branch audit-pengembangan.

- Total 10 dialog, 60 giliran.
- HSK 1: Mencari Gerbang Keberangkatan (10 giliran); Bertanya Jalan ke Sekolah (4 giliran).
- HSK 2: Membeli Tiket Kereta (6 giliran).
- HSK 3: 打电话 / menelepon (7 giliran).
- HSK 4: 面试 / wawancara (7 giliran).
- HSK 5: 项目讨论会 / rapat proyek (6 giliran).
- HSK 6: 线上教育的辩论 / debat pendidikan daring (5 giliran).
- HSK 7: 专访经济学家 / wawancara ekonom (6 giliran).
- HSK 8: 历史课的学术讨论 / diskusi akademik sejarah (5 giliran).
- HSK 9: 环保政策辩论赛 / debat kebijakan lingkungan (4 giliran).

### Penilaian pedagogis awal

- Dialog bertanya lokasi sekolah adalah titik masuk paling sederhana.
- Dialog gerbang keberangkatan diberi label HSK 1, tetapi memuat kosakata situasional yang lebih khusus seperti 登机口 (gerbang keberangkatan). Jangan otomatis menganggap label HSK sebagai urutan kemudahan percakapan.
- Dialog membeli tiket kereta cocok sebagai situasi praktis tahap awal setelah ungkapan dasar.
- Dialog telepon, wawancara, rapat proyek, debat, dan diskusi akademik membentuk rentang konteks tingkat menengah hingga lanjut.
- Dialog HSK 6–9 tidak cocok dijadikan latihan awal pengguna yang ingin segera bisa bercakap-cakap.

### Kesimpulan

Perlu kurasi dan pengurutan ulang berdasarkan fungsi komunikasi, kompleksitas ungkapan, pola kalimat, dan kemampuan respons—bukan hanya label HSK. Data dialog yang ada dapat dipakai ulang, tetapi tidak boleh menjadi satu-satunya kurikulum percakapan.

## Audit pola kalimat Word Builder

Ditemukan 34 pola, dari S+V, S+V+O, 是, 有, 在, 很, 不, 太…了, angka/量词, waktu/aspek, pertanyaan 吗/呢/什么/怎么/多少/几, sebab-akibat, kondisi, perbandingan, sampai 可以/要/想/请/把/被/给/从…到.

Prioritas pola awal yang paling langsung berguna untuk percakapan:
- perkenalan/identitas: 是;
- kepemilikan/kebutuhan: 有;
- lokasi: 在;
- keinginan/niat: 想, 要;
- kemampuan/izin: 可以;
- pertanyaan: 吗, 呢, 什么, 怎么, 多少/几;
- permintaan sopan: 请;
- kalimat dasar S+V dan S+V+O.

Pola lebih kompleks seperti 把, 被, 不仅…而且, 虽然…但是, dan argumentasi sebab-akibat ditempatkan setelah pengguna punya kemampuan percakapan dasar.

## Rekomendasi struktur aplikasi baru

Jadikan empat kemampuan inti sebagai navigasi utama, bukan menu tambahan di antara banyak modul lama:

1. **Ungkapan** — Communication Chunks berdasarkan situasi; setiap entri memuat Hanzi, pinyin, arti, audio, konteks, variasi, dan tautan pola.
2. **Pola Kalimat** — pola dari dasar hingga lanjut, dengan contoh yang bisa diubah komponennya dan langsung didengar.
3. **Tanya-Jawab** — Q&A Drilling dengan pertanyaan, jeda untuk menjawab, contoh jawaban, audio, variasi, dan pengulangan.
4. **Percakapan** — Conversation Patterns, dialog peran A/B, latihan satu giliran demi satu giliran, dan variasi situasi.

Beranda sebaiknya menjadi **Mulai Berlatih**: satu jalur belajar yang menyarankan latihan berikutnya, bukan dashboard statistik yang membebani pengguna. Kemajuan belajar dapat ditampilkan ringkas.

Modul lama dipetakan sebagai mesin pendukung:
- Kamus: mencari makna kata saat latihan.
- Flashcard/SRS: mengulang ungkapan dan jawaban yang sulit.
- Word Builder: membangun variasi kalimat dari pola.
- Tata Bahasa/Peta Bahasa: penjelasan saat dibutuhkan, tidak menjadi hambatan sebelum latihan.
- Bacaan: sumber konteks dan materi tambahan.
- Audio: pelafalan dan latihan mendengar.

## Prinsip desain dan implementasi

- Fokus utama pada komunikasi praktis dan waktu sesingkat mungkin untuk mulai latihan.
- UI Bahasa Indonesia, Hanzi dan pinyin ditampilkan dengan jelas.
- Offline-first; latihan inti tidak boleh bergantung pada Speech Recognition atau layanan internet.
- TTS (teks dibacakan) digunakan jika tersedia; sediakan fallback yang jelas jika suara Mandarin tidak tersedia.
- Satu ungkapan/pola harus dapat dipakai ulang lintas modul, bukan disalin menjadi dataset berbeda yang mudah tidak sinkron.
- Pengguna perlu aktif menjawab, bukan hanya membaca/mendengar.
- Tingkat materi ditentukan oleh fungsi komunikasi dan kesulitan nyata, bukan label HSK semata.
- Perubahan struktur dilakukan bertahap, dengan rute kembali ke fitur lama selama transisi dan uji regresi.

## Status

Audit isi dialog dan pemetaan awal pola telah dilakukan secara statis dari snapshot GitHub. Belum ada kode atau data aplikasi yang diubah. Belum dilakukan pengujian runtime PC/perangkat.

## Langkah berikutnya

1. Rancang peta navigasi dan alur belajar baru secara konkret.
2. Rancang unit materi awal yang menghubungkan Communication Chunks, pola, Q&A, dan dialog menjadi satu pelajaran.
3. Tetapkan model data bersama agar empat fitur memakai sumber materi konsisten.
4. Setelah rancangan disetujui, implementasikan prototipe UI pada branch audit-pengembangan dan uji tanpa mengubah main.
