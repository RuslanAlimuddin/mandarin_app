# Audit 34 — Posisi Mulai Berlatih dan konsistensi navigasi

Tanggal: 2026-12-11  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Tujuan
Memastikan halaman **Mulai Berlatih** menjadi jalur utama yang mudah ditemukan, sekaligus mempertahankan akses ke Kamus, permainan, dan materi referensi yang sudah ada.

## Pemeriksaan aktual pada branch

### 1. Beranda
- `index.html` sudah memiliki tautan **Mulai Berlatih** pada navbar (menu pertama).
- Tombol utama pada hero juga menuju `latihan.html`.
- Kartu fitur di Beranda menampilkan fitur lama secara terpisah.
- Jadi, menu Mulai Berlatih tidak hilang dari Beranda; masalahnya adalah konsistensi akses dari halaman lain.

### 2. Navigasi halaman lain
- Delapan halaman utama selain `index.html` dan `latihan.html` memakai navbar dengan sembilan tautan: Kamus, Flashcard, Word Builder, Tone, Bacaan, Ujian HSK, Tata Bahasa, Terjemah Bebas, dan Peta Bahasa.
- Navbar tersebut **tidak menyertakan Mulai Berlatih**.
- Akibatnya, pengguna yang sedang berada di Kamus/Flashcard/Bacaan dan halaman lain tidak mempunyai tautan langsung yang konsisten untuk kembali ke pusat latihan; harus kembali ke Beranda terlebih dahulu.
- Markup navbar diulang pada tiap halaman. Ini menimbulkan risiko perubahan navigasi tidak seragam.

### 3. Halaman latihan
- `latihan.html` sudah merupakan pusat latihan komunikasi, bukan sekadar halaman kosong.
- Mode yang tersedia: Beranda latihan, Ungkapan, Pola Kalimat, Tanya-Jawab, Listening, dan Percakapan.
- Beranda latihan menampilkan rekomendasi tahap berikutnya, sesi percakapan tersimpan, serta pintasan ke mode latihan.
- `communication/engine.js` mengelola tahapan, prasyarat, filter materi per tahap, progres, dan mode bebas.
- Karena fungsi inti sudah ada, pekerjaan berikutnya sebaiknya memperbaiki penemuan menu dan navigasi global, bukan membangun ulang pusat latihan.

### 4. Batas klaim
Pemeriksaan ini dilakukan pada isi kode di branch GitHub. Tidak dilakukan uji browser/perangkat pada sesi audit ini. Tidak ada perubahan kode UI dalam audit ini.

## Matriks temuan

| Area | Kondisi aktual | Dampak | Rekomendasi |
|---|---|---|---|
| Beranda | Mulai Berlatih sudah ada | Akses awal tersedia | Pertahankan sebagai CTA utama |
| Navbar halaman lain | Mulai Berlatih tidak ada | Sulit kembali ke jalur komunikasi | Tambahkan sebagai tautan utama global |
| Jumlah tautan navbar | Sembilan item tampil datar | Terasa padat dan semua fitur seolah setara | Kelompokkan fitur sekunder |
| Halaman latihan | Enam mode dan sistem tahap sudah ada | Fondasi pusat latihan sudah tersedia | Pertahankan mesin dan data |
| Navigasi internal latihan | Memiliki navigasi mode sendiri | Tidak sama dengan navbar halaman lain | Satukan kerangka header tanpa menghilangkan tab mode |
| Pengaturan | Belum menjadi bagian navbar yang konsisten | Preferensi sulit ditemukan | Ikon roda gigi ringkas di Beranda sesuai keputusan desain sebelumnya |

## Rancangan hierarki navigasi yang direkomendasikan

1. **Beranda** — logo/nama aplikasi menuju `index.html`.
2. **Mulai Berlatih** — tautan utama yang selalu terlihat dan menuju `latihan.html`.
3. **Kamus** — akses langsung, tidak disembunyikan di dropdown.
4. **Games** — dropdown berisi Flashcard, Word Builder, Tone, dan Ujian HSK.
5. **Pelajaran** — dropdown berisi Bacaan, Tata Bahasa, Terjemah Bebas, dan Peta Bahasa.
6. **Pengaturan** — ikon roda gigi ringkas di Beranda yang membuka popup/dropdown; bukan halaman pengaturan terpisah pada tahap awal.

Pada `latihan.html`, tab Ungkapan, Pola Kalimat, Tanya-Jawab, Listening, dan Percakapan tetap menjadi navigasi internal pusat latihan. Tautan global **Mulai Berlatih** tidak perlu menduplikasi seluruh tab tersebut.

Perpustakaan Budaya hanya ditambahkan ke kelompok Pelajaran setelah integrasi dan kesiapan kontennya benar-benar selesai. Jangan menampilkan tautan menuju fitur yang belum tersedia.

## Keputusan implementasi yang disarankan
- Prioritas pertama: pastikan **Mulai Berlatih** muncul di semua navbar global.
- Prioritas kedua: kurangi kepadatan navbar dengan kelompok Games dan Pelajaran.
- Prioritas ketiga: kurangi duplikasi markup navigasi melalui komponen/partial bersama yang tetap kompatibel dengan aplikasi offline tanpa framework.
- Pertahankan seluruh halaman dan fitur lama; pengelompokan navigasi bukan penghapusan fitur.
- Jangan mengubah mesin kurikulum, data latihan, atau kriteria progres sebagai bagian dari pekerjaan navigasi.
- Ikon Pengaturan tetap menjadi akses popup di Beranda sesuai keputusan desain; cakupan lintas halaman dapat dipertimbangkan setelah pola header final ditetapkan.

## Matriks status

| Pemeriksaan | Hasil |
|---|---|
| Mulai Berlatih di Beranda | LULUS |
| CTA hero menuju `latihan.html` | LULUS |
| Mulai Berlatih tersedia di seluruh navbar | BELUM |
| Pusat latihan komunikasi telah tersedia | LULUS |
| Navigasi global sudah dikelompokkan | BELUM |
| Markup navbar sudah terpusat | BELUM |
| Uji browser lintas halaman | BELUM DILAKUKAN |

## Kesimpulan
Menu **Mulai Berlatih** sebenarnya sudah diimplementasikan dan menjadi pintu masuk pusat latihan. Kekurangan yang nyata adalah tautan itu tidak dibawa ke navbar halaman-halaman lain, sementara menu global masih menampilkan sembilan fitur sekunder secara datar. Perbaikan yang paling aman adalah menjadikan Mulai Berlatih sebagai tautan utama global, mengelompokkan fitur sekunder, lalu memusatkan markup navbar tanpa menyentuh mesin latihan atau menghapus halaman lama.


## Pelaksanaan tahap navigasi — 2026-12-11

Setelah audit awal, perubahan navigasi tahap pertama telah diterapkan pada branch `audit-pengembangan`:

- Navbar global pada Beranda dan delapan halaman fitur kini menampilkan **Mulai Berlatih** dan **Kamus** secara langsung.
- Empat fitur permainan dikelompokkan ke dropdown **Games**: Flashcard, Word Builder, Tone, dan Ujian HSK.
- Empat materi pendukung dikelompokkan ke dropdown **Pelajaran**: Bacaan, Tata Bahasa, Terjemah Bebas, dan Peta Bahasa.
- Halaman aktif tetap diberi penanda pada tautan atau kelompoknya.
- Dropdown tidak terbuka otomatis; pengguna membukanya saat diperlukan.
- Tombol Export/Import di Kamus dan Flashcard serta tombol Koleksi/Export/Import di Word Builder dipertahankan.
- Gaya dropdown ditambahkan ke `shared/style.css`, yang dimuat oleh semua halaman tersebut.
- `latihan.html` tetap memakai navigasi internal khusus untuk enam mode latihan dan tautan kembali ke Beranda; mesin latihan tidak diubah.

### Validasi struktur setelah perubahan

Pemeriksaan kode pada branch menunjukkan:
- 10 halaman dengan navbar global (Beranda dan sembilan halaman fitur) memuat tautan Mulai Berlatih, Games, dan Pelajaran.
- Tidak ada dropdown yang dipaksa terbuka saat halaman dimuat.
- Satu halaman, `latihan.html`, tetap memakai navigasi internal khusus.
- Kontrol khusus backup dan koleksi tetap ada pada halaman asalnya.

### Batas pengujian

Ini adalah validasi struktur sumber HTML/CSS di GitHub. Browser belum dijalankan dalam sesi ini. Karena itu, tampilan visual, perilaku klik dropdown, keyboard, ukuran layar kecil, serta fungsi Export/Import dan Koleksi masih perlu diuji manual setelah sinkronisasi.


## Hasil pengujian manual pengguna — 2026-12-11

Pengguna telah menyinkronkan perubahan, membuka aplikasi, dan melaporkan hasil berikut:

| No. | Pengujian | Hasil pengguna |
|---:|---|---|
| 1 | Mulai Berlatih dapat dibuka dari Beranda, Kamus, dan halaman lain | LULUS |
| 2 | Dropdown Games dapat dibuka dan seluruh tautannya benar | LULUS |
| 3 | Dropdown Pelajaran dapat dibuka dan seluruh tautannya benar | LULUS |
| 4 | Penanda halaman aktif sesuai halaman yang sedang dibuka | LULUS |
| 5 | Export/Import dan Koleksi tetap berfungsi | LULUS |
| 6 | Tampilan pada jendela browser lebih kecil | LULUS |

**Kesimpulan pengujian:** seluruh enam skenario manual dilaporkan berhasil oleh pengguna. Dengan hasil ini, batas pengujian yang sebelumnya tertulis sebagai belum dilakukan telah ditutup untuk skenario di atas. Pengujian keyboard/aksesibilitas dan uji lintas browser/perangkat lain tidak diklaim telah dilakukan.

**Status Audit 34:** implementasi navigasi global dan pengujian manual utama — **LULUS**. Markup navbar belum dipusatkan menjadi satu komponen bersama; hal tersebut tetap menjadi pekerjaan pemeliharaan terpisah, bukan penghalang kelulusan navigasi saat ini.
