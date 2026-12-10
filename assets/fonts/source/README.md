# Sumber font Hanzi (berkas kerja)

Folder ini menyimpan font sumber sementara untuk membuat subset WOFF2 lokal. **Jangan commit font TTF sumber berukuran penuh ke repository.** Hasil WOFF2 yang sudah disubset akan ditempatkan di `assets/fonts/`.

Unduh tiga berkas berikut dari repositori upstream resmi, lalu simpan dengan nama persis seperti di bawah:

| Nama berkas lokal | Sumber resmi | Ukuran upstream |
|---|---|---:|
| `NotoSansSC[wght].ttf` | [Google Fonts — Noto Sans SC](https://github.com/google/fonts/blob/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) | 17,772,300 byte |
| `NotoSerifSC[wght].ttf` | [Google Fonts — Noto Serif SC](https://github.com/google/fonts/blob/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf) | 25,125,512 byte |
| `LXGWWenKaiLite-Regular.ttf` | [LXGW WenKai Lite — Regular](https://github.com/lxgw/LxgwWenKai-Lite/blob/main/fonts/TTF/LXGWWenKaiLite-Regular.ttf) | 13,949,472 byte |

## Lisensi wajib disertakan

Unduh juga berkas lisensi upstream berikut dan simpan di folder ini:

- [Noto Sans SC OFL.txt](https://github.com/google/fonts/blob/main/ofl/notosanssc/OFL.txt) sebagai `OFL-NotoSansSC.txt`.
- [Noto Serif SC OFL.txt](https://github.com/google/fonts/blob/main/ofl/notoserifsc/OFL.txt) sebagai `OFL-NotoSerifSC.txt`.
- [LXGW WenKai Lite OFL.txt](https://github.com/lxgw/LxgwWenKai-Lite/blob/main/OFL.txt) sebagai `OFL-LXGW-WenKai-Lite.txt`.

Lisensi LXGW WenKai Lite memuat izin tambahan untuk subset/konversi WOFF/WOFF2 khusus pengiriman web, dengan ketentuan nama reserved dan syarat lainnya tetap dipatuhi. Jangan mengubah source font sebelum proses subset. Simpan lisensi lengkap bersama distribusi aplikasi.

## Membuat font lokal

Dari root repository:

```bash
python -m pip install "fonttools[woff]"
python tools/build_hanzi_font_subsets.py
```

Script membaca teks dari data dan materi repository, lalu membuat:

- `assets/fonts/NotoSansSC-Local.woff2`
- `assets/fonts/NotoSerifSC-Local.woff2`
- `assets/fonts/LXGWWenKaiLite-Local.woff2`

Berkas TTF sumber tidak dimasukkan ke Git. Setelah pembuatan, periksa ukuran hasil dan lakukan pengujian cakupan glyph sebelum CSS halaman diubah. Jika materi lokal di komputer memiliki karakter tambahan yang tidak ada di salinan repository, masukkan karakter tersebut ke berkas UTF-8 tambahan dan gunakan opsi `--extra-text-file`.

**Catatan:** hasil subset hanya menjamin karakter yang ditemukan pada corpus yang dipindai ditambah blok tanda baca yang ditambahkan script. Ini bukan jaminan cakupan seluruh Unicode CJK. Ma Shan Zheng yang sudah ada tetap dipertahankan.
