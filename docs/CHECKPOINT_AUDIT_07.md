# Checkpoint Audit 07 — Desain Pengalaman Belajar Komunikatif

Tanggal: 2026-12-09

## Posisi proyek
- Branch kerja: `audit-pengembangan`
- Commit sebelum checkpoint: `ab326de400258f7d3834a8fee0ca18dc1fd310fe`
- Commit desain: `51f4a9e72562a0f82f2d8b16faae2014c9d519f3`
- `main` tetap menjadi baseline terpisah; tidak ada merge atau perubahan yang diminta ke main.

## Hasil tahap ini
Ditambahkan `docs/DESAIN_PENGALAMAN_BELAJAR_KOMUNIKATIF_V1.md`, yang menetapkan:
1. Empat mode inti sebagai pusat aplikasi: Ungkapan, Pola Kalimat, Tanya-Jawab, Percakapan.
2. Beranda “Mulai Berlatih” yang mengutamakan latihan berikutnya, bukan statistik.
3. Perpustakaan pendukung untuk Kamus, Flashcard, Word Builder, Tata Bahasa, Peta Bahasa, Bacaan, Nada/Audio.
4. Jalur kurikulum komunikasi pemula dalam 10 tahap, diurutkan berdasarkan fungsi nyata.
5. Model data kanonis dengan ID stabil dan relasi lintas empat mode.
6. Aturan latihan respons aktif, bantuan bertahap, penilaian jawaban alternatif, dan batasan TTS.
7. Rencana prototipe terpisah, evaluasi, dan integrasi bertahap.
8. Kriteria penerimaan offline, responsif, penyimpanan progres, dan regresi fitur lama.

## Pemeriksaan kode yang menjadi dasar
- `index.html` masih berupa landing page dengan kartu fitur dan bagian statistik.
- `graded-reader.html` menyediakan dialog, audio, terjemahan, dan tampilan giliran, tetapi belum menjadi alur latihan respons aktif yang lengkap.
- `wordbuilder.html` memiliki pembangun pola kalimat yang berguna, tetapi layout dua panel bukan pola yang tepat untuk semua latihan, terutama layar HP.
- Struktur shared yang tersedia: `shared/style.css`, `shared/core.js`, `shared/audio.js`, `shared/pinyin.js`, `shared/srs.js`.
- Tidak ada skrip Python lama yang dijalankan dan tidak ada dataset lama yang diubah.

## Keputusan yang dikunci
- Implementasi berikutnya dimulai sebagai halaman/prototipe baru, tidak langsung mengganti `index.html`.
- Konten empat mode memakai sumber data terpadu; ID materi menjadi penghubung antar-mode.
- Materi awal harus kecil tetapi lengkap secara lintas fitur, bukan mengimpor seluruh dataset HSK sekaligus.
- Core practice offline; speech recognition bukan prasyarat.
- Semua perubahan tetap hanya di `audit-pengembangan`.

## Langkah berikutnya
1. Buat kerangka halaman `latihan.html` dan modul JS/CSS khusus komunikasi.
2. Buat paket data contoh pertama yang konsisten dan terhubung (1 tahap, sekitar 8–12 ungkapan, 3 pola, 8 drill, 2 dialog).
3. Implementasikan satu alur end-to-end terlebih dahulu: Ungkapan → Pola → Tanya-Jawab → Percakapan.
4. Jalankan pemeriksaan statis dan uji logika data; jangan klaim uji browser/PC lokal telah dilakukan.
5. Simpan hasil sebagai Checkpoint Audit 08.

## Batasan tetap
- Jangan mengubah atau merge ke `main`.
- Jangan menghapus atau menimpa data lama.
- Jangan menjalankan skrip Python legacy.
- File backup GitHub bukan cerminan lengkap semua file yang mungkin ada di PC pengguna.
