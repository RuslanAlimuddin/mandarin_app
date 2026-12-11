# AUDIT 38 — Revisi Ukuran Hanzi Global

Tanggal: 11 Desember 2026  
Branch: `audit-pengembangan`  
Status: IMPLEMENTASI SELESAI — MENUNGGU UJI MANUAL PENGGUNA

## Dasar keputusan

Pengguna menguji perubahan Audit 37 dan menyatakan font Pinyin, popup arti (klik luar dan Escape), serta penghapusan kontrol ukuran lokal telah berfungsi. Namun, rentang ukuran Kecil/Normal/Besar dirasa terlalu kecil perbedaannya. Tujuan utama pembesaran adalah membantu mengamati karakter Hanzi dengan banyak goresan.

## Perubahan

| Area | Sebelum | Sesudah |
|---|---|---|
| Pengaturan ukuran di gear Beranda | Kecil / Normal / Besar | Normal / Besar / Lebih besar |
| Skala Normal | 1.0 | 1.0 (ukuran dasar) |
| Skala Besar | 1.25 | 1.25 |
| Skala Lebih besar | Tidak ada | 1.5 |
| Mulai Berlatih | Ukuran mengikuti skala global | Tetap mengikuti skala global |
| Pemilih font lokal Mulai Berlatih | Tidak ada kontrol font lokal; halaman hanya mewarisi font global | Tetap tidak ada kontrol font lokal; jenis font hanya diatur dari gear Beranda |

## Kompatibilitas preferensi lama

- Nilai lama `small` dimigrasikan menjadi `normal`, karena pilihan Kecil sudah dihapus.
- Nilai `normal` tetap Normal.
- Nilai `large` tetap Besar.
- Nilai preferensi font Hanzi global dan kecepatan audio tidak berubah.
- Tidak ada materi, progres, atau fitur belajar yang dihapus.

## Matriks pengujian manual

| No. | Pengujian | Hasil yang diharapkan |
|---:|---|---|
| 1 | Buka gear Beranda | Hanya ada Normal, Besar, Lebih besar |
| 2 | Pilih Normal | Ukuran dasar seperti tampilan sebelumnya |
| 3 | Pilih Besar | Hanzi tampak jelas lebih besar dari Normal |
| 4 | Pilih Lebih besar | Hanzi tampak lebih besar lagi, terutama karakter kompleks |
| 5 | Buka Mulai Berlatih | Ukuran mengikuti pilihan global |
| 6 | Buka Bacaan dengan Pinyin aktif | Hanzi membesar, Pinyin tetap jelas dan tidak bertabrakan |
| 7 | Buka Bacaan Percakapan | Hanzi dalam gelembung mengikuti skala global |
| 8 | Reload Beranda | Pilihan terakhir tetap tersimpan |
| 9 | Buka Mulai Berlatih | Tidak ada kontrol font/ukuran lokal; pengaturan berasal dari gear |

## Batas verifikasi

Pemeriksaan source statis lulus untuk tujuh pemeriksaan: opsi UI, faktor skala, validasi nilai di Beranda dan core, migrasi preferensi lama, ketiadaan kontrol font lokal, serta pewarisan font dan skala global pada latihan. Belum ada pengujian browser visual setelah perubahan ini. Uji manual pengguna diperlukan untuk menilai keterbacaan dan potensi overflow pada komponen yang Hanzi-nya membesar.
