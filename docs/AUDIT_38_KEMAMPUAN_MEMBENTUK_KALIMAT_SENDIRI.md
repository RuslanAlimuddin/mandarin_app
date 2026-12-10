# Audit 38 — Kemampuan Membentuk Kalimat Sendiri

Tanggal: 2026-12-10  
Branch: `audit-pengembangan`

## Tujuan

Mengukur latihan mana yang benar-benar memungkinkan pengguna menghasilkan kalimat sendiri, bukan hanya mengulang daftar jawaban yang sudah ditentukan. Audit ini tidak memperlonggar penerimaan jawaban tanpa dasar linguistik.

## Klasifikasi hasil

### A. Produktif dengan validasi semantik terkurasi

- `d_want_1`: pengguna menyusun `我想喝 + minuman`. Validator memeriksa prefix, format Hanzi, dan kategori `drink_ready_to_consume`. Istilah yang belum dikenal masuk tinjauan; kategori salah ditolak.
- Giliran memesan minuman pada `c_order_drink`: menggunakan pola slot semantik yang sama, dengan kategori minuman terkurasi.

Ini merupakan contoh paling kuat dari latihan produktif saat ini. Cakupan kosakata tetap dibatasi oleh daftar kategori yang sudah ditinjau.

### B. Produktif secara struktur, tetapi belum tervalidasi maknanya

- `d_name_1`: menerima awalan `我叫` atau `我的名字叫` dan suffix 1–8 karakter Hanzi/Latin. Validator tidak memastikan bahwa suffix adalah nama orang. Jadi ini memvalidasi bentuk, bukan kebenaran semantik.
- Perlu dipahami bahwa penerimaan `我叫苹果` secara format tidak membuktikan bahwa jawaban itu cocok sebagai jawaban nama seseorang.

### C. Jawaban bervariasi tetapi masih berupa daftar tertutup

- `d_greet_1`: pilihan sapaan yang didaftarkan.
- `d_price_1`: beberapa bentuk jawaban harga yang eksplisit.
- `d_quantity_1`: jumlah terbatas pada satu, dua, atau tiga 斤.
- `d_bargain_1`: beberapa kalimat tawar-menawar yang didaftarkan.
- `c_shop_fruit`: jawaban pembelian apel, kuantitas, negosiasi, konfirmasi, dan pembayaran memakai daftar jawaban serta variasi yang dikurasi.
- Giliran gula di `c_order_drink`: respons ya/tidak memakai daftar bentuk eksplisit.

Daftar tertutup memberi kontrol yang baik atas tindak lanjut dialog, tetapi belum mengakomodasi semua variasi kalimat yang benar.

### D. Latihan satu jawaban atau pengisian terbatas

- `d_name_2`: mengisi kata 叫.
- `d_want_2`: contoh makan nasi, masih berupa jawaban kanonis.
- `d_where_1`: dua jawaban lokasi yang telah didaftarkan.
- `d_country_1`: jawaban identitas dengan negara Indonesia.
- `d_help_1`: jawaban singkat yang telah ditentukan.

Latihan ini berguna untuk tahap pemula, tetapi belum menjadi latihan produksi kalimat terbuka.

## Temuan teknis penting

1. `evaluateAnswer()` memeriksa daftar jawaban lebih dahulu, lalu aturan prefix, kemudian slot semantik.
2. Validasi prefix untuk nama hanya membatasi karakter dan panjang suffix. Ia tidak memeriksa kamus nama atau kategori orang.
3. Slot minuman adalah implementasi paling matang karena menggunakan kategori terkurasi dan status `needs_review` untuk istilah yang belum dikenal.
4. Respons percakapan yang memiliki tindak lanjut spesifik membutuhkan pemetaan jawaban yang jelas. Menerima jawaban baru tanpa menentukan tindak lanjut yang cocok dapat membuat dialog tidak konsisten.
5. POS atau label tema saja tidak cukup untuk memutuskan apakah suatu kalimat cocok secara pragmatik. Validasi harus mempertimbangkan fungsi kata dan konteks kalimat.

## Keputusan audit

Tidak ada perubahan kode atau data pada audit ini. Memperluas jawaban bebas tanpa data kategori dan aturan konteks yang memadai berisiko menerima kalimat yang tidak alami, salah makna, atau membuat tindak lanjut dialog keliru.

## Prioritas pengembangan berikutnya

1. Perbaiki validasi nama agar jelas membedakan pemeriksaan bentuk dari pemeriksaan makna. Jika belum ada sumber nama yang layak, tampilkan batasan itu secara jujur dan jangan mengklaim validasi semantik.
2. Rancang slot produktif untuk makanan pada pola `我想吃 + makanan`, dengan kategori terkurasi terpisah dari minuman.
3. Perluas pola kuantitas/harga hanya setelah aturan angka, satuan, dan konsistensi nilai pada tindak lanjut ditentukan.
4. Untuk percakapan, pertimbangkan respons baru yang bisa diterima tanpa follow-up spesifik, atau gunakan tindak lanjut netral yang tidak mengasumsikan pilihan pengguna.

## Pemeriksaan

- Membaca definisi seluruh 8 pola dan 11 drill aktif.
- Meninjau alur `evaluateAnswer()`, `findAcceptedAnswer()`, dan `evaluateSemanticSlot()`.
- Tidak menjalankan browser atau uji pengguna.
- Tidak mengubah file aplikasi maupun data.
- `main` tidak diubah.

## File

- Dokumentasi: `docs/AUDIT_38_KEMAMPUAN_MEMBENTUK_KALIMAT_SENDIRI.md`
