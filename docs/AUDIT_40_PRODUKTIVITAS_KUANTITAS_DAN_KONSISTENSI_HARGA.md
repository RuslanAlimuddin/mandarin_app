# Audit 40 — Produktivitas Kuantitas dan Konsistensi Harga

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`

## Ringkasan keputusan

Belum mengubah kode atau data. Jawaban kuantitas saat ini dibatasi secara sengaja pada satu, dua, atau tiga 斤. Batas ini terhubung langsung dengan tindak lanjut dialog dan mesin hitung harga. Membuka angka bebas sebelum kontrak lintas-komponen diperbaiki berisiko membuat percakapan tidak konsisten.

## Temuan

### 1. Drill kuantitas

`d_quantity_1` menanyakan `你要几斤？` dan menerima:
- `我要一斤`
- `我要两斤`
- `我要三斤`

Pemeriksaan drill biasa bersifat exact-match. Bentuk lain seperti `给我两斤` belum diterima oleh drill ini, meskipun variasi tersebut sudah diterima dalam dialog belanja.

### 2. Dialog belanja

Pada giliran kuantitas di `c_shop_fruit`, tersedia tiga jawaban kanonis dan beberapa variasi:
- `给我两斤`, `我买两斤`, `我想要两斤`, `我要两斤苹果`, `来两斤`
- Bentuk sepadan untuk satu dan tiga 斤.

Ini adalah daftar tertutup, tetapi lebih fleksibel daripada drill kuantitas.

### 3. Mesin harga

`communication/fruit-pricing.js` membatasi:
- Jumlah: 1, 2, atau 3 斤.
- Harga satuan: 9 atau 10 yuan.
- Total: jumlah × harga satuan.

Kombinasi total yang didukung:
| Jumlah | 9 yuan/斤 | 10 yuan/斤 |
|---:|---:|---:|
| 1 斤 | 9 yuan | 10 yuan |
| 2 斤 | 18 yuan | 20 yuan |
| 3 斤 | 27 yuan | 30 yuan |

### 4. Ketergantungan engine

Engine menentukan kuantitas transaksi dengan mencari substring `一斤`, `两斤`, atau `三斤` pada jawaban yang tersimpan di giliran kuantitas. Harga satuan ditentukan dari tindak lanjut penjual yang mengandung `九块钱一斤` atau `十块钱一斤`.

Artinya:
- Variasi yang masih mengandung frasa jumlah kanonis dapat dipakai oleh resolver transaksi.
- Bentuk angka alternatif, satuan lain, jumlah di luar 1–3, atau kalimat yang tidak memuat frasa tersebut tidak otomatis terhubung ke perhitungan.
- Mengubah validasi drill saja tidak akan memperbaiki alur percakapan atau perhitungan.

## Matriks hasil yang diharapkan dari aturan saat ini

| Jawaban | Drill kuantitas | Dialog belanja |
|---|---|---|
| 我要一斤 | Diterima | Diterima |
| 我要两斤 | Diterima | Diterima |
| 我要三斤 | Diterima | Diterima |
| 给我两斤 | Ditolak | Diterima |
| 来三斤 | Ditolak | Diterima |
| 我要四斤 | Ditolak | Ditolak |
| 我要两公斤 | Ditolak | Ditolak |

## Rekomendasi

1. Jangan memperluas rentang angka pada tahap ini.
2. Samakan variasi jawaban drill dengan bentuk yang telah dikurasi pada dialog (misalnya `给我两斤`, `我买两斤`, `来两斤`) jika variasi tersebut sudah diperiksa secara linguistik.
3. Pertahankan batas kuantitas 1–3 斤 dan harga 9/10 yuan sampai kebutuhan produk memang meminta rentang yang lebih luas.
4. Jika kelak memperluas angka, buat satu fungsi parser kuantitas terpusat yang mengembalikan nilai numerik terverifikasi. Gunakan hasil parser yang sama untuk validasi jawaban, tindak lanjut dialog, dan perhitungan harga. Jangan mengekstrak angka dari teks dengan pencarian substring yang terpisah-pisah.
5. Tambahkan pengujian lintas-komponen untuk semua kombinasi jumlah/harga dan semua variasi jawaban sebelum membuka rentang.

## Batasan pemeriksaan

- File yang diperiksa: `data/communication/drills.json`, `data/communication/conversations.json`, `communication/fruit-pricing.js`, `communication/engine.js`.
- Tabel total di atas merupakan hasil aritmetika dari aturan kode yang dibaca; bukan hasil uji browser.
- Tidak menjalankan browser, perangkat, atau uji native speaker.
- Tidak ada kode atau data aplikasi yang diubah.
- Branch `main` tidak diubah.

## Arah Audit 41

Audit berikutnya dapat menyelaraskan variasi jawaban kuantitas pada drill dengan variasi yang sudah diterima dialog. Tetap gunakan batas 1–3 斤 dan pastikan variasi yang ditambahkan tetap dapat dipetakan ke kuantitas transaksi yang tepat.
