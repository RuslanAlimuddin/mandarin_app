# Audit 44 — Kualitas Konteks dan Keterhubungan Materi

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan: `main` (hanya baca)

## Tujuan
Memeriksa apakah latihan percakapan dan drill memiliki konteks, petunjuk, serta hubungan yang tepat dengan chunks dan pola kalimat.

## Temuan utama
Ditemukan ketidaksesuaian referensi materi pada latihan `d_want_2`:
- Prompt: `你想吃什么？` (Kamu ingin makan apa?)
- Pola: `p_want`, yang memuat pola 想 + kata kerja + objek.
- Validasi: prefix `我想吃` dan kategori makanan.
- Namun `chunk_ids` sebelumnya menunjuk ke `want_water` (`我想喝水`, saya ingin minum air).

Ini bukan kesalahan jawaban atau validasi, tetapi hubungan materi yang salah dan berpotensi membuat pengguna diarahkan kembali ke contoh minuman ketika sedang berlatih makanan.

## Perbaikan
Ditambahkan chunk `want_food`:
- Hanzi: `我想吃米饭。`
- Pinyin: `Wǒ xiǎng chī mǐfàn.`
- Arti: Saya ingin makan nasi.
- Konteks: menyampaikan makanan yang ingin dimakan.
- Pola terkait: `p_want`.

Referensi diperbarui:
1. `d_want_2.chunk_ids` sekarang menunjuk ke `want_food`.
2. `p_want.chunk_ids` sekarang mencakup `want_food`.
3. `starter_02.chunk_ids` sekarang mencakup `want_food`.

## Pemeriksaan
- Keempat berkas JSON berhasil diparse ulang setelah perubahan.
- ID `want_food` tersedia tepat pada chunk.
- Drill, pola, dan kurikulum semuanya merujuk pada ID tersebut.
- Prompt dan validasi semantik `d_want_2` tidak diubah.
- Tidak ada perubahan pada engine atau validator.

## Temuan lain yang dinilai
- `d_price_1` memiliki prompt dan jawaban yang sesuai dengan pola harga per 斤.
- `d_quantity_1` dan pola `p_quantity` mengajarkan dua konteks satuan: 斤 untuk berat dan 个 untuk jumlah benda. Keduanya benar; jangan menyamakan satuan berat dengan kata penggolong benda.
- Latihan menawar memiliki petunjuk yang relevan dengan pola `p_bargain`.
- `d_help_1` belum terhubung ke pola tertentu, tetapi tidak dipaksakan masuk ke `p_want` atau pola lain tanpa dasar.

## Batas pengujian
Pemeriksaan statis JSON dan referensi ID. Tidak dilakukan uji browser, audio, atau penilaian penutur asli.

## File yang diperiksa atau diubah
- `data/communication/chunks.json` (diubah)
- `data/communication/patterns.json` (diubah)
- `data/communication/drills.json` (diubah)
- `data/communication/curriculum.json` (diubah)
- `data/communication/conversations.json` (diperiksa)
