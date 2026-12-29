# Status Proyek — Mandarin Interaktif / Komunikasi

Tanggal checkpoint: 28 Desember 2026
Repository: `RuslanAlimuddin/mandarin_app`
Branch kerja: `audit-pengembangan`
Branch produksi/pembanding: `main` (tidak disentuh)

## Posisi checkpoint

**Tahap komunikasi terakhir yang tersimpan: starter_48.** Tidak ada tahap 49 atau pekerjaan fitur baru yang dimulai dalam checkpoint ini.

HEAD branch saat checkpoint dibuat: akan dicatat pada commit dokumen serah-terima terakhir.
HEAD `main` yang diverifikasi sebelum pembaruan dokumen: `d7ef61d9e0481803316998ca3014b1a161008ee2`.

## Cakupan data komunikasi saat checkpoint

| Data | Jumlah |
|---|---:|
| Tahap kurikulum | 48 |
| Pola komunikasi | 147 |
| Communication chunks | 285 |
| Drills | 284 |
| Percakapan | 51 |

Tahap 48 berisi:
- 3 pola komunikasi profesional.
- 6 communication chunks.
- 6 drills.
- 1 percakapan adaptif enam giliran.
- Fokus: paparan profesional sesuai audiens, pemisahan bukti dan asumsi, jawaban atas pertanyaan kritis, penyesuaian detail, serta permintaan keputusan dari pihak berwenang.

## Selesai

1. Tahap 48 tersimpan di data kurikulum dan seluruh data pendukung.
2. Relasi tahap ke pola, chunks, drills, dan percakapan telah diperiksa.
3. Assertion khusus Tahap 48 ditambahkan ke tes progresi kurikulum.
4. Pemeriksaan struktur terakhir menemukan 0 referensi hilang dan 0 ID duplikat pada koleksi utama.
5. Seluruh giliran percakapan Tahap 48 dan jawaban contoh yang diperiksa memiliki Pinyin.
6. Sebanyak 90 istilah Hanzi yang dipakai dalam materi Tahap 48 diperiksa keberadaannya pada `data/app_words.json`.

## Belum selesai / belum diverifikasi

- Tes Node `communication/tests/curriculum-progression.test.js` belum dijalankan setelah penambahan assertion Tahap 48.
- Seluruh rangkaian tes proyek belum dijalankan.
- Uji browser, TTS, mikrofon, alur percakapan, dan pengujian offline pada PC/Android belum dilakukan sebagai bagian checkpoint ini.
- Kualitas pedagogis dan keluwesan bahasa seluruh materi belum melalui review penutur ahli atau pengujian pengguna.
- Tidak ada klaim bahwa Tahap 48 telah lulus pengujian runtime hanya karena validasi struktur lulus.

## Keputusan dan batasan yang dipertahankan

- Semua pekerjaan ini berada di `audit-pengembangan`; `main` tidak diubah.
- Tidak memulai Tahap 49, batch, kategori, atau fitur baru pada serah-terima.
- Tidak mengubah prompt resmi, skema data, atau arah proyek.
- Rekomendasi bukan keputusan; data yang belum diverifikasi harus dinyatakan belum pasti; komitmen operasional memerlukan kewenangan.
- Blueprint penguatan komunikasi tetap menjadi arah konseptual; angka tahap dan isi aktual harus dibaca dari data kurikulum branch.

## Hambatan

Belum ada bukti eksekusi tes runtime untuk perubahan terakhir. Lingkungan kerja lokal pengguna (`D:\mandarin_app-git`) tidak dapat diperiksa dari sesi ini, sehingga status working tree lokal tidak dapat dipastikan.

## Langkah berikutnya yang konkret

1. Sinkronkan lokal dari `origin/audit-pengembangan` setelah memastikan branch lokal benar.
2. Jalankan `node communication/tests/curriculum-progression.test.js` dari root repo.
3. Jalankan rangkaian tes proyek yang tersedia dan catat hasil aktual.
4. Buka `127.0.0.1:8765` lalu uji Tahap 48: audio, respons, alur enam giliran, penyimpanan progres, dan perilaku offline.
5. Catat hasil lulus/gagal dan perbaiki hanya temuan yang terbukti. Jangan lanjut ke tahap baru sebelum hasil checkpoint ini ditinjau.

## Status perubahan belum masuk repo

Seluruh perubahan Tahap 48 yang disebut di atas sudah ada pada branch GitHub `audit-pengembangan`, termasuk tes sumbernya. Tidak ada perubahan percakapan Tahap 48 yang diketahui masih tertinggal di luar repo. Status file lokal pengguna tidak dapat diverifikasi tanpa akses ke working tree lokal.

## Pembaruan Fase 4 — 29 Desember 2026

Fase 4 pengujian/evaluasi berjalan pada branch `fase4-pengujian-evaluasi`.
Hasil terakhir: 17 dari 17 tes komunikasi lulus. Tes lite Android membuktikan
tampilan, TTS, progres lokal, mikrofon melalui HTTPS, petunjuk bertingkat,
dan penerimaan jawaban berbasis rubrik pada contoh yang dicoba. Laporan
lengkap ada di `docs/LAPORAN_FASE4_PENGUJIAN_EVALUASI.md`. Alur penuh aplikasi
utama dan penggunaan offline masih belum terverifikasi; v1 belum dinyatakan
rampung.

Pembaruan 29 Desember 2026: pengguna mengetes halaman lite gabungan 9 menu
di HP Android dan menandai 9/9 menu berfungsi (Beranda, Latihan Komunikasi,
Kamus, Flashcard, Word Builder, Tata Bahasa, Peta Bahasa, Bacaan
Bertingkat, dan Latihan Nada). Hasil ini membuktikan menu/fasilitas dasar
dengan contoh kecil dalam versi gabungan; aplikasi utama dengan seluruh
data aslinya dan penggunaan offline materi inti masih belum terverifikasi,
sehingga v1 belum dinyatakan rampung.

Pembaruan tes offline Tahap 1 — 29 Desember 2026: lite gabungan 9 menu
sebagai satu file HTML bersih tanpa rujukan internet dites pengguna dalam
mode pesawat di HP Android dan lulus untuk fasilitas offline lite (9/9
menu berfungsi, suara Dengarkan jelas, penanda progres tetap ada setelah
file ditutup-dibuka lagi). Catatan: bunyi Putar Nada tidak jelas karena
kontur nada sintetis, bukan suara ucapan. Tahap 2 offline PC dengan data
asli melalui `Buka_Mandarin_Offline.bat` belum dijalankan; v1 belum
dinyatakan rampung.
