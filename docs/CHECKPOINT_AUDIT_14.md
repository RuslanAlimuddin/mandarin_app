# Checkpoint Audit 14 — Percakapan kafe adaptif dan variasi jawaban

Tanggal: 2026-12-09  
Branch: `audit-pengembangan`  
Basis: Audit 13, commit `2d88684e5ef54d0e013c70d1e862fbeaf64ed739`

## Sasaran
Mengubah latihan pemesanan minuman dari satu jawaban input menjadi percakapan beberapa giliran yang menuntut respons lanjutan, sekaligus menerima variasi kalimat yang maknanya setara secara eksplisit.

## Perubahan
1. `communication/engine.js` menambahkan helper `findAcceptedAnswer(cfg, value)`.
2. Kontrak `response_input.accepted_answers` kini mendukung `accepted_forms` sebagai daftar variasi jawaban yang diterima untuk satu respons kanonis.
3. Skenario `c_order_drink` kini terdiri dari empat giliran:
   - Penjual menanyakan minuman.
   - Pelajar mengetik pilihan teh, air, atau kopi.
   - Penjual bertanya `要不要加糖？` (mau ditambah gula atau tidak).
   - Penjual menutup dengan `好的，请稍等！`.
4. Pilihan minuman menerima variasi yang terdaftar:
   - Teh: `我想喝茶。`, `我想喝一杯茶。`, `我要一杯茶。`
   - Air: `我想喝水。`, `我想喝一杯水。`, `我要一杯水。`
   - Kopi: `我想喝咖啡。`, `我想喝一杯咖啡。`, `我要一杯咖啡。`
5. Pertanyaan gula menerima dua kelompok jawaban:
   - Ya: `要。`, `要加糖。`
   - Tidak: `不要。`, `不要加糖。`
6. Setiap jawaban memiliki respons penjual dengan Hanzi, pinyin, dan arti. Transkrip menggunakan mekanisme respons/follow-up yang sudah ada.
7. Penilaian tetap berupa pencocokan eksplisit setelah normalisasi; tidak ditambahkan AI, internet, pengenal suara, ataupun penilaian semantik terbuka.

## Validasi otomatis
Pemeriksaan JavaScript/JSON terisolasi pada source terbaru:
- Sintaks JavaScript engine: lulus.
- Parse JSON percakapan: lulus.
- Jumlah giliran skenario kafe: 4.
- Variasi jawaban teh, air, dan kopi: diterima.
- Jawaban ya/tidak untuk gula: diterima.
- Jawaban yang tidak terdaftar (contoh: susu) ditolak.
- Input kosong ditolak.
- Semua respons bercabang memiliki Hanzi, pinyin, dan arti.
- Total: 12 pemeriksaan lulus.

## Status CI dan pengujian manual
- GitHub Actions pada branch ini melaporkan 0 workflow runs; tidak ada hasil CI yang dapat dinyatakan lulus.
- Browser/perangkat nyata, navigasi transkrip, TTS, penyimpanan progres, dan offline end-to-end belum diuji.
- Validasi di atas adalah pemeriksaan otomatis terisolasi atas source yang diambil dari branch, bukan pengujian browser penuh.

## Perlindungan branch
- Semua perubahan hanya pada `audit-pengembangan`.
- `main` tidak diubah atau digabung.
- SHA `main` saat checkpoint: `3e245d1e9cd4243625f53f536427e872378836d1`.

## Langkah lanjutan
1. Tambahkan skenario sehari-hari kedua (misalnya belanja atau bertanya arah) dengan pola percakapan bercabang.
2. Kembangkan tingkat bantuan bertahap: contoh lengkap, petunjuk pola, lalu tanpa petunjuk.
3. Setelah skenario cukup, bangun pengulangan terarah untuk jawaban yang sering salah tanpa membuat penyimpanan progres/SRS kedua.
4. Uji seluruh alur melalui browser pada server lokal/static host, termasuk fallback TTS dan pemuatan data offline.
