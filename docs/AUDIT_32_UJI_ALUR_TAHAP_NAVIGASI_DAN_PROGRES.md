# Audit 32 — Uji alur tahap, navigasi, dan progres

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Ruang lingkup
Pemeriksaan implementasi Audit 31 pada `communication/engine.js`, `latihan.html`, serta data `curriculum.json`, `drills.json`, dan `conversations.json`.

## Temuan dan koreksi
1. **Navigasi global tidak konsisten dengan kontrak mode bebas.** Klik menu utama selain Beranda mempertahankan `activeStageId`, sehingga menu Ungkapan/Pola/Tanya-Jawab/Percakapan tetap terfilter walaupun dokumentasi menyatakan menu global membuka seluruh materi. Listener menu utama diperbaiki agar selalu memanggil `nav(mode)` tanpa mempertahankan tahap. Navigasi internal dan CTA tahap tetap memanggil `nav(mode, true)` secara eksplisit.
2. **Drill dalam tahap tetap terurut sesuai daftar `drill_ids`.** Pemilihan pola mencari drill hanya dari daftar tahap aktif. Tidak ditemukan bukti yang membenarkan menghubungkan `d_help_1` ke pola `p_want`; relasi tidak ditambahkan.
3. **Kriteria progres konsisten dengan data kurikulum.** Tahap 1 membutuhkan 3 dari 4 drill dan percakapan; tahap 2 membutuhkan 2 dari 3 drill dan percakapan; tahap 3 membutuhkan 3 dari 3 drill dan percakapan. Fungsi `stageComplete` menghitung dari marker drill dan conversation, bukan marker `stage:<id>`.
4. **Konteks setelah percakapan selesai.** Penyelesaian dialog menyimpan `conversation:<id>`, menyinkronkan progres, dan menyediakan jalan kembali ke daftar percakapan tahap serta ke Beranda untuk melihat rekomendasi berikutnya.

## Pemeriksaan terarah
- Memastikan listener menu global tidak lagi mengirim argumen `keepStage=true`.
- Memastikan navigasi internal tetap mempertahankan tahap secara eksplisit.
- Memeriksa bahwa semua ID tahap merujuk materi yang tersedia dalam data; materi lokasi tetap di luar tahap dan tersedia pada mode bebas.
- Memeriksa kriteria progres tiap tahap terhadap data kurikulum.

## Batas verifikasi
Ini audit kode dan data melalui isi branch GitHub. Tidak ada browser/device runtime test dan tidak ada GitHub Actions yang dijalankan. Karena tidak tersedia direktori `tests/` pada branch yang diperiksa, tidak diklaim ada regression test otomatis.

## Hasil
Perbaikan satu baris pada listener navigasi global. Tidak ada perubahan skema kurikulum, jawaban, atau kriteria progres. Fitur lama dan branch `main` tidak diubah.
