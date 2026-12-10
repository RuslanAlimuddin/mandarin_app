# Audit 24 — Pengujian regresi evaluator dan fallback percakapan

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Temuan utama

Pemeriksaan integrasi Audit 23 menemukan celah pada `evaluateAnswer()`: jika jawaban tidak cocok dengan daftar jawaban dan drill bukan tipe `prefix` atau `semantic_slot`, fungsi dapat berakhir tanpa mengembalikan objek hasil. Pemanggil drill kemudian membaca `result.status`, sehingga kondisi tersebut berpotensi menimbulkan error.

## Perubahan

Commit perbaikan: `9ad56ff082d4a9ed42dcedacb106d6f37d9ba569`  
File: `communication/engine.js`

Kini semua jalur `evaluateAnswer()` mengembalikan hasil. Jawaban biasa yang tidak cocok mendapatkan status `incorrect` dan pesan `feedback_incorrect` atau pesan default.

Test baru: `communication/tests/engine-evaluator.test.js`  
Commit awal: `bac6bb64057eb6623166ba33e2e3933db3bbb8a8`  
Perbaikan test: `e8b9fc53d30e1d164cc43b23adbca941ae15c599` dan `21310c22bbc3b9d04457d4922013b98aeed36d8e`

Test baru mengambil fungsi evaluator langsung dari source `engine.js`, lalu menguji:
1. Jawaban eksplisit yang cocok.
2. Pola prefix yang benar.
3. Pola prefix yang salah.
4. Slot semantik yang benar.
5. Kategori semantik yang salah.
6. Istilah yang belum dikenal (`needs_review`).
7. Jawaban biasa yang tidak cocok harus mengembalikan objek `incorrect`.
8. Kontrak bahwa percakapan memakai follow-up netral ketika jawaban semantik baru diterima.

## Hasil verifikasi yang benar-benar dilakukan

- `communication/engine.js`: kompilasi sintaks berhasil dalam JavaScript isolate.
- `communication/tests/engine-evaluator.test.js`: 7 kasus evaluator + 1 pemeriksaan kontrak fallback berhasil dieksekusi dalam JavaScript isolate dengan mock untuk modul Node.
- Test lama `communication/tests/validator.test.js`: 10 kasus berhasil dieksekusi dalam JavaScript isolate.
- Ini **bukan** klaim bahwa Node.js CLI, GitHub Actions, atau browser telah dijalankan. Uji UI end-to-end dan offline masih tertunda.

## Cara menjalankan lokal di root repository

```bash
node communication/tests/validator.test.js
node communication/tests/engine-evaluator.test.js
```

Kedua test mandiri dan tidak memerlukan perubahan data produksi.

## Catatan linguistik

- POS (noun/verb/adjective) tidak cukup untuk menyimpulkan kategori percakapan. Klasifikasi harus berdasarkan makna dan konteks.
- Bahan seperti `蜂蜜` tidak otomatis menjadi minuman; `蜂蜜水` adalah istilah minuman.
- Istilah tidak dikenal tetap `needs_review`; jangan otomatis memasukkannya ke kategori benar.
- Follow-up netral `好的。` hanya menjaga giliran percakapan. Ia tidak mengarang rincian pesanan.

## Langkah berikutnya — Audit 25

1. Uji UI percakapan end-to-end: jawaban eksplisit, fallback semantik, jawaban salah, istilah ambigu, dan tombol giliran berikutnya.
2. Pastikan follow-up eksplisit lama tetap tampil sama.
3. Periksa pemuatan data dan ketergantungan script pada mode offline.
4. Baru setelah alur ini stabil, perluas data kategori semantik dari kandidat kamus yang sudah diverifikasi.

Tidak ada perubahan pada `main` dan tidak ada data produksi kategori semantik yang diperluas.
