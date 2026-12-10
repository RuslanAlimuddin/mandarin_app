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
