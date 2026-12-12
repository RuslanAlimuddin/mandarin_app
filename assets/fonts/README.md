# Font Hanzi lokal

Aplikasi membundel empat keluarga font Hanzi dalam format WOFF2 lokal. Semua file dimuat dari folder `assets/fonts/`, bukan dari CDN.

## Daftar aset

| Pilihan Pengaturan | File | Ukuran di repository | Status |
|---|---|---:|---|
| Sans modern | `NotoSansSC-Local.woff2` | 4,156,384 byte (3.96 MiB) | Dibundel |
| Serif klasik | `NotoSerifSC-Local.woff2` | 5,824,920 byte (5.55 MiB) | Dibundel |
| Kai — tulisan tegak | `LXGWWenKaiLite-Local.woff2` | 3,495,912 byte (3.33 MiB) | Dibundel |
| Brush — kuas | `MaShanZheng-Simplified-Chinese.woff2` | 2,708,796 byte (2.58 MiB) | Dibundel |

Ukuran di atas adalah ukuran blob yang tercatat pada branch `audit-pengembangan`; bukan ukuran TTF sumber. Total empat file WOFF2 adalah 16,186,012 byte (sekitar 15.44 MiB). Periksa ukuran aktual saat clone bila diperlukan.

## Lisensi dan atribusi

Pemberitahuan hak cipta, SIL Open Font License 1.1, dan izin tambahan LXGW WenKai Lite disertakan dalam:

- `THIRD_PARTY_FONT_LICENSES.md`

Ma Shan Zheng juga mempertahankan salinan lisensi tersendiri di `OFL-MaShanZheng.txt`.

**Batasan LXGW WenKai Lite:** izin tambahan mengizinkan Reserved Font Names tetap dipakai pada versi yang disubset atau dikonversi ke WOFF/WOFF2 semata-mata untuk pengiriman webfont, dengan syarat file tersebut tidak disediakan sebagai font desktop yang dapat diinstal. File LXGW dalam aplikasi harus tetap diperlakukan sebagai aset webfont aplikasi, bukan paket instalasi font.

## Cakupan karakter

File-file WOFF2 adalah subset, bukan font lengkap untuk seluruh Unicode CJK. Jika karakter tidak tersedia di file font yang dipilih, browser dapat memakai fallback sistem. Karakter langka atau karakter yang tidak termasuk corpus saat subset dibuat mungkin memiliki bentuk visual berbeda.

Builder `tools/build_hanzi_font_subsets.py` mengumpulkan karakter dari file teks yang ada di repository, ditambah tanda baca CJK dan full-width. Builder tidak menjamin seluruh Unicode CJK dan tidak otomatis membaca data lokal yang tidak ada di repository. Untuk memasukkan karakter tambahan dari komputer pengguna, gunakan file teks UTF-8 dan opsi `--extra-text-file`.

## Pengujian

- Pengguna telah melaporkan pengujian Brush pada karakter `永、和、中、鬱、赢`, perbandingan dengan Sans, dan pengulangan tanpa internet berjalan baik.
- Keberadaan tiga file WOFF2 Sans/Serif/Kai pada branch telah diverifikasi melalui daftar Git tree.
- Pengujian manual lintas perangkat dan verifikasi glyph untuk seluruh data lokal belum dapat disimpulkan dari pemeriksaan repository saja.

## Sumber upstream

- Noto Sans SC: https://github.com/google/fonts/tree/main/ofl/notosanssc
- Noto Serif SC: https://github.com/google/fonts/tree/main/ofl/notoserifsc
- LXGW WenKai Lite: https://github.com/lxgw/LxgwWenKai-Lite
- Ma Shan Zheng: https://fonts.google.com/specimen/Ma+Shan+Zheng

