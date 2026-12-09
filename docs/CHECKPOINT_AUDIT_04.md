# Checkpoint Audit 04 — Inventaris skrip Python dan risiko perubahan data

Tanggal: 2026-12-09
Repository: RuslanAlimuddin/mandarin_app
Branch: audit-pengembangan
HEAD sebelum dokumen: ecbb9d2d4dee5cb6745238b261ad22d1e28b43e6

## Status struktur dan CI
- Tree branch memuat 476 file, termasuk 183 file Python.
- Tidak ditemukan folder .github/workflows pada tree branch.
- Tidak ditemukan berkas konfigurasi uji standar (misalnya pytest.ini, pyproject.toml, requirements.txt, package.json) pada hasil inventaris nama yang relevan.
- GitHub Actions branch audit-pengembangan tidak memiliki workflow run. Ini konsisten dengan tidak adanya workflow yang terlihat di tree; belum ada bukti CI otomatis tersedia.
- main tetap pada commit 3e245d1e9cd4243625f53f536427e872378836d1; branch audit-pengembangan adalah jalur kerja terpisah.

## Klasifikasi awal 183 skrip Python
Klasifikasi berdasarkan nama, lokasi, dan inspeksi sampel kode. Ini bukan klaim bahwa semua 183 skrip sudah dibaca baris demi baris.

1. Pengolah / pembangun data:
   - skrip/dari_data/* dan skrip/dari_py/*
   - generate_wordbuilder_pools.py, generate_phonetic_index.py, build_theme_entries.py, build_remaining_themes.py, complete_reading_json.py, complete_theme_json.py, dan sejenisnya.
   - Sebagian membuat ulang indeks atau JSON besar; wajib audit input/output sebelum dijalankan.

2. Audit / inspeksi / diagnosis:
   - audit_*.py, cek_*.py, inspect_*.py, intip_*.py, scan_*.py, diagnose_*.py, verify_coverage.py, compare_json.py, dan sejenisnya.
   - Banyak yang tampak ditujukan untuk membaca/melaporkan, tetapi tetap perlu memastikan tidak ada side effect sebelum dianggap read-only.

3. Perbaikan / patch / penerapan hasil:
   - perbaiki_*.py, pasang_*.py, terapkan_*.py, patch_*.py, import_corrections.py, dan sebagainya.
   - Kelompok ini berpotensi menulis file data. Banyak skrip memakai flag --apply atau --dry-run, tetapi perilakunya tidak seragam.

4. Penggabungan / migrasi / arsip:
   - gabung*, merge*, split*, arsipkan_pilar3.py, beres_cadangan.py, dan skrip sejenis.
   - Dapat memindahkan atau mengganti data; tidak boleh dijalankan tanpa meninjau daftar target dan backup.

5. Prompt / ekstraksi / sumber luar:
   - generate_prompt_*.py, extract_*.py, scrape_allset_themes.py, fetch_hanzi_etymology.py, unlock_pdf.py dan sejenisnya.
   - Beberapa berpotensi menggunakan sumber eksternal atau memproses file besar; perlu pemeriksaan izin, sumber, dan dependensi.

## Temuan rinci dari sampel skrip

### P1 — Skrip import koreksi dapat menulis langsung tanpa dry-run sebagai default
File: skrip/import_corrections.py
- --dry-run hanya aktif jika flag diberikan; tanpa flag, skrip menulis kata_majemuk_pola.json.
- Penulisan menggunakan file sementara lalu os.replace(), yang baik untuk menghindari file setengah tertulis.
- Namun, tidak ada validasi eksplisit untuk keterangan_id_baru (hanya pola_baru yang divalidasi terhadap daftar enum).
- Path target relatif ke current working directory; salah menjalankan dari direktori yang keliru dapat membaca/menulis file yang bukan dimaksud jika ada file bernama sama.
Rekomendasi: default dry-run; minta --apply eksplisit; pastikan root proyek berdasarkan __file__ atau argumen --root; validasi skema dan jumlah kata; backup sebelum replace; tampilkan diff.

### P1 — Skrip revert batch tidak membalikkan semua jenis perubahan
File: skrip/revert_batch.py
- Dokumentasi dan implementasi hanya mengembalikan field pola dari pola_lama.
- import_corrections.py dapat juga mengubah keterangan_id, tetapi revert_batch.py tidak memulihkan keterangan_lama.
- Revert tidak memeriksa apakah nilai saat ini masih sama dengan pola_baru dari batch yang hendak dibatalkan; perubahan baru yang dibuat setelah batch bisa tertimpa.
Rekomendasi: jangan menganggap skrip ini sebagai rollback penuh. Tambahkan pemeriksaan optimistic-concurrency (hanya revert jika nilai saat ini sama dengan nilai hasil batch), dukung pemulihan keterangan, dan gunakan dry-run default.

### P2 — Skrip arsip Pilar 3 cukup berhati-hati, tetapi hanya jika dijalankan dari root proyek
File: arsipkan_pilar3.py
- Default hanya menampilkan rencana; mutasi memerlukan --apply.
- Membandingkan isi JSON Pilar 3 dan Pilar 5 sebelum memindahkan, dan menolak jika berbeda.
- Path relatif terhadap current working directory; komentar menginstruksikan menjalankan dari C:\mandarin_app.
- Ini membantu menjelaskan mengapa file Pilar 3 aktif tidak ada di backup, tetapi tidak membuktikan kondisi file pada PC saat ini.
Rekomendasi: jangan jalankan ulang otomatis. Periksa keadaan file PC dan isi yang sebenarnya terlebih dahulu.

### P2 — Skrip pembersihan cadangan memindahkan file secara massal
File: beres_cadangan.py
- Default hanya menampilkan rencana; --apply melakukan pemindahan.
- Memindahkan file cadangan lama ke arsip, bukan menghapus.
- Memeriksa ukuran dan lokasi setelah pemindahan dan menulis catatan pemindahan.
Rekomendasi: sebelum --apply, tinjau daftar target, terutama batas umur default 2 hari. Tetap perlakukan sebagai operasi massal.

### P2 — Skrip koreksi bacaan bergantung pada file gzip yang bukan runtime utama
File: terapkan_koreksi_bacaan.py
- Membaca data/cidict_index.json.gz sebagai sumber pemeriksaan.
- Ini adalah jalur untuk skrip koreksi, bukan jalur loader aplikasi kamus yang telah diperiksa sebelumnya (loader aplikasi meminta data/cidict_index.json).
- Dengan demikian, dua file tersebut memiliki peran berbeda: jangan menyamakan file gzip backup dengan input runtime.
- Skrip memiliki mode lihat-dulu dan --apply, serta membuat backup per file sebelum menulis dan memvalidasi hasil.
Rekomendasi: pastikan gzip dan JSON runtime berasal dari snapshot data yang konsisten sebelum menjalankan skrip koreksi.

### P2 — Skrip penerapan koreksi lain memiliki risiko overwrite yang harus diaudit per file
Contoh yang diperiksa: perbaiki_frasa.py, perbaiki_majemuk.py, perbaiki_li_netral.py, perbaiki_li_berkas_lain.py, perbaiki_nuance.py, perbaiki_nada_lama.py, terapkan_nada_nuance.py, segarkan_tone_drills.py, pasang_pilar12.py, pasang_pilar13.py.
- Banyak memakai backup timestamp dan pemeriksaan hasil tulis.
- Beberapa memerlukan --apply; yang lain menggunakan argparse.
- Karena setiap skrip punya daftar target dan aturan transformasi yang berbeda, backup saja tidak menjamin hasil semantik benar.
Rekomendasi: jangan menjalankan skrip batch secara massal. Audit satu per satu berdasarkan target file, transformasi, dry-run, dan verifikasi pascatulis.

## Batas kepastian
- Tidak semua 183 skrip telah diperiksa penuh; kategori di atas adalah klasifikasi awal.
- Belum ada uji eksekusi atau kompilasi pada lingkungan PC pengguna.
- Belum ada validasi atas tiga file data yang masih ditunggu.
- Belum ada perubahan aplikasi atau skrip yang dilakukan pada checkpoint ini.

## Rencana berikutnya
1. Inventaris semua jalur JSON yang dirujuk HTML/JS dan cocokkan dengan tree GitHub; tandai file runtime, opsional, dan file yang hanya dipakai skrip.
2. Audit skrip yang melakukan operasi jaringan/subprocess/arsip atau overwrite massal.
3. Saat file PC tersedia, validasi pilar_3.json, cidict_index.json, dan cidict_semantic_index.json.
4. Setelah itu, ajukan patch kecil untuk masalah keamanan render dan pesan error, pada branch audit-pengembangan saja.
