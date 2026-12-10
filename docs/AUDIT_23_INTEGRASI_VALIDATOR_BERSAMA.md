# Audit 23 — Integrasi validator semantik percakapan dan drill

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Perubahan implementasi

Commit implementasi: `72becf76706e24230aeb44ac32662e0c5cf5154a`  
Commit perbaikan sintaks: `b6189d5b99eb1ac2f9bacdb4fb51c35ee4357d52`

File yang diubah: `communication/engine.js`.

1. Menambahkan `evaluateSemanticResponse(cfg, value)` sebagai satu pintu pemanggilan validator semantik dan pemetaan pesan hasil.
2. Drill `evaluateAnswer()` kini menggunakan fungsi bersama tersebut untuk tipe `semantic_slot`.
3. Percakapan menggunakan fungsi yang sama setelah pencocokan jawaban eksplisit gagal.
4. Jawaban eksplisit tetap diprioritaskan. Dengan demikian, pinyin, arti, dan follow-up khusus yang sudah dikurasi tetap dipakai.
5. Jika jawaban percakapan lolos kategori semantik tetapi tidak mempunyai follow-up khusus, sistem memakai respons netral `好的。` (atau `semantic_fallback_followup` jika kelak dikonfigurasi). Sistem tidak mengarang nama minuman, ukuran, harga, atau rincian transaksi.

## Alasan respons netral

Validasi bahwa sebuah jawaban cocok dengan slot semantik tidak otomatis memberi dasar untuk membuat dialog lanjutan yang spesifik. Contoh: jawaban baru untuk pilihan minuman dapat diterima sebagai minuman, tetapi sistem tidak boleh mengarang jumlah pesanan atau harga. Respons netral hanya mengakui jawaban dan menjaga giliran percakapan tetap berjalan.

## Batas dan temuan data

- Saat ini kategori `drink_ready_to_consume` berisi delapan istilah dan daftar jawaban eksplisit percakapan minuman juga mencakup delapan istilah tersebut.
- Karena kedua daftar masih tumpang tindih, jalur fallback semantik untuk istilah baru belum dapat dibuktikan dengan data produksi saat ini. Perlu fixture uji atau penambahan istilah baru setelah audit makna.
- `蜂蜜` berada pada kategori bahan/dasar minuman, bukan minuman siap diminum. Validator seharusnya tidak otomatis menerima `我想喝蜂蜜` hanya karena POS-nya kata benda. `蜂蜜水` adalah istilah minuman yang sudah dikurasi.
- POS tetap hanya penyaring kandidat; bukan dasar penerimaan final.

## Matriks verifikasi yang wajib dijalankan

| Kasus | Hasil yang diharapkan |
|---|---|
| Jawaban eksplisit `我想喝茶` | Diterima; follow-up khusus tetap tampil |
| Jawaban eksplisit bentuk alternatif `我要一杯茶` | Diterima; jawaban alternatif tidak kehilangan follow-up |
| Istilah dalam kategori minuman yang belum ada di `accepted_answers` (fixture terkontrol) | Diterima; follow-up netral `好的。` |
| `我想喝蜂蜜` | Ditolak sebagai kategori bahan |
| `我想喝米饭` | Ditolak sebagai makanan bukan minuman |
| Istilah ambigu seperti `汤` | `needs_review`; giliran tidak maju |
| Istilah belum dikenal seperti `可乐` sebelum dikurasi | `needs_review`; giliran tidak maju |
| Prefix salah atau slot kosong | Ditolak; giliran tidak maju |

## Status pengujian

- Sintaks seluruh `communication/engine.js` berhasil dikompilasi dalam JavaScript isolate setelah perbaikan penutupan fungsi.
- Helper semantik bersama lulus 6 kasus fixture dalam JavaScript isolate: kategori benar, kategori bahan, makanan, ambigu, istilah belum dikenal, dan jawaban kosong.
- Diff commit telah diperiksa.
- **Belum** diklaim lulus Node.js atau browser.
- **Belum** diklaim teruji pada perangkat offline.
- Uji fixture helper tidak menjalankan UI percakapan end-to-end; cabang fallback netral dan perpindahan giliran masih perlu diuji melalui UI.
- Perlu uji regresi agar follow-up eksplisit dan alur percakapan yang tidak memakai semantic slot tidak berubah.

## Langkah berikutnya — Audit 24

1. Tambahkan pengujian terfokus untuk evaluator bersama dan fallback netral tanpa mengubah kategori produksi.
2. Jalankan pengujian di Node.js; setelah itu uji browser/offline pada alur percakapan minuman.
3. Jika lulus, baru perluas kategori semantik dari kandidat kamus yang definisinya sudah diperiksa. Jangan mengubah label POS mentah menjadi kategori semantik otomatis.
