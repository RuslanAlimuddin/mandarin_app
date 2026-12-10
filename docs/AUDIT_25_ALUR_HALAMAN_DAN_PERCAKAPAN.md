# Audit 25 — Kontrak halaman latihan dan alur percakapan

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Ruang lingkup

Audit halaman nyata `latihan.html`, urutan script, pemuatan enam berkas JSON, referensi drill dalam dialog, kategori semantik, serta dukungan notifikasi audio.

## Temuan dan perbaikan

### 1. Wadah toast tidak tersedia

`shared/audio.js` memanggil `showToast()` jika browser tidak mendukung SpeechSynthesis atau voice Mandarin tidak tersedia. `shared/core.js` mengasumsikan elemen `#toast-wrap` tersedia dan langsung memanggil `appendChild`. Sebelumnya `latihan.html` tidak memiliki elemen tersebut. Akibatnya, jalur peringatan audio dapat berakhir dengan TypeError dan bukannya pesan yang wajar.

Perbaikan: tambahkan `<div id="toast-wrap" class="toast-wrap" aria-live="polite" aria-atomic="false"></div>` ke `latihan.html`.

Commit: `536e55655fc4d4d3489b00f2e4cb3c70bae96826`.

### 2. Kontrak halaman dan data dialog

Test baru: `communication/tests/page-contract.test.js`.

Pemeriksaan:
- Toast container tersedia.
- Script lokal utama tersedia dan urutan `validator.js` sebelum `engine.js` benar.
- Enam dependensi data yang dipakai engine terdaftar.
- Semua `expected_user_response_ids` mengarah ke drill yang ada.
- Setiap semantic slot menunjuk kategori yang tersedia.
- Jawaban eksplisit pada semantic slot cocok dengan prefix dan kategori terkurasi.
- Jawaban eksplisit memiliki follow-up.
- Fallback semantik tetap netral dan dapat dikonfigurasi.

Hasil: lulus dalam JavaScript isolate.

### 3. Struktur percakapan yang diperiksa

- 3 percakapan: perkenalan (3 giliran), memesan minuman (4 giliran), membeli buah (6 giliran).
- 11 drill.
- 4 kategori semantik.
- Tidak ditemukan referensi drill atau kategori yang hilang.
- Seluruh jawaban eksplisit pada slot semantik minuman cocok dengan kategori `drink_ready_to_consume` dan memiliki follow-up.

### 4. Batas uji fallback semantik

Pada percakapan memesan minuman, delapan jawaban eksplisit saat ini mencakup delapan istilah dalam kategori minuman terkurasi. Karena `findAcceptedAnswer()` dipanggil lebih dahulu, fallback semantik untuk istilah tambahan belum dapat dicapai melalui data percakapan produksi sekarang. Jalur evaluator sudah diuji terpisah dengan fixture, tetapi percakapan UI end-to-end untuk istilah baru belum dibuktikan.

Jangan menambah istilah hanya demi memaksa fallback. Saat perlu, buat fixture dialog terpisah yang memasukkan satu istilah terkurasi tetapi tidak ada di `accepted_answers`, lalu uji bahwa sistem menerima kategori dan memberikan respons netral.

## Catatan offline dan audio

- Script JavaScript dan data JSON dipanggil melalui path lokal relatif; tidak ada kebutuhan CDN pada `latihan.html`.
- Materi JSON dimuat dengan `fetch()`. Karena banyak browser membatasi fetch pada `file://`, membuka HTML dengan klik-ganda belum tentu berhasil. Pengujian offline sebaiknya menggunakan server lokal (localhost) tanpa koneksi internet.
- SpeechSynthesis menggunakan voice yang tersedia pada browser/OS. Kode berjalan lokal, tetapi ketersediaan dan kualitas voice Mandarin bergantung perangkat. Tidak semua perangkat memiliki voice Mandarin offline.
- Belum ada uji browser nyata atau perangkat offline dalam audit ini.

## Hasil verifikasi

- Sintaks `communication/engine.js`: PASS dalam JavaScript isolate.
- Kontrak halaman dan data: PASS dalam JavaScript isolate.
- Mesin settlement buah: 6 kombinasi jumlah 1/2/3 斤 × harga 9/10 yuan per 斤 menghasilkan total dan kalimat Mandarin yang sesuai.
- Test evaluator Audit 24: 7 kasus evaluator + pemeriksaan kontrak fallback sebelumnya lulus dalam JavaScript isolate.
- Test validator lama: 10 kasus sebelumnya lulus dalam JavaScript isolate.
- Bukan klaim Node.js CLI, GitHub Actions, atau browser end-to-end.

## Langkah berikutnya — Audit 26

1. Buat fixture dialog khusus untuk menguji jawaban kategori baru yang tidak ada di accepted_answers.
2. Uji alur integrasi percakapan buah dari pilihan jumlah dan keputusan tawar-menawar hingga settlement; perhitungan settlement terisolasi sudah lulus 6 kombinasi.
3. Periksa pemuatan halaman dari localhost tanpa internet dan jalur saat SpeechSynthesis tidak tersedia.
4. Setelah tersedia perangkat/browser nyata, lakukan satu uji manual terarah; hindari mengulang semua tes yang sudah lulus.
