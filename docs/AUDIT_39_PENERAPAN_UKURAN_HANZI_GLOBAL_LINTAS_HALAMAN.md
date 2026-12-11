# Audit 39 — Penerapan Ukuran Hanzi Global Lintas Halaman

Tanggal: 11 Desember 2026  
Branch: `audit-pengembangan`  
Status: implementasi dan pemeriksaan statis selesai; menunggu uji browser pengguna.

## Tujuan

Menutup temuan Audit 38 ketika pilihan ukuran global (Normal, Besar, Lebih besar) tidak memengaruhi sejumlah komponen Hanzi. Perubahan hanya menargetkan teks Hanzi; ukuran teks Latin, Pinyin, label, dan tata letak tidak sengaja diskalakan.

## Matriks temuan dan tindakan

| Area | Temuan pengguna | Tindakan Audit 39 | Status statis |
|---|---|---|---|
| Peta Bahasa — Pelajaran Lengkap | Hanzi tidak berubah | `.pelajaran-content .hz` memakai `--hanzi-size-scale` | Lulus |
| Terjemah Bebas | Ukuran global tidak diperlukan | Tidak diubah | Sesuai permintaan |
| Tata Bahasa — pola dan referensi | Sejumlah format HSK tidak berubah | Contoh pola, bentuk referensi, dan contoh referensi memakai skala global | Lulus |
| Tata Bahasa — Kesalahan Umum | Teks Latin ikut memakai font Hanzi | Menghapus font Hanzi dari wadah kalimat; Hanzi dipecah menjadi span tersendiri dan hanya span Hanzi yang diskalakan | Lulus |
| Kamus — kartu hasil | Ukuran Hanzi tidak berubah | Skala untuk 30px, 22px, dan 18px pada mode hasil yang berbeda | Lulus |
| Kamus — detail dan komponen | Ukuran Hanzi tidak berubah | Skala untuk Hanzi detail, nuansa, tabel, karakter komponen, dan hasil komponen | Lulus |
| Mulai Berlatih — semua mode | Hanzi tidak berubah | `#practice-content .hanzi` memakai skala global | Lulus |
| Percakapan — halaman utama/dialog | Gelembung sudah benar, bagian utama belum | Elemen Hanzi memakai kelas `.hanzi` yang kini diskalakan pada seluruh area latihan | Lulus statis |
| Bacaan dengan Pinyin | Sudah benar | Tidak diubah | Dipertahankan |
| Pengaturan tersimpan | Sudah benar | Tidak diubah | Dipertahankan |

## Penanganan khusus “Ya/Tidak”

Konten Kesalahan Umum ditampilkan sebagai teks campuran. Fungsi `tbHanziMarkup()` membungkus rentang karakter Hanzi saja. Dengan demikian:
- Kalimat penjelasan berbahasa Indonesia tetap memakai ukuran dan font Latin normal.
- Hanzi seperti `去` dan `不去` mengikuti ukuran serta font Hanzi global.
- Aturan berlaku pada renderer Kesalahan Umum untuk semua level HSK yang memakai struktur data yang sama.

## Pemeriksaan statis

1. Selector campuran `.tb-kesalahan-salah` dan `.tb-kesalahan-benar` tidak lagi masuk daftar font Hanzi global.
2. Renderer Kesalahan Umum memanggil `tbHanziMarkup()` untuk teks salah dan benar.
3. Selector Hanzi Peta Bahasa memakai `--hanzi-size-scale`.
4. Selector Hanzi Kamus untuk hasil, detail, nuansa, tabel, dan komponen memakai `--hanzi-size-scale`.
5. Selector `#practice-content .hanzi` memakai `--hanzi-size-scale`.
6. File pengaturan global dan migrasi nilai lama tidak diubah.

## Batas verifikasi

Pemeriksaan di atas adalah pemeriksaan kode statis. Belum ada klaim bahwa tampilan browser sudah lulus. Uji visual tetap diperlukan untuk membandingkan Normal, Besar, dan Lebih besar, terutama pada konten kompleks dan layar sempit.

## File yang diubah

- `shared/style.css`
- `peta-bahasa.html`
- `tatabahasa.html`
- `kamus.html`
- `latihan.html`

`main` tidak disentuh. Seluruh perubahan ditujukan ke `audit-pengembangan`.
