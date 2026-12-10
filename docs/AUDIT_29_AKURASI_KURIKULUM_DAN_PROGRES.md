# Audit 29 — Akurasi Kurikulum dan Visibilitas Progres

Tanggal: 2026-12-10  
Branch kerja: `audit-pengembangan`  
Branch acuan `main`: tidak diubah.

## Cakupan
- `data/communication/curriculum.json`
- `data/communication/chunks.json`
- `data/communication/patterns.json`
- `data/communication/drills.json`
- `data/communication/conversations.json`
- `communication/engine.js`

## Hasil pemeriksaan struktur
Jumlah materi yang diperiksa:
- 3 tahap kurikulum
- 14 Communication Chunks
- 8 pola kalimat
- 11 drill
- 3 percakapan

Semua referensi ID dari kurikulum menuju chunks, patterns, drills, conversations, dan prerequisite mengarah ke item yang tersedia. Referensi silang chunk/pattern/drill/conversation yang diperiksa juga valid. Tidak ditemukan stage ID duplikat.

Kriteria tahap:
| Tahap | Drill tersedia | Minimal selesai | Percakapan wajib | Prasyarat |
|---|---:|---:|---|---|
| starter_01 | 4 | 3 | Ya | Tidak ada |
| starter_02 | 3 | 2 | Ya | starter_01 |
| starter_03 | 3 | 3 | Ya | starter_02 |

Graf prasyarat membentuk urutan linear starter_01 → starter_02 → starter_03. Tidak ditemukan referensi prasyarat yang hilang atau siklus. Ambang penyelesaian tidak melebihi jumlah drill yang tersedia.

## Temuan progres
1. Penyelesaian drill disimpan pada `drill:<id>`; penyelesaian percakapan disimpan pada `conversation:<id>`.
2. `stageComplete(stage)` menghitung progres tahap secara langsung dari kedua jenis penanda tersebut.
3. `home()` memilih tahap berikutnya berdasarkan progres aktual dan prasyarat. Jika semua tahap selesai, halaman menampilkan status tahap dasar selesai.
4. `syncCurriculumProgress()` juga menulis `stage:<stage_id>` ketika tahap selesai. Saat ini penanda `stage:` tidak dibaca oleh fungsi lain yang diperiksa. Karena status dihitung ulang dari drill dan percakapan, penanda ini tidak menjadi sumber kebenaran progres; nilainya dapat menjadi usang jika progres drill/percakapan dihapus.
5. Halaman utama belum menampilkan daftar tahap atau rincian progres drill/percakapan per tahap. Pengguna hanya melihat rekomendasi tahap berikutnya atau pesan bahwa seluruh tahap dasar selesai.
6. Jawaban di tengah percakapan belum disimpan per giliran; setelah halaman dimuat ulang, percakapan yang belum selesai dimulai kembali. Ini konsisten dengan temuan Audit 28 dan bukan perubahan pada audit ini.

## Keputusan
- Tidak mengubah algoritma penyelesaian tahap karena kriteria dan referensi kurikulum valid.
- Tidak memakai `stage:<id>` sebagai sumber progres; perhitungan langsung dari drill dan percakapan tetap menjadi sumber kebenaran.
- Tidak menambahkan dashboard atau mengubah UI dalam audit ini. Rincian progres per tahap layak menjadi pekerjaan UX terpisah, setelah kontrak tampilan disepakati.
- Tidak mengubah file materi maupun `engine.js`.

## Batas pemeriksaan
Audit dilakukan dengan membaca file di branch GitHub dan pemeriksaan konsistensi data menggunakan skrip JavaScript dalam isolate. Tidak menjalankan aplikasi di browser/localhost dan tidak menjalankan GitHub Actions atau Node CLI. Tidak ada klaim uji visual atau persistensi browser nyata.

## Langkah berikutnya
Audit 30 dapat memeriksa konsistensi pengalaman belajar dari urutan chunks → patterns → drills → conversations, terutama apakah semua materi tahap benar-benar dapat dijangkau dari navigasi UI dan apakah progres tahap perlu ditampilkan secara ringkas.
