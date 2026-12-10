# Audit 47 — Kelayakan Jawaban Produktif dan Slot Semantik

Tanggal: 10 Desember 2026  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Tujuan
Memeriksa apakah pengguna dapat membentuk jawaban Mandarin sendiri, bagaimana kategori kosakata membatasi jawaban, dan apakah latihan dialog serta Tanya-Jawab menerima bentuk jawaban yang konsisten.

## Temuan utama

1. Evaluasi dialog memakai dua jalur:
   - `findAcceptedAnswer`: mencocokkan Hanzi utama dan `accepted_forms`.
   - `semantic_slot`: memvalidasi prefiks, bentuk slot Hanzi, lalu kategori kosakata.
2. Evaluasi Tanya-Jawab memakai jawaban eksplisit, pola prefiks, atau `semantic_slot`. Validator semantik hanya menerima satu istilah Hanzi yang terdaftar pada kategori yang diminta.
3. Istilah yang belum dikenal menghasilkan `needs_review`, istilah berkategori ganda/kontekstual juga perlu ditinjau, dan istilah dari kategori lain ditolak. Ini mencegah tebakan yang belum tervalidasi diterima otomatis.
4. Kategori saat ini masih terbatas pada minuman siap konsumsi, bahan/minuman dasar, makanan bukan minuman, dan istilah makanan/minuman yang perlu tinjauan. Ini belum menjadi validator POS atau kamus semantik umum untuk seluruh percakapan.
5. Ditemukan ketidaksinkronan di `d_want_1`: dialog `c_order_drink` menerima bentuk seperti `我想喝一杯茶` dan `我要一杯茶`, tetapi latihan Tanya-Jawab sebelumnya tidak mencantumkan bentuk dengan satuan gelas/cangkir. Validasi semantik juga tidak dapat menerima bentuk itu karena slot yang diperiksa harus tepat satu istilah Hanzi, bukan frasa dengan 一杯.

## Perubahan

Memperbarui `data/communication/drills.json` pada `d_want_1` dengan 16 variasi eksplisit:
- `我想喝一杯 + minuman`
- `我要一杯 + minuman`

Variasi ditambahkan untuk delapan minuman yang sudah tersedia pada dialog: air, teh, kopi, susu, jus, susu kedelai, air madu, dan teh susu. Validator inti dan daftar kategori tidak diubah.

## Verifikasi statis

- JSON `drills.json`, `conversations.json`, dan `semantic_categories.json` berhasil diparse.
- Seluruh 24 bentuk jawaban pada giliran pemesanan minuman kini diterima oleh evaluator Tanya-Jawab: 8 jawaban inti melalui kategori/daftar eksplisit dan 16 variasi dengan 一杯 melalui daftar eksplisit.
- Tidak ditemukan duplikasi setelah normalisasi pada daftar jawaban eksplisit `d_want_1`.
- Sampel istilah dasar/bahan yang bukan minuman siap konsumsi ditolak; istilah yang tidak dikenal diarahkan ke `needs_review`.
- Pemeriksaan bersifat statis/simulasi logika evaluator. Tidak dilakukan pengujian browser, perangkat, atau audio.

## Batasan dan rekomendasi

- Jawaban produktif belum sepenuhnya terbuka. Kata baru tidak otomatis diterima hanya karena masuk akal secara bahasa; kata tersebut perlu dikurasi pada kategori yang tepat.
- `semantic_slot` saat ini mendukung pola prefiks + satu istilah Hanzi. Pola yang membutuhkan penggolong, kuantitas, kata sifat, atau susunan beberapa slot masih perlu model validasi khusus, bukan memperlonggar pemeriksaan umum.
- Untuk memperluas latihan, tambahkan kategori dan bentuk pola secara bertahap, lalu uji contoh benar, salah kategori, ambigu, dan belum dikenal. Jangan menerima semua kata dari kamus hanya berdasarkan POS tanpa mempertimbangkan konteks kalimat.
- Dialog yang menerima istilah baru melalui validasi semantik memakai balasan netral cadangan bila tidak ada jawaban eksplisit yang cocok. Untuk materi dengan respons lawan bicara yang harus menyesuaikan pilihan pengguna, perlu pemetaan tindak lanjut per kategori/istilah agar balasan tidak terlalu generik.

## Hasil

Perbaikan sinkronisasi dilakukan hanya pada data latihan minuman. Fondasi validasi semantik sudah berguna untuk jawaban produktif terbatas, tetapi belum cukup untuk menganggap semua kosakata kamus dapat dipakai bebas dalam semua pola. Branch `main` tetap tidak disentuh.
