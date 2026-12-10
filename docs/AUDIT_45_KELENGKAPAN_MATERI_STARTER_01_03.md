# Audit 45 — Kelengkapan Materi Percakapan Starter 01–03

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan: `main` (hanya baca)

## Tujuan
Menilai apakah chunks, pola kalimat, drill, dan percakapan pada tiga tahap awal saling mendukung kemampuan merespons percakapan sehari-hari.

## Temuan dan tindakan

### 1. Pembayaran belum memiliki materi terstruktur — diperbaiki
Dialog `c_shop_fruit` sudah menanyakan `你怎么付款？` dan menyediakan jawaban pembayaran melalui ponsel maupun uang tunai. Namun kurikulum tahap ketiga belum memiliki chunk, pola, atau drill khusus pembayaran.

Ditambahkan:
- Chunk `payment_method`: `我用手机支付。` dengan varian `我付现金。`
- Pola `p_payment`: cara menyatakan pembayaran dengan `用……支付` atau `付现金`.
- Drill `d_payment_1`: merespons pertanyaan `你怎么付款？`.
- Ketiga ID tersebut dimasukkan ke `starter_03`.

Dialog yang sudah ada tidak diubah.

### 2. Cakupan dialog belum melatih semua materi tahap — catatan
- `starter_01`: drill kebangsaan `d_country_1` tersedia, tetapi dialog `c_first_meeting` tidak menanyakan kebangsaan. Ini bukan referensi rusak; latihan dan dialog memiliki cakupan berbeda.
- `starter_02`: latihan makanan `d_want_2` tersedia, tetapi percakapan `c_order_drink` hanya berlatih minuman. Jangan memaksakan makanan ke skenario pemesanan minuman.
- `starter_03`: satu giliran pembelian apel meminta dua tindakan sekaligus—menyatakan barang yang dibeli dan menanyakan harga. Instruksi dan petunjuk saat ini sudah menjelaskan dua tindakan tersebut, tetapi beban responsnya lebih tinggi daripada satu pola tunggal.

Ketiganya dicatat sebagai peluang pengembangan dialog terpisah/bertahap, bukan dianggap sebagai kerusakan data.

## Pemeriksaan referensi setelah perubahan
Empat berkas JSON berhasil diparse ulang. Pemeriksaan referensi lintas berkas menemukan:
- 16 chunks
- 9 pola kalimat
- 12 drills
- Tidak ditemukan referensi chunk, pattern, atau drill yang hilang pada hubungan yang diperiksa.
- `payment_method`, `p_payment`, dan `d_payment_1` terdaftar serta terhubung ke `starter_03`.

## Batas pengujian
Pemeriksaan statis JSON dan konsistensi ID. Tidak dilakukan uji browser, audio, atau penilaian penutur asli. Penambahan materi belum membuktikan bahwa seluruh interaksi UI sudah menampilkannya dengan benar.

## Berkas yang diubah
- `data/communication/chunks.json`
- `data/communication/patterns.json`
- `data/communication/drills.json`
- `data/communication/curriculum.json`

## Rekomendasi audit berikutnya
Uji kontrak integrasi materi pembayaran: pastikan pemilihan jawaban di dialog dan drill menggunakan ungkapan serta variasi yang konsisten, dan bahwa penambahan materi baru tidak menimbulkan ID ganda atau perilaku evaluasi yang berbeda.
