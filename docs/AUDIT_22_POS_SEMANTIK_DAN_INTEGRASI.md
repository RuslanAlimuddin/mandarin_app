# Audit 22 — Sumber POS dan integrasi kategori semantik

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Ringkasan

Audit menemukan bahwa `data/app_words.json` memang menyediakan informasi kelas kata melalui `pos` dan `pos_id`. Contoh yang terlihat pada data:
- `我`: `pos_id = ["kata ganti"]`
- `人`: `pos_id = ["kata benda"]`
- `在`: `pos_id` memuat kata depan, kata kerja, dan kata keterangan.

Namun, kelas kata pada kamus adalah petunjuk linguistik kasar. Data tersebut tidak otomatis membuktikan bahwa sebuah kata cocok untuk slot kalimat tertentu. Contohnya, kata benda belum tentu merupakan minuman yang dapat langsung diminum.

## Temuan utama

### 1. Kategori semantik masih berupa daftar kurasi kecil

`data/communication/semantic_categories.json` memuat empat kategori:
- `drink_ready_to_consume`
- `drink_base_or_ingredient`
- `food_not_drink`
- `ambiguous_food_drink`

Kategori minuman siap diminum baru memuat delapan istilah: 水、茶、咖啡、牛奶、果汁、豆浆、蜂蜜水、奶茶. Istilah lain yang belum terdaftar akan mendapat status `needs_review`, bukan otomatis diterima atau ditolak.

Kebijakan ini lebih aman daripada menerima semua kata yang hanya memiliki POS kata benda.

### 2. Validasi semantik baru terhubung ke latihan tertentu

Pada `communication/engine.js`, `evaluateAnswer()` memanggil `MandarinSemanticValidator` untuk drill dengan `validation.type === "semantic_slot"`. Saat ini contoh aktifnya adalah drill `d_want_1`.

Validator memeriksa:
- awalan pola kalimat;
- bentuk dan panjang isi slot;
- kecocokan istilah dengan kategori semantik;
- status istilah yang ambigu atau belum dikenal.

### 3. Ada ketidakkonsistenan penting antara drill dan percakapan

Mode drill memakai validator semantik, tetapi mode percakapan memakai `findAcceptedAnswer()`, yang hanya mencocokkan `hanzi` dan `accepted_forms` yang ditulis satu per satu pada `conversations.json`.

Akibatnya, jawaban baru yang valid secara semantik—misalnya minuman lain yang belum dimasukkan ke daftar jawaban percakapan—dapat diterima di drill tetapi ditolak di percakapan. Ini bertentangan dengan sasaran latihan respons bebas dan perlu menjadi prioritas integrasi berikutnya.

### 4. Perluasan otomatis dari POS tidak boleh dilakukan secara mentah

POS dapat dipakai untuk menyaring kandidat, tetapi bukan sebagai sumber kebenaran final. Rekomendasi:
1. Gunakan POS untuk menemukan kandidat awal dari kamus.
2. Cocokkan makna/definisi dengan konteks slot.
3. Susun kategori semantik yang spesifik pada fungsi kalimat.
4. Tandai istilah ambigu sebagai perlu tinjauan.
5. Gunakan kategori yang sama pada drill dan percakapan agar aturan penilaian konsisten.

## Keputusan audit

- POS tersedia pada data kamus: **terverifikasi**.
- POS dapat langsung menggantikan kategori semantik: **tidak; tidak aman**.
- Validator semantik aktif pada drill tertentu: **terverifikasi dari kode**.
- Validator semantik dipakai pada percakapan: **belum; percakapan masih memakai daftar jawaban statis**.
- Eksekusi browser/Node.js: **belum diverifikasi dalam audit ini**.

## Langkah berikutnya — Audit 23

Prioritas yang disarankan:
1. Rancang satu fungsi evaluator jawaban bersama untuk drill dan percakapan.
2. Pertahankan jawaban eksplisit beserta follow-up dialognya.
3. Tambahkan jalur validasi semantik untuk slot percakapan yang memang aman menerima variasi.
4. Untuk jawaban baru yang valid tetapi belum memiliki follow-up dialog, jangan mengarang respons penjual; terima sebagai jawaban benar dengan respons netral/lanjutan yang telah disediakan, atau minta tinjauan.
5. Baru setelah integrasi konsisten, perluas kategori berdasarkan data kamus dan audit makna.

Tidak ada file aplikasi atau data pembelajaran yang diubah dalam Audit 22; hanya dokumen laporan ini.
