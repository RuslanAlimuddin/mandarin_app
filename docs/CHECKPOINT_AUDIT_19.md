# Checkpoint Audit 19 — Validator slot semantik

Tanggal: 2026-12-10
Commit dasar Audit 18: `b68633d3012b96f96416d6a2619f3b420e492220`
Commit implementasi engine: `5c0702e17609923dadd8136833a5afe9ab6076e1`
Commit drill: `c017613f7602030292c76afe2f0d05e5e936ab21`
Commit kategori: `e7ed545ff0e335fd7cd628642865806756c5103c`
Commit laporan: `e3a5ad81bd101dff9751a13fa2e71c5d1f5a1e0b`

## Repo dan batas kerja
- Repo kerja: `RuslanAlimuddin/mandarin_app`, branch `audit-pengembangan`.
- Repo acuan `main` tetap read-only.
- Tidak ada merge ke main.
- Kamus utama dan indeks CIDICT mentah tidak diubah.

## Perubahan
1. `communication/engine.js` memuat `semantic_categories.json`.
2. Evaluator menghasilkan `correct`, `incorrect`, atau `needs_review`.
3. Validasi slot semantik pertama diterapkan pada drill `d_want_1` untuk pola `我想喝 + objek`.
4. Kategori awal meliputi minuman siap konsumsi, bahan minuman, makanan bukan minuman, dan item ambigu.
5. Progres hanya dicatat untuk status `correct`.
6. Jawaban tak dikenal atau ambigu tidak dipaksa menjadi benar/salah.

## Berkas terkait
- `communication/engine.js`
- `data/communication/drills.json`
- `data/communication/semantic_categories.json`
- `docs/AUDIT_19_VALIDATOR_SEMANTIK.md`

## Matriks perilaku
- `我想喝水`, `我想喝豆浆`, `我想喝蜂蜜水`: correct.
- `我想喝蜂蜜`, `我想喝米饭`: incorrect.
- `我想喝汤`, `我想喝可乐`: needs_review.
- `我喝水想`, `我想喝`: incorrect.

Matriks di atas adalah hasil yang diharapkan dari logika, bukan laporan uji browser otomatis.

## Status pengujian
- Pembacaan ulang file GitHub dan pemeriksaan struktur: dilakukan.
- Pengujian runtime/browser otomatis: belum dilakukan.
- Pengujian perangkat/offline: belum dilakukan.
- Repository tidak memiliki framework tes khusus yang terdeteksi.

## Langkah berikutnya
1. Buat validator murni yang dapat diuji otomatis tanpa DOM.
2. Tambahkan tes kasus positif, negatif, ambigu, dan kata belum dikenal.
3. Kurasi kategori semantik untuk slot lain secara bertahap.
4. Integrasikan hanya setelah lulus tes; jangan menerapkan kategori minuman ke slot berbeda.

Branch `main` tetap tidak disentuh dan tidak boleh di-merge tanpa instruksi eksplisit.


## Addendum — Sinkronisasi pilihan minuman pada percakapan (2026-12-10)

Perubahan lanjutan setelah isi checkpoint utama:
- Commit data: `dbff6c6e67b18bc70d4de981810faff62185857a`.
- File: `data/communication/conversations.json`, skenario `c_order_drink`.
- Menambahkan `我想喝豆浆。` (susu kedelai), `我想喝蜂蜜水。` (air madu), dan `我想喝奶茶。` (teh susu), lengkap dengan pinyin, arti, respons penjual, dan variasi bentuk.

Verifikasi:
- Delapan istilah dalam kategori `drink_ready_to_consume` sekarang seluruhnya tersedia pada dialog.
- Semua delapan jawaban dialog cocok dengan kategori semantik.
- Referensi silang chunks, patterns, drills, dan kurikulum: 0 rusak.
- Validator: minuman valid = correct; `蜂蜜` = incorrect; `汤` = needs_review; `可乐` yang belum terdaftar = needs_review; pola salah = incorrect.
- Pengujian adalah uji logika/data, bukan uji browser end-to-end.

Langkah berikutnya tetap: audit jawaban seluruh percakapan, audit linguistik dialog belanja, lalu buat tes regresi permanen.
