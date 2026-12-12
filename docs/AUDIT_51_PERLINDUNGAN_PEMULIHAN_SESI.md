# Audit 51 — Perlindungan dan Pemulihan Sesi Percakapan

Tanggal: 13 Desember 2026  
Branch: `audit-pengembangan`

## Latar belakang

Audit menemukan bahwa catatan sesi yang rusak atau tidak kompatibel dapat membuat `load()` mengembalikan `null`, sementara catatan lama tetap berada di localStorage. Karena aplikasi menganggap tidak ada sesi aktif, penyimpanan sesi baru berisiko menimpa catatan lama tanpa pilihan sadar dari pengguna.

## Perubahan

1. **Pencegahan overwrite:** `communication/session-store.js` kini membedakan catatan yang berhasil dibaca/ditandai selesai dari catatan yang tidak tepercaya. Penulisan baru ditolak jika ada catatan lama yang tidak tepercaya, kecuali pemanggil memberikan izin penggantian eksplisit.
2. **Konfirmasi penggantian:** memulai percakapan baru memberi konfirmasi bahwa sesi sebelumnya akan diganti.
3. **Pilihan pengguna:** panel pemulihan menyediakan pilihan untuk mempertahankan sesi lama tanpa perubahan atau memberi izin penggantian setelah salinan diamankan.
4. **Salin data lama:** panel menampilkan isi mentah catatan sesi dalam area teks yang dapat dipilih dan disalin, termasuk jika JSON rusak.
5. **Peringatan konsisten:** panel pemulihan ditampilkan pada halaman Mulai Berlatih dan halaman Percakapan.
6. **Pengujian:** tes penyimpanan mencakup catatan rusak, larangan overwrite tanpa izin, penggantian eksplisit, pemulihan sesi valid, dan kontrak UI pemulihan.
7. **Fail-closed saat pembacaan gagal:** kegagalan `getItem()` kini dibedakan dari penyimpanan kosong. Penulisan sesi baru diblokir bahkan jika izin penggantian eksplisit diberikan; tombol penggantian juga tidak ditampilkan saat data mentah tidak dapat dibaca.

## Berkas yang diubah

- `communication/session-store.js`
- `communication/engine.js`
- `communication/tests/session-store.test.js`

## Verifikasi yang dilakukan

- Pemeriksaan sintaks JavaScript untuk ketiga berkas yang diubah: lulus.
- Uji runtime terisolasi yang telah dilakukan pada tahap sebelumnya mencakup retensi catatan rusak, blokir overwrite, penggantian eksplisit, pemulihan sesi valid, autosave sesi valid, ketidakcocokan revisi, batas giliran, kegagalan pembacaan yang memblokir penulisan, dan penyimpanan kosong yang tetap dapat ditulis.
- Tes regresi baru ditambahkan untuk pemblokiran penyelesaian saat pembacaan gagal/catatan hilang/berubah serta perilaku idempoten penanda selesai. Tes tambahan ini belum dieksekusi dalam sesi audit ini.
- Pemeriksaan kontrak kode UI: panel pemulihan, peringatan di dua halaman, pilihan mempertahankan sesi, salin data mentah, dan gerbang penggantian terdeteksi.
- GitHub Actions untuk commit perubahan tidak memiliki workflow run yang tersedia.

## Batas verifikasi

Belum dijalankan ulang tes Node untuk patch terbaru ini, belum dilakukan pengujian browser/manual pada perangkat pengguna, dan belum dijalankan seluruh rangkaian tes Node proyek. Uji runtime terisolasi bukan pengganti pengujian integrasi browser. Pengguna perlu memeriksa tampilan panel, perilaku tombol salin pada browser yang digunakan, serta alur batal/lanjut secara manual.

## Keamanan branch

Semua perubahan dibuat pada `audit-pengembangan`. Branch `main` tidak diubah.

8. **Perlindungan saat menyelesaikan sesi:** `complete()` kini memeriksa kegagalan pembacaan, keberadaan catatan, status/struktur catatan, dan kecocokan dengan catatan tepercaya terakhir sebelum menulis penanda selesai. Jika pembacaan gagal, catatan hilang, atau catatan berubah di luar alur tepercaya, penulisan diblokir. Penanda selesai yang sudah ada diperlakukan secara idempoten tanpa ditulis ulang.
