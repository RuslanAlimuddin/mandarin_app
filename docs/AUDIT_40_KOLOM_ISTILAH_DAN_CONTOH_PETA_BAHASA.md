# Audit 40 — Ukuran Hanzi Kolom Istilah dan Contoh Peta Bahasa

Tanggal: 11 Desember 2026  
Branch: `audit-pengembangan`  
Status: implementasi dan pemeriksaan statis selesai; menunggu uji visual pengguna.

## Temuan

Setelah Audit 39 diuji pengguna, skala Hanzi pada Peta Bahasa sudah berfungsi, tetapi Hanzi di kolom tabel Istilah dan Contoh belum berubah mengikuti pengaturan global.

## Perbaikan

File `peta-bahasa.html` diperbarui:
1. Menambahkan `wrapTableHanzi()` untuk membungkus rentang karakter Hanzi dalam sel tabel.
2. Menerapkan pembungkus pada judul kolom dan isi setiap sel tabel.
3. Menambahkan kelas `.table-hanzi` dengan `font-size: calc(0.78rem * var(--hanzi-size-scale, 1))`.
4. Teks Latin dalam sel tabel tetap mengikuti ukuran dasar tabel; hanya rentang Hanzi yang mengikuti skala global.
5. Aturan Hanzi pada blok contoh pelajaran yang sudah berfungsi tetap dipertahankan.

## Pemeriksaan statis

- Fungsi tokenizer tersedia.
- Rentang Unicode Hanzi menggunakan escape Unicode yang benar.
- Renderer judul kolom memanggil tokenizer.
- Renderer isi sel memanggil tokenizer.
- Kelas Hanzi tabel memakai `--hanzi-size-scale`.
- Aturan contoh pelajaran sebelumnya tetap ada.

## Batas verifikasi

Pemeriksaan statis lulus. Belum ada klaim hasil visual browser. Pengujian pengguna diperlukan untuk memastikan kolom Istilah dan Contoh terlihat proporsional pada Normal, Besar, dan Lebih besar, tanpa merusak layout tabel.

## File yang diubah

- `peta-bahasa.html`
- `docs/AUDIT_40_KOLOM_ISTILAH_DAN_CONTOH_PETA_BAHASA.md`

Branch `main` tidak disentuh.
