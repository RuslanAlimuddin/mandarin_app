# Checkpoint Audit 08 — Paket Data Komunikasi Pertama

Tanggal: 2026-12-09

## Posisi
- Branch: `audit-pengembangan`
- Desain produk disimpan pada Checkpoint Audit 07.
- Dataset awal berada di `data/communication/`.
- `main` tidak diubah dan tidak ada merge.

## Berkas baru
- `data/communication/chunks.json` — 10 ungkapan.
- `data/communication/patterns.json` — 4 pola (sapaan, nama, keinginan, lokasi).
- `data/communication/drills.json` — 8 latihan tanya-jawab.
- `data/communication/conversations.json` — 2 dialog (berkenalan, memesan minuman).
- `data/communication/curriculum.json` — 2 tahap kurikulum yang menghubungkan materi.

## Validasi yang dilakukan
- Semua berkas berhasil diambil kembali dari branch dan diparse sebagai JSON.
- Pemeriksaan relasi ID antar-chunk, pola, drill, percakapan, dan kurikulum: **0 referensi yang hilang**.
- Ditemukan dan diperbaiki inkonsistensi penamaan: nilai terjemahan/judul berupa teks langsung sekarang memakai field `meaning` dan `title`, bukan nama `*_id` yang seolah-olah berisi ID.
- Pemeriksaan ini adalah validasi struktur JSON dan relasi, bukan pemeriksaan ahli bahasa menyeluruh atau uji browser.

## Catatan kualitas materi
- Paket ini adalah contoh awal untuk membuktikan struktur lintas fitur, belum dianggap sebagai kurikulum lengkap atau final.
- Jawaban drill memiliki beberapa alternatif yang eksplisit; penilaian bebas masih perlu diperluas agar tidak menolak jawaban Mandarin alami yang setara.
- Dialog memakai turn dengan stimulus dan respons pengguna; UI perlu benar-benar menahan giliran sampai pengguna merespons.
- Ada 4 pola, meski target desain awal menyebut 3 sebagai kisaran; pola lokasi disertakan karena mendukung ungkapan tanya lokasi yang sudah ada.

## Batasan yang tetap berlaku
- Tidak ada dataset lama yang ditimpa atau dihapus.
- Tidak ada skrip Python legacy yang dijalankan.
- Belum ada uji pada browser/perangkat lokal pengguna.
- Perubahan hanya pada `audit-pengembangan`.

## Berikutnya
Bangun halaman prototipe baru `latihan.html` dan modul pendukung yang memuat data ini secara offline. Implementasikan empat mode, mulai dengan satu alur yang dapat dipakai: memilih ungkapan, melihat pola terkait, menjawab drill, lalu menjalankan percakapan dengan giliran pengguna.
