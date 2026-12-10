# Audit 35 — Kualitas Distraktor dan Penilaian Listening

Tanggal: 2026-12-10  
Branch: `audit-pengembangan`

## Temuan utama

Audit mode Listening menemukan kelemahan penting pada versi awal: jawaban benar selalu menjadi pilihan pertama. Ini membuat latihan dapat ditebak tanpa memahami audio.

Distraktor versi awal juga dipilih hanya berdasarkan urutan item, sehingga pilihan yang muncul belum tentu paling dekat secara topik dengan soal.

## Perbaikan

Pada `communication/engine.js`:

1. Distraktor kini diprioritaskan berdasarkan jumlah tag yang sama dengan soal. Pilihan tetap diambil hanya dari kumpulan ungkapan pada tahap aktif.
2. Arti yang identik atau saling menjadi substring setelah normalisasi sederhana dikecualikan dari distraktor.
3. Posisi jawaban benar kini bergeser deterministik antarsoal, bukan selalu berada di urutan pertama.
4. Setelah jawaban diperiksa, tombol pilihan dinonaktifkan agar tidak dapat mengirim jawaban kedua.
5. Tidak ada penggunaan angka acak, layanan online, mikrofon, atau speech recognition.

## Hasil pemeriksaan statis data

| Tahap | Soal | Pilihan per soal | Posisi jawaban benar |
|---|---:|---:|---|
| starter_01 | 6 | 4 | 1–4 |
| starter_02 | 3 | 3 | 1–3 |
| starter_03 | 4 | 4 | 1–4 |

- Semua pilihan dalam setiap soal unik setelah normalisasi.
- Semua soal memiliki minimal 3 pilihan.
- Posisi jawaban benar bervariasi di seluruh posisi yang tersedia pada setiap tahap.
- JavaScript lolos parsing melalui `new Function()`.

## Batasan yang belum diselesaikan

- Tag bukan penilaian linguistik. Sebagian distraktor masih berbeda jauh secara makna; kesamaan tag hanya pendekatan sederhana.
- Tahap starter_02 hanya memiliki 3 ungkapan, sehingga hanya tersedia 3 pilihan.
- Jawaban ketik masih harus sama dengan arti kanonis setelah normalisasi. Parafrasa Indonesia belum diterima otomatis karena belum ada daftar sinonim/variasi arti yang tervalidasi.
- Urutan pilihan bergeser secara deterministik, bukan diacak dengan sumber acak.
- Belum dilakukan pengujian browser, perangkat audio, screen reader, atau mode offline langsung.

## Rekomendasi berikutnya

Sebelum menambah jumlah soal, audit materi listening berbasis konteks percakapan. Kumpulan ungkapan tunggal saat ini melatih pengenalan arti kalimat, tetapi belum cukup menguji pemahaman ujaran dalam konteks dialog. Distraktor yang benar-benar mirip secara makna sebaiknya disusun dan ditinjau dari data terkurasi, bukan dibuat otomatis hanya dari tag.

## File yang diubah

- `communication/engine.js`

Dokumentasi ini tidak mengubah kriteria kelulusan kurikulum maupun progres latihan Tanya-Jawab dan Percakapan. Branch `main` tidak diubah.