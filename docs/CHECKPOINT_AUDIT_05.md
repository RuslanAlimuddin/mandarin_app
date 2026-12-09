# Checkpoint Audit 05 — Fokus kemampuan bercakap-cakap

Tanggal: 2026-12-09
Branch kerja: audit-pengembangan
Branch main: tidak diubah

## Arah audit

Atas arahan pengguna, 183 file Python lama tidak lagi menjadi pusat audit. Mayoritas merupakan alat kerja historis untuk proses yang telah selesai/dilewati. Skrip hanya diperiksa kembali bila ada kaitan langsung dengan fitur komunikasi yang sedang dibangun atau dibutuhkan untuk pemasangan.

Tujuan utama: pengguna segera mampu mulai bercakap-cakap dalam Mandarin. Pertahankan seluruh fitur yang ada, HTML/CSS/JavaScript tanpa framework, offline-first, dan tata ulang UI yang ada alih-alih membangun ulang aplikasi.

Rangkaian sasaran:
1. Communication Chunks (ungkapan siap pakai untuk situasi sehari-hari).
2. Pola kalimat inti.
3. Q&A Drilling (latihan tanya-jawab berulang agar respons lebih cepat).
4. Conversation Patterns (dialog dua arah dalam situasi nyata).

## Blueprint yang dibaca

- blueprint/BLUEPRINT_KAMUS_MANDARIN_v1.md: fondasi aplikasi berupa Kamus, Flashcard SRS, dan Word Builder; antarmuka Indonesia.
- blueprint/BLUEPRINT_LANJUTAN_v2.md.
- blueprint/BLUEPRINT_v42.md dan blueprint/PROMPT_GPT_Pembentukan_Kata.md: rancangan tiga lapis pembentukan kata.
- blueprint/BLUEPRINT_v49.md: status yang tersedia pada branch ini; 64 entri imbuhan, 64 poin AFX, 13 Pilar, serta fitur terkait dinyatakan telah dipasang dan diuji pengguna.

## Temuan audit komunikasi

### Bacaan dan percakapan
File: data/graded_readers.json dan graded-reader.html

Hasil pemeriksaan JSON:
- 123 materi: 113 bacaan dan 10 percakapan.
- Percakapan: HSK 1 memiliki 2; HSK 2 sampai HSK 9 masing-masing 1.
- Total 60 giliran dialog.

Fitur UI yang ada:
- Dialog berbentuk gelembung dengan pembeda pembicara.
- Audio per giliran dan audio seluruh dialog.
- Terjemahan dan klik kata untuk melihat arti.

Celah: belum ditemukan mode memainkan salah satu peran dan menjawab giliran lawan bicara, latihan respons aktif, atau penilaian pengucapan/jawaban. Jadi dialog sudah menjadi bahan baca-dengar, tetapi belum menjadi latihan percakapan interaktif.

### Word Builder
File: wordbuilder/wordbuilder-data.js, wordbuilder/wordbuilder-builder.js, wordbuilder/wordbuilder-quiz.js

Ditemukan 34 pola, meliputi kalimat dasar, 是/有/在, sifat dan negasi, waktu/aspek, pertanyaan 吗/呢/什么/怎么/多少/几, sebab-akibat, kondisi, perbandingan, 可以/要/想/请, 把/被/给, dan 从…到.

Word Builder dapat menyusun kalimat dari komponen, menampilkan Hanzi/pinyin/terjemahan, dan memutar audio. Ada kuis untuk mengenali pola.

Celah: kuis yang diperiksa menguji pengenalan kategori pola, bukan menjawab pertanyaan lisan dalam konteks. Belum tampak jalur terpadu dari ungkapan → pola → tanya-jawab → dialog.

### Audio
File: shared/audio.js, digunakan oleh Word Builder dan Bacaan & Percakapan.

- Menggunakan Web Speech API melalui speechSynthesis dan SpeechSynthesisUtterance.
- Memilih suara Mandarin yang tersedia dan mendukung pengaturan kecepatan.
- Ketersediaan suara Mandarin bergantung pada browser dan suara bahasa yang terpasang di perangkat.
- Pada file yang diperiksa tidak ditemukan SpeechRecognition, webkitSpeechRecognition, MediaRecorder, atau getUserMedia.

Kesimpulan: saat ini ada TTS (teks dibacakan), tetapi belum ditemukan pengenalan atau perekaman jawaban lisan. Karena target offline-first dan dukungan browser tidak seragam, pengenalan suara tidak boleh menjadi syarat agar latihan inti berjalan. Bila kelak ditambahkan, fitur daring harus bersifat tambahan.

## Kesimpulan

Fondasi komunikasi sudah ada: 34 pola kalimat, 10 dialog/60 giliran, audio TTS, kamus, tata bahasa, flashcard, dan bacaan. Masalah utama bukan kurangnya skrip Python atau teori, melainkan modul-modul tersebut belum membentuk pengalaman latihan komunikasi yang terpadu.

Pengguna perlu dibimbing melalui: memahami ungkapan → mendengar → menirukan/mengucapkan → menjawab → mengganti unsur kalimat → menggunakan pola dalam dialog.

## Urutan pengembangan yang direkomendasikan untuk dibahas

1. Jalur Mulai Bicara sebagai pintu masuk sederhana ke latihan harian.
2. Communication Chunks menurut situasi (salam, perkenalan, meminta bantuan, membeli sesuatu, bertanya arah, waktu, keluarga, pekerjaan, kebutuhan harian). Setiap ungkapan dapat memuat Hanzi, pinyin, arti, audio, variasi, serta tautan kata/pola.
3. Q&A Drilling: dengar/baca pertanyaan, beri waktu untuk menjawab sendiri, lalu buka jawaban contoh dan audio. Tahap lanjut meminta pengguna mengganti nama, tempat, waktu, benda, atau alasan.
4. Conversation Patterns: dialog peran A/B, satu giliran demi satu giliran, dengan bantuan bertahap. Gunakan 10 dialog yang ada sebagai bahan awal, lalu perluas secara terukur.
5. Integrasikan setiap chunk dan latihan Q&A ke pola Word Builder yang relevan. Word Builder tetap dipertahankan sebagai tempat membuat variasi kalimat.
6. Hubungkan ungkapan/jawaban yang sulit ke Flashcard/SRS tanpa merusak deck lama.

Ini rekomendasi audit, belum keputusan implementasi. Isi, jumlah materi, desain UI, dan bentuk latihan harus disepakati sebelum perubahan kode/data.

## Batas kepastian

- Audit berdasarkan snapshot GitHub branch audit-pengembangan, bukan runtime PC.
- PC pengguna tetap runtime sebenarnya; file yang tidak ada pada backup tidak otomatis dianggap hilang dari PC.
- Belum diuji langsung di browser/perangkat pengguna.
- Belum dinilai kualitas pedagogis seluruh 10 dialog secara rinci.
- Belum ada perubahan kode atau data aplikasi.

## Keamanan branch

- Kerja hanya pada audit-pengembangan.
- main tidak diubah dan tidak digabung.
- Tidak ada skrip Python lama yang dijalankan.
- Tidak ada data runtime pengguna yang diubah.

## Berikutnya

1. Audit isi dan urutan 10 dialog: kecocokan untuk pemula dan kesempatan pengguna menjawab.
2. Petakan 34 pola Word Builder ke situasi percakapan sehari-hari dan tandai pola yang paling berguna untuk tahap awal.
3. Audit materi Kamus, Flashcard, Tata Bahasa, dan bacaan untuk pemakaian ulang ke Communication Chunks dan Q&A.
4. Susun kurikulum komunikasi awal yang kecil tetapi langsung bisa dipraktikkan, lalu diskusikan sebelum implementasi.

Checkpoint ini hanya mencatat audit dan arah kerja; fitur baru belum dipasang.
