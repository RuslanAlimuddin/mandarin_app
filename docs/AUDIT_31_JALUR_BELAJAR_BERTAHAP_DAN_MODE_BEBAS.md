# Audit 31 — Jalur belajar bertahap dan mode bebas

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Tujuan
Menghubungkan CTA tahap rekomendasi dengan materi tahap yang benar, tanpa menghilangkan akses global ke seluruh materi.

## Implementasi
- Menambahkan konteks tahap aktif pada state komunikasi.
- CTA beranda membuka tahap rekomendasi dan memulai dari daftar ungkapan tahap itu.
- Ungkapan, pola, Tanya-Jawab, dan daftar percakapan difilter berdasarkan ID yang tercantum pada `curriculum.json`.
- Navigasi menu utama tetap menjadi mode bebas: saat pengguna memilih menu utama, konteks tahap dilepas dan seluruh materi kembali terlihat.
- Navigasi internal mempertahankan konteks tahap, termasuk tombol dari ungkapan ke pola dan dari pola ke drill.
- Pola hanya menawarkan drill yang memang memiliki relasi `pattern_ids`; relasi yang tidak terbukti tidak direkayasa.
- Konten lokasi yang belum masuk kurikulum tetap tersedia dalam mode bebas.
- Fitur fondasi (Kamus, Flashcard, Word Builder, Tata Bahasa, Peta Bahasa, Bacaan, Tone) tetap dipertahankan.
- Ditambahkan tampilan strip konteks tahap yang menyediakan jalan keluar ke mode bebas.

## Keputusan batasan
- `d_help_1` tetap menjadi drill pendukung tahap 2, tetapi tidak dipaksakan terhubung ke pola tertentu.
- Materi lokasi tidak dimasukkan ke tahap yang sudah ada karena belum ada percakapan lokasi yang sesuai di jalur kurikulum.
- Progres dan kriteria penyelesaian tahap tidak diubah.

## Pemeriksaan
- Pemeriksaan sintaks JavaScript menggunakan parser V8 berhasil.
- Anchor perubahan diperiksa sebelum pembaruan file.
- Belum dilakukan uji browser, uji perangkat, atau GitHub Actions pada sesi ini.
