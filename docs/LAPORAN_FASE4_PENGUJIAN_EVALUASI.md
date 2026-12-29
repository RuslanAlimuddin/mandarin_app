# Laporan Fase 4 — Pengujian dan Evaluasi Mandarin Interaktif

Tanggal: 28–29 Desember 2026
Branch kerja: `fase4-pengujian-evaluasi`
Branch asal: `audit-pengembangan` pada `a08d8153fe1cbc482c3639d31418654cecc7f8ca`

Dokumen ini mencatat hasil aktual Fase 4. Mandarin Interaktif v1 belum
dinyatakan rampung karena alur penuh aplikasi utama dan penggunaan offline
masih perlu dibuktikan.

## Kriteria rampung v1 yang disepakati

- Isi dibekukan pada Tahap 48 kecuali evaluasi menemukan kekurangan kritis.
- Mode inti komunikasi serta listening, speaking, dan writing berfungsi.
- Tes Node dan alur browser dijalankan; kegagalan diperbaiki atau dicatat.
- Progres dan pemulihan sesi bekerja.
- Audio/TTS dan mikrofon memiliki fallback aman.
- PC, Android, dan materi inti offline dapat digunakan.
- Fitur fondasi lama tetap dapat diakses.
- Hasil dan batas pengujian didokumentasikan untuk ditinjau pengguna.
- Tahap 49, penyelesaian budaya, integrasi budaya, target pribadi HSK 5,
  dan penggabungan ke `main` bukan syarat rampung v1.

## Hasil tes Node

Baseline pada checkpoint Tahap 48: 3 dari 16 tes komunikasi lulus dan
13 gagal. Setelah triase, perbaikan bug nyata, dan pembaruan tes usang,
seluruh tes lulus. Tes penerimaan jawaban Tahap 48 kemudian ditambahkan.

Hasil terakhir: **17 dari 17 tes komunikasi lulus**.

Bug nyata yang diperbaiki meliputi ekspor Node pada fruit-pricing, parser
validator untuk penggolong `条`, `斤`, dan `两`, serta duplikat bentuk
jawaban percakapan. Kegagalan lain terutama berasal dari tes rusak atau
tidak lagi mengikuti kode/data Tahap 48.

## Pemeriksaan halaman dan fondasi

Server lokal berhasil melayani `latihan.html`, CSS/JavaScript yang dirujuk,
dan enam JSON komunikasi. Sembilan halaman utama—beranda, latihan, kamus,
flashcard, Word Builder, tata bahasa, Peta Bahasa, bacaan bertingkat, dan
latihan nada—ada, referensi lokal statisnya ditemukan, dan semuanya
dilayani dengan HTTP 200. Pemeriksaan ini belum membuktikan interaksi
JavaScript pada browser nyata.

## Tes perangkat Android dengan versi lite

Versi lite dibuat seminimal mungkin, hanya memuat hal yang dites.

- Tampilan halaman: terbuka dan normal.
- Suara/TTS Mandarin: berhasil diputar.
- Progres lokal: tersimpan dan terbaca kembali.
- Mikrofon melalui file lokal: gagal tanpa permintaan izin karena file
  lokal bukan konteks aman.
- Mikrofon melalui halaman HTTPS: izin diberikan dan suara berhasil
  terekam 141 KB.
- Tombol Dengarkan pada widget lite di chat: tidak bersuara dan kemudian
  tombol widget tidak berfungsi; halaman lite terpisah dipakai sebagai
  wadah tes yang sah.
- Suara tombol Dengarkan pada halaman lite terpisah: terdengar.

### Lite gabungan 9 menu — 29 Desember 2026

Halaman lite terpisah dibuat dengan contoh kecil interaktif dari sembilan
menu untuk membuktikan menu dan fasilitas dasar berfungsi dalam versi
gabungan, terutama menu yang belum dites bersama. Pengguna mengetesnya di
HP Android dan menandai progres **9/9 menu berfungsi**:

1. Beranda — berfungsi.
2. Latihan Komunikasi — berfungsi.
3. Kamus — berfungsi.
4. Flashcard — berfungsi.
5. Word Builder — berfungsi.
6. Tata Bahasa — berfungsi.
7. Peta Bahasa — berfungsi.
8. Bacaan Bertingkat — berfungsi.
9. Latihan Nada — berfungsi.

Batas bukti: lite ini hanya membuktikan menu/fasilitas dasar dengan contoh
kecil. Hasil 9/9 belum membuktikan aplikasi utama dengan seluruh data
aslinya dan belum membuktikan penggunaan offline materi inti.

### Tes offline Tahap 1 Android — 29 Desember 2026

Tes offline materi inti disepakati dua tahap. Pemeriksaan rancangan
menemukan aplikasi utama tidak memakai service worker/PWA; jalur offline
resmi PC adalah `Buka_Mandarin_Offline.bat` (server lokal PowerShell
`127.0.0.1:8765` dan Microsoft Huihui), halaman latihan memuat enam JSON
komunikasi lewat `fetch` sehingga memerlukan server lokal, dan data
goresan hanzi-writer diambil dari CDN sehingga bukan bagian offline.
Materi inti yang diusulkan: latihan komunikasi sampai Tahap 48, kamus,
dan flashcard; mikrofon/pengenalan suara dan data goresan CDN bukan syarat
offline, tetapi fallback-nya tidak boleh memacetkan aplikasi.

Tahap 1: lite gabungan 9 menu diekspor sebagai satu file HTML bersih
tanpa rujukan internet dan dites pengguna di HP Android dalam mode
pesawat. Hasilnya lulus untuk fasilitas offline lite:

- Progres 9/9 menu ditandai berfungsi.
- Suara tombol Dengarkan (TTS Mandarin) terdengar jelas saat offline.
- Penanda progres tetap ada setelah file ditutup dan dibuka lagi.
- Catatan kualitas: bunyi Putar Nada tidak jelas, menurut pengguna mirip
  orang berbicara dalam air. Bunyi itu kontur nada sintetis, bukan suara
  ucapan, sehingga membuktikan fasilitas audio dan interaksi tetapi
  kejelasan belajar nadanya lemah; latihan nada aplikasi utama sebaiknya
  memakai suara ucapan asli.

Batas bukti: Tahap 1 belum membuktikan aplikasi utama dengan data aslinya
offline. Tahap 2 di PC melalui `Buka_Mandarin_Offline.bat` adalah bukti
penentu syarat offline v1.

## Temuan evaluasi Tahap 48

Tes lite awal menunjukkan drill 0/6 dan percakapan 1/6 karena hanya jawaban
persis dari petunjuk yang diterima. Contoh jawaban masuk akal dari luar
petunjuk ditolak. Ini dinilai kekurangan kritis untuk tujuan cepat bercakap.

Perbaikan yang disepakati dan diterapkan:

1. Setiap drill dan giliran percakapan Tahap 48 menerima variasi jawaban
   masuk akal tambahan.
2. Petunjuk dibuat bertingkat sebagai rancangan sementara yang dapat
   direvisi bila kelak ditemukan metode lebih baik:
   - pola kalimat,
   - unsur wajib dan batasan setiap slot,
   - contoh jawaban lengkap.
3. Umpan balik diagnostik menyebut unsur yang sudah ada dan yang kurang.
4. Jawaban sebagian unsur berstatus perlu ditinjau.
5. Jawaban bebas yang memenuhi semua unsur wajib dan berbentuk susunan
   kalimat masuk akal diterima sebagai benar berdasarkan rubrik.
6. Jawaban jelas salah tetap ditolak; tumpukan kata kunci tanpa susunan
   kalimat tidak lolos sebagai benar.

Tes ulang halaman lite oleh pengguna: suara terdengar, petunjuk bertingkat
berfungsi, drill 1/6 benar, percakapan 1/6 benar, 0 perlu ditinjau, dan
0 belum tepat. Catatan pengguna: 1/6 bukan berarti 5 soal salah; sisanya
belum dicoba.

## Commit Fase 4

- `2ad2d501a38a1fdcaebfafe6a51ba0db3f569d8d` — perbaikan validator dan
  tes komunikasi.
- `eda3799124f17d7d157bef97e273df0b757a9b48` — petunjuk bertingkat dan
  rubrik jawaban Tahap 48.

Branch `audit-pengembangan` dan `main` tidak diubah oleh pekerjaan Fase 4
ini.

## Belum terverifikasi

- Alur interaktif Tahap 48 secara penuh pada aplikasi utama di PC/Android.
- Aplikasi utama dengan seluruh data aslinya (lite gabungan 9 menu baru
  membuktikan menu/fasilitas dasar dengan contoh kecil).
- Penggunaan offline materi inti aplikasi utama dengan data aslinya
  (Tahap 1 lite Android lulus; Tahap 2 PC belum dijalankan).
- Pemulihan sesi/progres aplikasi utama pada perangkat nyata.
- Kualitas pedagogis seluruh materi oleh penutur ahli.
- Working tree lokal pengguna di PC.

## Langkah berikutnya

1. Uji offline aplikasi utama dengan versi lite/minimal yang sesuai.
2. Uji alur penuh Tahap 48 pada aplikasi utama.
3. Perbaiki hanya temuan yang terbukti, jalankan ulang tes, dan perbarui
   laporan ini.
4. Setelah kriteria v1 terpenuhi, minta keputusan pengguna sebelum
   penggabungan ke branch lain atau `main`.
