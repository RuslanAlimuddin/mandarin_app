# Checkpoint Audit 09 — Prototipe Latihan Komunikasi Terintegrasi

Tanggal: 2026-12-09

## Posisi dan tujuan
Prototipe pertama untuk mengubah aplikasi menjadi pengalaman belajar yang berorientasi pada kemampuan bercakap-cakap, sambil mempertahankan fitur lama sebagai fondasi belajar.

Branch kerja tetap `audit-pengembangan`. Tidak ada perubahan atau merge ke `main`.

## Implementasi
Berkas baru:
- `latihan.html` — halaman latihan mobile-first.
- `communication/engine.js` — mesin UI dan alur latihan.

Perubahan navigasi:
- `index.html` mendapat tautan **Mulai Berlatih**.
- Seluruh tautan lama tetap ada; tidak ada menu atau halaman lama yang dihapus.

Halaman latihan menyediakan:
1. Beranda Mulai Berlatih.
2. Daftar Communication Chunks / Ungkapan dengan pencarian, pinyin, arti, konteks, dan TTS.
3. Pola Kalimat dengan rumus, contoh, audio, dan tautan ke drill.
4. Tanya-Jawab dengan input jawaban, pemeriksaan, petunjuk, contoh jawaban, dan perpindahan soal.
5. Percakapan dengan stimulus per giliran, input jawaban, pilihan respons, audio, dan penyelesaian dialog.
6. Penyimpanan progres lokal melalui localStorage.
7. Tautan kontekstual ke Kamus, Flashcard, Word Builder, Tata Bahasa, Peta Bahasa, Bacaan, dan Tone.

## Integrasi fitur lama — keputusan yang ditegaskan
Fitur lama tidak diposisikan sebagai fitur yang akan dihapus. Mereka tetap menjadi subsistem pendukung:
- Kamus: mencari makna dan kosakata.
- Flashcard/SRS: pengulangan kosakata dan ungkapan.
- Word Builder: membuat variasi kalimat dari pola.
- Tata Bahasa/Peta Bahasa: penjelasan struktur dan hubungan bahasa.
- Bacaan: paparan konteks dan pemahaman.
- Tone/Audio: pendengaran dan pelafalan.
Navigasi baru menambahkan pintu latihan komunikatif, bukan menggantikan seluruh pintu lama.

## Perbaikan selama pemeriksaan
- Field arti prompt drill diseragamkan menjadi `prompt_meaning`.
- Drill nama menerima jawaban dengan pola `我叫 + nama`, sehingga tidak mengunci pengguna ke nama contoh Anna.
- Normalisasi spasi dan tanda baca diperbaiki.
- Data tetap dipisahkan dalam JSON lokal agar empat mode dapat berbagi sumber yang sama.

## Status validasi
- Lima file JSON berhasil diambil ulang dan diparse.
- Pemeriksaan referensi ID sebelumnya menemukan nol referensi yang hilang; setelah penyesuaian field, struktur inti tetap sama.
- File HTML dan JS berhasil tersimpan di branch.
- Belum dilakukan uji browser nyata pada PC/HP pengguna. Karena itu status ini adalah prototipe awal, bukan klaim aplikasi siap produksi.
- TTS bergantung pada dukungan browser/perangkat.
- Penilaian jawaban masih sederhana: alternatif eksplisit dan aturan awalan untuk nama. Jawaban bebas Mandarin yang lebih luas perlu dikembangkan.
- Sesi percakapan masih prototipe; belum ada evaluasi pelafalan otomatis, sinkronisasi cloud, atau integrasi langsung ke riwayat SRS lama.

## Kriteria tahap selanjutnya
1. Jalankan pemeriksaan sintaks JS/HTML dan uji manual di browser.
2. Periksa navigasi HP, mode offline, penyimpanan progres, dan TTS fallback.
3. Pastikan percakapan benar-benar meminta respons pada semua giliran pengguna.
4. Tingkatkan pemeriksaan jawaban agar dapat menerima variasi alami dengan aman.
5. Integrasikan tautan konteks Kamus/Flashcard/Word Builder lebih dalam tanpa menggandakan dataset atau merusak modul lama.
6. Audit materi Mandarin (kealamian, pinyin, terjemahan, dan kesesuaian tingkat).

## Batasan
- Jangan mengubah atau merge ke `main`.
- Jangan menghapus atau menimpa dataset lama.
- Jangan menjalankan skrip Python legacy.
- Jangan menyatakan uji lokal telah berhasil sebelum benar-benar dilakukan.

## Tambahan pemeriksaan lanjutan (2026-12-09)
- Pemeriksaan branch menemukan bahwa halaman `latihan.html` dan mesin `communication/engine.js` sudah tersedia pada branch; implementasi yang dipakai adalah mesin tersebut, bukan salinan JS/CSS alternatif.
- Dua berkas duplikat yang tidak dirujuk oleh HTML telah dibuang agar tidak ada dua implementasi UI yang membingungkan.
- Fungsi validasi fleksibel `correct()` yang mendukung aturan prefix untuk pola nama sebelumnya sudah didefinisikan tetapi belum dipakai pada handler latihan dan percakapan. Kedua handler kini menggunakan fungsi tersebut.
- Pemeriksaan sintaks mesin JS setelah perbaikan: lulus.
- Halaman latihan tetap menggunakan CSS inline yang sudah ada, shared audio helper, dan tautan fondasi ke Kamus, Flashcard, Word Builder, Tata Bahasa, Peta Bahasa, Bacaan, serta Tone.
- Pemeriksaan ini belum menggantikan uji browser manual. Validasi prefix masih bersifat aturan sederhana, bukan penilaian semantik bahasa alami.


## Checkpoint Audit 10 — Integrasi fondasi dan progres kurikulum (2026-12-09)

### Temuan kontrak modul lama
- Kamus mendukung deep-link resmi melalui URL hash `#search=...`; `kamus/kamus-init.js` memproses hash setelah data kamus selesai dimuat, lalu menjalankan pencarian.
- Tombol `+ Flashcard` di panel detail Kamus memasukkan ID kata yang dipilih ke SRS lama pada key `mandarin_srs_v1`. Karena itu, jalur aman dari ungkapan baru adalah membuka kata di Kamus dan membiarkan pengguna memeriksa hasil sebelum menambahkannya ke SRS.
- Flashcard memakai SRS yang sama (`mandarin_srs_v1`); tidak dibuat storage SRS kedua.
- Word Builder menerima handoff `wb_ref_pattern` dan `wb_ref_word`, tetapi skema pola komunikasi baru tidak identik dengan ID 34 pola Word Builder. Belum dibuat pemetaan otomatis yang berisiko salah pola.
- Koleksi kalimat Word Builder disimpan terpisah pada `mandarin_wb_saved`; tidak disamakan dengan SRS kosakata.

### Perubahan
1. Setiap kartu Ungkapan kini memiliki tautan **Cari di Kamus / simpan ke Flashcard**. Tautan memakai format hash resmi Kamus, mengisi pencarian setelah data siap. Pengguna tetap memilih hasil yang tepat dan menekan tombol Flashcard sendiri.
2. Perbaikan pemilihan tahap kurikulum: sebelumnya halaman membaca `progress['stage:'+id]`, tetapi progres tahap tidak pernah diturunkan dari hasil drill/dialog. Kini tahap dihitung dari kriteria yang ada pada `curriculum.json`: jumlah minimum drill selesai dan status percakapan.
3. Tahap berikutnya hanya diprioritaskan setelah prasyarat tahap sebelumnya selesai. Status tahap dihitung dari rekaman drill/dialog yang sudah ada; tidak menghapus atau menimpa data SRS lama.

### Validasi
- Sintaks JavaScript mesin komunikasi diperiksa melalui kompilasi V8 setelah perubahan.
- Referensi ID drill, percakapan, dan prasyarat pada kurikulum diperiksa terhadap JSON masing-masing.
- Kontrak deep-link Kamus dan key SRS diverifikasi dari kode sumber modul yang sudah ada.
- Belum ada uji browser end-to-end, uji pada HP pengguna, atau verifikasi perilaku TTS/offline melalui perangkat nyata.

### Batasan yang dipertahankan
- Hanya branch `audit-pengembangan` yang diubah.
- Tidak ada perubahan pada `main`.
- Tidak ada perubahan pada data kamus/flashcard lama atau skema SRS.
- Tidak ada pemetaan otomatis ke pola Word Builder sebelum kesetaraan pola dibuktikan.
- Tidak ada skrip Python legacy yang dijalankan.
