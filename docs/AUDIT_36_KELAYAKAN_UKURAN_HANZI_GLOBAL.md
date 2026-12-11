# AUDIT 36 — Kelayakan Ukuran Hanzi Global

Tanggal: 11 Desember 2026  
Branch: `audit-pengembangan`  
Status: AUDIT SELESAI — IMPLEMENTASI DITAHAN SAMPAI CAKUPAN DISETUJUI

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
| Pengaturan ukuran global | BELUM DIIMPLEMENTASIKAN |
| Risiko ukuran eksplisit lintas halaman | TERKONFIRMASI dari source CSS/HTML |
| Perubahan kode aplikasi pada audit ini | TIDAK ADA |

## Tahap berikutnya

1. Tentukan skala global yang sederhana dan mudah dipahami.
2. Audit selector Hanzi pada Bacaan, Kamus, Flashcard, dan Ujian HSK untuk daftar penerapan yang aman.
3. Implementasikan hanya pada branch `audit-pengembangan`, dengan default yang tidak mengubah tampilan saat ini.
4. Jalankan pemeriksaan statis lalu minta pengguna menguji halaman yang terkena dampak sebelum memperluas cakupan.

## Batas audit

Audit ini membaca source pada branch `audit-pengembangan`. Tidak ada klaim bahwa semua tampilan telah diuji di browser. Uji visual, ukuran layar sempit, dan overflow tetap memerlukan pengujian manual.
