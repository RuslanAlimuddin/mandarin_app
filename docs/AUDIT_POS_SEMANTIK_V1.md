# Audit POS dan Kategori Semantik v1

Tanggal: 2026-12-10
Branch: `audit-pengembangan`
Sumber yang diperiksa: `data/app_words.json`, `data/index_theme.json`, `data/cidict_semantic_index.json`, serta pemakaian data di mesin komunikasi.

## 1. Ringkasan hasil

| Pemeriksaan | Hasil |
|---|---:|
| Entri `app_words.json` | 11.983 |
| Entri dengan POS terisi | 11.733 |
| Entri tanpa POS | 250 (2,09%) |
| Kategori tema di `index_theme.json` | 134 |
| Entri CIDICT semantic index | 122.342 |
| Definisi CIDICT semantic index | 196.436 |
| Definisi dengan context bukan unknown | 0 |
| Definisi dengan examples terisi | 0 |

POS tersedia pada sebagian besar entri. Ini berguna untuk membatasi bentuk kata, tetapi belum mengidentifikasi makna yang cocok dengan konteks pertanyaan.

## 2. Temuan penting: theme tidak sama dengan kelas semantik yang aman

`index_theme.json` memiliki 134 tema dan daftar kata. Namun, pemeriksaan tema `ext_beverage` (69 entri) menemukan banyak item yang bukan minuman, antara lain:
- 包子 (baozi/roti isi kukus)
- 午餐 dan 午饭 (makan siang)
- 早餐 dan 晚餐 (sarapan/makan malam)
- 月饼 (kue bulan)
- 海鲜 (makanan laut)
- 火锅 (hotpot)
- 盐 (garam)
- 羊肉 (daging domba)
- 面包 (roti)
- 饺子 (pangsit)

Dengan demikian, `ext_beverage` tidak boleh langsung dipakai sebagai aturan penerimaan jawaban untuk slot "minuman". Tema tersebut tampaknya merupakan daftar kosakata sumber yang luas/tercampur, bukan taksonomi semantik ketat.

Contoh kata yang relevan:
- 咖啡, 茶, 水, 牛奶, 果汁 memang minuman.
- 蜂蜜 adalah madu/bahan pangan, bukan minuman secara mandiri.
- 蜂蜜水 berarti air madu dan dapat menjadi minuman, tetapi konstruksi ini perlu ada sebagai entri atau dianalisis melalui pola komposisi kata.

## 3. POS: cakupan dan keterbatasan

`app_words.json` menyimpan `pos` (kode) dan `pos_id` (label). Label yang sudah terbaca antara lain:
- kata benda
- kata kerja
- kata sifat
- kata ganti
- kata depan
- kata keterangan
- konjungsi
- kata ukuran
- kata waktu
- kata tempat
- kata kerja-benda
- partikel
- nama diri
- dan beberapa kategori lain.

Namun:
1. 250 entri tidak memiliki `pos` maupun `pos_id`.
2. Sebagian nilai `pos_id` masih berupa kode seperti `g`, `cc`, `qv`, `qt`, `ad`, `nr`, `mq`, `an`, `tg`, `ns`, `Mg`, `nt`, dan `Rg`.
3. Satu entri dapat memiliki beberapa POS; satu kata dapat berfungsi berbeda menurut makna dan konstruksi.
4. POS "kata benda" tidak membedakan minuman, makanan, orang, tempat, alat, bahan, dan sebagainya.

Jangan menganggap label POS yang ada sudah lengkap atau seragam untuk semua fitur baru. Perlu kamus kode POS terpusat dan aturan fallback untuk entri tanpa POS.

## 4. CIDICT semantic index

Struktur berisi daftar makna per kata, tetapi pada snapshot yang diperiksa:
- semua 196.436 makna menggunakan `context: "unknown"`;
- semua daftar `examples` kosong.

Indeks ini berguna sebagai sumber definisi/variasi makna, tetapi belum bisa diperlakukan sebagai kategori semantik yang telah tervalidasi.

## 5. Rekomendasi validator jawaban

Jangan memakai satu syarat tunggal. Gunakan urutan bertingkat:

1. **Normalisasi aman** — Unicode NFKC, hapus tanda baca akhir dan spasi yang tidak bermakna; jangan menghapus karakter atau mengubah urutan kata Mandarin.
2. **Jawaban kanonis dan variasi eksplisit** — menerima bentuk yang telah dikurasi.
3. **Validasi pola/slot** — misalnya pola `我想喝 + objek`; periksa bahwa objek berada pada slot yang sesuai.
4. **POS** — gunakan sebagai filter kasar, bukan bukti kebenaran.
5. **Kategori semantik yang dikurasi** — misalnya `drink`, `food`, `ingredient`, `person`, `place`; kategori harus memiliki sumber dan tingkat keyakinan.
6. **Kesesuaian konteks/makna** — bedakan makna kata yang polisemi.
7. **Status aman** — hasil dapat berupa benar, perlu klarifikasi, belum dikenali, atau salah struktur. Jangan memaksa jawaban yang belum cukup bukti menjadi benar/salah.

### Rancangan kategori awal untuk slot minuman
- `drink_ready_to_consume`: air, kopi, teh, susu, jus, teh susu, susu kedelai, yogurt/minuman sesuai konteks.
- `drink_base_or_ingredient`: madu, gula, teh kering, kopi bubuk, sirup, dan bahan lain; tidak otomatis diterima sebagai minuman siap minum.
- `food_not_drink`: nasi, roti, daging, buah utuh, dan makanan lain.
- `ambiguous_food_drink`: sup, bubur, atau item yang dapat diperlakukan berbeda sesuai pertanyaan.

Kategori tersebut merupakan rancangan kurasi, bukan klasifikasi yang sudah ada di data saat ini. Untuk contoh madu, `蜂蜜水` bisa diterima sebagai minuman jika pola dan entri/konstruksinya diverifikasi; `蜂蜜` sendiri tidak otomatis dianggap minuman.

## 6. Dampak pada enam modul

- Communication Chunks: dapat menggunakan kata-kata yang sudah dikurasi untuk tiap situasi.
- Pola Kalimat: mendefinisikan slot dan tipe struktur yang boleh mengisi slot.
- Kosakata Produktif: menampilkan kategori semantik yang tervalidasi, tidak hanya tema sumber.
- Q&A Drilling: memakai validator bertingkat.
- Percakapan Dua Arah: memberi respons lanjutan berdasarkan kategori dan maksud jawaban.
- Conversation Patterns: menggunakan skenario/role yang sama, tetapi dengan latihan dan tingkat bantuan berbeda.

## 7. Langkah lanjutan

1. Audit kode POS lengkap dan buat tabel kode → label Indonesia berdasarkan sumber kamus yang sah.
2. Periksa 250 entri tanpa POS dan tentukan mana yang benar-benar perlu dilengkapi.
3. Audit tema-tema yang berpotensi dipakai untuk validasi; jangan menganggap semua 134 tema bersih.
4. Rancang metadata semantik produktif terpisah dari indeks CIDICT mentah.
5. Buat set uji minimal untuk minuman, makanan, bahan, lokasi, orang, dan kata polisemi.
6. Implementasikan validator hanya setelah skema dan uji kasus disetujui.
