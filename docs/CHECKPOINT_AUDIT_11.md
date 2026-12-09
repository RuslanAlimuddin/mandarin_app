# Checkpoint Audit 11 — Respons fleksibel dan jejak percakapan

Tanggal: 2026-12-09  
Branch: `audit-pengembangan`

## Sasaran
Membuat latihan menerima lebih dari satu jawaban Mandarin yang wajar, sekaligus memperlihatkan kontribusi jawaban pelajar di alur dialog.

## Perubahan
1. Validator jawaban menormalkan bentuk Unicode dan tanda baca umum sebelum membandingkan jawaban.
2. Validator menerima daftar jawaban alternatif (`expected_answers` dan `accepted_answers`) dan tetap mendukung pola awalan yang dibatasi.
3. Latihan perkenalan menerima pola `我叫 + nama` dan `我的名字叫 + nama`. Bagian nama dibatasi pada 1–8 karakter Hanzi, huruf Latin, atau titik tengah nama; awalan tanpa nama dan kalimat bebas tidak diterima.
4. Latihan minuman menambahkan alternatif eksplisit: kopi, susu, dan jus, selain air dan teh. Belum digunakan pencocokan semantik bebas.
5. Percakapan menyimpan respons pelajar per giliran selama sesi dan menampilkannya di posisi kronologis di antara ucapan lawan bicara. Pilihan respons juga dicatat, bukan langsung menghilang setelah tombol ditekan.

## Validasi otomatis yang dilakukan
- JavaScript engine lolos pemeriksaan sintaks V8.
- Uji validator: nama biasa (lulus), bentuk alternatif nama (lulus), awalan kosong (ditolak), kalimat liar (ditolak), alternatif kopi dengan tanda baca (lulus), input kosong (ditolak).
- Referensi drill yang dipakai percakapan diperiksa terhadap data drill.
- JSON drill, percakapan, dan kurikulum berhasil diparse.
- Uji browser, tampilan perangkat, TTS, dan offline end-to-end belum dilakukan.

## Batasan desain
- Ini adalah validasi berbasis daftar alternatif dan pola terbatas, bukan AI penilai makna. Jawaban yang belum tercantum dapat tetap ditolak walaupun secara linguistik benar.
- Tidak ada layanan internet atau pengenal suara yang ditambahkan.
- Tidak ada perubahan pada Kamus, Flashcard/SRS, Word Builder, atau data lama.
- Hanya branch `audit-pengembangan` yang diubah; `main` tidak disentuh.
