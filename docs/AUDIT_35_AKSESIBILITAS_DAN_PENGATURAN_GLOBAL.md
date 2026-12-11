# Audit 35 — Aksesibilitas navigasi, koreksi Beranda, dan kesiapan Pengaturan

Tanggal: 2026-12-11  
Branch kerja: `audit-pengembangan`  
Branch `main`: tidak diubah.

## 1. Hasil pengujian keyboard dari pengguna

Pengguna menjalankan seluruh skenario berikut dan melaporkan hasil **LULUS**:

| No. | Skenario | Hasil |
|---:|---|---|
| 1 | Menekan Tab sampai fokus pada Games dan memastikan indikator fokus terlihat | LULUS |
| 2 | Membuka dropdown Games dengan Enter atau Space | LULUS |
| 3 | Menekan Tab untuk menuju tautan di dalam dropdown | LULUS |
| 4 | Menekan Enter pada tautan dan membuka halaman tujuan | LULUS |
| 5 | Mengulangi pengujian pada dropdown Pelajaran | LULUS |
| 6 | Menggunakan Tab untuk berpindah antartombol mode pada Mulai Berlatih | LULUS |

Hasil ini adalah pengujian manual yang dilaporkan pengguna. Belum menjadi klaim bahwa seluruh aplikasi telah memenuhi standar aksesibilitas formal atau telah diuji dengan pembaca layar.

## 2. Temuan tambahan pada Beranda

Pengguna menemukan karakter `\\n` yang terlihat di awal baris kumpulan tombol hero Beranda.

Pemeriksaan sumber `index.html` mengonfirmasi bahwa dua karakter backslash dan n memang tertulis literal setelah pembuka elemen `.hero-cta`, sehingga browser menampilkannya sebagai teks. Ini bukan sekadar whitespace normal.

### Perbaikan
- Karakter literal tersebut dihapus.
- Baris tombol hero sekarang dimulai langsung dengan tautan Mulai Berlatih.
- Perubahan diterapkan hanya pada `index.html`; tautan dan urutan tombol tidak diubah.

Commit perbaikan: `823cb76b59eb1d3fb2867fe801f2cc0f1ffbaae0`.

**Validasi yang masih diperlukan:** pengguna perlu memuat ulang Beranda setelah sinkronisasi untuk memastikan karakter tersebut tidak lagi terlihat.

## 3. Status ikon Pengaturan

Pengguna benar: ikon gear belum diimplementasikan. Audit sumber saat ini menemukan:

- `index.html` belum menampilkan tombol gear atau panel Pengaturan.
- `shared/core.js` sudah membaca preferensi keluarga font Hanzi dari localStorage dengan key `mandarin_hanzi_font_v1`.
- `latihan.html` memiliki kontrol lokal untuk keluarga dan ukuran Hanzi; ukuran disimpan dengan key `mandarin_hanzi_size_v1`.
- `shared/audio.js` memiliki pilihan laju audio internal `RATE_SLOW` dan `RATE_NORMAL`, tetapi audit ini belum menemukan UI pengaturan global untuk mengubahnya.
- Belum ada bukti pada pemeriksaan ini bahwa tema terang/gelap, volume SAPI, visibilitas Pinyin, atau ukuran teks terjemahan sudah memiliki pengaturan global.

Karena itu, ikon gear tidak boleh sekadar ditambahkan sebagai dekorasi. Ia perlu terhubung ke preferensi nyata dan tidak boleh membuat kontrol lokal lama bertentangan dengan preferensi global.

## 4. Rencana implementasi Pengaturan — belum dikerjakan

Rencana tahap berikut:

1. Tetapkan satu sumber preferensi global yang aman untuk aplikasi offline.
2. Jadikan keluarga dan ukuran Hanzi preferensi global; kontrol di halaman latihan harus membaca dan memperbarui nilai yang sama.
3. Audit dukungan teknis kecepatan audio. Jangan tampilkan kontrol volume bila volume SAPI belum benar-benar dapat dikendalikan.
4. Tentukan apakah tema terang/gelap akan didukung secara menyeluruh sebelum menampilkan sakelar tema.
5. Buat tombol gear yang dapat diakses keyboard, memiliki nama aksesibel, dan membuka popup ringkas pada Beranda.
6. Pastikan popup dapat ditutup dengan Escape, fokus keyboard tidak hilang, dan tidak menutupi navigasi utama.
7. Uji ulang Beranda, halaman latihan, dan halaman lain setelah implementasi.

Pengaturan awal sebaiknya dibatasi pada opsi yang telah memiliki implementasi nyata. Opsi yang belum didukung harus ditunda, bukan ditampilkan sebagai kontrol palsu.

## 5. Matriks status Audit 35

| Area | Status | Catatan |
|---|---|---|
| Navigasi Games dengan keyboard | LULUS dari pengujian pengguna | Fokus, Enter/Space, Tab, aktivasi tautan |
| Navigasi Pelajaran dengan keyboard | LULUS dari pengujian pengguna | Skenario yang sama |
| Navigasi mode latihan dengan keyboard | LULUS dari pengujian pengguna | Tab antar tombol mode |
| Karakter literal `\\n` di Beranda | DIPERBAIKI DI KODE | Menunggu konfirmasi visual setelah sinkronisasi |
| Tombol gear di Beranda | BELUM DIIMPLEMENTASIKAN | Belum ada tombol/popup |
| Preferensi font Hanzi global | SEBAGIAN | Keluarga font dibaca core; ukuran masih lokal di latihan |
| Kecepatan audio global | BELUM DIIMPLEMENTASIKAN | Ada konstanta internal, belum ada UI global |
| Volume SAPI global | BELUM DIAUDIT TUNTAS | Jangan tampilkan kontrol sebelum bridge mendukung |
| Tema global | BELUM DIIMPLEMENTASIKAN | Perlu audit variabel warna lintas halaman |

## Kesimpulan

Pengujian keyboard yang dilakukan pengguna lulus. Temuan karakter literal pada Beranda telah diperbaiki dalam kode. Ikon gear memang belum dikerjakan; tahap selanjutnya adalah menyatukan preferensi global terlebih dahulu agar panel Pengaturan benar-benar berfungsi dan tetap kompatibel dengan aplikasi offline. Tidak ada perubahan pada branch `main`.

## 6. Implementasi awal Pengaturan global

Ikon gear dan popup ringkas kini sudah ditambahkan pada navbar Beranda di branch `audit-pengembangan`.

### Kontrol yang benar-benar aktif

| Kontrol | Perilaku | Penyimpanan |
|---|---|---|
| Jenis huruf Hanzi | Mengubah preferensi keluarga font global yang juga dibaca oleh halaman Latihan | `mandarin_hanzi_font_v1` |
| Kecepatan audio Mandarin | Memilih Lambat (0.8) atau Normal (1.0); dibaca saat `shared/audio.js` dimuat | `mandarin_audio_rate_v1` |

Kecepatan yang dipilih di Beranda juga menjadi nilai awal audio pada halaman lain yang memuat `shared/audio.js`. Tombol kecepatan audio yang sudah ada tetap dapat mengubah pilihan dan kini menyimpan nilai terbarunya.

Popup menggunakan elemen `details/summary` sehingga dapat dibuka dengan keyboard. Tombol Escape menutup popup dan mengembalikan fokus ke tombol gear. Klik di luar popup juga menutupnya.

### Yang belum termasuk

- Pengaturan ukuran Hanzi global belum ditambahkan. Kontrol ukuran pada halaman Latihan masih berlaku lokal untuk tampilan latihan.
- Volume SAPI belum ditampilkan karena belum ada kontrol volume server yang telah diverifikasi.
- Tema terang/gelap belum ditampilkan karena belum ada sistem tema lintas halaman yang siap.

### Commit implementasi

- `index.html`: `38290e34b76b6caf945f756005968fbe034249e1`
- `shared/audio.js`: `132a5b0ba64a8cb64a3f4405c172f4013f894fd2`

Pemeriksaan saat ini adalah pemeriksaan struktur sumber dan alur penyimpanan. Pengujian visual/keyboard lintas browser tetap perlu dilakukan pengguna.

## 7. Matriks status terbaru

| Area | Status |
|---|---|
| Navigasi keyboard Games/Pelajaran/Latihan | LULUS dari pengujian pengguna |
| Karakter literal `\\n` Beranda | DIPERBAIKI DI KODE; tunggu konfirmasi pengguna |
| Ikon gear dan popup Beranda | DIIMPLEMENTASIKAN; tunggu uji pengguna |
| Font Hanzi global | DIIMPLEMENTASIKAN untuk keluarga font |
| Kecepatan audio global | DIIMPLEMENTASIKAN; perlu uji lintas halaman |
| Ukuran Hanzi global | BELUM |
| Volume SAPI | BELUM |
| Tema terang/gelap | BELUM |
