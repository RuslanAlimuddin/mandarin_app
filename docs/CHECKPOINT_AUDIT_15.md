# Checkpoint Audit 15 — Skenario belanja dan petunjuk bertahap

Tanggal: 2026-12-09  
Branch: `audit-pengembangan`  
Basis: Checkpoint Audit 14

## Sasaran
Memperluas latihan percakapan ke situasi belanja sehari-hari dan memperkenalkan bantuan bertahap agar pelajar tidak langsung bergantung pada contoh jawaban lengkap.

## Perubahan
1. `communication/engine.js`
   - Input percakapan mendukung properti `hints` berupa beberapa petunjuk berurutan.
   - Tombol `Petunjuk bertahap` menampilkan petunjuk pertama, kedua, lalu ketiga; setelah mencapai petunjuk terakhir, tombol tetap menampilkan petunjuk terakhir.
   - Kontrak lama `hint` tunggal tetap didukung sebagai fallback untuk percakapan yang belum memakai `hints`.
   - Tidak ada perubahan pada penyimpanan progres; tetap menggunakan `mandarin_communication_progress_v1`.

2. `data/communication/conversations.json`
   - Menambahkan skenario `c_shop_fruit` — Membeli buah di toko.
   - Empat giliran lawan bicara, tiga giliran jawaban ketik:
     1. Menyapa.
     2. Menyatakan ingin membeli apel sekaligus menanyakan harga per 斤.
     3. Menentukan jumlah (satu atau dua 斤), dengan total harga yang sesuai.
     4. Memilih pembayaran melalui ponsel atau tunai.
   - Respons penjual disimpan sebagai follow-up yang sesuai dengan jawaban.
   - Satu 斤 di Tiongkok daratan adalah 500 gram; harga contoh latihan adalah 10 yuan per 斤. Ini konteks latihan, bukan informasi harga pasar nyata.

3. `data/communication/chunks.json`
   - Menambahkan ungkapan membeli apel, menanyakan harga, dan menyebut jumlah.

4. `data/communication/patterns.json`
   - Menambahkan pola menanyakan harga (`多少钱`) dan menyebut jumlah (`我要 + jumlah + satuan`).

## Validasi otomatis
18 pemeriksaan terisolasi lulus:
- Sintaks JavaScript engine.
- Parse ketiga JSON data.
- Skenario belanja ada dan memiliki empat giliran.
- Pertanyaan harga dan variasi ungkapan pembelian dikenali.
- Jawaban satu/dua 斤 dikenali.
- Pembayaran ponsel dan tunai dikenali.
- Jumlah yang tidak terdaftar dan input kosong ditolak.
- Semua tiga giliran input memiliki tiga petunjuk bertahap.
- Semua jawaban bercabang memiliki follow-up Hanzi, pinyin, dan arti.
- Semua referensi chunk/pola valid dan ID baru tidak duplikat.

## Batasan dan pengujian
- Pemeriksaan ini menguji sintaks, struktur data, referensi, dan kontrak pencocokan jawaban; belum merupakan pengujian browser end-to-end.
- Browser/perangkat nyata, layout ponsel, TTS, penyimpanan progres, dan pemuatan offline masih perlu diuji.
- Variasi jawaban yang diterima tetap berupa daftar eksplisit; bukan penilaian semantik AI.
- Tidak ada layanan online atau pengenal suara yang ditambahkan.
- CI GitHub Actions belum dikonfirmasi berjalan pada checkpoint ini; jangan menyamakan pemeriksaan lokal terisolasi dengan CI.

## Perlindungan branch
- Semua perubahan hanya pada `audit-pengembangan`.
- Branch `main` tidak diubah atau digabung.
- SHA `main` harus diperiksa kembali setelah checkpoint disimpan.

## Langkah lanjutan
1. Tambahkan latihan Tanya-Jawab singkat yang melatih ungkapan harga, jumlah, dan pembayaran agar materi baru tidak hanya muncul dalam satu dialog.
2. Rancang pengulangan terarah berdasarkan kesalahan tanpa membuat penyimpanan progres kedua.
3. Audit kurikulum supaya skenario baru bisa menjadi tahap lanjutan setelah dasar, bukan mengganggu progres tahap yang sudah berjalan.
4. Lakukan pengujian browser end-to-end dan uji pada layar ponsel.
