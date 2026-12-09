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
