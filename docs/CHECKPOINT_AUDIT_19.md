# Checkpoint Audit 19 — Validator slot semantik

Tanggal: 2026-12-10
Commit dasar Audit 18: `b68633d3012b96f96416d6a2619f3b420e492220`
Commit implementasi engine: `5c0702e17609923dadd8136833a5afe9ab6076e1`
Commit drill: `c017613f7602030292c76afe2f0d05e5e936ab21`
Commit kategori: `e7ed545ff0e335fd7cd628642865806756c5103c`
Commit laporan: `e3a5ad81bd101dff9751a13fa2e71c5d1f5a1e0b`

## Repo dan batas kerja
- Repo kerja: `RuslanAlimuddin/mandarin_app`, branch `audit-pengembangan`.
- Repo acuan `main` tetap read-only.
- Tidak ada merge ke main.
- Kamus utama dan indeks CIDICT mentah tidak diubah.

## Perubahan
1. `communication/engine.js` memuat `semantic_categories.json`.
2. Evaluator menghasilkan `correct`, `incorrect`, atau `needs_review`.
3. Validasi slot semantik pertama diterapkan pada drill `d_want_1` untuk pola `我想喝 + objek`.
4. Kategori awal meliputi minuman siap konsumsi, bahan minuman, makanan bukan minuman, dan item ambigu.
5. Progres hanya dicatat untuk status `correct`.
6. Jawaban tak dikenal atau ambigu tidak dipaksa menjadi benar/salah.

## Berkas terkait
- `communication/engine.js`
- `data/communication/drills.json`
- `data/communication/semantic_categories.json`
- `docs/AUDIT_19_VALIDATOR_SEMANTIK.md`

## Matriks perilaku
- `我想喝水`, `我想喝豆浆`, `我想喝蜂蜜水`: correct.
- `我想喝蜂蜜`, `我想喝米饭`: incorrect.
- `我想喝汤`, `我想喝可乐`: needs_review.
- `我喝水想`, `我想喝`: incorrect.

Matriks di atas adalah hasil yang diharapkan dari logika, bukan laporan uji browser otomatis.

## Status pengujian
- Pembacaan ulang file GitHub dan pemeriksaan struktur: dilakukan.
- Pengujian runtime/browser otomatis: belum dilakukan.
- Pengujian perangkat/offline: belum dilakukan.
- Repository tidak memiliki framework tes khusus yang terdeteksi.

## Langkah berikutnya
1. Buat validator murni yang dapat diuji otomatis tanpa DOM.
2. Tambahkan tes kasus positif, negatif, ambigu, dan kata belum dikenal.
3. Kurasi kategori semantik untuk slot lain secara bertahap.
4. Integrasikan hanya setelah lulus tes; jangan menerapkan kategori minuman ke slot berbeda.

Branch `main` tetap tidak disentuh dan tidak boleh di-merge tanpa instruksi eksplisit.


## Addendum — Sinkronisasi pilihan minuman pada percakapan (2026-12-10)

Perubahan lanjutan setelah isi checkpoint utama:
- Commit data: `dbff6c6e67b18bc70d4de981810faff62185857a`.
- File: `data/communication/conversations.json`, skenario `c_order_drink`.
- Menambahkan `我想喝豆浆。` (susu kedelai), `我想喝蜂蜜水。` (air madu), dan `我想喝奶茶。` (teh susu), lengkap dengan pinyin, arti, respons penjual, dan variasi bentuk.

Verifikasi:
- Delapan istilah dalam kategori `drink_ready_to_consume` sekarang seluruhnya tersedia pada dialog.
- Semua delapan jawaban dialog cocok dengan kategori semantik.
- Referensi silang chunks, patterns, drills, dan kurikulum: 0 rusak.
- Validator: minuman valid = correct; `蜂蜜` = incorrect; `汤` = needs_review; `可乐` yang belum terdaftar = needs_review; pola salah = incorrect.
- Pengujian adalah uji logika/data, bukan uji browser end-to-end.

Langkah berikutnya tetap: audit jawaban seluruh percakapan, audit linguistik dialog belanja, lalu buat tes regresi permanen.


## Addendum 2 — Audit kesesuaian drill dan percakapan belanja (2026-12-10)

### Temuan dan perubahan
1. Drill `d_bargain_1` sebelumnya memakai prompt `你想便宜一点吗？` yang tidak selaras dengan jawaban yang diharapkan dari pembeli. Prompt diganti menjadi `你想跟老板讲价，怎么说？` (Kamu ingin menawar kepada penjual. Bagaimana mengatakannya?), dengan pinyin dan arti yang diperbarui.
2. Drill `d_quantity_1` menerima satu, dua, dan tiga 斤, sedangkan dialog `c_shop_fruit` hanya menerima satu dan dua 斤. Dialog sekarang juga menerima `我要三斤。`, `给我三斤。`, dan `我买三斤。`, dengan respons penjual `好的，三斤一共三十块。` (total 30 yuan pada harga awal 10 yuan per 斤).

### Commit
- Drill: `4dfec1339285ce6a724a9f06f2fc6e091633dd11`.
- Percakapan: `ae93de0eee60d8d7a77a1e74bad7c765ce404b56`.

### Verifikasi
- Semua JSON terkait berhasil dibaca dan diparse.
- Tiga jawaban kuantitas pada drill sekarang semuanya tersedia dalam dialog.
- Referensi silang chunks, patterns, drills, dan kurikulum: 0 rusak.
- Prompt tawar-menawar telah diperbarui.
- Pemeriksaan ini merupakan validasi data terarah; belum merupakan pengujian browser end-to-end.

### Catatan linguistik harga
- Harga awal 10 yuan per 斤; 1 斤 = 500 gram di Tiongkok daratan.
- Jawaban menawar menghasilkan tawaran 9 yuan per 斤.
- Jawaban menerima harga awal tetap 10 yuan per 斤.
- Respons total pada pilihan jumlah terjadi sebelum negosiasi dan secara eksplisit menyebut harga awal; jangan menganggap total itu sebagai total akhir setelah negosiasi.


## Addendum 3 — Audit linguistik dan konsistensi petunjuk (2026-12-10)

### Hasil audit dialog
- `c_first_meeting`: sapaan, pertanyaan nama, dan respons perkenalan wajar untuk percakapan dasar. `我也很高兴。` dan `谢谢！` dapat diterima sebagai respons, dengan nuansa makna yang berbeda.
- `c_order_drink`: pola pemesanan `我想喝 + minuman`, pertanyaan tambahan gula `要不要加糖？`, serta respons `要/不要` secara gramatikal dan alami untuk konteks layanan sederhana.
- `c_shop_fruit`: pertanyaan harga per 斤, pilihan jumlah, tawar-menawar, konfirmasi, dan pembayaran secara umum dapat dipahami dan sesuai konteks.
- Pinyin pada frasa yang diperiksa konsisten dengan Hanzi, termasuk `三斤一共三十块` = `Sān jīn yígòng sānshí kuài`.
- Tidak ditemukan alasan linguistik yang cukup kuat untuk mengganti ungkapan inti hanya demi preferensi gaya.

### Ketidaksesuaian petunjuk yang diperbaiki
- Petunjuk drill/dialog jumlah kini secara eksplisit menyebut satu, dua, dan tiga 斤; sebelumnya contoh/petunjuk hanya menampilkan dua 斤 atau menyebut satu dan dua 斤 meskipun tiga 斤 sudah diterima.
- Harga 30 yuan untuk tiga 斤 tetap merupakan total pada harga awal 10 yuan per 斤 sebelum tawar-menawar. Cabang tawar-menawar memberi harga 9 yuan per 斤; cabang menerima harga mempertahankan 10 yuan per 斤.

### Batas audit
- Pemeriksaan ini adalah audit isi dan konsistensi data, bukan uji browser atau uji audio.
- Validator input bebas belum dinyatakan menerima semua kalimat Mandarin yang secara linguistik benar. Daftar `accepted_answers` dan `accepted_forms` menunjukkan jawaban yang dikurasi; perilaku runtime untuk variasi di luar daftar masih perlu diperiksa pada kode engine.
- Percakapan belanja belum menghitung ulang total akhir setelah negosiasi berdasarkan jumlah yang dipilih. Jangan menampilkan total sebelum negosiasi sebagai total akhir.

### Commit
- Petunjuk percakapan diperjelas: `4b4dc1a736d9ec9c94108a6e02706d930d01dcd2`.


Catatan koreksi verifikasi:
- Pemeriksaan ulang setelah commit pertama menemukan contoh jumlah pada petunjuk dialog masih menampilkan dua 斤 saja. Petunjuk tersebut kemudian diperbaiki agar mencantumkan satu, dua, dan tiga 斤.
- Commit koreksi petunjuk contoh: `d8c28c959b5ff43693b4fe18ca382e426191b432`.

Temuan teknis penting untuk tahap berikutnya:
- `findAcceptedAnswer()` pada `communication/engine.js` mencocokkan jawaban percakapan secara persis setelah normalisasi tanda baca/spasi, terhadap Hanzi utama dan `accepted_forms`.
- Artinya, kalimat alternatif yang secara tata bahasa benar tetapi belum tercantum dalam daftar akan ditolak. Ini bukan sekadar masalah konten dialog; perlu keputusan desain validator (misalnya klasifikasi slot semantik atau fallback `needs_review`) sebelum memperluas penerimaan jawaban bebas.


## Addendum 4 — Status tinjauan untuk jawaban minuman di dialog (2026-12-10)

### Masalah
Dialog `c_order_drink` sebelumnya hanya memakai pencocokan persis terhadap `accepted_answers` dan `accepted_forms`. Jawaban dengan pola yang benar tetapi kosakata belum terkurasi akan ditolak sebagai jawaban salah, padahal status yang tepat adalah perlu ditinjau.

### Perubahan
- `data/communication/conversations.json`: giliran memilih minuman kini memiliki konfigurasi `validation` semantik dengan prefix `我想喝`, kategori `drink_ready_to_consume`, dan batas slot 8 karakter.
- `communication/engine.js`: jika jawaban tidak cocok dengan daftar jawaban eksplisit, engine menjalankan validator semantik. Status `needs_review` sekarang menampilkan pesan tinjauan yang berbeda dari jawaban salah.
- Jawaban terkurasi yang sudah ada tetap memakai respons penjual yang dikurasi; fallback semantik tidak otomatis melanjutkan dialog atau mengarang respons penjual.
- Kosakata yang dikenal sebagai kategori salah tetap ditandai salah; kosakata belum dikenal atau ambigu diberi pesan perlu ditinjau.

### Commit
- Engine: `60db5b630dec81c3f0ff8b3cb00bca732e19bfd0`.
- Konfigurasi dialog: `050d50594d753476604f3b8d36010e31cd9fa002`.

### Verifikasi
- JSON percakapan berhasil diparse ulang.
- Konfigurasi validasi terpasang pada giliran memilih minuman dan menunjuk kategori yang benar.
- Delapan jawaban minuman yang telah dikurasi tetap tersedia.
- Handler engine memanggil validator saat pencocokan persis gagal dan membedakan tampilan `needs_review`.
- Belum menjalankan browser end-to-end. Uji otomatis validator murni yang sudah ada sebelumnya tidak menguji seluruh interaksi DOM dialog.


## Addendum 5 — Pemeriksaan integrasi validator dan umpan balik (2026-12-10)

### Pemeriksaan integrasi
- Halaman aktif latihan adalah `latihan.html`; pohon repo tidak menunjukkan halaman komunikasi terpisah.
- Urutan script pada `latihan.html` sudah benar: `communication/validator.js` dimuat sebelum `communication/engine.js`.
- `engine.js` memuat enam berkas data melalui `Promise.all`, termasuk `semantic_categories.json`; sehingga `S.data.semantic_categories` tersedia setelah proses pemuatan berhasil dan sebelum UI latihan dirender.
- Validasi percakapan dijalankan hanya setelah pencocokan jawaban kurasi gagal; jawaban semantik yang belum memiliki respons lanjutan tetap tidak memajukan dialog.

### Temuan dan perbaikan
- Ditemukan kekurangan tampilan: handler sudah memberi class `needs-review`, tetapi stylesheet `latihan.html` belum mendefinisikan class tersebut.
- Ditambahkan gaya visual khusus untuk status perlu ditinjau agar tidak terlihat sama dengan jawaban salah.
- File: `latihan.html`.
- Commit: `980a72a4f820ba7b5a829a777cc9e6cc24e2fb12`.

### Batas kompatibilitas dan pengujian
- Kode memakai fitur JavaScript modern, termasuk optional chaining dan Unicode property escapes. Browser lama yang belum mendukung sintaks tersebut dapat gagal menjalankan validator; belum dilakukan uji pada browser/perangkat pengguna.
- Pemeriksaan ini membaca sumber dan urutan pemuatan. Belum ada klaim bahwa browser end-to-end, audio, atau mode offline telah diuji.
- Tes `communication/tests/validator.test.js` mencakup 10 skenario validator murni yang sudah didefinisikan, tetapi tidak menguji integrasi DOM dan pemuatan halaman.

### Langkah berikutnya
- Audit setiap slot pada `c_shop_fruit` dan rancang kategori/aturan khusus untuk barang, kuantitas, negosiasi harga, konfirmasi, serta pembayaran.
- Jangan memakai satu validator semantik generik untuk seluruh dialog; setiap slot harus dibatasi pada struktur, nilai, dan respons lanjutan yang memang dikurasi.


## Addendum 6 — Audit alur harga percakapan buah (2026-12-10)

### Temuan
- Pada giliran jumlah di `c_shop_fruit`, cabang satu/dua/tiga 斤 langsung memberi total berdasarkan harga awal 10 yuan per 斤: 10/20/30 yuan.
- Giliran berikutnya masih memberi kesempatan menawar menjadi 9 yuan per 斤.
- Dengan demikian, total yang disebut penjual sebelum negosiasi bukan total akhir jika pembeli berhasil menawar. Data dialog saat ini tidak menghitung ulang total berdasarkan kombinasi jumlah dan harga yang disepakati.
- Cabang menerima harga tetap 10 yuan per 斤; cabang menawar memberi harga 9 yuan per 斤. Dua cabang ini sudah dibedakan, tetapi belum terhubung ke kalkulasi total akhir.

### Temuan validator
- Kelima giliran input pada dialog buah saat ini menggunakan daftar `accepted_answers` dan `accepted_forms` dengan pencocokan persis setelah normalisasi.
- Ini aman terhadap respons penjual yang tidak sesuai, tetapi variasi Mandarin yang belum terdaftar akan ditolak. Belum ada validator slot khusus buah.
- Tidak tepat menerapkan validator minuman ke dialog buah: slot buah mencakup frasa barang + pertanyaan harga, kuantitas, tawar-menawar, konfirmasi, dan pembayaran; masing-masing memerlukan aturan tersendiri.

### Keputusan desain sebelum implementasi
1. Jangan menyebut total pada tahap pemilihan jumlah sebelum negosiasi selesai; tahap itu cukup mengonfirmasi kuantitas.
2. Simpan kuantitas terpilih (1/2/3 斤) dan harga satuan final (9 atau 10 yuan) sebagai data cabang percakapan.
3. Setelah konfirmasi harga, hitung total akhir dari kuantitas × harga satuan dan tampilkan total yang konsisten.
4. Pertahankan exact-match untuk jawaban yang memiliki respons terkurasi. Tambahkan variasi alternatif yang telah diperiksa, dan gunakan `needs_review` untuk bentuk yang belum dapat dipetakan dengan aman.
5. Tambahkan tes regresi untuk seluruh kombinasi jumlah (1/2/3 斤) × cabang harga (9/10 yuan), serta tes bahwa respons ambigu/tidak dikenal tidak memajukan giliran.

### Batas pemeriksaan
- Temuan berasal dari pembacaan struktur data dan alur engine; belum ada pengujian browser end-to-end.
- Tidak ada perubahan pada dialog buah dalam addendum ini. Perubahan runtime ditunda sampai alur penyimpanan pilihan dan kalkulasi total dirancang sebagai satu kesatuan, agar tidak memperbaiki satu giliran sambil meninggalkan total akhir yang salah.


## Addendum 7 — Total belanja buah dihitung setelah negosiasi (2026-12-10)

### Implementasi
- Ditambahkan `communication/fruit-pricing.js` sebagai kalkulator deterministik untuk kuantitas 1/2/3 斤 dan harga satuan 9/10 yuan.
- Helper dimuat dari `latihan.html` setelah `validator.js` dan sebelum `engine.js`.
- Pada giliran kuantitas, respons penjual sekarang hanya mengonfirmasi jumlah; belum menyebut total sebelum negosiasi.
- Pada giliran konfirmasi harga, engine membaca jumlah yang sudah dipilih dan harga satuan dari respons penjual pada cabang negosiasi, lalu membangun total akhir. Cabang tawar memakai 9 yuan/斤; cabang menerima harga memakai 10 yuan/斤.
- File data: `data/communication/conversations.json`; engine: `communication/engine.js`.

### Enam kombinasi yang diverifikasi
| Kuantitas | Harga satuan | Total |
|---:|---:|---:|
| 1 斤 | 9 yuan | 9 yuan |
| 1 斤 | 10 yuan | 10 yuan |
| 2 斤 | 9 yuan | 18 yuan |
| 2 斤 | 10 yuan | 20 yuan |
| 3 斤 | 9 yuan | 27 yuan |
| 3 斤 | 10 yuan | 30 yuan |

### Tes dan batas
- Ditambahkan `communication/tests/fruit-pricing.test.js` untuk enam kombinasi di atas serta dua kasus input tidak didukung.
- Pemeriksaan logika enam kombinasi dan pemeriksaan sumber (helper dimuat sebelum engine, hook kalkulasi tersedia, total tidak disebut pada tahap kuantitas) berhasil.
- Skrip Node `node communication/tests/fruit-pricing.test.js` belum dijalankan dalam lingkungan Node; file tes sudah disiapkan tetapi belum diklaim lulus.
- Belum dilakukan browser end-to-end. Belum diuji perilaku percakapan pada perangkat pengguna.
- Tidak ada perubahan pada branch `main`.

### Langkah berikutnya
- Uji integrasi browser untuk kedua cabang harga × tiga kuantitas, lalu periksa apakah tampilan riwayat dialog menunjukkan total akhir tepat satu kali.
- Setelah alur harga stabil, lanjutkan audit bahasa dan validasi variasi jawaban per-slot untuk buah, tanpa menerima kalimat yang tidak memiliki respons lanjutan terkurasi.


## Addendum 8 — Variasi jawaban alami dan validasi dialog buah (2026-12-10)

### Perubahan
- Memperluas variasi jawaban terkurasi pada lima giliran input skenario `c_shop_fruit`: membeli apel/bertanya harga, memilih kuantitas, menawar atau menerima harga, mengonfirmasi kesepakatan, dan membayar.
- Variasi mencakup bentuk seperti `我想买苹果，多少钱一斤？`, `我想要两斤。`, `能不能便宜一点？`, `没问题。`, `我用微信支付。`, dan `我用现金付。`.
- Setiap bentuk yang diterima tetap diarahkan ke jawaban penjual yang sudah dikurasi. Tidak ada fuzzy matching atau penerimaan bebas yang bisa membuat dialog maju tanpa respons yang sesuai.
- Engine kini menampilkan kembali teks yang benar-benar diketik pengguna. Pinyin hanya ditampilkan bila input sama dengan bentuk kanonis, agar pinyin kanonis tidak salah ditempel pada variasi lain.
- Jumlah varian yang terdaftar dan diperiksa: 53 bentuk termasuk bentuk kanonis, tersebar pada lima giliran input.

### Pemeriksaan
- JSON percakapan berhasil diparse.
- Pemeriksaan setiap bentuk: tidak kosong, tidak duplikat setelah normalisasi, dan setiap jawaban memiliki follow-up penjual terkurasi.
- Pemeriksaan enam contoh variasi utama berhasil.
- Pemeriksaan bahwa giliran kuantitas tidak menyebut total sebelum negosiasi berhasil.
- Ditambahkan `communication/tests/conversation-validation.test.js` untuk pemeriksaan regresi variasi dan cakupan follow-up.
- Pemeriksaan logika dilakukan terhadap isi berkas yang diambil dari branch. Skrip Node belum dijalankan di browser/perangkat pengguna; belum ada uji end-to-end.

### Catatan kualitas
- Variasi yang diterima sengaja dibatasi pada ungkapan yang wajar dan memiliki respons penjual yang telah ditentukan.
- Jawaban yang secara linguistik mungkin benar tetapi belum terdaftar masih ditolak pada skenario buah. Ini lebih aman daripada menganggap semua kalimat yang mirip pasti cocok dengan cabang dialog.

### Langkah berikutnya
- Audit percakapan lain dengan metode yang sama: cakupan variasi yang wajar, follow-up yang cocok, dan tidak ada respons yang memajukan alur secara keliru.
- Setelah itu audit kesesuaian antara dialog, pola kalimat, drills, dan kurikulum.


## Addendum 9 — Audit konsistensi perkenalan, minuman, dan kurikulum (2026-12-10)

### Hasil pemeriksaan
- Skenario perkenalan aktual bernama `c_first_meeting`; giliran sapaan dan pertanyaan nama masing-masing terhubung ke `d_greet_1` dan `d_name_1`. Giliran terakhir menyediakan dua pilihan respons: `我也很高兴。` dan `谢谢！`.
- Drill `d_name_1` memakai validasi prefix `我叫` atau `我的名字叫`, sehingga nama tidak dibatasi hanya pada contoh 安娜. Drill `d_name_2` tetap menjadi latihan struktur `叫`.
- Skenario `c_order_drink` memuat delapan pilihan minuman. Delapan istilah tersebut sama persis dengan seluruh istilah dalam kategori `drink_ready_to_consume`; tidak ditemukan istilah yang hanya ada di salah satu sisi.
- Seluruh referensi antar 14 chunks, 8 pola, 11 drills, 3 percakapan, dan 3 tahap kurikulum yang diperiksa valid: 0 referensi rusak.

### Perbaikan kecil
- Drill `d_greet_1` memiliki dua jawaban yang berbeda secara tanda baca tetapi identik setelah normalisasi (`你好`). Satu entri duplikat dihapus agar data jawaban bersih.
- Commit: `54a270a4fdcc2a9ba813ab6d6b0e1cbfee912c8f`.

### Catatan desain yang dipertahankan
- Dialog perkenalan menggunakan input berbasis drill untuk sapaan dan nama; respons penutup masih berupa pilihan. Tidak diubah karena tidak ditemukan kesalahan linguistik atau ketidaksesuaian referensi yang mengharuskan perubahan.
- Delapan pilihan minuman dan validasi semantik tetap sinkron. Istilah di luar kategori tidak otomatis diterima; kosakata tak dikenal atau ambigu mengikuti status `needs_review`.
- Cakupan kategori minuman masih berupa daftar kurasi khusus, bukan bukti bahwa seluruh kamus telah memiliki POS/kategori yang dapat dipakai secara otomatis. Audit POS kamus merupakan pekerjaan terpisah.

### Batas pengujian
- Pemeriksaan dilakukan dengan mengambil dan mem-parsing file dari branch, kemudian memeriksa referensi, cakupan kategori, dan duplikasi setelah normalisasi.
- Belum dilakukan uji Node untuk skrip tes, uji browser end-to-end, audio, maupun uji offline pada perangkat pengguna.

### Langkah berikutnya
1. Audit kosakata/POS kamus dan tentukan apakah kategori percakapan dapat diturunkan dari metadata yang benar-benar tersedia.
2. Audit kualitas variasi jawaban pada seluruh dialog dan pastikan setiap jawaban yang diterima memiliki respons lanjutan yang tepat.
3. Setelah audit data selesai, lakukan satu putaran pengujian runtime terarah pada latihan perkenalan, minuman, dan belanja.


## Addendum 10 — Audit metadata POS dan indeks semantik kamus (2026-12-10)

### Hasil utama
- `data/app_words.json` berisi 11.983 entri; 11.733 (97,91%) memiliki array `pos` terisi dan 250 tidak memiliki POS terisi.
- Tag POS meliputi kode seperti `n`, `v`, `a`, `vn`, `d`, dan `q`. Field `pos_id` belum sepenuhnya terstandardisasi: sebagian nilai berupa label Indonesia, sebagian masih kode mentah.
- Sampel minuman menunjukkan kata seperti 水, 茶, 咖啡, 牛奶, 果汁, 豆浆, dan 奶茶 umumnya ditandai sebagai kata benda; 茶 juga memiliki tag tambahan. Namun 蜂蜜 dan 汤 juga kata benda tanpa otomatis menjadi minuman. 可乐 memiliki beberapa POS dan makna, sehingga tidak boleh dinilai hanya dari satu tag.
- `data/cidict_semantic_index.json` berisi 122.342 entri dan 196.436 makna. Struktur makna hanya memiliki `id`, `idn`, `context`, dan `examples`; seluruh konteks yang diperiksa bernilai `unknown` dan daftar contoh kosong. Indeks ini tidak menyediakan POS atau kategori semantik siap pakai.
- `data/cidict_index.json` di branch adalah pointer Git LFS; berkas terkompresi `cidict_index.json.gz` tersedia. `dictionary.txt` berisi data karakter/komponen, bukan POS kata.

### Keputusan desain
- POS dari `app_words.json` layak digunakan sebagai filter gramatikal awal, bukan sebagai klasifikasi makna.
- Kategori seperti `drink_ready_to_consume` tetap harus dikurasi secara semantik per konteks. Jangan memasukkan semua kata benda ke kategori minuman.
- Kata yang memiliki banyak makna/kategori atau belum cukup bukti harus tetap berstatus `needs_review` sampai pemetaan semantiknya diperiksa.
- Belum ada perubahan pada data kamus, semantic index, maupun aturan validator. Tidak ada jawaban baru yang otomatis diterima.

### Berkas laporan
- Ditambahkan `docs/AUDIT_POS_KAMUS_SEMANTIK.md`.
- Commit laporan: `bc0e2f480deec90d54efa19da5bded0cb0cbff4d`.

### Batas pemeriksaan
- Statistik dihitung dengan mem-parsing isi lengkap `app_words.json` dan `cidict_semantic_index.json` dari branch kerja.
- Ini audit metadata, bukan audit linguistik menyeluruh atas semua entri dan bukan uji runtime/browser.
- Branch `main` tetap tidak disentuh.

### Langkah berikutnya
1. Rancang pemetaan semantik terkurasi untuk kosakata minuman yang mengacu pada entri kamus dan makna yang relevan.
2. Pisahkan status kategori yang pasti, ambigu, dan belum dikenal agar validator tetap konservatif.
3. Uji pemetaan pada contoh minuman, bahan, makanan, serta istilah multi-makna sebelum integrasi engine.
