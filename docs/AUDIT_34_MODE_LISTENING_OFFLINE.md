# Audit 34 — Mode Listening Offline

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`

## Tujuan

Menambahkan latihan pemahaman audio dasar yang berjalan dengan sumber materi lokal, tanpa mikrofon, speech recognition, API, atau ketergantungan jaringan tambahan.

## Hasil pemeriksaan materi

- `data/communication/chunks.json` berisi 14 ungkapan dengan Hanzi, pinyin, arti, dan `audio_text`.
- Seluruh 14 item dapat menjadi sumber soal karena memiliki teks audio atau Hanzi sebagai fallback.
- Kurikulum memiliki 3 tahap dengan masing-masing 6, 3, dan 4 ungkapan.
- Arti setiap ungkapan pada ketiga kumpulan tahap tersebut unik setelah normalisasi sederhana.

## Implementasi

1. Menambahkan menu dan kartu beranda **Listening**.
2. Mengambil soal dari `items('chunks')`, sehingga mode tahap hanya memakai ungkapan milik tahap aktif; mode bebas memakai semua ungkapan.
3. Teks Hanzi dan pinyin disembunyikan ketika soal dimulai.
4. Audio diputar melalui fungsi `speak()` yang sudah ada, memakai helper aplikasi atau Web Speech API browser, dengan fallback pesan jika suara tidak tersedia.
5. Menyediakan pilihan arti dan input untuk mengetik arti dalam bahasa Indonesia.
6. Setelah jawaban diperiksa, sistem memberi umpan balik dan membuka Hanzi, pinyin, serta arti.
7. Tombol berikutnya berpindah ke soal selanjutnya.
8. Tidak menambah file data, dependensi eksternal, penyimpanan progres baru, atau mengubah kriteria kelulusan tahap.

## Pemeriksaan statis

- JavaScript `communication/engine.js` lolos parsing melalui `new Function()`.
- Menu Listening ditemukan pada `latihan.html`.
- Pemeriksaan jumlah pilihan berdasarkan data kurikulum:
  - `starter_01`: 6 soal, masing-masing 4 pilihan.
  - `starter_02`: 3 soal, masing-masing 3 pilihan.
  - `starter_03`: 4 soal, masing-masing 4 pilihan.
- Semua opsi pengalih berasal dari arti ungkapan lain dalam kumpulan tahap yang sama; tidak membuat distractor dari materi luar tahap.

## Batasan yang diketahui

- Fitur ini melatih pemahaman arti ungkapan dari audio, bukan kemampuan mengucapkan Mandarin.
- Ketersediaan dan kualitas suara tetap bergantung pada helper audio atau dukungan TTS perangkat/browser. Browser tertentu dapat memerlukan koneksi untuk suara tertentu; audit ini tidak mengklaim seluruh suara pasti offline.
- Input ketik saat ini memeriksa kecocokan arti bahasa Indonesia secara normalisasi sederhana, bukan menerima parafrasa bebas.
- Pilihan jawaban tidak diacak secara acak; urutannya berputar deterministik mengikuti soal.
- Belum dilakukan pengujian langsung di browser, perangkat, speaker, mode offline, maupun screen reader.
- Listening tidak mengubah progres drill/percakapan dan tidak otomatis memenuhi kriteria penyelesaian tahap.

## File yang diubah

- `communication/engine.js`
- `latihan.html`

Tidak ada perubahan pada `main`.