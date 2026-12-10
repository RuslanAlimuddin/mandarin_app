# Audit 48 — Pemanfaatan POS Kamus untuk Slot Semantik

Tanggal: 10 Desember 2026  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Tujuan
Menilai apakah data kamus utama dapat membantu memperluas jawaban produktif pada slot percakapan, terutama slot minuman, tanpa menerima kosakata yang hanya kebetulan berstatus kata benda.

## Temuan data kamus

- `data/app_words.json` berisi 11.983 entri.
- 11.733 entri (sekitar 97,9%) memiliki kolom `pos`; 250 entri tidak memiliki POS.
- POS menggunakan kode kelas kata, misalnya `n` untuk nomina/kata benda, `v` untuk verba/kata kerja, dan `a` untuk adjektiva/kata sifat.
- Satu entri dapat memiliki beberapa POS sekaligus. Jadi POS bukan satu label tunggal yang selalu eksklusif.
- `pos_id` memuat label Indonesia untuk sejumlah kode, tetapi beberapa kode tetap tampil sebagai kode mentah. Untuk logika mesin, gunakan `pos` sebagai kode terstruktur dan jangan mengandalkan teks `pos_id` sebagai label lengkap.
- Sebagian besar entri tidak memiliki tema: 9.619 entri tidak mempunyai nilai `themes`.

## Kualitas tema

Tema `ext_beverage` muncul pada 69 entri, tetapi tidak aman dipakai sebagai daftar minuman secara langsung. Pemeriksaan awal berdasarkan arti Indonesia menemukan 49 entri yang tampak tidak cocok sebagai minuman siap konsumsi, misalnya 面 (wajah/sisi), 食物 (makanan), 蛋糕 (kue), 早餐 (sarapan), dan 菜单 (menu). Ini merupakan penyaringan berbasis glos, bukan penilaian linguistik lengkap terhadap setiap entri.

Sebaliknya, beberapa kata minuman valid tidak memiliki tema `ext_beverage`, misalnya 汽水 (minuman soda) dan 橙汁 (jus jeruk). Maka:
- POS membantu menyaring jenis kata;
- arti kamus membantu mengidentifikasi makna;
- tema hanya petunjuk tambahan;
- keputusan memasukkan istilah ke slot percakapan tetap harus dikurasi berdasarkan konteks dan kelaziman pola kalimat.

## Perubahan terukur

Menambahkan delapan istilah yang diperiksa sebagai nomina dan memiliki arti yang sesuai ke kategori `drink_ready_to_consume` pada `data/communication/semantic_categories.json`:

- `矿泉水` — air mineral
- `汽水` — minuman soda
- `橙汁` — jus jeruk
- `绿茶` — teh hijau
- `红茶` — teh hitam
- `开水` — air matang/mendidih
- `酸奶` — yogurt
- `饮料` — minuman

Daftar kategori sekarang memiliki 16 istilah. Delapan istilah baru berasal dari kamus; istilah `蜂蜜水` yang sudah ada di kategori tidak ditemukan sebagai entri tersendiri di `app_words.json`, sehingga tetap menjadi istilah kurasi materi. Tidak ada perubahan pada validator atau data kamus utama.

Karena `c_order_drink` dan `d_want_1` memakai kategori semantik yang sama, delapan istilah baru dapat diterima pada pola `我想喝 + minuman` melalui jalur validasi semantik. Pada dialog, jawaban yang tidak memiliki pasangan jawaban eksplisit memakai balasan netral cadangan `好的。`; tindak lanjut yang lebih personal per minuman masih merupakan pekerjaan terpisah.

## Verifikasi statis

- `app_words.json`, `semantic_categories.json`, dan `drills.json` berhasil diparse.
- Semua 16 istilah kategori minuman lolos simulasi validator untuk pola `我想喝 + istilah`.
- 15 dari 16 istilah kategori memiliki entri kamus; satu pengecualian adalah `蜂蜜水`.
- Sampel `蜂蜜`, `糖`, dan `苹果` ditolak karena bukan anggota kategori minuman siap konsumsi.
- `汤` dan `粥` tetap berstatus perlu tinjauan karena ambigu.
- `椰子水` yang belum terdaftar menghasilkan `needs_review`, bukan diterima otomatis.
- Tidak ada istilah duplikat pada kategori minuman.
- Ini simulasi statis terhadap logika validator dan data. Tidak dilakukan pengujian browser, perangkat, atau audio.

## Kesimpulan dan batasan

Kamus utama dapat menjadi sumber kandidat yang berguna untuk memperluas kosakata produktif, terutama melalui kombinasi POS dan arti kata. Namun POS saja terlalu luas, dan tema `ext_beverage` saat ini terlalu tercemar untuk dijadikan aturan penerimaan otomatis. Pola yang aman adalah menghasilkan kandidat dari kamus, menilai arti/konteks, lalu memasukkan istilah yang lolos ke kategori semantik terkurasi.

Branch `main` tetap tidak disentuh.
