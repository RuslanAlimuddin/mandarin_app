# Audit 40 — Ukuran Hanzi Kolom Istilah dan Contoh Peta Bahasa

Tanggal: 11 Desember 2026  
Branch: `audit-pengembangan`  
Status: LULUS — implementasi, pemeriksaan statis, dan uji visual pengguna selesai.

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

## Hasil uji visual pengguna

Pengguna telah menguji tabel Peta Bahasa pada kolom Istilah dan Contoh dan melaporkan hasil memuaskan. Dengan demikian, perubahan dinyatakan lulus untuk kebutuhan visual yang diuji.

Catatan batas: hasil ini merupakan uji manual pengguna pada perangkatnya; belum berarti semua ukuran layar atau seluruh kombinasi konten telah diuji otomatis.

## File yang diubah

- `peta-bahasa.html`
- `docs/AUDIT_40_KOLOM_ISTILAH_DAN_CONTOH_PETA_BAHASA.md`

Branch `main` tidak disentuh.
