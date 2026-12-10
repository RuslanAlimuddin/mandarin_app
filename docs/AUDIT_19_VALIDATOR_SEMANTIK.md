# Audit 19 — Validator slot semantik untuk latihan komunikasi

Tanggal: 2026-12-10
Branch: `audit-pengembangan`
Tujuan: memperbaiki penilaian jawaban produktif tanpa menganggap POS atau tema mentah sebagai kebenaran semantik.

## 1. Temuan kode sebelum perubahan

`communication/engine.js` sebelumnya:
- mencocokkan jawaban dengan daftar eksplisit;
- mendukung aturan awalan terbatas untuk nama;
- belum memiliki kategori semantik produktif;
- hanya memberi hasil benar/salah pada latihan.

Karena itu, jawaban baru yang wajar seperti `我想喝豆浆` tidak dapat dinilai benar walaupun pola kalimatnya tepat.

## 2. Perubahan

### Data kategori baru
File: `data/communication/semantic_categories.json`

Kategori awal yang dikurasi:
- `drink_ready_to_consume`: 水, 茶, 咖啡, 牛奶, 果汁, 豆浆, 蜂蜜水, 奶茶.
- `drink_base_or_ingredient`: 蜂蜜, 糖, 茶叶, 咖啡粉.
- `food_not_drink`: 米饭, 面包, 苹果, 包子, 肉.
- `ambiguous_food_drink`: 汤, 粥 (perlu tinjauan konteks).

Daftar ini sengaja kecil dan eksplisit. Bukan klaim bahwa semua kosakata minuman telah tercakup.

### Mesin validator
File: `communication/engine.js`
- memuat file kategori semantik saat aplikasi dimulai;
- menambahkan hasil bertingkat: `correct`, `incorrect`, `needs_review`;
- mempertahankan normalisasi NFKC dan pencocokan eksplisit;
- memeriksa awalan pola `我想喝 + objek`;
- menerima objek yang cocok dengan kategori minuman terkurasi;
- menolak bahan minuman dan makanan yang diketahui;
- menandai kata tak dikenal atau ambigu sebagai perlu ditinjau, bukan langsung benar/salah;
- hanya status benar yang menambah progres latihan.

### Drill
File: `data/communication/drills.json`
- `d_want_1` menggunakan validasi slot semantik;
- lima jawaban yang sudah ada tetap menjadi jawaban eksplisit;
- jawaban produktif lain dapat diterima bila objeknya ada pada kategori minuman terkurasi.

## 3. Matriks uji perilaku yang ditetapkan

| Input | Hasil yang diharapkan | Alasan |
|---|---|---|
| 我想喝水 | correct | Jawaban eksplisit dan kategori minuman |
| 我想喝豆浆 | correct | Minuman terkurasi |
| 我想喝蜂蜜水 | correct | Konstruksi minuman terkurasi |
| 我想喝蜂蜜 | incorrect | Bahan, bukan minuman siap minum |
| 我想喝米饭 | incorrect | Makanan, bukan minuman |
| 我想喝汤 | needs_review | Bergantung konteks |
| 我想喝可乐 | needs_review | Belum masuk daftar terkurasi |
| 我喝水想 | incorrect | Struktur tidak sesuai |
| 我想喝 | incorrect | Slot objek kosong |

Matriks ini adalah spesifikasi perilaku berdasarkan logika yang ditambahkan; belum diklaim sebagai hasil uji browser otomatis.

## 4. Batasan dan risiko yang diketahui

- Kategori awal belum komprehensif. Kata seperti 可乐 sengaja menghasilkan `needs_review` sampai dikurasi.
- Pencocokan kategori berbasis istilah/alias eksplisit, belum memahami sinonim bebas atau semua konstruksi majemuk.
- Validator ini baru diterapkan pada drill `d_want_1`, bukan ke semua latihan atau percakapan.
- Belum ada kerangka tes otomatis pada repository.
- Belum diuji pada browser, perangkat ponsel, atau mode offline.
- File CIDICT semantic index tidak dipakai sebagai klasifikasi karena audit sebelumnya menemukan context seluruh definisi masih `unknown` dan examples kosong.

## 5. Pemeriksaan integrasi statis

- Engine memuat `semantic_categories.json` bersama data komunikasi lain.
- Drill `d_want_1` menunjuk kategori `drink_ready_to_consume`.
- Nama kategori pada drill tersedia di file kategori.
- Fungsi drill menggunakan status `needs_review` terpisah dari benar/salah.
- Progres hanya bertambah saat status `correct`.

## 6. Langkah berikutnya

1. Tambahkan kategori produktif untuk makanan, lokasi, orang, alat, dan barang belanja.
2. Audit kosakata/alias dengan bukti definisi dan contoh, bukan tema mentah.
3. Buat tes otomatis untuk validator murni sebelum memperluas pemakaian.
4. Integrasikan validator secara selektif ke percakapan setelah variasi respons lawan bicara dirancang.
5. Uji browser dan offline setelah perubahan UI/engine terkumpul.

Semua perubahan hanya pada `audit-pengembangan`; `main` tetap tidak disentuh.
