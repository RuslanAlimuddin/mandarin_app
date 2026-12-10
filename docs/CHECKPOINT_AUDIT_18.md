# Checkpoint Audit 18 — Konsistensi dialog minuman dan integrasi latihan belanja

Tanggal: 2026-12-10
Branch kerja: `audit-pengembangan`
Branch acuan: `main` (read-only)
Basis awal: `afa31c0c62d8eb9c2120e21d1df36705629987d5`
Commit akhir: `3bc884614ed9b88a90a88e2faf514c027d94b497`

## 1. Batas perubahan

- Semua perubahan hanya dilakukan pada `audit-pengembangan`.
- `main` tidak diubah dan tidak di-merge.
- `pilar_3.json` tidak diperiksa atau digunakan.
- Fitur fondasi lama tetap dipertahankan.

## 2. Perubahan yang dilakukan

### Percakapan minuman
- Giliran pembuka `c_order_drink` kini hanya menyapa (`你好！`) dan menerima balasan sapaan.
- Pertanyaan `你想喝什么？` hanya muncul satu kali.
- Jawaban dialog kini konsisten dengan lima contoh produktif di drill: air, teh, kopi, susu, dan jus.
- Tidak menambahkan `蜂蜜` sebagai minuman. Bahan minuman tetap perlu dibedakan dari minuman siap konsumsi.

### Q&A belanja
Menambahkan tiga drill:
- `d_price_1`: menyebut/menjawab harga per 斤.
- `d_quantity_1`: menyatakan jumlah dengan 一斤/两斤/三斤.
- `d_bargain_1`: meminta potongan harga secara sopan.

### Integrasi pola dan kurikulum
- `p_price` terhubung ke `d_price_1`.
- `p_quantity` terhubung ke `d_quantity_1`.
- `p_bargain` terhubung ke `d_bargain_1`.
- Menambahkan tahap `starter_03`, setelah `starter_02`, yang mengintegrasikan empat chunks belanja, tiga pola, tiga drill, dan skenario `c_shop_fruit`.
- Tahap pemula pertama tidak diubah untuk memaksakan materi belanja terlalu dini.

## 3. Pemeriksaan yang dijalankan

Pemeriksaan struktur pascaperubahan melalui pembacaan ulang file GitHub:

| Pemeriksaan | Hasil |
|---|---|
| Sapaan dan pertanyaan minuman tidak berulang | PASS |
| Lima jawaban minuman tersedia di dialog | PASS |
| Tiga drill belanja tersedia | PASS |
| Tiga pola terhubung ke drill masing-masing | PASS |
| Tahap belanja terhubung ke dialog dan tiga drill | PASS |
| Referensi ID pola/kurikulum tidak putus | PASS |

Tidak ada referensi ID yang hilang pada pemeriksaan tersebut.

## 4. Batas pengujian

- Ini adalah validasi struktur data, bukan pengujian browser end-to-end.
- Status CI commit terakhir belum melaporkan pemeriksaan apa pun (`statuses: []`).
- Belum diuji pada perangkat/browser offline.
- Validator dinamis berbasis POS + kategori semantik terkurasi belum diterapkan. POS dan tema kamus tidak boleh dipakai sendirian untuk mengesahkan slot semantik.
- Perlu audit bahasa Mandarin lanjutan, terutama kewajaran variasi jawaban dan kesinambungan respons penjual setelah tawar-menawar.

## 5. Langkah berikutnya

1. Rancang skema kategori semantik produktif yang terpisah dari POS dan tema mentah; mulai dari minuman siap konsumsi, bahan minuman, makanan, dan item ambigu.
2. Rancang validator bertingkat: normalisasi aman, jawaban eksplisit, pola/slot, kategori semantik terkurasi, lalu status `needs_review` bila bukti belum cukup.
3. Tambahkan tes otomatis untuk jawaban benar, variasi wajar, jawaban di luar kategori, salah struktur, dan jawaban yang belum dikenal.
4. Setelah itu audit dialog belanja dari sisi bahasa dan jalankan uji browser/ponsel/offline.

## 6. Perlindungan branch

Semua perubahan selanjutnya tetap hanya pada `audit-pengembangan`. Branch `main` tetap read-only dan tidak boleh di-merge tanpa instruksi eksplisit pengguna.
