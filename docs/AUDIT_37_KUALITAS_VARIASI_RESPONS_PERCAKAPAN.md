# Audit 37 — Kualitas dan Variasi Respons Percakapan

Tanggal: 2026-12-10  
Branch: `audit-pengembangan`

## Ruang lingkup

Meninjau konfigurasi respons pada tiga dialog, latihan yang ditautkan ke dialog, normalisasi jawaban, dan validator slot semantik. Fokusnya adalah variasi yang wajar dalam konteks, bukan memperlonggar validasi secara umum.

## Temuan

1. Sapaan pada dialog perkenalan ditautkan ke latihan `d_greet_1`, tetapi latihan hanya menerima `你好`. Balasan sopan `您好` wajar untuk konteks tersebut dan sudah digunakan sebagai opsi pada dialog lain.
2. Jawaban menolak tambahan gula hanya menerima `不要` dan bentuk `不要加糖`. Bentuk `不用了` dan `不加糖` juga wajar dalam konteks pertanyaan `要不要加糖？`.
3. Respons pembayaran tunai belum menerima bentuk singkat `我用现金`, meskipun maknanya sesuai dengan jawaban kanonis `我付现金`.
4. Validator slot minuman sudah membatasi jawaban ke pola `我想喝 + kosakata` dan kategori minuman terkurasi. Kata yang belum dikenal diarahkan ke tinjauan; kategori yang salah tidak otomatis diterima. Kebijakan ini dipertahankan.
5. Jawaban lain tetap menggunakan daftar bentuk yang dikurasi. Audit ini tidak menganggap semua kalimat yang terdengar mirip otomatis benar.

## Perubahan

- `data/communication/drills.json`: menambahkan `您好` sebagai jawaban sah pada `d_greet_1`.
- `data/communication/conversations.json`:
  - menambahkan `不用了。`, `不用了`, `不加糖。`, dan `不加糖` pada jawaban menolak gula;
  - menambahkan `我用现金。` pada jawaban pembayaran tunai.

Tidak mengubah mesin validasi, validator semantik, struktur kurikulum, progres, maupun aturan kelulusan.

## Pemeriksaan statis

- Kedua berkas JSON berhasil diparse setelah perubahan.
- JavaScript `communication/engine.js` dan `communication/validator.js` lolos parsing.
- Semua variasi tambahan ditemukan pada konfigurasi yang tepat.
- Tidak ditemukan satu bentuk jawaban ternormalisasi yang dipetakan ke dua jawaban kanonis berbeda dalam satu pertanyaan.
- Beberapa variasi yang hanya berbeda tanda baca memang menjadi sama setelah normalisasi; ini disengaja dan tidak menimbulkan konflik antarjawaban.
- Tidak dilakukan uji browser atau penilaian linguistik oleh penutur asli.

## Batasan dan pekerjaan berikutnya

Daftar jawaban masih merupakan daftar kurasi, bukan pemahaman bahasa bebas. Untuk menambah variasi lebih luas, setiap kandidat harus ditinjau dari tiga sisi: makna, kesesuaian pragmatik/situasi, dan dampaknya terhadap tindak lanjut dialog. Hindari auto-accept berbasis kemiripan string atau terjemahan mesin yang belum diverifikasi.

## File

- Diubah: `data/communication/drills.json`
- Diubah: `data/communication/conversations.json`
- Dokumentasi: `docs/AUDIT_37_KUALITAS_VARIASI_RESPONS_PERCAKAPAN.md`

Branch `main` tidak diubah.
