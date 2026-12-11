# Audit 35 — Aksesibilitas keyboard dan konsistensi header

Tanggal: 2026-12-11  
Branch kerja: `audit-pengembangan`  
Branch `main`: tidak diubah.

## Ruang lingkup

Melanjutkan Audit 34 setelah pengguna menyatakan enam skenario navigasi utama lulus. Tahap ini memeriksa fondasi akses keyboard dan hubungan header global dengan pusat latihan.

## Temuan kode

| Area | Temuan | Penilaian |
|---|---|---|
| Dropdown Games/Pelajaran | Dibangun dengan elemen native `<details>` dan `<summary>` | Fondasi baik; browser menyediakan perilaku buka/tutup native dan dukungan keyboard |
| Urutan tautan | Tautan dropdown berupa anchor HTML biasa | Dapat dijangkau melalui urutan Tab |
| Indikator fokus | Gaya bersama sebelumnya belum menetapkan indikator `:focus-visible` khusus navbar | Perlu diperbaiki |
| Header latihan | `latihan.html` menggunakan header dan navigasi mode latihan khusus | Dipertahankan agar tab komunikasi tidak hilang/terduplikasi |
| Struktur navbar | Markup navbar global masih ditulis berulang di tiap halaman | Utang pemeliharaan; belum perlu refactor pada tahap aksesibilitas ini |

## Perubahan yang diterapkan

Pada `shared/style.css` ditambahkan indikator fokus keyboard yang terlihat untuk tautan, tombol, summary dropdown, dan kontrol formulir. Navigasi global diberi aturan fokus khusus agar indikator tetap jelas di atas panel dropdown.

Tidak ditambahkan JavaScript untuk menggantikan perilaku native `details/summary`. Pendekatan ini lebih ringan dan sesuai untuk aplikasi offline.

## Batas klaim

- Kode CSS telah diperbarui pada branch kerja.
- Belum ada klaim bahwa uji keyboard langsung di browser telah lulus.
- Pengujian pengguna pada Audit 34 mencakup enam skenario klik/tampilan yang dilaporkan lulus; pengujian keyboard adalah skenario baru.
- Perilaku Escape untuk menutup dropdown tidak dijadikan persyaratan karena implementasi saat ini mengandalkan kontrol native browser dan belum ditambahkan handler khusus.

## Matriks pengujian manual berikutnya

| No. | Langkah | Kriteria lulus |
|---:|---|---|
| 1 | Muat Beranda, tekan Tab berulang sampai fokus berada pada Games | Fokus terlihat jelas pada pemicu Games |
| 2 | Tekan Enter atau Space pada Games | Dropdown terbuka tanpa perlu mouse |
| 3 | Tekan Tab beberapa kali | Fokus berpindah ke tautan di dalam dropdown dan terlihat |
| 4 | Aktifkan tautan dropdown dengan Enter | Halaman tujuan terbuka dengan benar |
| 5 | Ulangi pada Pelajaran | Hasil sama seperti Games |
| 6 | Buka `latihan.html`, navigasikan tombol mode dengan Tab | Fokus terlihat dan tombol mode tetap dapat diaktifkan |

## Status

**Implementasi indikator fokus keyboard: SELESAI pada kode.**  
**Validasi keyboard di browser: MENUNGGU pengujian pengguna.**  
**Header khusus `latihan.html`: DIPERTAHANKAN.**  
**Refactor navbar terpusat: DITUNDA sebagai pekerjaan terpisah.**

## Keputusan desain

Jangan memaksakan seluruh menu Games/Pelajaran ke dalam header `latihan.html` pada tahap ini. Halaman tersebut merupakan ruang latihan dengan navigasi mode tersendiri. Menambahkan seluruh menu global tanpa desain responsif terpadu berisiko membuat header terlalu padat dan mengganggu fokus belajar. Prioritas saat ini adalah memastikan akses keyboard pada navigasi yang sudah ada.
