# Checkpoint Audit 13 — Latihan percakapan tanpa pilihan

Tanggal: 2026-12-09  
Branch: `audit-pengembangan`

## Sasaran
Mendorong pelajar menyusun jawaban sendiri tanpa melihat tombol pilihan, sekaligus menjaga penilaian tetap transparan dan tidak mengklaim pemahaman semantik otomatis.

## Perubahan
1. Giliran pemesanan minuman kini menggunakan kolom input teks, bukan tombol pilihan.
2. Pelajar dapat mengetik jawaban sendiri dengan pola `我想喝 + minuman`.
3. Tiga jawaban yang diterima pada skenario ini: teh (`我想喝茶。`), air (`我想喝水。`), dan kopi (`我想喝咖啡。`).
4. Setiap jawaban menghasilkan balasan penjual yang sesuai dan transkrip menampilkan Hanzi, pinyin, serta arti untuk jawaban pelajar dan balasan.
5. Normalisasi jawaban memisahkan penghapusan tanda baca dan spasi. Ini menghindari karakter Latin tertentu seperti huruf `s` ikut terhapus oleh pola spasi yang salah.
6. Giliran percakapan lama dengan `expected_user_response_ids` dan pilihan `response_options` tetap didukung.

## Validasi otomatis
- JavaScript engine lolos pemeriksaan sintaks V8.
- JSON percakapan berhasil diparse.
- Tiga alternatif respons dan balasan cabangnya memiliki Hanzi, pinyin, dan arti.
- Semua referensi drill di percakapan diperiksa pada checkpoint sebelumnya dan tetap tidak diubah.
- Pengujian browser/perangkat nyata, TTS, serta offline end-to-end belum dilakukan.

## Batasan penilaian
- Input bebas berarti pelajar mengetik tanpa melihat pilihan, bukan penilaian AI yang memahami semua kalimat setara.
- Saat ini hanya jawaban yang tercantum pada `accepted_answers` yang diterima. Variasi kalimat lain yang benar secara bahasa bisa belum diterima.
- Tidak ada layanan internet atau pengenal suara yang ditambahkan.

## Perlindungan branch
- Perubahan hanya pada `audit-pengembangan`.
- `main` tidak disentuh atau digabung.
