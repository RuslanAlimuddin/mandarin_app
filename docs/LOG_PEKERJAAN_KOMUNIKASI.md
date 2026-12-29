# Log Pekerjaan — Mandarin Interaktif / Komunikasi

## 28 Desember 2026 — Serah-terima aman setelah Tahap 48

**Branch:** `audit-pengembangan`

### Perubahan yang menjadi dasar checkpoint

Pekerjaan Tahap 48 sebelumnya telah commit ke branch:
- `data/communication/curriculum.json` — menambahkan `starter_48`.
- `data/communication/patterns.json` — menambahkan 3 pola.
- `data/communication/chunks.json` — menambahkan 6 chunks.
- `data/communication/drills.json` — menambahkan 6 drills.
- `data/communication/conversations.json` — menambahkan `c_present_briefing_defend_recommendation` dengan 6 giliran.
- `communication/tests/curriculum-progression.test.js` — menambahkan assertion Tahap 48.

Commit data/tes terakhir sebelum dokumen serah-terima: `ee57b294f41c182db9c1b82b94d217e92e5bbfba`.

### Validasi yang dilakukan

- Jumlah data: 48 tahap, 147 pola, 285 chunks, 284 drills, 51 percakapan.
- Referensi antardata: tidak ditemukan referensi hilang.
- ID: tidak ditemukan duplikasi pada ID tahap, pola, chunks, drills, atau percakapan.
- Percakapan Tahap 48: 6 giliran; semua giliran memiliki Pinyin dan jawaban contoh ber-Pinyin.
- Kamus: 90 istilah Hanzi yang dipakai Tahap 48 ditemukan di `data/app_words.json`.
- Assertion khusus Tahap 48 ada di file tes.
- Branch `main` tetap pada SHA `d7ef61d9e0481803316998ca3014b1a161008ee2` pada pemeriksaan terakhir sebelum commit dokumen.

### Batas validasi

Tes Node, seluruh suite, browser, TTS, mikrofon, dan uji offline belum dijalankan untuk checkpoint ini. Pemeriksaan yang disebut lulus di atas adalah validasi struktur/referensi, bukan uji runtime.

### Pekerjaan pada serah-terima ini

Membuat/memperbarui dokumen status, log, checkpoint, dan addendum blueprint komunikasi. Tidak menambahkan unit kurikulum, batch konten, kategori, fitur, atau perubahan skema/prompt.

## Fase 4 — 28–29 Desember 2026

- Baseline tes komunikasi: 3/16 lulus; setelah triase/perbaikan: 16/16.
- Branch `fase4-pengujian-evaluasi` dibuat dari checkpoint Tahap 48 dan
  di-push untuk uji perangkat; `audit-pengembangan` dan `main` tidak diubah.
- Tes lite Android: tampilan, TTS, progres lokal, dan mikrofon HTTPS lulus.
- Temuan: penerimaan jawaban Tahap 48 terlalu sempit. Diterapkan variasi
  jawaban masuk akal, petunjuk bertingkat pola → unsur/batasan → contoh,
  umpan balik diagnostik, dan penerimaan rubrik bila semua unsur terpenuhi.
- Hasil terakhir: 17/17 tes komunikasi lulus; tes ulang lite pengguna
  menunjukkan suara dan petunjuk berfungsi serta contoh drill/percakapan
  yang dicoba diterima benar.
- Detail dan batas pengujian dicatat di
  `docs/LAPORAN_FASE4_PENGUJIAN_EVALUASI.md`.
- Lite gabungan 9 menu (29 Desember 2026): halaman lite terpisah dengan
  contoh kecil interaktif dites pengguna di HP Android; hasil 9/9 menu
  ditandai berfungsi (Beranda, Latihan Komunikasi, Kamus, Flashcard, Word
  Builder, Tata Bahasa, Peta Bahasa, Bacaan Bertingkat, Latihan Nada).
  Batas: belum membuktikan aplikasi utama dengan seluruh data aslinya
  maupun penggunaan offline materi inti; v1 belum dinyatakan rampung.
- Tes offline Tahap 1 Android (29 Desember 2026): rancangan dua tahap
  disetujui. Lite gabungan 9 menu satu file HTML bersih tanpa rujukan
  internet dites dalam mode pesawat; hasil 9/9 berfungsi, suara Dengarkan
  jelas, penanda progres persisten. Bunyi Putar Nada dinilai tidak jelas
  (kontur sintetis, bukan ucapan). Tahap 2 PC data asli belum dijalankan.
