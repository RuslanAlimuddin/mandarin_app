# AUDIT 36 — Kelayakan Ukuran Hanzi Global

Tanggal: 11 Desember 2026  
Branch: `audit-pengembangan`  
Status: PILOT TERUJI PENGGUNA — PENYEMPURNAAN AUDIT 37

## Tujuan

Menilai apakah kontrol ukuran Hanzi dapat dipindahkan ke Pengaturan Global tanpa merusak hierarki visual, komponen, dan tata letak halaman yang sudah berjalan.

## Temuan utama

1. Keluarga font Hanzi memang sudah dipusatkan melalui `--hanzi-font-family` di `shared/style.css`; perubahan keluarga font relatif aman karena tidak mengubah ukuran maupun geometri elemen.
2. Ukuran Hanzi belum memiliki satu sistem bersama. Banyak halaman menetapkan ukuran eksplisit sesuai fungsi komponen.
3. Halaman Mulai Berlatih memiliki pengaturan ukuran lokal 24–64 px, disimpan pada `mandarin_hanzi_size_v1`. Ukuran itu mengatur `#practice-content .hanzi` dan teks sumber pada popup terjemahan, bukan semua Hanzi di aplikasi.
4. Memaksa semua teks Hanzi mengikuti satu ukuran absolut akan mengabaikan perbedaan antara karakter tunggal, kata, kalimat bacaan, kartu flashcard, hasil kamus, pilihan ujian, dan logo.

## Matriks audit

| Area/halaman | Bukti aturan ukuran saat ini | Dampak jika dipaksa global | Keputusan |
|---|---|---|---|
| Mulai Berlatih | `#practice-content .hanzi` memakai `--hanzi-display-size`; popup memakai `--hanzi-popup-size`; pilihan 24–64 px | Kontrol global dapat memakai sistem yang ada, tetapi harus tetap menjaga pengecualian popup dan komponen | Kandidat integrasi pertama |
| Kamus | Hasil pencarian memakai 30 px, mode CIDICT 22 px, baris ringkas 22 px/18 px; panel detail 72 px | Ukuran seragam bisa memotong kolom, mengubah tinggi baris, dan merusak panel detail | Perlu skala per komponen, bukan satu ukuran |
| Flashcard | Kartu depan 88 px; komponen kartu/gim lain memiliki aturan sendiri | Berisiko overflow pada kartu dan layar sempit | Perlu batas dan uji responsif khusus |
| Bacaan | Paragraf memakai 1.3 rem dengan line-height 2.2; saat Pinyin aktif line-height 2.8 | Perubahan ukuran harus menguji jarak baris dan posisi Pinyin di atas kata | Kandidat setelah uji Bacaan |
| Ujian HSK | Prompt Hanzi 2.2 rem; konteks bacaan 1.1 rem | Soal dan konteks mempunyai hierarki berbeda | Jangan disamakan |
| Tata Bahasa | Pola, contoh, dan teks penjelas memiliki ukuran berbeda | Dapat mengaburkan hierarki pola dan contoh | Perlu selector terpilih |
| Word Builder | Output Hanzi dan komponen pembentuk kata memiliki ukuran masing-masing | Output besar dan elemen kecil perlu perlakuan berbeda | Perlu selector terpilih |
| Tone, Peta Bahasa, Terjemah Bebas, Beranda | Ukuran berada pada komponen spesifik, bukan satu selector umum | Pengubahan menyeluruh berisiko mengubah kontrol, navigasi, atau elemen dekoratif | Audit selector terpisah sebelum integrasi |

## Keputusan teknis

**Jangan** menambahkan aturan global seperti `html { font-size: ... }` atau selector luas seperti `[lang="zh"]` untuk mengubah semua ukuran. Aturan tersebut berpotensi mengubah teks non-target dan komponen yang tidak seharusnya ikut membesar.

Rancangan yang lebih aman:

- Pengaturan global menyimpan preferensi ukuran dalam satu key yang konsisten.
- Gunakan skala ukuran (misalnya kecil / normal / besar atau persentase) sebagai faktor pengali, bukan mengganti seluruh ukuran menjadi satu nilai px.
- Terapkan faktor hanya pada selector Hanzi yang telah diaudit dan ditandai secara eksplisit.
- Pertahankan ukuran relatif antarkomponen: hasil kamus tetap lebih kecil daripada panel detail; teks bacaan tetap mengikuti line-height; flashcard tetap memiliki batas responsif.
- Mulai dari Mulai Berlatih dan Bacaan, lalu Kamus dan Flashcard setelah uji overflow.
- Kontrol lokal di Mulai Berlatih harus membaca dan mengubah preferensi global yang sama, bukan menyimpan dua nilai berbeda.

## Matriks status

| Pemeriksaan | Hasil |
|---|---|
| Pengaturan font global | LULUS berdasarkan uji manual pengguna |
| Pengaturan kecepatan audio global | LULUS berdasarkan uji manual pengguna |
| Penyimpanan setelah reload | LULUS berdasarkan uji manual pengguna |
| Pengaturan ukuran global | LULUS berdasarkan uji manual pengguna |
| Risiko ukuran eksplisit lintas halaman | TERKONFIRMASI dari source CSS/HTML |
| Perubahan kode aplikasi | PILOT pada Pengaturan, core, CSS bersama, Mulai Berlatih, dan Bacaan; penyempurnaan Audit 37 |

## Implementasi pilot

Skala global disediakan pada Pengaturan Beranda dengan tiga pilihan:
- Kecil: faktor 0,9
- Normal: faktor 1,0 (default, mempertahankan ukuran sebelumnya)
- Besar: faktor 1,1

Preferensi disimpan pada `mandarin_hanzi_scale_v1` dan diterapkan melalui `data-hanzi-size` serta variabel `--hanzi-size-scale`.

Cakupan pilot:
- Mulai Berlatih: mengalikan ukuran Hanzi utama dan teks Hanzi pada popup terjemahan; kontrol ukuran lokal 24–64 px kemudian dihapus agar tidak ada dua pengaturan ukuran yang saling tumpang tindih. Pilihan font Hanzi lokal tetap tersedia.
- Bacaan: mengalikan ukuran teks paragraf dan dialog percakapan; line-height yang telah ada tetap dipertahankan.

Kamus, Flashcard, Ujian HSK, Tata Bahasa, Word Builder, Tone, Peta Bahasa, Terjemah Bebas, dan elemen dekoratif/brand belum diubah.

## Tahap berikutnya

1. Pengguna menyinkronkan branch `audit-pengembangan`.
2. Uji pilihan Kecil/Normal/Besar di Beranda, Mulai Berlatih, Bacaan biasa, dan Bacaan mode Percakapan.
3. Uji pengguna menyatakan Kecil/Normal/Besar bekerja pada Mulai Berlatih, Bacaan biasa, dan Percakapan; Pinyin tidak bertabrakan; preferensi tersimpan setelah reload.
4. Audit 37 memisahkan font Pinyin dari font Hanzi, menambahkan penutupan popup arti lewat klik luar/Esc, dan menghapus kontrol ukuran lokal latihan.
5. Audit komponen Kamus dan Flashcard secara terpisah sebelum memperluas cakupan.

## Batas audit

Audit ini membaca source pada branch `audit-pengembangan`. Tidak ada klaim bahwa semua tampilan telah diuji di browser. Uji visual, ukuran layar sempit, dan overflow tetap memerlukan pengujian manual.
