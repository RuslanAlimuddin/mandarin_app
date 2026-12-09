# Checkpoint Audit 12 — Balasan percakapan bercabang

Tanggal: 2026-12-09  
Branch: `audit-pengembangan`

## Sasaran
Membuat pilihan respons pelajar berdampak pada balasan lawan bicara tanpa mengganti struktur dialog linear yang sudah ada.

## Perubahan
1. Respons pilihan kini dapat membawa properti opsional `followup` berisi `hanzi`, `pinyin`, dan `meaning`.
2. Mesin percakapan menyimpan respons sebagai objek berisi jawaban pelajar dan balasan kontekstual lawan bicara.
3. Transkrip menampilkan jawaban pelajar, lalu balasan lawan bicara yang sesuai, sebelum giliran dialog berikutnya. Balasan menampilkan Hanzi, pinyin, dan arti.
4. Percakapan pemesanan minuman memiliki dua cabang:
   - `我想喝茶。` → `好的，一杯茶。`
   - `我想喝水。` → `好的，一杯水。`
5. Percakapan lama tanpa properti `followup` tetap menggunakan perilaku sebelumnya.

## Validasi otomatis
- JavaScript engine lolos pemeriksaan sintaks V8.
- JSON percakapan berhasil diparse.
- Properti balasan cabang diperiksa: Hanzi dan arti tersedia.
- Semua `expected_user_response_ids` pada percakapan masih menunjuk ke drill yang ada.
- Tidak ada perubahan pada Kamus, Flashcard/SRS, Word Builder, maupun skrip Python lama.
- Pengujian browser, tampilan perangkat, TTS, dan offline end-to-end belum dilakukan.

## Batasan
- Cabang saat ini berupa balasan kontekstual satu langkah, kemudian dialog kembali ke giliran bersama. Ini belum merupakan graf dialog bebas dengan banyak jalur dan kondisi.
- Pilihan respons yang ada saat ini tetap pilihan tetap; validasi input bebas pada giliran percakapan masih memakai drill yang dirujuk.
- Belum ada pengenal suara atau layanan online yang menjadi syarat latihan.

## Perlindungan branch
- Seluruh perubahan hanya pada `audit-pengembangan`.
- Branch `main` tidak disentuh atau digabung.
