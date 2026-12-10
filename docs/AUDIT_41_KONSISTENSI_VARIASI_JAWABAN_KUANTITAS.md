# Audit 41 — Konsistensi Variasi Jawaban Kuantitas

Tanggal: 2026-12-10  
Cabang kerja: `audit-pengembangan`  
Berkas yang diubah: `data/communication/drills.json`

## Tujuan
Menyelaraskan latihan tanya-jawab mandiri `d_quantity_1` dengan variasi jawaban kuantitas yang memang sudah diterima pada dialog `c_shop_fruit`.

## Perubahan
Jawaban kanonis tetap:
- `我要一斤`
- `我要两斤`
- `我要三斤`

Ditambahkan 15 variasi yang sudah tercantum di dialog, masing-masing lima variasi untuk jumlah 1, 2, dan 3 斤:
- `给我…斤`
- `我买…斤`
- `我想要…斤`
- `我要…斤苹果`
- `来…斤`

Variasi ditempatkan di `accepted_answers`; jawaban kanonis tetap di `expected_answers`. Petunjuk latihan diperluas agar peserta mengetahui bahwa bentuk-bentuk tersebut dapat digunakan.

## Pemeriksaan statis
- Total jawaban unik: 18 (3 kanonis + 15 variasi).
- Tidak ditemukan duplikasi setelah pemeriksaan nilai normalisasi yang tersimpan.
- Keenam bentuk untuk setiap jumlah tetap mengandung token jumlah yang sesuai: `一斤`, `两斤`, atau `三斤`.
- Ketiga kelompok jumlah tetap terbatas pada 1–3 斤.
- Bentuk variasi diambil dari daftar jawaban yang telah ada pada dialog; tidak menambah satuan atau jumlah baru.

## Dampak terhadap perhitungan transaksi
Mesin penyelesaian transaksi masih mengambil jumlah dari token `一斤`, `两斤`, atau `三斤` pada jawaban dialog. Seluruh variasi baru mempertahankan token tersebut, sehingga tidak memerlukan perubahan pada `engine.js` maupun `fruit-pricing.js`.

## Batas verifikasi
Pemeriksaan dilakukan terhadap struktur JSON dan aturan pencocokan statis. Tidak dilakukan pengujian browser, perangkat, audio, atau uji penutur asli. Pemeriksaan ini tidak membuktikan bahwa semua variasi memiliki nuansa pragmatis identik dalam setiap konteks; variasi tersebut diterima karena memang sudah digunakan pada dialog pembelian buah yang sama.

## Keputusan
Perubahan dibatasi pada data latihan dan dokumen audit. Rentang jumlah dan logika harga tidak diubah. Cabang `main` tidak disentuh.
