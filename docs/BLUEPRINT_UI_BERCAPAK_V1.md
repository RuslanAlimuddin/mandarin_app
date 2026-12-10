# Blueprint UI Bercakap-cakap v1

Tanggal: 2026-12-10
Target branch: `audit-pengembangan`
Acuan: branch `main` (read-only)
Status: rancangan UI dan pemetaan implementasi; belum mengubah UI aplikasi.

## 1. Keputusan produk

Aplikasi diarahkan ke pembelajaran komunikasi Mandarin (conversation-first), tetapi fitur lama tetap dipertahankan sebagai perpustakaan/pondasi. Keenam modul adalah enam ruang belajar yang berbeda, bukan enam aplikasi terpisah dan bukan satu halaman panjang.

Satu tema komunikasi menjadi penghubung antarmodul. Contoh tema restoran memakai ungkapan, pola, kosakata, drill, latihan dialog interaktif, dan skenario percakapan dari sumber materi yang saling terkait.

## 2. Navigasi yang dituju

### Area utama: Bercakap-cakap
1. Communication Chunks / Ungkapan
2. Pola Kalimat Inti
3. Kosakata Produktif
4. Q&A Drilling / Tanya-Jawab
5. Percakapan Dua Arah
6. Conversation Patterns / Skenario Percakapan

### Area pendukung: Perpustakaan
- Kamus Mandarin
- Flashcard dan pengulangan
- Hanzi/karakter, radikal, morfem, pembentukan kata
- Tata bahasa
- Tone dan pengucapan
- Listening/audio
- Peta pembelajaran
- Bacaan/graded reader
- Materi budaya dan referensi yang sudah ada

Progres dan evaluasi menjadi area tersendiri yang merangkum hasil dari enam modul.

## 3. Perbedaan keenam modul

### 3.1 Communication Chunks
Ungkapan siap pakai berdasarkan situasi dan fungsi komunikasi. Kartu berisi Hanzi, pinyin, arti alami, konteks, variasi, audio bila tersedia, dan tautan ke pola terkait.

### 3.2 Pola Kalimat Inti
Mengajarkan formula yang dapat dipakai menghasilkan banyak kalimat. Setiap pola memiliki fungsi, slot, contoh, kesalahan umum, latihan membangun kalimat, dan relasi ke ungkapan/drill/dialog.

### 3.3 Kosakata Produktif
Melatih kata agar aktif dipakai, bukan sekadar dicari artinya. Memanfaatkan kamus/master words sebagai sumber kanonis; menambahkan pengelompokan tematik dan relasi semantik bila data mendukung. Tidak membuat salinan kosakata per modul.

### 3.4 Q&A Drilling
Sesi stimulus-respons singkat: dengar/baca pertanyaan lalu memilih, menyusun, mengetik, atau mengucapkan jawaban. Mode suara hanya dinyatakan tersedia jika ada dukungan teknis yang benar-benar diuji. TTS bukan speech recognition.

### 3.5 Percakapan Dua Arah
Latihan dialog bergiliran yang mengharuskan pengguna memberi respons. Mendukung jawaban eksplisit, variasi, respons lanjutan, bantuan bertahap, dan evaluasi. Tahap offline memakai aturan/percabangan lokal.

### 3.6 Conversation Patterns
Kumpulan skenario kehidupan nyata: restoran, toko, perkenalan, arah, transportasi, pekerjaan, dan lain-lain. Fokus pada penguasaan alur situasi, peran, ungkapan yang lazim, dan variasi dialog. Skenario yang sama dapat dipakai sebagai dialog contoh maupun simulasi dua arah tanpa menggandakan teks sumber.

## 4. Tata letak halaman

### Beranda
- Kartu utama "Latihan berikutnya".
- Lanjutkan sesi terakhir.
- Enam kartu modul komunikasi.
- Rekomendasi tema.
- Ringkasan progres singkat.
- Tautan jelas ke Perpustakaan.

### Halaman modul
- Judul, tujuan, tingkat, dan estimasi waktu.
- Filter tema/fungsi seperlunya.
- Daftar materi dengan status: baru, dipelajari, perlu diulang, dikuasai.
- Area latihan fokus, satu tugas utama pada satu waktu.
- Tautan kontekstual ke kamus/pola/ungkapan/dialog terkait.

### Responsif
- Desktop: sidebar atau side navigation yang dapat diciutkan; area konten utama lebar terbatas agar mudah dibaca.
- Ponsel: navigasi ringkas/bottom navigation; satu kolom; tombol besar; tidak ada gulir horizontal.
- Jangan memaksakan layout dua panel Word Builder ke seluruh halaman.

## 5. Hubungan data

Gunakan ID stabil dan referensi silang, bukan menyalin teks yang sama ke banyak file.

Sumber yang sudah ada:
- `data/communication/chunks.json`
- `data/communication/patterns.json`
- `data/communication/drills.json`
- `data/communication/conversations.json`
- `data/communication/curriculum.json`
- `data/app_words.json`
- kamus dan indeks lain yang diverifikasi kompatibel

Tambahan yang mungkin diperlukan setelah audit:
- metadata tema/situation yang konsisten;
- kategori semantik produktif;
- relasi kata dengan slot pola;
- skema validasi jawaban dengan status benar, perlu klarifikasi, atau belum dikenali.

Jangan membuat enam repositori data terpisah untuk enam modul.

## 6. Validasi jawaban

Urutan evaluasi yang direncanakan:
1. Normalisasi aman (Unicode NFKC, spasi, tanda baca yang tidak mengubah makna).
2. Cocokkan jawaban kanonis dan variasi eksplisit.
3. Periksa struktur/pola kalimat dan slot yang diwajibkan.
4. Periksa POS dan kategori semantik/konteks.
5. Periksa kesesuaian makna dengan pertanyaan.
6. Jika bukti belum cukup, tampilkan "jawaban belum dapat dinilai" atau minta klarifikasi; jangan otomatis menyatakan salah atau benar.

POS bukan kategori semantik. Contoh: 牛奶 adalah kata benda dan termasuk minuman; 蜂蜜 adalah kata benda/bahan makanan, tetapi 蜂蜜水 adalah minuman. Karena itu kategori harus melekat pada makna/penggunaan, bukan sekadar POS.

## 7. Keadaan repository yang sudah diverifikasi

Branch kerja saat rancangan ini disusun:
- Sudah memiliki halaman `latihan.html`.
- Sudah memiliki `communication/engine.js`.
- Sudah memiliki empat navigasi saat ini: Ungkapan, Pola Kalimat, Tanya-Jawab, Percakapan.
- Data saat ini: 14 chunks, 7 patterns, 8 drills, 3 conversations, 2 curriculum stages.
- Enam modul target belum seluruhnya hadir sebagai menu/halaman. Kosakata Produktif belum menjadi mode tersendiri; Conversation Patterns dan Percakapan Dua Arah masih bercampur dalam mode percakapan.

Satu referensi rusak ditemukan: chunk `intro_country` merujuk ke pola `p_identity`, yang tidak ditemukan pada daftar pola saat ini. Harus diperbaiki atau dipetakan setelah memeriksa maksud materinya.

## 8. Batas kemampuan saat ini

- Engine percakapan memakai daftar jawaban eksplisit dan variasi yang terdaftar; belum melakukan penilaian semantik terbuka.
- TTS melalui browser/helper bukan pengenalan ucapan. Jangan menyebut latihan "jawab dengan suara" sudah tersedia sebelum speech recognition diuji.
- Audio/TTS bergantung pada dukungan browser dan suara Mandarin di perangkat.
- Pengujian otomatis sebelumnya bukan pengganti uji browser end-to-end.
- Materi inti harus tetap berjalan offline; fitur online/AI hanya opsional dan bukan ketergantungan.

## 9. Urutan implementasi setelah blueprint disetujui

1. Audit penuh UI dan seluruh data komunikasi yang sudah ada.
2. Benahi referensi data rusak dan definisikan kontrak skema.
3. Buat prototipe navigasi/beranda baru tanpa menghapus halaman lama.
4. Tambahkan mode Kosakata Produktif dengan memakai kamus sebagai sumber.
5. Pisahkan tampilan Conversation Patterns dan Percakapan Dua Arah dengan sumber skenario yang sama.
6. Kembangkan validator jawaban bertingkat dan evaluasi dengan status aman.
7. Integrasikan progres, responsif, dan uji offline/browser.
8. Baru setelah lolos pengujian, pertimbangkan penggantian beranda default.

Tidak ada file UI lama yang dihapus dalam tahap blueprint ini.
