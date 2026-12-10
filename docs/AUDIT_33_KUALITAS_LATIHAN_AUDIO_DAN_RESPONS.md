# Audit 33 — Kualitas latihan, audio, dan respons percakapan

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Tujuan
Menilai apakah latihan yang tersedia mendorong pemahaman instruksi, produksi jawaban mandiri, mendengarkan audio, dan praktik percakapan. Audit ini tidak menambah fitur yang membutuhkan layanan online sebelum kebutuhan offline/online diputuskan.

## Hasil pemeriksaan

### 1. Audio yang tersedia
- Semua giliran percakapan pada tiga dialog memiliki `audio_text`.
- Ungkapan dan contoh pola menyediakan tombol untuk memutar suara.
- Fungsi `speak()` memakai `window.speak` jika tersedia, lalu fallback ke Web Speech API `speechSynthesis` dengan bahasa `zh-CN`.
- Tidak ada pemeriksaan runtime pada browser/perangkat, sehingga ketersediaan suara Mandarin dan kualitas pelafalan belum dapat dijamin.

### 2. Respons pengguna
- Dialog perkenalan memakai jawaban teks yang diperiksa terhadap drill terkait, lalu pilihan teks untuk giliran penutup.
- Dialog pemesanan minuman menyediakan isian teks bebas dengan daftar jawaban yang diterima dan validasi slot semantik untuk minuman.
- Dialog belanja buah menyediakan isian teks untuk beberapa giliran dan respons yang terstruktur.
- Tidak ditemukan giliran pengguna tanpa mekanisme respons pada tiga dialog yang diperiksa.
- Namun, tidak ada input mikrofon, speech recognition, atau penilaian pelafalan/ketepatan ucapan. Memutar audio lalu mengetik jawaban hanya menguji pemahaman dan produksi tulisan, bukan kemampuan berbicara.

### 3. Keterbatasan penting dan keputusan
Pengenalan suara browser tidak boleh diasumsikan berjalan offline atau tersedia seragam di semua browser/perangkat. Menambahkan `SpeechRecognition` langsung sekarang berisiko menciptakan fitur yang tampak tersedia tetapi gagal pada perangkat pengguna atau diam-diam memerlukan jaringan.

Keputusan audit:
- Pertahankan text-to-speech sebagai fitur pendukung yang memiliki fallback.
- Jangan mengklaim aplikasi sudah memiliki latihan berbicara berbasis suara.
- Pisahkan kebutuhan berikutnya menjadi: (a) mode mendengarkan lalu memilih/mengetik jawaban, yang dapat tetap offline; (b) latihan berbicara melalui mikrofon, yang harus memiliki deteksi dukungan, penjelasan kebutuhan jaringan bila ada, dan fallback tanpa mikrofon.
- Jangan mengirim rekaman suara ke layanan eksternal tanpa keputusan eksplisit dan penjelasan privasi.

### 4. Kualitas pedagogis
- Jawaban drill diperiksa melalui jawaban eksplisit, prefix untuk nama, atau semantic slot untuk minuman.
- Kebijakan istilah tak dikenal pada slot semantik adalah perlu ditinjau, bukan otomatis dianggap salah/benar; ini menghindari penerimaan kosakata yang belum tervalidasi.
- Materi contoh dan petunjuk tersedia, tetapi pengguna masih dapat melihat contoh jawaban. Alur latihan sebaiknya mendorong percobaan mandiri lebih dahulu dan menampilkan bantuan bertahap.
- Data dialog sudah mengandung beberapa pilihan dan respons lanjutan, tetapi belum ada evaluasi pelafalan maupun kelancaran lisan.

## Perubahan kode
Tidak ada perubahan kode atau data pada Audit 33. Tidak ditemukan dasar yang cukup untuk menambahkan pengenalan suara tanpa memastikan target browser, mode offline, dan batas ketergantungan jaringan. Ini keputusan sengaja untuk menghindari fitur yang tidak dapat diandalkan.

## Batas verifikasi
Pemeriksaan dilakukan terhadap kode dan data pada branch GitHub. Tidak ada pengujian browser/perangkat, mikrofon, suara sistem, atau koneksi jaringan. Tidak diklaim bahwa TTS Mandarin pasti tersedia pada perangkat pengguna.

## Rekomendasi tahap berikutnya
Audit 34 sebaiknya merancang mode mendengarkan yang sepenuhnya dapat berjalan offline: dengarkan pertanyaan, sembunyikan teks pertanyaan sampai diminta, lalu jawab dengan pilihan atau ketikan. Setelah itu baru buat spesifikasi opsional untuk latihan mikrofon dengan deteksi kemampuan dan fallback yang jujur.
