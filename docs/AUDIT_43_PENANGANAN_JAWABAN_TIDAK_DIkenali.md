# Audit 43 — Penanganan Jawaban yang Tidak Dikenali

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan: `main` (hanya baca)

## Tujuan
Memastikan jawaban yang kosong, tidak cocok, salah kategori, atau belum dikenal tidak memajukan giliran percakapan dan tidak mengubah transaksi.

## Temuan implementasi

### 1. Percakapan dengan jawaban pilihan terkurasi
Pada `c_first_meeting`, giliran pertama dan kedua memakai `expected_user_response_ids` yang menunjuk ke drill. Jika `correct()` mengembalikan false, UI menampilkan pesan coba lagi dan tidak memanggil `advance()`. Giliran tetap sama.

### 2. Percakapan dengan jawaban teks terkurasi
Pada `c_order_drink` dan `c_shop_fruit`, `findAcceptedAnswer()` mencari jawaban kanonis atau variasi yang dinormalisasi. Jika tidak ditemukan:
- Untuk `semantic_slot`, validator membedakan salah format/prefix, kategori salah, istilah ambigu, dan istilah belum dikenal.
- Untuk jawaban non-semantik, UI menampilkan `feedback_incorrect`.
- Semua jalur penolakan tersebut tidak memanggil `advance()`; jawaban tidak masuk ke `S.responses` dan indeks giliran tidak bertambah.

### 3. Status semantik
Validator menghasilkan:
- `incorrect` untuk jawaban kosong, prefix/format salah, atau istilah yang dikenal tetapi kategori salah.
- `needs_review` untuk istilah tidak dikenal, konflik kategori, atau istilah yang ditandai ambigu.
- `correct` hanya untuk istilah yang tepat berada pada kategori terkurasi yang diminta.

UI memberi kelas `needs-review` pada status tersebut dan menampilkan pesan alasan yang sesuai. Istilah yang belum dikenal tidak otomatis diterima.

## Pemeriksaan alur dan risiko

| Kondisi | Hasil |
|---|---|
| Jawaban kosong pada input teks | Ditolak; giliran tidak maju |
| Jawaban tidak cocok dengan daftar | Ditolak; giliran tidak maju |
| Istilah semantik belum dikenal | `needs_review`; giliran tidak maju |
| Istilah kategori salah | Ditolak; giliran tidak maju |
| Jawaban valid terkurasi | Diterima dan giliran maju |
| Jawaban pilihan drill salah | Pesan coba lagi; giliran tidak maju |

Pemeriksaan terhadap `advance()` menunjukkan `resolveFruitSettlement()` hanya dipanggil ketika jawaban valid atau pengguna memilih opsi yang tersedia. Dengan demikian, jawaban yang ditolak tidak menulis respons jumlah/harga ke `S.responses` dan tidak dapat memicu penyelesaian transaksi buah.

## Catatan UX
- Jalur `expected_user_response_ids` mengisi teks umpan balik saat salah, tetapi tidak memberi kelas CSS khusus seperti `incorrect`. Ini perbedaan tampilan, bukan perbedaan logika penerimaan.
- Pada jalur jawaban teks, pesan kesalahan dan status `needs_review` sudah dibedakan.
- Input tetap berada di layar saat salah sehingga pengguna dapat memperbaiki jawaban tanpa kehilangan giliran.
- Tidak ada mekanisme jumlah percobaan maksimum; ini sesuai untuk latihan tanpa menghukum kesalahan.

## Keputusan
Tidak ada perubahan kode atau data pada Audit 43. Perilaku inti aman dan konsisten: jawaban yang ditolak tidak memajukan dialog atau mengubah respons transaksi. Perbedaan kelas CSS pada jalur drill dicatat sebagai penyempurnaan UX opsional, bukan bug fungsional yang perlu diperbaiki sekarang.

## Batas pengujian
Audit dilakukan secara statis pada sumber JS dan JSON. Tidak dilakukan pengujian browser, perangkat, audio, maupun input langsung.

## File yang diperiksa
- `communication/engine.js`
- `communication/validator.js`
- `data/communication/conversations.json`
- `data/communication/semantic_categories.json`
- `data/communication/curriculum.json`
