# Audit 26 — Fallback semantik dan respons percakapan

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Tujuan

Membuktikan perbedaan jalur jawaban eksplisit dan jawaban baru yang lolos kategori semantik, serta memastikan jawaban salah/tidak dikenal tidak memajukan giliran.

## Temuan utama

Pada `latihan.html` / `communication/engine.js`, urutan saat ini:
1. `findAcceptedAnswer()` mencari jawaban dan bentuk alternatif yang sudah dikurasi.
2. Jika tidak ditemukan dan input memiliki `semantic_slot`, validator semantik dijalankan.
3. Hanya status `correct` yang memanggil `advance()`.
4. Jawaban semantik baru memakai follow-up netral `好的。`; jawaban eksplisit memakai follow-up yang telah ditulis pada data.

Urutan ini tepat untuk menjaga dialog terkurasi sekaligus memberi ruang jawaban alternatif. Jangan mengganti follow-up transaksi/percakapan yang spesifik dengan jawaban generik.

## Test baru

File: `communication/tests/semantic-fallback.test.js`.

Fixture kategori menggunakan `柠檬水` sebagai minuman terkurasi yang sengaja tidak dimasukkan ke `accepted_answers`, sehingga jalur fallback benar-benar diuji.

Kasus:
- Jawaban eksplisit `我想喝茶。`: maju dengan follow-up asli `好的，一杯茶。`.
- Jawaban baru `我想喝柠檬水。`: maju dengan follow-up netral `好的。`.
- Bahan `蜂蜜`: tidak diterima sebagai minuman siap konsumsi.
- Istilah tidak dikenal `可乐`: `needs_review`, tidak maju.
- Istilah ambigu `汤`: `needs_review`, tidak maju.
- Makanan `米饭`: ditolak sebagai minuman.

Hasil: PASS dalam JavaScript isolate dengan validator dan helper produksi yang diekstrak langsung dari `engine.js`. Ini bukan browser end-to-end dan tidak membuktikan klik UI atau perubahan DOM.

## Temuan dan perbaikan settlement percakapan buah

Saat menguji integrasi, ditemukan bahwa `advance()` menghitung settlement setelah menyimpan jawaban/follow-up ke `S.responses`. Hasil hitung hanya berada pada variabel lokal sehingga tidak muncul pada riwayat dialog.

Perbaikan: ekstrak `resolveFruitSettlement()` dan jalankan sebelum menyimpan respons giliran. Hasil settlement sekarang menjadi follow-up yang benar-benar tersimpan dan dirender.

Test baru: `communication/tests/fruit-conversation.test.js`. Enam kombinasi 1/2/3 斤 × 9/10 yuan, kondisi data harga belum tersedia, percakapan lain, dan urutan penyimpanan diperiksa. Hasil: PASS dalam JavaScript isolate.

## Offline dan audio

- Halaman latihan memakai script lokal relatif dan enam file JSON lokal; tidak ditemukan kebutuhan CDN pada halaman yang diperiksa.
- Materi JSON diambil dengan `fetch()`, sehingga jalankan melalui server lokal (localhost). Tidak perlu internet jika semua file sudah tersedia dan browser dapat membaca localhost.
- `shared/audio.js` memakai browser SpeechSynthesis. Tidak ditemukan voice Mandarin bukan berarti seluruh TTS tidak bisa berbunyi: kode masih mencoba voice default perangkat dan menampilkan peringatan. Kualitas Mandarin tidak dijamin tanpa voice Mandarin.
- Belum dilakukan pengujian browser/localhost sungguhan karena lingkungan audit ini tidak menjalankan browser pengguna. Jadi status offline adalah kesimpulan dari dependensi lokal, bukan sertifikasi uji perangkat.

## Verifikasi gabungan

Pengujian yang tersedia dan hasil terakhir:
- Validator semantik: 10 kasus — PASS.
- Evaluator jawaban produksi: 7 kasus + kontrak fallback — PASS.
- Kontrak halaman/data: PASS.
- Fallback semantik produksi: 5 kondisi utama — PASS.
- Settlement buah: 6 kombinasi jumlah/harga — PASS.
- Integrasi settlement ke respons dialog: 6 kombinasi + kondisi tanpa data + isolasi percakapan lain — PASS.

Seluruh hasil eksekusi di atas dijalankan dalam JavaScript isolate; bukan Node.js CLI, GitHub Actions, atau browser nyata.

## Langkah berikutnya — Audit 27

Prioritas berikut:
1. Buat fixture integrasi percakapan untuk cabang tawar-menawar harga, termasuk pilihan menerima harga awal atau menawar.
2. Pastikan perhitungan settlement mengikuti harga yang benar-benar disepakati, bukan sekadar teks yang kebetulan cocok.
3. Uji transisi giliran dan penyimpanan progres pada browser lokal saat pengguna siap menjalankan satu uji manual.

Jangan menambah kategori atau kata produksi dari fixture test. Entri kosakata produksi harus ditinjau terlebih dahulu dari sumber kamus dan maknanya.
