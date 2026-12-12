# AUDIT 49 — Strategi subset font Hanzi lokal

Tanggal: 2026-12-11  
Branch kerja: `audit-pengembangan`

## Status dokumen

Dokumen ini mencatat keputusan awal strategi subset font dan builder. Sebagian status implementasi pada versi awal dokumen sudah tidak berlaku setelah aset WOFF2 ditambahkan pada branch.

**Kondisi terbaru:** empat font WOFF2 lokal (Sans, Serif, Kai, Brush) kini tersedia di repository dan dipakai melalui deklarasi `@font-face` pada `shared/style.css`. Rincian aset, ukuran, dan lisensi terbaru dicatat pada [Audit 50](AUDIT_50_AUDIT_FONT_LOKAL_DAN_LISENSI.md).

## Keputusan strategi yang tetap berlaku

- TTF sumber berukuran penuh tidak dimasukkan ke repository.
- Builder `tools/build_hanzi_font_subsets.py` mengumpulkan karakter dari corpus teks repository dan dapat menerima tambahan melalui `--extra-text-file`.
- Hasil subset tidak menjamin seluruh Unicode CJK.
- Karakter di luar subset dapat memakai fallback sistem.
- Font LXGW WenKai Lite hanya boleh dipakai sebagai webfont subset/konversi sesuai izin tambahan upstream; jangan didistribusikan sebagai font desktop yang dapat diinstal.

## Tiga kandidat subset

| Peran | Kandidat |
|---|---|
| Sans | Noto Sans SC |
| Serif | Noto Serif SC |
| Kai | LXGW WenKai Lite |

Ma Shan Zheng tetap dipertahankan sebagai Brush.

## Catatan

Status ukuran hasil, lisensi, serta ketersediaan file tidak lagi boleh disimpulkan dari rencana awal dokumen ini. Gunakan daftar aset terbaru di `assets/fonts/README.md` dan hasil audit berikutnya.
