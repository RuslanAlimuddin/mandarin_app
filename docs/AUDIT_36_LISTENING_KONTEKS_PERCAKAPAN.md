# Audit 36 — Listening Berbasis Konteks Percakapan

Tanggal: 2026-12-10  
Branch: `audit-pengembangan`

## Temuan data

Pemeriksaan `data/communication/conversations.json` menunjukkan:

- Tersedia 3 dialog: perkenalan, memesan minuman, dan membeli buah.
- Seluruh 12 ujaran lawan bicara memiliki `audio_text`.
- Seluruh 12 ujaran memiliki jalur respons: latihan yang terhubung ke drill, `response_options`, atau `response_input`.
- Data respons telah menyediakan jawaban yang diterima dan, pada sebagian besar respons, tindak lanjut lawan bicara. Karena itu audit ini tidak menambah dialog, pilihan jawaban, atau kunci jawaban buatan.
- Giliran yang disimpan dalam data adalah ujaran lawan bicara (speaker A); respons pengguna dibentuk dari konfigurasi respons pada giliran tersebut.

## Perubahan

Pada `communication/engine.js`:

1. Menambahkan tombol **Sembunyikan teks ujaran** pada layar praktik percakapan.
2. Ketika aktif, Hanzi untuk ujaran yang sedang diuji diganti penanda teks tersembunyi. Pengguna tetap dapat mendengarkan audio dan menjawab dengan mekanisme respons asli dialog.
3. Konteks dialog sebelumnya dan jawaban yang sudah diberikan tetap terlihat.
4. Pengguna dapat menampilkan kembali teks ujaran kapan saja.
5. Status sembunyi direset saat berpindah ke giliran berikutnya.

Perubahan ini memperkuat latihan listening kontekstual tanpa membuat mode baru yang menduplikasi mesin percakapan.

## Pemeriksaan

- JavaScript lolos pemeriksaan parsing menggunakan `new Function()`.
- Pemeriksaan statis memastikan state sembunyi, kondisi penyembunyian ujaran aktif, tombol tampilkan kembali, reset antar-giliran, dan penggunaan helper audio lama tersedia.
- Tidak mengubah data percakapan, jawaban yang diterima, aturan penilaian, progres kurikulum, atau fitur fondasi.
- Tidak menambahkan mikrofon, speech recognition, API, maupun ketergantungan online.
- Belum dilakukan uji browser, perangkat audio, atau pengujian offline langsung.

## Batasan

- Fitur ini menyembunyikan teks ujaran aktif, bukan memutar seluruh dialog sebagai satu berkas audio. Audio tetap diputar per giliran melalui mekanisme TTS/helper yang sudah ada.
- Pengguna masih dapat memilih menampilkan teks sebelum menjawab; ini merupakan bantuan belajar, bukan pengamanan ujian.
- Semua ujaran lawan bicara dalam data saat ini memakai speaker A. Dialog dua arah tetap direpresentasikan melalui jawaban pengguna dan tindak lanjut yang dibangkitkan dari data respons.

## File

- Diubah: `communication/engine.js`
- Dokumentasi: `docs/AUDIT_36_LISTENING_KONTEKS_PERCAKAPAN.md`

Branch `main` tidak diubah.
