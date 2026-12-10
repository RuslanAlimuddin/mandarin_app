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
