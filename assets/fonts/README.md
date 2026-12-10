# Font Hanzi lokal

## Ma Shan Zheng (Brush)

- Asset: `MaShanZheng-Simplified-Chinese.woff2`
- Format: WOFF2, subset Chinese Simplified.
- Ukuran sumber: sekitar 2.71 MB.
- Lisensi: SIL Open Font License 1.1; salinan lisensi ada di `OFL-MaShanZheng.txt`.
- Sumber font: Google Fonts / MaShanZheng Project Authors.
- Digunakan pada pilihan **Brush** di `latihan.html`.
- Dimuat secara lokal dari folder `assets/fonts`; tidak memerlukan internet atau instalasi font di Windows.

Subset ini memuat karakter Hanzi Simplified yang umum, bukan seluruh Unicode CJK. Jika sebuah karakter tidak tersedia di subset, browser akan memakai font fallback yang tersedia di perangkat. Karena itu karakter langka tetap mungkin tampil dengan bentuk font berbeda.

Font baru diunduh browser saat gaya Brush dipilih dan karakter yang sesuai perlu dirender. Gaya Sans, Serif, dan Kai masih menggunakan fallback sistem pada tahap ini; belum semuanya dibundel sebagai font lokal.

## Status pengujian dan rencana font lokal

### Brush — Ma Shan Zheng

Pengujian manual pada `latihan.html` telah dilaporkan lulus oleh pengguna:

- Memilih opsi `4. Brush — Ma Shan Zheng`.
- Memeriksa karakter `永、和、中、鬱、赢`.
- Membandingkan tampilan dengan Sans.
- Mengulangi pengujian setelah internet dimatikan.

Catatan: hasil visual yang baik pada sampel tersebut belum membuktikan bahwa seluruh karakter Unicode CJK tersedia di subset font. Karakter di luar subset masih dapat memakai fallback sistem.

### Kandidat untuk pilihan lain

| Pilihan UI | Kandidat | Status |
|---|---|---|
| Sans | Noto Sans SC | Kandidat; belum dibundel atau diuji offline |
| Serif | Noto Serif SC | Kandidat; belum dibundel atau diuji offline |
| Kai | LXGW WenKai | Kandidat; perlu pemeriksaan akhir untuk penggunaan webfont dan cakupan karakter |

Noto Sans SC dan Noto Serif SC tercatat menggunakan SIL Open Font License 1.1 pada katalog Google Fonts. LXGW WenKai juga menggunakan SIL Open Font License 1.1; sebelum distribusi sebagai webfont, ikuti ketentuan upstream dan sertakan berkas lisensi lengkap.

### Kriteria sebelum integrasi

1. Gunakan berkas font lokal, bukan URL CDN.
2. Sertakan lisensi dan atribusi setiap font.
3. Periksa ukuran berkas dan cakupan glyph sebelum memilih varian.
4. Jangan mengubah atau mengklaim cakupan penuh bila font hanya subset.
5. Uji empat pilihan pada perangkat tanpa font CJK tambahan, lalu ulangi saat internet mati.
6. Pastikan karakter di luar cakupan font mendapat fallback yang wajar dan tidak menyebabkan kotak kosong.

Sumber upstream:
- Noto Sans SC: https://github.com/google/fonts/tree/main/ofl/notosanssc
- Noto Serif SC: https://github.com/google/fonts/tree/main/ofl/notoserifsc
- LXGW WenKai: https://github.com/lxgw/LxgwWenKai

Status saat ini: hanya Ma Shan Zheng yang sudah dibundel dan lulus pengujian manual pengguna. Tiga kandidat lainnya belum diintegrasikan.
