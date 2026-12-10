# Checkpoint Audit 17 — Kontrak percakapan, kurikulum, dan validator jawaban

Tanggal: 2026-12-10
Branch kerja: `audit-pengembangan`
Branch acuan: `main` (read-only)
Basis pemeriksaan: commit kerja `f3193ed51f2c21cee87965d781e9b9fd689f24b1`
SHA branch acuan saat pemeriksaan: `f53598b05008bf2db8236d95ff55080d191406fe`

## 1. Batas perubahan

- Pemeriksaan hanya membaca kode dan data pada branch kerja.
- Branch `main` tidak diubah.
- `pilar_3.json` tetap diabaikan.
- Belum ada perubahan pada engine atau data percakapan dalam checkpoint ini; temuan dicatat dahulu agar koreksi bahasa dan alur dilakukan terarah.

## 2. Kondisi data komunikasi saat diperiksa

| Data | Jumlah |
|---|---:|
| Communication Chunks | 14 |
| Pola kalimat | 8 |
| Q&A Drills | 8 |
| Percakapan | 3 |
| Tahap kurikulum | 2 |
| Tema kamus | 134 |

Referensi silang yang diperiksa antara chunks, patterns, drills, dan conversations tidak menunjukkan ID yang hilang. Namun, validitas ID saja belum menjamin seluruh materi benar-benar tersambung ke alur belajar.

## 3. Temuan integrasi kurikulum

1. Kurikulum hanya memuat `c_first_meeting` dan `c_order_drink`; skenario `c_shop_fruit` belum dimasukkan ke tahap kurikulum mana pun.
2. Pola `p_price`, `p_quantity`, dan `p_bargain` sudah ada, tetapi belum memiliki drill terkait.
3. Akibatnya, materi belanja tersedia di mode percakapan, tetapi belum menjadi jalur latihan berjenjang dari ungkapan → pola → tanya jawab → percakapan.
4. Perlu penambahan Q&A harga, jumlah, dan tawar-menawar serta tahap kurikulum lanjutan. Jangan menambahkan skenario ke tahap pemula pertama secara paksa.

## 4. Temuan konsistensi percakapan minuman

Pada `c_order_drink`:
- Giliran pertama lawan bicara berbunyi `你好！你想喝什么？` dan diarahkan ke drill `d_want_1`.
- Giliran berikutnya kembali bertanya `你想喝什么？`, sehingga pertanyaan tentang minuman muncul dua kali berturut-turut.
- Drill `d_want_1` menerima air, teh, kopi, susu, dan jus.
- Giliran percakapan berikutnya hanya menerima teh, air, dan kopi.

Ini adalah ketidakkonsistenan nyata antara validator drill dan validator percakapan. Perbaikan yang disarankan: jadikan giliran awal sebagai sapaan dengan respons sapaan; pindahkan pertanyaan minuman ke satu giliran berikutnya; selaraskan alternatif jawaban yang wajar dengan drill. Jangan otomatis memasukkan `蜂蜜` sebagai minuman. `蜂蜜水` adalah konstruksi minuman yang berbeda dan harus dinilai sebagai frasa/konstruksi, bukan karena `蜂蜜` bertag kata benda.

## 5. Temuan validator dan data POS

Pemeriksaan `data/app_words.json`:
- 11.983 entri.
- 11.733 memiliki POS.
- 250 tidak memiliki POS (sekitar 2,09%).
- POS berisi label yang sudah terbaca seperti kata benda, kata kerja, kata sifat, kata keterangan, kata ukuran, serta kode kategori yang belum dipetakan.

Kesimpulan:
- POS bermanfaat sebagai penyaring kelas kata, bukan penentu apakah jawaban cocok dengan pertanyaan.
- Label kata benda saja tidak cukup untuk mengesahkan susu, madu, garam, roti, atau benda lain sebagai jawaban slot minuman.
- Data tema yang ada juga tidak selalu murni; tema `ext_beverage` telah diketahui bercampur dengan makanan, bahan, dan aktivitas makan.
- Indeks semantik CIDICT yang diperiksa pada checkpoint 16 belum menyediakan konteks penggunaan yang cukup untuk menjadi validator percakapan mandiri.

Rancangan validator yang disarankan:
1. Cocokkan jawaban inti dan variasi eksplisit.
2. Normalisasi ringan (Unicode, spasi, tanda baca) tanpa mengubah urutan atau makna Mandarin.
3. Validasi struktur pola dan slot.
4. Periksa kategori semantik yang dikurasi khusus untuk fungsi komunikasi.
5. Jika belum cukup bukti, beri status “jawaban perlu ditinjau”, bukan otomatis salah.

Kategori produktif perlu membedakan sekurangnya: minuman siap konsumsi, bahan minuman, makanan, dan item ambigu. Kategori harus menyimpan dasar penerimaan serta contoh frasa/konstruksi.

## 6. Temuan implementasi UI/engine

- Mode percakapan saat ini memakai input teks dan pilihan jawaban; belum ada input suara atau speech recognition.
- Pemutaran suara memakai helper global bila tersedia, lalu fallback ke SpeechSynthesis browser. Ketersediaan suara Mandarin tetap bergantung pada perangkat/browser.
- Progres disimpan pada satu kunci localStorage `mandarin_communication_progress_v1`; jangan membuat penyimpanan progres kedua.
- `latihan.html` memuat lima JSON komunikasi secara paralel. Jika satu file gagal dimuat, seluruh area latihan tidak dibuka; perlu dipertahankan sebagai perilaku gagal yang jelas saat pengujian offline.
- Pemeriksaan kode/data ini belum merupakan pengujian browser end-to-end.

## 7. Prioritas berikutnya

1. Koreksi alur percakapan minuman dan samakan kontrak jawaban drill/percakapan.
2. Buat Q&A untuk harga, jumlah, dan tawar-menawar.
3. Hubungkan skenario belanja ke tahap kurikulum lanjutan dengan prasyarat yang tepat.
4. Definisikan skema kategori semantik produktif terkurasi; jangan menulis massal kategori berdasarkan POS atau tema yang tercampur.
5. Tambahkan pengujian otomatis untuk konsistensi alternatif jawaban antar-mode, kelengkapan kurikulum, dan status jawaban yang belum dapat dinilai.
6. Setelah koreksi data, lakukan audit bahasa Mandarin dan uji browser/ponsel/offline.

## 8. Perlindungan branch

Semua perubahan berikutnya tetap hanya pada `audit-pengembangan`. Branch `main` tetap read-only dan tidak boleh di-merge tanpa instruksi eksplisit pengguna.
