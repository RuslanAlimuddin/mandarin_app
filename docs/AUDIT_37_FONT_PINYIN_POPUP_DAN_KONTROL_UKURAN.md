# AUDIT 37 — Font Pinyin, Popup Arti, dan Kontrol Ukuran Latihan

Tanggal: 11 Desember 2026  
Branch: `audit-pengembangan`  
Status: IMPLEMENTASI AUDIT 37 SELESAI — MENUNGGU UJI MANUAL PENGGUNA

## Dasar hasil uji pengguna

Pengguna menyatakan pengaturan ukuran Kecil/Normal/Besar telah bekerja pada Beranda, Mulai Berlatih, Bacaan biasa, dan gelembung Percakapan. Ukuran tetap tersimpan setelah reload. Pinyin tidak bertabrakan dengan Hanzi, tetapi jenis font Pinyin ikut berubah ketika font Hanzi global diubah.

## Temuan dan perubahan

| Area | Temuan | Perubahan | Status |
|---|---|---|---|
| Pinyin Bacaan | `.gr-word` menerima font Hanzi global; teks Pinyin di dalamnya mewarisi font tersebut | `.gr-word-py` diberi font UI/system secara eksplisit agar independen dari pilihan font Hanzi | Diimplementasikan |
| Popup arti pada latihan | Popup hanya bisa ditutup lewat tombol Tutup atau klik area panelnya | Klik di luar popup menutupnya; tombol Escape menutup dan mengembalikan fokus ke Hanzi pemicu | Diimplementasikan |
| Ukuran Hanzi latihan | Toolbar lokal memiliki tombol −, tombol +, dan dropdown 24–64 px yang tumpang tindih dengan pengaturan global Kecil/Normal/Besar | Kontrol ukuran lokal dihapus. Ukuran dasar latihan dipertahankan 32 px dan mengikuti skala global 0,9 / 1,0 / 1,1 | Diimplementasikan |
| Font Hanzi latihan | Pemilih font lokal menduplikasi pengaturan global | Toolbar dan skrip font lokal dihapus; seluruh Hanzi latihan memakai variabel font global `--hanzi-font-family` | Diimplementasikan |

## Catatan kompatibilitas data

- Key global `mandarin_hanzi_scale_v1` tetap menjadi sumber ukuran.
- Key lama `mandarin_hanzi_size_v1` tidak dihapus dari localStorage; nilainya hanya tidak lagi dipakai oleh kontrol ukuran lokal yang telah dihapus.
- Preferensi font `mandarin_hanzi_font_v1` tetap menjadi satu-satunya sumber pengaturan jenis font, melalui gear Beranda.
- Ukuran Kecil/Normal/Besar kini menggunakan skala 0,8 / 1,0 / 1,25 agar perbedaan visual lebih tegas.
- Tidak ada materi, progres latihan, data kamus, atau fitur belajar yang dihapus.

## Matriks pengujian manual setelah sinkronisasi

| No. | Pengujian | Hasil yang diharapkan |
|---:|---|---|
| 1 | Bacaan: ubah font Hanzi global ke Serif/Kai/Brush, lalu aktifkan Pinyin | Bentuk Hanzi berubah; bentuk font Pinyin tetap konsisten |
| 2 | Bacaan: ubah ukuran global Kecil/Normal/Besar dengan Pinyin aktif | Ukuran Hanzi mengikuti pilihan; Pinyin tetap terbaca dan tidak bertabrakan |
| 3 | Mulai Berlatih: buka materi lalu klik Hanzi | Popup arti muncul |
| 4 | Saat popup terbuka, klik area kosong di luar popup | Popup tertutup |
| 5 | Buka popup lagi lalu tekan Escape | Popup tertutup dan fokus kembali ke Hanzi pemicu |
| 6 | Mulai Berlatih: periksa toolbar | Tidak ada kontrol ukuran maupun kontrol jenis font lokal; jenis dan ukuran Hanzi mengikuti gear Beranda |
| 7 | Ubah ukuran di Pengaturan Beranda lalu buka Mulai Berlatih | Kecil (80%), Normal (100%), dan Besar (125%) tampak berbeda jelas dan berlaku pada Hanzi latihan |
| 8 | Ubah jenis font di gear Beranda lalu buka Mulai Berlatih | Font Hanzi latihan mengikuti pengaturan global tanpa toolbar lokal |
| 9 | Pilih Normal lalu reload | Ukuran kembali ke ukuran dasar sebelum skala, tanpa konflik preferensi lama |

## Batas verifikasi

Perubahan telah diperiksa pada source branch. Belum ada klaim pengujian browser otomatis atau visual oleh asisten. Pemeriksaan tampilan dan interaksi akhir memerlukan uji manual pengguna setelah `git pull`.
