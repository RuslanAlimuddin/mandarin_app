# Checkpoint Audit 03 — Audit lintas-modul dan keamanan render

Tanggal pemeriksaan: 2026-12-09
Repository: RuslanAlimuddin/mandarin_app
Branch kerja: audit-pengembangan
HEAD yang diperiksa: 3e245d1e9cd4243625f53f536427e872378836d1

## Batas audit
- Pemeriksaan dilakukan pada salinan GitHub di branch audit-pengembangan.
- Branch main tidak diubah.
- Belum ada perubahan pada kode aplikasi.
- PC pengguna tetap menjadi sumber runtime yang sebenarnya. Ketidakhadiran file di backup GitHub tidak membuktikan file tersebut tidak ada di PC.
- Tiga berkas yang masih ditunggu untuk audit data: data/pelajaran/pilar_3.json, data/cidict_index.json, data/cidict_semantic_index.json.

## Status CI dan commit
- HEAD branch audit-pengembangan masih 3e245d1e9cd4243625f53f536427e872378836d1.
- Pemeriksaan GitHub Actions untuk branch audit-pengembangan mengembalikan 0 workflow runs. Dengan demikian tidak ada hasil CI branch ini yang dapat dinilai lulus/gagal; ini bukan bukti bahwa pengujian lokal gagal.
- Commit HEAD tercatat bertanggal 2026-11-28 dan berjudul "Upload blueprint/BLUEPRINT_v49.md".

## Peta dependensi runtime yang sudah diverifikasi
- index.html memuat data/app_words.json melalui loadAppWords(), dengan Promise cache.
- kamus/kamus-data.js memuat data/app_words.json; kemudian memuat index_radical.json, index_stroke.json, index_theme.json, index_phonetic.json, produktif_karakter.json, index_kelompok_khusus.json, dan confusion_groups.json melalui Promise.all.
- kamus/kamus-data.js memuat data/cidict_index.json secara lazy (saat diperlukan), bukan data/cidict_index.json.gz.
- kamus/kamus-data.js memulai loadCharEtymology() tanpa await, sehingga status pemuatan data etimologi berjalan paralel dengan proses menampilkan kamus.
- peta-bahasa.html memuat data/pelajaran/pilar_N.json saat pelajaran pilar dibuka dan menyimpan hasil render ke PELAJARAN_CACHE.
- tatabahasa.html memuat data/grammar_hsk1..9.json atau data/grammar_afiks.json secara lazy dan cache.
- flashcard/flashcard-init.js memanggil pemuatan data inti, fonetik, nuance_pairs.json, kata_majemuk_pola.json, afiks_kamus.json, dan confusion_groups.json.
- wordbuilder/wordbuilder-init.js memuat wb_pools.json dan pattern_explanations.json.

## Temuan prioritas

### P1 — Risiko injeksi HTML dari konten pelajaran
File: peta-bahasa.html
Fungsi: renderPelajaranBlock() dan renderPelajaranJSON()
- Field block.teks pada tipe paragraf dan peringatan dimasukkan langsung ke template HTML.
- Item block.daftar dan sel block.baris juga dimasukkan langsung ke HTML.
- data.ringkasan juga dimasukkan langsung.
- Sebaliknya, judul bagian, kolom tabel, dan data contoh tertentu sudah melalui escHtml().
Dampak: bila JSON pelajaran berisi markup atau skrip yang tidak dipercaya, browser dapat menafsirkannya sebagai HTML aktif. Karena data pelajaran dapat dibuat/diimpor dari luar, ini merupakan risiko XSS (cross-site scripting/injeksi skrip lintas situs) pada konteks aplikasi lokal.
Rekomendasi: tetapkan kontrak konten dengan jelas. Jika konten hanya teks, escape semua field teks. Jika beberapa tag HTML memang diperlukan untuk penekanan/pinyin, gunakan sanitizer dengan allowlist tag dan atribut yang sempit. Jangan sekadar menghapus semua tag tanpa memeriksa kebutuhan format.

### P2 — Pesan error pelajaran menyamakan beberapa kondisi
File: peta-bahasa.html, loadPelajaran()
- Semua kegagalan fetch, HTTP non-2xx, dan JSON parse error masuk ke catch yang sama.
- Pesan yang ditampilkan menyatakan pelajaran belum dibuat.
Dampak: gangguan server lokal, path salah, file rusak, atau JSON tidak valid dapat disalahartikan sebagai materi memang belum tersedia.
Rekomendasi: bedakan HTTP 404 (belum tersedia), kegagalan jaringan/akses, dan JSON tidak valid. Pertahankan pesan yang ramah bagi pengguna.

### P2 — Pemuatan cidict dan data etimologi tidak seragam
File: kamus/kamus-data.js
- Cidict diminta dari data/cidict_index.json, bukan file .gz. Ini sesuai keterangan pengguna bahwa JSON asli tersedia pada PC dan .gz di GitHub hanya salinan kompresi untuk mengatasi batas unggah.
- loadCharEtymology() dipanggil tanpa await; UI dapat berjalan sebelum data etimologi selesai dimuat. Perlu diuji apakah tampilan detail melakukan fallback dengan benar ketika pengguna membuka kata sangat cepat.
Rekomendasi: uji kondisi lambat/offline dan pastikan kegagalan sumber etimologi tidak merusak fitur kamus lainnya. Jangan mengganti jalur JSON dengan .gz sebelum ada rancangan dekompresi yang diuji di browser target.

### P3 — Kegagalan sebagian pada index kamus perlu dipastikan secara eksplisit
File: kamus/kamus-data.js, loadIndexFiles()
- Tujuh fetch dijalankan dengan Promise.all. Respons HTTP non-OK diabaikan per berkas, tetapi kegagalan jaringan yang melempar exception dapat membuat keseluruhan Promise.all masuk catch.
- Akibatnya, index yang sebenarnya berhasil diunduh dapat tidak diproses jika salah satu request melempar exception sebelum hasil diproses.
Rekomendasi: pertimbangkan penanganan per-berkas (misalnya allSettled atau helper fetch terisolasi), dengan status tiap index agar fitur yang masih tersedia tetap dapat dipakai.

## Hal yang belum dinyatakan lolos
- Validitas isi dan skema tiga file yang sedang ditunggu.
- Konsistensi jumlah data dan referensi antar-index.
- Audit lengkap seluruh 183 skrip Python dan penentuan skrip mana yang masih aktif/aman dijalankan.
- Pengujian offline dan browser aktual pada PC pengguna.
- Uji sanitasi HTML dengan data pelajaran nyata.
- Uji regresi untuk seluruh fitur kamus, flashcard, tata bahasa, dan wordbuilder.

## Langkah berikutnya
1. Lanjutkan inventaris dependensi JSON dari semua HTML/JS dan cocokkan dengan tree branch.
2. Klasifikasikan skrip Python berdasarkan fungsi, input/output, risiko overwrite/delete, dan apakah masih relevan.
3. Saat tiga file dari PC diunggah, validasi skema, ukuran, encoding, jumlah entri, duplikasi, dan hubungan antar-index.
4. Setelah temuan stabil, siapkan perbaikan terukur pada branch audit-pengembangan saja dan jalankan pengujian yang tersedia.
