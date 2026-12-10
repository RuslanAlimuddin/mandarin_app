# Audit POS dan indeks semantik kamus

Tanggal: 2026-12-10
Branch pemeriksaan: `audit-pengembangan`

## Ringkasan keputusan

Kamus aplikasi memang memiliki metadata kelas kata (POS) yang dapat dimanfaatkan sebagai **filter gramatikal awal** untuk validasi jawaban percakapan. Namun POS tidak cukup untuk menentukan kategori makna seperti minuman siap konsumsi. Jangan mengganti kategori semantik percakapan dengan aturan POS saja.

## Sumber yang diperiksa

1. `data/app_words.json` — SHA `c563b78b784f768bd8ae414090d6ff5c0e9be867`, 11.983 entri.
2. `data/cidict_semantic_index.json` — SHA `ddaf31faef8c9235623e050f00b24a2836c17ce0`, 122.342 entri.
3. `data/cidict_index.json` — file di branch merupakan pointer Git LFS, bukan JSON yang bisa dibaca langsung. Salinan terkompresi `data/cidict_index.json.gz` tersedia.
4. `data/dictionary.txt` — berisi data karakter, komponen, radikal, dekomposisi, dan etimologi; bukan indeks POS kata.

## Temuan POS pada app_words.json

- Total entri: **11.983**.
- Entri dengan array `pos` terisi: **11.733 (97,91%)**.
- Entri tanpa POS terisi: **250 (2,09%)**.
- Tag yang sering muncul antara lain `n` (kata benda), `v` (kata kerja), `a` (kata sifat), `vn` (kata kerja-benda), `d` (kata keterangan), dan `q` (kata ukuran).
- Contoh struktur: `pos` berisi kode seperti `n`; `pos_id` kadang berisi label Indonesia seperti `kata benda`, tetapi juga masih memuat kode mentah yang belum diterjemahkan. Jadi `pos_id` belum sepenuhnya konsisten sebagai label tampilan.

## Sampel istilah untuk slot minuman

| Istilah | POS pada app_words | Makna yang terlihat | Implikasi |
|---|---|---|---|
| 水 | n | air; juga beberapa makna lain | Kata benda saja belum cukup menentukan konteks. |
| 茶 | n, g | teh; tanaman teh; penanda klasifikasi | Ada lebih dari satu fungsi/makna. |
| 咖啡 | n | kopi | Kandidat minuman, tetapi perlu kategori semantik. |
| 牛奶 | n | susu sapi | Kandidat minuman siap konsumsi. |
| 果汁 | n | jus buah | Kandidat minuman siap konsumsi. |
| 豆浆 | n | susu kedelai | Ada di app_words, tetapi tidak ditemukan sebagai entri pada CIDICT semantic index yang diperiksa. |
| 蜂蜜水 | tidak ditemukan | — | Tidak boleh dianggap tervalidasi oleh kamus ini. |
| 奶茶 | n | teh susu | Kandidat minuman siap konsumsi. |
| 蜂蜜 | n | madu | Bahan, bukan otomatis minuman. |
| 汤 | n | sup/air rebusan | Kata benda, tetapi bukan otomatis minuman pada konteks pemesanan minuman ini. |
| 可乐 | n, nz, a | makna mencakup cola selain makna lain | Multi-makna; perlu keputusan kategori berdasarkan makna, bukan POS saja. |

## Temuan CIDICT semantic index

- Memuat 122.342 entri dan 196.436 makna.
- Setiap makna memiliki bidang `id`, `idn`, `context`, dan `examples`.
- Seluruh 196.436 makna yang diperiksa memiliki `context: "unknown"`; seluruh daftar contoh kosong.
- Tidak ditemukan bidang POS atau label kategori semantik pada struktur indeks ini.
- Karena konteksnya masih `unknown`, indeks ini tidak aman dijadikan sumber tunggal untuk menyimpulkan bahwa suatu kata termasuk minuman, makanan, bahan, atau benda lain.

## Rekomendasi teknis

1. Gunakan `app_words.pos` hanya untuk memeriksa apakah bentuk jawaban secara gramatikal masuk akal pada slot tertentu (misalnya slot objek nominal).
2. Pertahankan `semantic_categories.json` sebagai daftar makna/kategori yang dikurasi untuk tiap konteks percakapan.
3. Bangun pemetaan semantik bertahap: istilah → kategori → status kepastian → sumber/arti yang mendukung. Satu kata dapat memiliki beberapa makna atau kategori, sehingga konflik harus menghasilkan `needs_review`.
4. Jangan otomatis memasukkan semua kata ber-POS `n` ke kategori minuman. Contoh 蜂蜜 dan 汤 menunjukkan mengapa aturan itu keliru.
5. Untuk kata baru seperti 可乐, periksa arti spesifik yang relevan dan konteksnya; jangan menyamakan semua entri POS-nya sebagai satu makna.
6. Jangan mengubah data kamus sumber atau menerima jawaban baru di engine sebelum pemetaan dan respons lanjutan yang aman tersedia.

## Batas audit

- Pemeriksaan struktur dan statistik dilakukan dengan mem-parsing isi lengkap `app_words.json` dan `cidict_semantic_index.json` dari branch kerja.
- Ini merupakan audit metadata, bukan validasi linguistik menyeluruh atas 11.983 entri.
- Belum ada perubahan pada kamus sumber, indeks semantik, atau aturan validator percakapan.
- Branch `main` tidak disentuh.
