# AUDIT 50 — Audit aset font lokal, lisensi, dan konsistensi pemuatan

Tanggal: 2026-12-12  
Branch kerja: `audit-pengembangan`  
Branch `main`: tidak diubah.

## 1. Ruang lingkup

Audit ini memeriksa inventaris font WOFF2 pada Git tree, deklarasi `@font-face` pada stylesheet bersama, keterhubungan halaman HTML dengan stylesheet, sinkronisasi dokumentasi, serta pemberitahuan lisensi.

Tidak ada perubahan visual atau perubahan perilaku aplikasi pada audit ini.

## 2. Inventaris aset yang diverifikasi

| Pilihan | File | Ukuran Git blob |
|---|---|---:|
| Sans modern | `assets/fonts/NotoSansSC-Local.woff2` | 4,156,384 byte |
| Serif klasik | `assets/fonts/NotoSerifSC-Local.woff2` | 5,824,920 byte |
| Kai | `assets/fonts/LXGWWenKaiLite-Local.woff2` | 3,495,912 byte |
| Brush | `assets/fonts/MaShanZheng-Simplified-Chinese.woff2` | 2,708,796 byte |
| **Total** | **4 file WOFF2** | **16,186,012 byte (±15.44 MiB)** |

Ukuran merupakan ukuran blob yang tercatat pada branch saat audit. Ini bukan ukuran hasil transfer browser atau ukuran memori setelah font didekompresi.

## 3. Konsistensi pemuatan

Pemeriksaan sumber menemukan:

- `shared/style.css` memiliki empat deklarasi `@font-face` dengan URL relatif ke folder `assets/fonts/`.
- Empat pilihan global pada Beranda adalah `sans`, `serif`, `kai`, dan `brush`.
- `shared/core.js` membaca preferensi `mandarin_hanzi_font_v1` dan menetapkan `data-hanzi-font`.
- Semua 11 file HTML pada branch yang diperiksa memuat `shared/style.css`.
- Tidak ditemukan deklarasi `@font-face` tambahan di dalam 11 file HTML tersebut; pemuatan font lokal dipusatkan di stylesheet bersama.

Hasil ini membuktikan konsistensi struktur pemuatan pada sumber. Ini belum membuktikan bahwa setiap font berhasil dirender di setiap browser atau setiap karakter mempunyai glyph.

## 4. Lisensi

Sebelum audit ini, tree repository hanya menunjukkan lisensi terpisah Ma Shan Zheng, sementara tiga font lainnya belum memiliki berkas pemberitahuan lisensi yang jelas di folder aset.

Perbaikan dokumentasi:

- Ditambahkan `assets/fonts/THIRD_PARTY_FONT_LICENSES.md`, yang mencakup pemberitahuan hak cipta dan SIL Open Font License 1.1 untuk Noto Sans SC, Noto Serif SC, dan LXGW WenKai Lite.
- Pemberitahuan izin tambahan LXGW WenKai Lite disertakan. Izin tersebut penting karena nama reserved LXGW dapat dipertahankan pada subset/konversi WOFF/WOFF2 yang digunakan semata-mata untuk webfont, dengan syarat font tidak disediakan sebagai font desktop yang dapat diinstal.
- Lisensi Ma Shan Zheng tetap tersedia pada `assets/fonts/OFL-MaShanZheng.txt`.

Catatan: ini adalah pemeriksaan kelengkapan pemberitahuan lisensi di repository berdasarkan teks upstream yang dirujuk. Bukan pendapat hukum.

## 5. Dokumentasi diperbarui

- `assets/fonts/README.md` kini mencatat keempat file WOFF2, ukuran blob, total ukuran, batas subset, lokasi lisensi, dan batasan izin LXGW.
- `docs/AUDIT_49_FONT_LOKAL_OFFLINE.md` diperbarui agar status rencana awal tidak bertentangan dengan kondisi aset terkini.

## 6. Matriks hasil audit

| Area | Hasil | Catatan |
|---|---|---|
| Keberadaan 4 aset WOFF2 | LULUS | Semua file tercatat di Git tree branch |
| Ukuran file | LULUS | Total 16,186,012 byte |
| Deklarasi font lokal | LULUS STRUKTURAL | Empat `@font-face` terpusat di shared CSS |
| Pemakaian stylesheet | LULUS STRUKTURAL | 11 dari 11 halaman HTML memuat shared CSS |
| Pengaturan font global | LULUS STRUKTURAL | Empat nilai font disimpan dan dibaca lintas halaman |
| Pemberitahuan lisensi 3 font | DIPERBAIKI | Satu dokumen lisensi pihak ketiga ditambahkan |
| Cakupan semua glyph corpus lokal | BELUM DIVERIFIKASI | Data lokal pengguna yang tidak ada di repo belum dipindai |
| Pengujian browser offline untuk 4 pilihan | BELUM DIVERIFIKASI PENUH | Pengujian manual yang diketahui sebelumnya hanya mengonfirmasi Brush; tiga pilihan lain perlu diuji pengguna |
| Pengujian fallback karakter langka | BELUM DIVERIFIKASI PENUH | Perlu sampel tambahan dan pemeriksaan visual |

## 7. Kesimpulan

**Audit struktur aset dan dokumentasi: LULUS.** Empat font sudah dibundel secara lokal, seluruh halaman HTML yang diperiksa memuat stylesheet bersama, dan pemberitahuan lisensi untuk tiga font yang sebelumnya belum terdokumentasi telah ditambahkan.

**Audit rendering offline lintas browser dan glyph coverage: MASIH TERBUKA.** Jangan menyimpulkan bahwa seluruh karakter kamus atau seluruh Unicode CJK tercakup hanya dari keberadaan file WOFF2.

## 8. Pengujian manual berikutnya

Pada komputer pengguna, setelah menarik branch:

1. Buka Beranda dan pilih Sans modern, Serif klasik, Kai, lalu Brush.
2. Untuk setiap pilihan, buka Kamus, Mulai Berlatih, Bacaan, Tata Bahasa, dan Peta Bahasa.
3. Matikan internet dan ulangi sampel yang sama.
4. Periksa karakter umum serta karakter langka yang memang dipakai pada data lokal.
5. Laporkan jika ada font yang kembali ke fallback sistem, kotak kosong, atau bentuk Hanzi yang berubah tidak semestinya.

Jangan menghapus font Brush yang sudah lulus pengujian sebelumnya. Jangan mengubah branch `main`.
