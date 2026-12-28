# Blueprint Penguatan Mandarin Interaktif — Fokus Cepat Bercakap

Status: rancangan arah pengembangan, bukan klaim bahwa seluruh materi sudah tersedia.
Branch kerja: `audit-pengembangan`.
Prinsip: pertahankan kamus, flashcard, nada, terjemahan bebas, pembelajaran karakter, morfem, pembentukan kata, dan materi yang sudah ada. Tambahkan kemampuan komunikasi tanpa menghapus fondasi lama.

## 1. Sasaran belajar

Urutan prioritas:
1. Mendengar dan merespons secara lisan.
2. Berbicara dua arah dan mempertahankan topik.
3. Membaca kalimat dan teks pendek.
4. Menulis sebagai penguatan, bukan hambatan awal.

Lima kemampuan percakapan dua arah harus dilatih berulang:
- Membuka percakapan.
- Menjawab pertanyaan.
- Mengajukan pertanyaan balik.
- Meminta pengulangan, penjelasan, atau klarifikasi.
- Mengembangkan topik dengan alasan, detail, contoh, dan pertanyaan lanjutan.

## 2. Communication Chunks — ungkapan siap pakai

Jangan menampilkan satu daftar panjang. Kelompokkan berdasarkan fungsi komunikasi dan situasi:
- Salam, sapaan, dan basa-basi.
- Perkenalan dan identitas.
- Meminta bantuan dan menawarkan bantuan.
- Keinginan, kebutuhan, dan pilihan.
- Meminta/memberi informasi.
- Waktu, tanggal, jadwal, dan frekuensi.
- Tempat, arah, dan transportasi.
- Makan, minum, dan memesan.
- Belanja, harga, jumlah, dan pembayaran.
- Keluarga, pekerjaan, sekolah, dan kegiatan.
- Pendapat, persetujuan, penolakan, dan alasan.
- Perasaan, kondisi, kesehatan, dan keadaan.
- Meminta pengulangan dan klarifikasi.
- Menjaga percakapan: pertanyaan balik, respons pendek, dan transisi topik.
- Penutup percakapan dan ucapan sopan.

Setiap chunk idealnya memiliki Hanzi, pinyin bernada, arti Indonesia yang alami, konteks/pemakaian, tingkat kesopanan, audio, variasi, tag fungsi, dan tautan ke pola/drill/percakapan terkait. Tambahkan materi per batch dengan ID stabil dan pemeriksaan duplikasi.

## 3. Pola kalimat inti — dikelompokkan menurut fungsi

Kelompok awal yang disarankan:
1. Menyampaikan sesuatu: identitas, fakta, kepemilikan, keberadaan.
2. Menjelaskan keadaan dan waktu: sedang, sudah, belum, pernah, durasi, frekuensi.
3. Menyatakan keinginan, kebutuhan, kemampuan, dan izin.
4. Bertanya dan meminta informasi: siapa, apa, kapan, di mana, mengapa, bagaimana, berapa.
5. Meminta, memberi, dan menawarkan sesuatu.
6. Menyatakan lokasi, arah, perpindahan, dan tujuan.
7. Membandingkan, memilih, dan menyatakan preferensi.
8. Menyatakan alasan, tujuan, akibat, dan hubungan antargagasan.
9. Menghubungkan tindakan: sebelum/sesudah, sambil, lalu, karena/meskipun.
10. Menyatakan pendapat, kepastian, kemungkinan, dan dugaan.
11. Menolak, mengoreksi, mengklarifikasi, dan memperhalus ucapan.
12. Mengembangkan topik dan mengajukan pertanyaan lanjutan.

Setiap pola memiliki formula, arti fungsi, slot yang dapat diganti, contoh natural, kesalahan umum, prasyarat, serta tautan ke chunks, drills, dan conversation. Pola tidak hanya ditambah jumlahnya; setiap pola harus menghasilkan latihan produktif.

## 4. Question & Answer Drilling

Menu ini harus berisi latihan yang dapat dikerjakan, bukan sekadar katalog. Bentuk latihan:
- Pertanyaan audio → jawaban lisan.
- Pertanyaan Hanzi/pinyin → jawaban ketik.
- Pilih respons paling alami.
- Lengkapi slot dengan kosakata produktif.
- Jawab lalu ajukan pertanyaan balik.
- Respons spontan dengan batas waktu opsional.
- Variasi acak dari pola yang sudah dipelajari.

Kosakata produktif ditata sebagai kata kerja, kata benda, kata sifat, kata tanya, kata bantu/partikel, angka dan satuan, waktu, tempat, serta kata penghubung. Kategori semantik harus mendukung validasi jawaban; kata ambigu atau belum terklasifikasi ditandai untuk tinjauan, bukan diterima atau ditolak sembarangan.

## 5. Listening — dua jalur, bukan memilih salah satu

Sediakan:
- Mode bertema: latihan fokus pada situasi/topik yang sedang dipelajari.
- Mode campuran/acak: mengulang materi lintas tema untuk melatih pengenalan spontan.

Tingkat kesulitan:
1. Dengarkan chunk pendek lalu pilih makna.
2. Dengarkan pertanyaan lalu pilih/ketik jawaban.
3. Dengarkan dan jawab tanpa pilihan.
4. Dengarkan dialog beberapa giliran dan pahami maksud.
5. Dengarkan variasi kecepatan/ucapan bila audio tersedia.

Setiap sesi menjelaskan apakah soal sedang bertema atau campuran, menyediakan pengulangan audio, dan menampilkan transkrip serta penjelasan setelah menjawab. Random harus memakai seed/urutan sesi yang stabil bila progres perlu dilanjutkan.

## 6. Conversation Patterns — percakapan dua arah

Percakapan dikelompokkan menurut situasi: perkenalan, rumah/keluarga, aktivitas harian, makanan/minuman, belanja, perjalanan/transportasi, tempat umum, sekolah/kerja, layanan, kesehatan, pertemanan, dan percakapan sosial.

Setiap skenario sebaiknya melatih kelima kemampuan dua arah. Dialog tidak boleh hanya berisi pertanyaan dan satu jawaban; tambahkan pertanyaan balik, klarifikasi, respons terhadap informasi baru, dan pengembangan topik. Sediakan latihan terpandu lalu simulasi lebih bebas.

## 7. Word Formation dan Character Families

Tetap menjadi jalur pendukung yang terhubung:
- Karakter → komponen/radikal → keluarga karakter.
- Morfem → gabungan morfem → kata majemuk.
- Pola pembentukan kata → kosakata turunan.
- Kosakata baru → chunk/pola/drill yang memakai kata itu.

Jangan mencampur semua karakter atau morfem dalam latihan percakapan dasar. Tampilkan tautan ketika materi tersebut benar-benar membantu memahami kata atau pola.

## 8. Klik kata untuk popup terjemahan

Rancangan interaksi:
- Kata Hanzi yang dapat dikenali diberi affordance klik tanpa mengganggu teks.
- Popup menampilkan kata, pinyin, arti Indonesia, kelas kata bila tersedia, dan contoh singkat.
- Utamakan pencocokan frasa terpanjang, lalu kata, lalu karakter tunggal.
- Sediakan tombol buka di kamus untuk detail penuh.
- Data kamus dimuat secara lazy dan di-cache; jangan mengunduh indeks puluhan MB setiap kali membuka halaman latihan.
- Jika kata tidak ditemukan, tampilkan pesan yang jujur dan opsi pencarian kamus; jangan membuat arti sendiri.

Catatan integrasi: pada branch audit saat ini, `data/cidict_index.json` yang dapat dibaca melalui GitHub API terdeteksi sebagai pointer Git LFS, bukan isi JSON sebenarnya. File semantik tersedia tetapi berukuran besar. Popup harus menunggu aset kamus runtime yang benar-benar tersedia dan diuji di salinan lokal; jangan menganggap pointer LFS sebagai data JSON.

## 9. Listening dan konten harus saling terhubung

Setiap item idealnya memakai ID stabil dan relasi:
- chunk_ids
- pattern_ids
- drill_ids
- conversation_ids
- vocabulary_ids/tags bila diperlukan

Hindari menyalin materi yang sama ke banyak file. Referensikan ID dan gunakan satu sumber data utama.

## 10. Urutan implementasi

1. Konsistensi UI hitam-emas, terjemahan satuan `斤`, dan perbaikan petunjuk.
2. Pastikan Tanya-Jawab tampil dan dapat dikerjakan pada mode semua materi maupun per tahap.
3. Tetapkan skema kategori/tag untuk chunks, patterns, drills, listening, dan conversations.
4. Implementasikan navigasi kelompok dan pencarian/filter.
5. Tambahkan popup kamus dengan lazy loading setelah lokasi dan format aset kamus lokal dipastikan.
6. Perkaya Communication Chunks dan pola kalimat secara bertahap per kelompok.
7. Bangun Q&A Drilling dari pola dan kosakata produktif.
8. Perluas Listening bertema dan campuran.
9. Perluas Conversation Patterns berdasarkan lima kemampuan komunikasi dua arah.
10. Hubungkan Word Formation/Character Families ke kosakata dan dialog.
11. Uji lintas halaman, penyimpanan progres, dan mode offline/localhost.

## 11. Gerbang mutu konten

Sebelum batch materi diterima:
- Hanzi dan pinyin cocok, termasuk nada perubahan 不 dan 一.
- Terjemahan Indonesia alami dan sesuai konteks.
- Dialog terdengar wajar, bukan terjemahan kata demi kata.
- Level dan prasyarat masuk akal.
- ID unik dan seluruh relasi mengarah ke item yang ada.
- Tidak ada duplikasi materi.
- Jawaban alternatif dinilai dengan aturan semantik yang dapat dipertanggungjawabkan.
- Materi lisan benar-benar dapat dipraktikkan dengan audio yang tersedia.

## 12. Hal yang belum boleh diklaim

Jumlah materi besar belum berarti kurikulum lengkap. Fitur popup belum selesai sebelum indeks lokal nyata diuji. Listening belum dianggap efektif hanya karena soal bertambah; kualitasnya harus mengukur pemahaman dan respons. Pengujian statis tidak sama dengan pengujian browser.


---

## Addendum checkpoint — 28 Desember 2026

Status aktual data komunikasi pada branch `audit-pengembangan` telah mencapai `starter_48`. Angka aktual pada checkpoint ini: **48 tahap, 147 pola, 285 chunks, 284 drills, dan 51 percakapan**. Tahap 48 berisi 3 pola, 6 chunks, 6 drills, serta satu percakapan enam giliran untuk presentasi profesional dan tanya-jawab kritis.

Perubahan Tahap 48 dan assertion tesnya sudah tersimpan pada commit `ee57b294f41c182db9c1b82b94d217e92e5bbfba`. Pemeriksaan struktur menemukan nol referensi hilang dan nol ID duplikat; enam giliran dan jawaban contoh memiliki Pinyin; 90 istilah Hanzi diperiksa terhadap kamus aplikasi. **Tes Node dan uji browser/runtime belum dijalankan**, sehingga kelulusan runtime belum dapat diklaim.

Batas serah-terima: jangan memulai tahap, batch, kategori, atau fitur baru; jangan mengubah prompt resmi, skema, atau arah proyek; jangan mengubah `main`. Langkah berikutnya hanya menjalankan tes dan uji manual Tahap 48, lalu mencatat hasilnya. Rincian ada pada `docs/STATUS_PROYEK_KOMUNIKASI.md`, `docs/LOG_PEKERJAAN_KOMUNIKASI.md`, dan `docs/CHECKPOINT_SERAH_TERIMA_KOMUNIKASI.md`.
