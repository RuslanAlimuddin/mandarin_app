# Audit 27 — Integrasi transaksi buah dan penyelesaian dialog

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Ruang lingkup

Menelusuri alur percakapan `c_shop_fruit` dari pemilihan jumlah, negosiasi harga, konfirmasi, settlement, sampai pembayaran dan layar selesai.

## Cabang negosiasi yang diperiksa

Data dialog menyediakan dua pilihan yang berbeda:
- Menawar: `可以便宜一点吗？` → penjual menyetujui harga `九块钱一斤` (¥9 per 斤).
- Menerima harga: `好，就按这个价格买。` → harga tetap `十块钱一斤` (¥10 per 斤).

Pada giliran konfirmasi berikutnya, engine menghitung total berdasarkan jumlah pada giliran 3 dan harga yang disepakati pada respons penjual di giliran 4. Settlement disisipkan sebagai follow-up penjual sebelum respons disimpan ke riwayat dialog.

Enam kombinasi jumlah 1/2/3 斤 dan harga 9/10 diuji menggunakan fungsi pricing produksi. Nilai totalnya 9, 10, 18, 20, 27, dan 30 yuan.

## Bug kedua ditemukan: jawaban pembayaran terakhir hilang

Setelah pengguna memilih metode pembayaran, `advance()` langsung mengganti layar dengan pesan selesai. Karena riwayat dialog tidak dirender ulang, jawaban terakhir pengguna dan konfirmasi penjual tidak terlihat.

Perbaikan:
- Tambahkan helper murni `getFinalExchange()`.
- Pada layar selesai, tampilkan pertanyaan penjual terakhir, jawaban pengguna (termasuk pinyin dan arti jika ada), serta follow-up penjual.
- Giliran yang memang tidak memiliki respons tidak menghasilkan ringkasan kosong.

Commit perbaikan engine: `b7b37dc3c935de4461a8a761ea05c3cf261a5d82`.

Test baru: `communication/tests/final-exchange.test.js`.

## Hasil pengujian terarah

- Validator semantik: 10 kasus — PASS.
- Evaluator jawaban produksi: 7 kasus + kontrak fallback — PASS.
- Kontrak halaman dan data: PASS.
- Fallback semantik: jalur eksplisit, kata baru terkurasi, kategori salah, unknown, dan ambigu — PASS.
- Settlement percakapan buah: 6 kombinasi harga/jumlah dengan fungsi pricing produksi — PASS.
- Tampilan pertukaran terakhir: jawaban pembayaran dan konfirmasi penjual dipertahankan — PASS.

Eksekusi dilakukan dalam JavaScript isolate. Ini bukan Node.js CLI, GitHub Actions, atau browser end-to-end.

## Batasan dan hal yang belum disertifikasi

- Alur UI belum diuji di browser nyata.
- Belum dilakukan uji localhost tanpa internet pada perangkat pengguna.
- Belum dilakukan uji klik manual untuk memilih cabang menawar/menerima harga dan metode pembayaran.
- Penyimpanan progres saat selesai diperiksa dari alur kode, tetapi belum diuji melalui reload browser.

## Langkah berikutnya — Audit 28

1. Periksa ketahanan penyimpanan progres: mulai dialog, selesai, reload, lalu status selesai tetap dikenali.
2. Periksa apakah tombol mulai ulang percakapan dan pindah antar mode mempertahankan/menghapus state dengan benar.
3. Setelah itu siapkan satu prosedur uji manual singkat di localhost; jangan mengulang seluruh test otomatis yang sudah lulus.

Tidak menambahkan kosakata produksi baru pada audit ini. Tidak mengubah branch `main`.
