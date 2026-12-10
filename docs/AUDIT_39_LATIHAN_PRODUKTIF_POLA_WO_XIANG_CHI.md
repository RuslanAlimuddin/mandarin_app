# Audit 39 — Latihan Produktif untuk Pola 我想吃

Tanggal: 2026-12-10  
Branch: `audit-pengembangan`

## Perubahan

Latihan `d_want_2` pada `data/communication/drills.json` diubah dari soal terjemahan satu jawaban menjadi pertanyaan:

- Hanzi: `你想吃什么？`
- Pinyin: `Nǐ xiǎng chī shénme?`
- Arti: “Kamu ingin makan apa?”
- Pola jawaban: `我想吃 + makanan`

Jawaban contoh tetap `我想吃米饭`, tetapi bukan lagi satu-satunya jawaban yang dapat diterima.

Validator menggunakan kategori semantik yang sudah ada:
- `food_not_drink`: 米饭, 面包, 苹果, 包子, 肉.
- `drink_ready_to_consume`: minuman, ditolak untuk slot makanan.
- `ambiguous_food_drink`: 汤 dan 粥, perlu peninjauan.
- Istilah yang belum dikenal: `needs_review`.

Tidak ada kategori atau kosakata baru yang ditambahkan. Daftar kategori yang ada dipakai ulang; cakupan jawaban sengaja tidak diperluas dengan tebakan POS atau tema.

## Pengujian regresi logika validator

Menjalankan validator JavaScript dengan matriks kasus berikut:

| Input | Hasil yang diharapkan | Hasil |
|---|---|---|
| 我想吃米饭 | correct | correct |
| 我想吃苹果 | correct | correct |
| 我想吃咖啡 | incorrect | incorrect |
| 我想吃汤 | needs_review | needs_review |
| 我想吃披萨 | needs_review | needs_review |
| 我想喝米饭 | incorrect | incorrect |
| 我想吃 | incorrect | incorrect |

Hasil: 7/7 kasus sesuai harapan.

Pengujian ini menguji logika validator dan kategori dengan contoh representatif. Ini bukan uji browser atau pengujian seluruh aplikasi.

## Batasan yang dipertahankan

- Validator hanya menerima satu objek Hanzi yang cocok persis dengan istilah atau alias terkurasi.
- Ia belum mendukung variasi sintaksis seperti `我想吃一点儿米饭`, kuantitas, pengubah, atau gabungan beberapa makanan.
- `needs_review` bukan jawaban benar; kosakata baru harus ditinjau sebelum dimasukkan ke kategori.
- Latihan ini tidak mengubah kriteria kelulusan tahap, progres lama, maupun percakapan yang sudah ada.

## File dan commit

- Diubah: `data/communication/drills.json`
- Ditambahkan: `docs/AUDIT_39_LATIHAN_PRODUKTIF_POLA_WO_XIANG_CHI.md`
- Tidak diubah: `communication/engine.js`, `communication/validator.js`, `semantic_categories.json`, dan branch `main`.

## Langkah berikutnya

Audit berikutnya sebaiknya menguji produktivitas pola kuantitas `我要 + angka + satuan`. Jangan menerima angka atau satuan bebas sebelum aturan bilangan, classifier, dan konsekuensi harga pada dialog belanja bisa divalidasi bersama.
