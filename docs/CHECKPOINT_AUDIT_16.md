# Checkpoint Audit 16 — Sinkronisasi indeks dan temuan fondasi komunikasi

Tanggal: 2026-12-10
Branch kerja: `audit-pengembangan`
Branch acuan: `main` (read-only)

## 1. Batas repository
- Repository kerja: `RuslanAlimuddin/mandarin_app`, branch `audit-pengembangan`.
- Repository acuan: repository yang sama, branch `main`; hanya dibaca.
- Tidak ada perubahan ke branch `main`.
- `data/pelajaran/pilar_3.json` tidak menjadi sasaran dan diabaikan sesuai instruksi pengguna.

## 2. Sinkronisasi data yang diizinkan
File yang hilang dari branch kerja disalin dari branch acuan menggunakan blob Git yang sama:
- `data/cidict_index.json` — file Git LFS pointer (ukuran objek LFS 27.075.825 byte; SHA-256 `7259c6a86c6d7a9481b4a79a855b8d4efd017af89192750aaf12496afbb04229`).
- `data/cidict_semantic_index.json` — JSON 36.980.487 byte.
- `.gitattributes` — aturan Git LFS untuk `data/cidict_index.json`.

Catatan: yang dapat dibaca melalui konektor GitHub untuk `cidict_index.json` adalah pointer LFS, bukan isi objek biner 27 MB. Konfigurasi pointer dan atribut sudah dipulihkan ke branch kerja. Verifikasi objek LFS sebenarnya dilakukan saat clone/pull dengan Git LFS di lingkungan pengguna.

Commit sinkronisasi: `ae0f368f0cb6964d0b0feb0702cbf90fc423ae2a`.

## 3. Temuan data kamus
Pemeriksaan `data/app_words.json`:
- 11.983 entri.
- 11.733 memiliki POS.
- 250 tidak memiliki POS (2,09%).
- POS mencakup kata benda, kata kerja, kata sifat, kata ganti, kata keterangan, kata ukuran, dan kategori lain.
- Sebagian nilai `pos_id` masih berupa kode yang belum dipetakan ke label Indonesia.

Contoh:
- 咖啡, 茶, 水, 牛奶: POS kata benda; tema minuman tersedia untuk keempatnya.
- 蜂蜜: POS kata benda, tetapi tidak memiliki tema minuman. Secara semantik madu adalah bahan/produk pangan; 蜂蜜水 adalah minuman. Jangan menganggap setiap kata benda otomatis cocok dengan slot minuman.

Pemeriksaan `data/cidict_semantic_index.json` dari main:
- 122.342 entri.
- 196.436 definisi.
- Semua definisi yang diperiksa memiliki `context: unknown`.
- Contoh penggunaan kosong pada entri yang diperiksa.
- Belum cukup sebagai klasifikasi semantik siap pakai.

## 4. Temuan mesin komunikasi
Branch kerja sudah memiliki:
- `latihan.html`
- `communication/engine.js`
- `data/communication/chunks.json`
- `data/communication/patterns.json`
- `data/communication/drills.json`
- `data/communication/conversations.json`
- `data/communication/curriculum.json`

Hitungan data saat audit:
- 14 chunks
- 7 patterns
- 8 drills
- 3 conversations
- 2 curriculum stages

UI saat ini menampilkan empat mode: Ungkapan, Pola Kalimat, Tanya-Jawab, Percakapan. Kosakata Produktif belum menjadi mode tersendiri; dialog contoh dan percakapan dua arah belum dipisah secara konseptual di UI.

Temuan referensi yang ditemukan saat audit awal: chunk `intro_country` merujuk `p_identity`, tetapi ID pola itu tidak ditemukan. **Sudah diperbaiki** dengan menambahkan pola `p_identity` (Subjek + 是 + negara + 人), menghubungkannya ke drill `d_country_1`, dan memasukkannya ke kurikulum `starter_01`.

### Uji kasus minuman
- Drill `d_want_1` menerima susu (牛奶), tetapi tidak madu (蜂蜜).
- Percakapan kafe `c_order_drink` hanya menerima teh, air, dan kopi; susu dan madu ditolak.
- Mesin memakai daftar jawaban eksplisit/variasi, bukan penalaran semantik kamus.

Batasan: POS membantu memfilter tipe kata, tetapi penerimaan jawaban harus mempertimbangkan konteks, makna, slot pola, dan konstruksi Mandarin.

## 5. Status blueprint
Dokumen `docs/BLUEPRINT_UI_BERCAPAK_V1.md` dibuat sebagai rancangan target enam modul:
1. Communication Chunks
2. Pola Kalimat Inti
3. Kosakata Produktif
4. Q&A Drilling
5. Percakapan Dua Arah
6. Conversation Patterns

Keenam modul merupakan ruang belajar berbeda yang berbagi data berdasarkan ID/tema. Fitur lama tetap berada di Perpustakaan/Pondasi Bahasa dan tidak dihapus.

## 6. Pengujian dan batasan
- Pemeriksaan struktur/referensi JSON menemukan satu referensi pola rusak (`intro_country -> p_identity`).
- Pemeriksaan sebelumnya pada checkpoint 15 melaporkan 18 pemeriksaan terisolasi lulus; itu bukan uji browser end-to-end.
- Browser, TTS, penyimpanan progres, responsif, dan offline end-to-end belum diverifikasi pada perangkat pengguna.
- Jangan mengklaim speech recognition tersedia hanya karena TTS ada.

## 7. Langkah berikutnya
1. Audit seluruh kontrak data komunikasi dan halaman latihan.
2. Verifikasi semua referensi silang dan perbaiki referensi rusak dengan dasar konten.
3. Rancang skema kategori semantik produktif menggunakan tema yang sudah ada, bukan langsung memakai semua definisi CIDICT.
4. Rancang validator bertingkat: jawaban eksplisit, variasi, pola/slot, kategori semantik, lalu status belum dapat dinilai.
5. Rancang pemisahan UI Conversation Patterns dan Percakapan Dua Arah tanpa menggandakan sumber dialog.
6. Implementasi bertahap di branch kerja; pertahankan fitur lama dan jangan merge ke main.


## 8. Audit lanjutan kategori semantik (temuan tambahan)

Pemeriksaan `data/index_theme.json` menemukan 134 tema. Tema `ext_beverage` berisi 69 kata tetapi tercampur dengan banyak makanan, bahan, dan aktivitas makan (misalnya 包子, 午餐, 月饼, 海鲜, 火锅, 盐, 羊肉, 面包, 饺子). Karena itu theme ini tidak aman dipakai langsung untuk mengesahkan slot minuman.

Audit terpisah disimpan di `docs/AUDIT_POS_SEMANTIK_V1.md`. Rekomendasi: kategori semantik produktif harus dikurasi dan dipisahkan dari tema sumber; POS hanya filter kasar. Kategori perlu membedakan minuman siap konsumsi, bahan minuman, makanan, dan item ambigu. `蜂蜜` tidak otomatis menjadi minuman; `蜂蜜水` dapat diterima jika konstruksi dan maknanya diverifikasi.
