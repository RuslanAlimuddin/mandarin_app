# AUDIT 49 — Strategi subset font Hanzi lokal

Tanggal: 2026-12-11  
Branch kerja: `audit-pengembangan`

## 1. Kondisi aktual

- `latihan.html` telah mendefinisikan `@font-face` lokal untuk Ma Shan Zheng.
- Pengguna melaporkan pengujian Brush pada `永、和、中、鬱、赢`, perbandingan dengan Sans, dan pengulangan tanpa internet berjalan baik.
- Pilihan Sans, Serif, dan Kai masih memakai nama font sistem melalui fallback CSS. Belum ada font lokal yang menjamin hasil seragam pada komputer berbeda.
- Font Brush yang tersedia adalah subset Simplified Chinese; karakter di luar subset masih dapat jatuh ke fallback perangkat.

## 2. Hasil pemeriksaan kandidat upstream

| Peran | Kandidat | Ukuran sumber TTF | Lisensi | Keputusan |
|---|---|---:|---|---|
| Sans | Noto Sans SC variable | 17,772,300 byte | SIL OFL 1.1 | Layak disubset |
| Serif | Noto Serif SC variable | 25,125,512 byte | SIL OFL 1.1 | Layak disubset |
| Kai | LXGW WenKai Lite Regular | 13,949,472 byte | SIL OFL 1.1 + izin tambahan webfont | Layak disubset dengan syarat lisensi |

Total ketiga TTF sumber sekitar 54.2 MiB. Memasukkan ketiganya secara penuh ke aplikasi tidak disarankan. Sumber font harus tetap menjadi berkas kerja lokal, bukan bagian dari commit aplikasi.

LXGW WenKai Lite dipilih daripada keluarga LXGW WenKai penuh karena varian Lite secara upstream ditujukan untuk mengurangi karakter yang kurang umum agar lebih ringan untuk penyematan perangkat lunak. Lisensinya memberi izin tambahan untuk subset/konversi WOFF/WOFF2 khusus webfont, dengan syarat reserved name tetap dipatuhi dan berkas lisensi disertakan.

## 3. Pekerjaan yang sudah ditambahkan

- `tools/build_hanzi_font_subsets.py`: utilitas untuk mengumpulkan karakter printable dari berkas teks repository dan membangun WOFF2 subset dari tiga TTF sumber.
- `assets/fonts/source/README.md`: sumber unduhan resmi, nama berkas yang diharapkan, ukuran sumber, lisensi yang wajib disertakan, dan instruksi menjalankan builder.

Script tidak mengunduh font, tidak mengubah berkas sumber, dan tidak menulis hasil sebelum sumber tersedia. Hasil targetnya:

- `assets/fonts/NotoSansSC-Local.woff2`
- `assets/fonts/NotoSerifSC-Local.woff2`
- `assets/fonts/LXGWWenKaiLite-Local.woff2`

## 4. Batasan dan pemeriksaan yang belum selesai

- Builder belum dijalankan terhadap font TTF karena berkas sumber biner belum tersedia di workspace repository.
- Ukuran hasil WOFF2 belum diketahui; jangan membuat klaim penghematan ukuran sebelum file dihasilkan.
- Belum ada verifikasi otomatis bahwa setiap Hanzi di corpus mempunyai glyph pada masing-masing font.
- Belum ada perubahan CSS atau label UI untuk Sans/Serif/Kai. Hal ini disengaja agar UI tidak menunjuk ke file yang belum ada dan tidak memberi kesan font lokal sudah aktif.
- Berkas data tambahan yang hanya ada di komputer pengguna harus ikut diperiksa atau disediakan sebagai extra text saat proses build. Corpus yang dipindai hanya menjamin karakter yang ditemukan di dalamnya, bukan seluruh Unicode CJK.

## 5. Tahap berikutnya

1. Pengguna/mesin pengembangan mengunduh TTF sumber resmi dan tiga berkas lisensi sesuai `assets/fonts/source/README.md`.
2. Jalankan builder dari root repository setelah memasang `fonttools[woff]`.
3. Catat ukuran keluaran dan lakukan pemeriksaan glyph coverage, khususnya semua karakter yang muncul di materi pelajaran dan kamus.
4. Jika hasil WOFF2 masih terlalu besar, evaluasi subset lebih terarah berdasarkan data aktif dan data kamus yang benar-benar digunakan.
5. Baru setelah tiga file WOFF2 tersedia dan valid, tambahkan `@font-face` dan arahkan opsi Sans/Serif/Kai ke nama font lokal.
6. Uji empat gaya pada perangkat Windows tanpa font CJK tambahan, lalu ulangi dengan internet dimatikan. Pastikan font fallback tetap aman untuk karakter yang tidak tercakup.

## 6. Kriteria penerimaan

- Tidak ada URL CDN pada CSS font.
- Tiga font tambahan benar-benar dimuat dari file lokal.
- Lisensi lengkap ikut didistribusikan.
- Tidak ada karakter kotak kosong pada corpus pengujian.
- Font offline konsisten tanpa mengandalkan font yang terpasang di Windows.
- Brush yang telah lulus tidak rusak atau berubah perilaku.
- Ukuran total tambahan dilaporkan secara nyata sebelum integrasi dianggap selesai.

Status: **audit dan builder disiapkan; integrasi font belum selesai.**
