# Audit 42 — Konsistensi Transaksi Membeli Buah

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan: `main` (hanya baca)

## Tujuan
Memeriksa keterhubungan jumlah pembelian, hasil tawar-menawar, konfirmasi harga, dan total pembayaran pada percakapan `c_shop_fruit`.

## Temuan alur
Indeks giliran yang digunakan engine konsisten dengan data percakapan:
- Giliran 2 (index 2): jawaban jumlah disimpan pada `responses[2].hanzi`.
- Giliran 3 (index 3): jawaban tawar-menawar menentukan `followup` harga 9 atau 10 yuan per 斤 dan disimpan pada `responses[3].followup.hanzi`.
- Giliran 4 (index 4): ketika giliran konfirmasi harga dimajukan, `resolveFruitSettlement()` membaca dua respons sebelumnya dan mengganti follow-up generik dengan hasil perhitungan.
- Giliran pembayaran (index 5) terjadi setelah penyelesaian total; tidak mengubah jumlah atau harga.

## Matriks perhitungan
Fungsi `calculateTotal()` hanya menerima jumlah 1, 2, atau 3 斤 dan harga satuan 9 atau 10 yuan/斤.

| Jumlah | Harga satuan | Total | Hanzi total |
|---:|---:|---:|---|
| 1 斤 | 9 | 9 yuan | 九块 |
| 1 斤 | 10 | 10 yuan | 十块 |
| 2 斤 | 9 | 18 yuan | 十八块 |
| 2 斤 | 10 | 20 yuan | 二十块 |
| 3 斤 | 9 | 27 yuan | 二十七块 |
| 3 斤 | 10 | 30 yuan | 三十块 |

Seluruh enam hasil mempunyai entri pada `numberText` dan `numberPinyin`; tidak ditemukan kombinasi yang menghasilkan total tanpa representasi.

## Pemeriksaan variasi respons
- Variasi jumlah yang telah diterima tetap memuat token 一斤 / 两斤 / 三斤. Parser engine dapat mengenali jumlah dari respons yang diketik.
- Semua bentuk tawaran yang diterima untuk menawar dipetakan ke follow-up `好吧，九块钱一斤。`.
- Semua bentuk persetujuan harga dipetakan ke follow-up `好的，就按十块钱一斤。`.
- Parser harga mengenali kedua frasa tersebut dan menghasilkan harga satuan yang sesuai.
- Pada giliran konfirmasi, respons `好的。` dan variasinya memicu perhitungan berdasarkan data jumlah dan harga yang sudah tersimpan.

## Batasan dan risiko tersisa
1. Mesin penyelesaian memakai pencarian substring terhadap teks Hanzi pada follow-up, bukan data transaksi bertipe angka. Perubahan redaksi follow-up di masa depan harus menjaga token harga `九块钱一斤` atau `十块钱一斤`, atau parser perlu dirancang ulang.
2. Jumlah dan harga di luar rentang yang didukung sengaja ditolak oleh `calculateTotal()`; jangan menambah variasi kuantitas atau harga tanpa memperbarui model transaksi dan representasi angka.
3. Ini pemeriksaan statis atas data dan logika sumber. Tidak dilakukan pengujian browser, audio, atau perangkat.

## Keputusan
Tidak ada perubahan kode maupun data aplikasi pada Audit 42. Alur data yang ada konsisten untuk enam kombinasi yang didukung. Hanya dokumen audit ini yang ditambahkan.

## File yang diperiksa
- `communication/fruit-pricing.js`
- `communication/engine.js`
- `data/communication/conversations.json`
- `data/communication/drills.json` (untuk memastikan variasi kuantitas selaras dengan Audit 41)
