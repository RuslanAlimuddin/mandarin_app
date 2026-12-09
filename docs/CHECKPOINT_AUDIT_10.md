# Checkpoint Audit 10 — Integrasi fondasi dan progres kurikulum

Tanggal: 2026-12-09  
Branch: `audit-pengembangan`

## Tujuan
Meneruskan prototipe komunikasi dari Checkpoint Audit 09. Fokusnya menghubungkan latihan ungkapan ke modul fondasi yang sudah ada, dan memastikan rekomendasi tahap belajar mengikuti progres nyata.

## Audit kontrak modul lama

### Kamus → Flashcard/SRS
- Kamus mendukung deep-link resmi melalui URL hash `#search=...`.
- `kamus/kamus-init.js` memproses hash setelah data kamus selesai dimuat, lalu menjalankan pencarian.
- Tombol `+ Flashcard` pada panel detail menambahkan ID kata terpilih ke SRS pada key `mandarin_srs_v1`.
- Flashcard menggunakan key SRS yang sama. Tidak dibuat penyimpanan SRS kedua.

### Word Builder
- Word Builder menerima handoff `wb_ref_pattern` dan `wb_ref_word`.
- Pola komunikasi (`p_name`, `p_want`, dan lainnya) tidak memakai ID pola Word Builder. Karena itu belum dibuat pemetaan otomatis yang berisiko mengarahkan pelajar ke pola yang salah.
- Koleksi kalimat Word Builder disimpan terpisah pada `mandarin_wb_saved`; ini bukan SRS kosakata.

## Perubahan yang diterapkan
1. Setiap kartu Ungkapan memiliki tautan **Cari di Kamus / simpan ke Flashcard**. Tautan menggunakan hash resmi Kamus dan mengisi pencarian setelah data kamus siap. Pengguna tetap memeriksa hasil dan memilih sendiri apakah akan menambahkannya ke Flashcard.
2. Rekomendasi tahap kurikulum diperbaiki. Sebelumnya UI membaca `progress['stage:'+id]`, tetapi status tahap tidak diturunkan dari hasil drill dan dialog. Kini tahap dihitung dari kriteria di `curriculum.json`: jumlah minimum drill selesai dan status percakapan.
3. Tahap berikutnya diprioritaskan setelah prasyarat sebelumnya selesai. Progres lama dibaca, bukan dihapus atau ditimpa.

## Validasi
- Sintaks JavaScript mesin komunikasi lolos pemeriksaan kompilasi V8.
- Referensi ID drill, percakapan, dan prasyarat kurikulum diperiksa terhadap file JSON terkait; seluruh referensi ditemukan.
- Dukungan hash pencarian Kamus dan key SRS diverifikasi dari kode sumber modul lama.
- Branch kerja diverifikasi; `main` tetap pada SHA awal `3e245d1e9cd4243625f53f536427e872378836d1`.

## Belum diuji
- Browser end-to-end pada PC dan HP.
- Tampilan responsif/touch, TTS, pemuatan offline melalui cara aplikasi dijalankan pengguna, dan persistensi setelah reload pada perangkat nyata.
- Kualitas pencarian untuk semua variasi ungkapan. Pencarian Kamus tetap bergantung pada data kamus yang tersedia.

## Batasan
- Hanya branch `audit-pengembangan` yang diubah; tidak ada merge ke `main`.
- Tidak ada perubahan pada dataset kamus atau skema SRS lama.
- Tidak ada pemetaan otomatis ke Word Builder sebelum kesetaraan pola dibuktikan.
- Tidak ada skrip Python legacy yang dijalankan.
- Tidak ada fitur lama yang dihapus.
