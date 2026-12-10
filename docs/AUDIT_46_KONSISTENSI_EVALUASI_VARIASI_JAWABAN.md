# Audit 46 — Konsistensi Evaluasi Variasi Jawaban Dialog dan Drill

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan: `main` (hanya baca)

## Tujuan
Memastikan variasi jawaban yang diajarkan dan diterima dalam dialog juga dapat diterima oleh drill terkait, tanpa mencampur respons yang memiliki maksud berbeda.

## Temuan dan perbaikan

### 1. Pembayaran — diperbaiki
Dialog `c_shop_fruit` menerima dua jawaban utama:
- `我用手机支付。` beserta empat variasi pembayaran digital/ponsel.
- `我付现金。` beserta lima variasi pembayaran tunai.

Drill `d_payment_1` sebelumnya hanya menerima dua jawaban utama. Sembilan variasi dari dialog ditambahkan ke `accepted_answers` drill. Dengan demikian 11 bentuk jawaban (2 utama + 9 variasi) konsisten.

### 2. Tawar-menawar — diperbaiki
Dialog `c_shop_fruit` menerima ungkapan tawar-menawar utama `可以便宜一点吗？` beserta enam variasi. Drill `d_bargain_1` sebelumnya hanya menerima tiga bentuk utama; empat variasi yang belum ada ditambahkan.

Pemeriksaan penting: giliran dialog yang sama juga menerima respons menerima harga, misalnya `好，就按这个价格买。`. Respons ini sengaja TIDAK dimasukkan ke drill tawar-menawar, karena fungsinya berbeda (menerima harga, bukan menawar).

### 3. Kuantitas — konsisten
Seluruh 18 bentuk jawaban dialog kuantitas (3 bentuk utama + 15 variasi) sudah diterima oleh `d_quantity_1`. Tidak perlu perubahan tambahan.

### 4. Minuman — jalur evaluasi berbeda, tetapi sejalan
Dialog pemesanan minuman menggunakan daftar jawaban dialog dan semantic-slot validator. Drill `d_want_1` juga menggunakan semantic-slot validator kategori minuman. Ini bukan pencocokan daftar bentuk satu per satu; kedua jalur menerima kosakata berdasarkan kategori yang sama. Tidak diubah.

## Pemeriksaan statis
- Engine `findAcceptedAnswer` menormalkan Hanzi dan memeriksa `hanzi` serta `accepted_forms` pada dialog.
- Engine `evaluateAnswer` memeriksa `expected_answers` dan `accepted_answers` pada drill.
- Normalisasi mengabaikan tanda baca dan spasi umum sehingga bentuk dengan/ tanpa tanda baca tetap cocok.
- Pembayaran: 11/11 bentuk dialog diterima drill.
- Tawar-menawar: 7/7 bentuk tawar-menawar diterima drill.
- Kuantitas: 18/18 bentuk dialog diterima drill.
- Tidak ditemukan duplikasi jawaban setelah normalisasi pada drill tawar-menawar dan pembayaran.
- Sampel jawaban dari kategori lain tidak diterima oleh drill pembayaran.
- Tidak ada perubahan pada `communication/engine.js` atau validator.

## Berkas yang diubah
- `data/communication/drills.json`

## Batas pengujian
Pemeriksaan statis dan simulasi pencocokan dengan aturan normalisasi yang dibaca dari engine. Bukan uji browser atau uji interaksi langsung pada aplikasi.

## Catatan untuk tahap berikutnya
Latihan dialog dan drill masih menggunakan dua struktur konfigurasi berbeda. Audit berikutnya sebaiknya menilai apakah sumber variasi jawaban dapat dikelola tanpa duplikasi manual, tetapi jangan mengubah arsitektur sebelum dampak kompatibilitas dan offline-nya dipastikan.
