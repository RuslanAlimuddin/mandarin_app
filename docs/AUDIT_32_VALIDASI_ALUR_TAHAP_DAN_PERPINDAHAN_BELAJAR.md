# Audit 32 — Validasi alur tahap dan perpindahan belajar

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`; `main` tidak diubah.

## Hasil validasi data
- Seluruh referensi chunk, pola, drill, percakapan, dan prasyarat tahap ditemukan.
- Tidak ditemukan ID ganda dalam daftar materi per tahap.
- Tidak ditemukan referensi drill yang hilang pada relasi pola.
- Seluruh `expected_user_response_ids` dalam percakapan mengarah ke drill yang tersedia.
- Kriteria minimum drill tidak melebihi jumlah drill pada tahap terkait.

## Validasi rekomendasi tahap
Skenario yang diperiksa:
1. Belum ada progres → starter_01.
2. Drill starter_01 cukup tetapi percakapan belum selesai → tetap starter_01.
3. Starter_01 lengkap → starter_02.
4. Starter_01 dan starter_02 lengkap → starter_03.
5. Semua tahap lengkap → rekomendasi tahap terakhir tetap menjadi fallback internal; tampilan beranda memakai kondisi `allDone` untuk menawarkan latihan bebas.

Semua hasil sesuai ekspektasi.

## Perbaikan alur UI
- Setelah daftar ungkapan pada tahap aktif, tersedia CTA ke pola kalimat.
- Setelah daftar pola pada tahap aktif, tersedia CTA ke Tanya-Jawab.
- Setelah jumlah minimum drill tahap terpenuhi, tersedia CTA ke percakapan.
- CTA ini hanya muncul saat konteks tahap aktif; mode bebas tidak dipaksa mengikuti urutan kurikulum.
- Tombol mode bebas tetap menjadi jalan keluar dari filter tahap.

## Batas pemeriksaan
- Sintaks JavaScript lolos pemeriksaan parser V8.
- Validasi referensi dan skenario rekomendasi dilakukan melalui pemeriksaan terarah atas data repositori.
- Belum dilakukan browser automation, pengujian perangkat, atau GitHub Actions.
