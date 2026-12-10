# Audit 30 — Keterhubungan Materi dan Jalur Belajar

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: hanya dibaca, tidak diubah.

## Cakupan
- `latihan.html`
- `communication/engine.js`
- `data/communication/chunks.json`
- `data/communication/patterns.json`
- `data/communication/drills.json`
- `data/communication/conversations.json`
- `data/communication/curriculum.json`

## Yang sudah tersambung
1. Navigasi utama di `latihan.html` menyediakan akses ke Ungkapan, Pola Kalimat, Tanya-Jawab, dan Percakapan.
2. Item ungkapan menampilkan tombol menuju daftar Pola Kalimat terkait melalui `pattern_ids`.
3. Setiap pola kalimat memiliki referensi drill yang valid; tombol "Latih pola ini" mencari drill yang memiliki `pattern_ids` terkait.
4. Seluruh 11 drill memiliki `expected_answers` sehingga tampilan contoh jawaban tidak gagal karena daftar jawaban tidak tersedia.
5. Tiga percakapan memiliki giliran yang dapat dijawab (melalui input, pilihan, atau referensi drill); seluruh percakapan direferensikan oleh kurikulum.
6. Tautan fondasi ke Kamus, Flashcard, Word Builder, Tata Bahasa, Peta Bahasa, Bacaan, dan Tone tetap tersedia di halaman latihan.

## Temuan yang perlu ditindaklanjuti

### A. CTA tahap belum membuka materi tahap
Halaman beranda menghitung tahap yang direkomendasikan dan menampilkan judul serta tujuan tahap. Namun tombolnya selalu menjalankan `nav('chunks')`, yang menampilkan seluruh ungkapan, bukan hanya `chunk_ids` tahap tersebut. Navigasi Pola, Tanya-Jawab, dan Percakapan juga menampilkan semua materi tanpa konteks tahap aktif.

Dampak: rekomendasi tahap belum menjadi pengalaman belajar bertahap. Pengguna bisa masuk ke materi tahap berikutnya atau materi yang belum relevan.

### B. Materi lokasi berada di luar kurikulum
Referensi berikut valid dan saling terhubung, tetapi tidak muncul di `curriculum.json`:
- chunk: `ask_where`
- pattern: `p_location`
- drill: `d_where_1`

Ketiganya tetap dapat ditemukan melalui halaman Ungkapan, Pola Kalimat, dan Tanya-Jawab. Ini bukan materi hilang atau tidak dapat diakses; hanya belum menjadi bagian dari kriteria dan urutan tahap kurikulum.

### C. Drill mandiri bantuan belum ditautkan ke pola
`d_help_1` tercantum di tahap `starter_02` dan chunk `polite_help` juga ada di tahap itu, tetapi drill ini tidak memiliki `pattern_ids`. Tidak ada pola yang mengklaimnya sebagai latihan. Materinya masih dapat dibuka melalui daftar Tanya-Jawab, tetapi jalur chunk → pattern → drill tidak menghubungkannya.

### D. Tanya-Jawab umum berjalan dalam urutan global
Tombol Tanya-Jawab memulai dari indeks pertama seluruh drill, dan tombol soal berikutnya berjalan melingkar melalui semua 11 drill. Urutan ini tidak dibatasi berdasarkan tahap kurikulum. Dengan demikian, latihan dapat berpindah topik sebelum pengguna menyelesaikan materi tahap yang sedang dipelajari.

### E. Perpindahan dari drill ke percakapan tidak kontekstual
Navigasi memungkinkan pengguna membuka Percakapan, tetapi setelah menyelesaikan latihan pola tidak ada CTA yang mengarahkan ke percakapan relevan. Pengguna harus memilih tab Percakapan dan menentukan dialog sendiri.

## Pemeriksaan referensi
- 14 chunks; satu chunk (`ask_where`) tidak tercantum dalam tahap kurikulum.
- 8 pola; seluruhnya memiliki drill yang cocok.
- 11 drill; satu drill (`d_where_1`) tidak tercantum dalam tahap kurikulum; satu drill (`d_help_1`) tidak ditautkan ke pola.
- 3 percakapan; semuanya masuk ke tahap dan memiliki mekanisme respons.
- Tidak ditemukan referensi ID yang rusak pada relasi yang diperiksa.

## Keputusan
Audit ini tidak mengubah kode atau data materi. Mengubah urutan kurikulum atau memasukkan lokasi ke tahap tertentu tanpa merancang konteks percakapan akan menjadi keputusan pedagogis, bukan sekadar perbaikan teknis.

Rekomendasi implementasi berikutnya:
1. Tambahkan konteks tahap aktif agar tombol "Mulai tahap" membuka hanya chunks, patterns, drills, dan conversations yang terdaftar pada tahap itu.
2. Sediakan mode "Semua materi" untuk eksplorasi bebas, sehingga materi lama dan materi tambahan tetap dapat diakses.
3. Buat keputusan kurikulum khusus untuk materi lokasi: tempatkan sebagai tahap/mini-unit dengan dialog nyata, atau tandai eksplisit sebagai materi pengayaan.
4. Tautkan `d_help_1` ke pola yang sesuai jika secara linguistik memang mewakili pola yang diajarkan; jangan menambahkan `pattern_ids` hanya untuk membuat semua data terlihat terhubung.
5. Setelah alur tahap diterapkan, tambahkan CTA kontekstual dari latihan terakhir menuju percakapan terkait.

## Batas pemeriksaan
Audit dilakukan melalui pembacaan file branch GitHub dan pemeriksaan konsistensi data dengan JavaScript dalam isolate. Tidak dilakukan pengujian browser/localhost, uji suara pada perangkat, maupun GitHub Actions. Tidak ada klaim bahwa interaksi visual telah diuji langsung.
