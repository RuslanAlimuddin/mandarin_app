# Audit 28 — Penyimpanan progres dan reset sesi percakapan

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Ruang lingkup

Meninjau pemulihan progres dari localStorage, waktu penyimpanan hasil latihan, serta reset state ketika percakapan baru dimulai.

## Temuan dan perbaikan

### 1. Data progres tersimpan tidak selalu berbentuk objek

Sebelumnya engine langsung menggunakan hasil `JSON.parse()` sebagai objek progres. Jika isi storage valid secara JSON tetapi bernilai `null`, array, angka, atau teks, kode berikutnya dapat berperilaku salah saat menandai progres.

Perbaikan:
- Tambahkan `parseProgress(raw)`.
- Hanya menerima nilai object non-array.
- JSON rusak, `null`, array, dan nilai scalar kembali menjadi objek kosong.
- Jika akses localStorage sendiri gagal, aplikasi tetap memakai objek progres kosong.

Ini mencegah data storage yang tidak sesuai format merusak sesi latihan. Data progres valid tetap dipertahankan.

### 2. Urutan penyimpanan progres

Audit kode mengonfirmasi:
- Jawaban drill yang benar menandai `drill:<id>` sebelum `save()`.
- Dialog selesai menandai `conversation:<id>`, menyelaraskan status kurikulum, lalu memanggil `save()`.
- Fungsi pemilihan percakapan mengatur `S.turn=0` dan `S.responses={}` sebelum memulai dialog baru.

Dengan demikian, memulai dialog baru dari daftar percakapan tidak membawa jawaban dari sesi sebelumnya.

### 3. Batas persistensi

Jawaban di tengah dialog tidak disimpan sebagai sesi yang dapat dilanjutkan setelah reload. Yang disimpan adalah pencapaian drill dan percakapan setelah selesai. Ini sesuai implementasi saat ini, tetapi perlu dibedakan dari fitur resume sesi.

## Pengujian

Test baru: `communication/tests/progress-persistence.test.js`.

Kasus:
- Objek progres valid dipertahankan.
- JSON kosong/rusak, `null`, array, angka, dan string di-reset aman.
- Penanda selesai dialog dibuat sebelum penyimpanan.
- Drill benar disimpan.
- Memulai dialog baru mereset giliran dan jawaban sebelumnya.

Semua tujuh test suite yang tersedia lulus dalam JavaScript isolate:
- validator (10 kasus),
- engine evaluator,
- kontrak halaman/data,
- fallback semantik,
- settlement transaksi buah,
- tampilan jawaban terakhir,
- persistensi progres.

Syntax check untuk engine, validator, dan pricing juga lulus.

## Batasan

- Tidak ada browser end-to-end atau reload halaman sungguhan dalam pengujian ini.
- Tidak ada bukti bahwa localStorage perangkat tertentu tersedia atau tidak dibatasi browser.
- Test isolate menguji fungsi parser dan kontrak kode, bukan simulasi penuh siklus browser.
- Progres sesi dialog yang belum selesai memang belum di-resume setelah reload.

## Prosedur uji manual minimal (localhost)

1. Jalankan server lokal dari folder repository, lalu buka `latihan.html` melalui alamat localhost.
2. Selesaikan satu drill dengan jawaban benar; muat ulang halaman dan pastikan progres drill tetap tersimpan (bila indikator progres kurikulum tersedia).
3. Selesaikan satu percakapan sampai layar selesai; muat ulang halaman dan pastikan status pencapaian percakapan tidak hilang.
4. Masuk lagi ke daftar percakapan, mulai dialog yang sama, dan pastikan dialog kembali dari giliran pertama tanpa jawaban sesi sebelumnya.

Catatan: indikator rinci progres per item belum ditampilkan pada UI saat ini; penyimpanan dapat diperiksa melalui DevTools Application/Storage bila diperlukan. Jangan mengedit localStorage secara manual saat uji normal.

## Langkah berikutnya — Audit 29

Audit berikutnya sebaiknya memeriksa konsistensi progres kurikulum dan UX umpan balik: apakah pengguna dapat mengetahui latihan mana yang selesai, apakah tahapan prasyarat dihitung tepat, dan apakah pesan penyimpanan gagal cukup jelas. Jangan menambahkan dashboard besar sebelum kebutuhan UI terukur.
