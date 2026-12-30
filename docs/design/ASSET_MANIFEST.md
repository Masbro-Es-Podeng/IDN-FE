# Asset Manifest

Backlog brief produksi. **Status 2026-12-29:** R-01 sampai R-09, S-01, S-02, S-03, dan S-05 sudah ada sebagai SVG di `src/assets/rina/ilustrasi/`. Creator: Claude (AI) atas permintaan developer FE; metode: SVG dari kode, tanpa tracing. S-02 berisi papan peta tanpa Rina. S-04 belum dibuat. Rujukan: [Character Bible](CHARACTER_BIBLE_RINA.md), [design.md](../../design.md). Aset yang sudah ada di FE belum diinventarisasi (`NEEDS SOURCE VERIFICATION`); periksa dulu sebelum memproduksi.

Untuk semua baris: Creator / Source / Method / License = `TO BE RECORDED`, Status = `BELUM DIBUAT`, sampai diisi tim.

## Karakter

| ID | Nama | Fungsi / halaman | Pose/ekspresi | Rasio, dimensi | Format | Mobile / desktop | P | Dependency | Optimasi |
|---|---|---|---|---|---|---|---|---|---|
| R-00 | Master reference sheet | Acuan produksi | Turnaround, palet | Bebas, min. 3000 lebar | Vektor sumber | Tidak dikirim ke web | P0 | Persetujuan desain Rina | Tidak di-bundle |
| R-01 | Stage idle | Interview Room | `idle` | 3:4, 1200×1600 | WebP/AVIF alpha atau SVG | Satu master, crop beda | P0 | R-00 | 600w dan 1200w |
| R-02 | Stage listening | Interview Room | `listening` | Sama dengan R-01 | Sama | Sama | P0 | R-01 | Preload setelah R-01 |
| R-03 | Stage thinking | Interview Room | `thinking` | Sama | Sama | Sama | P0 | R-01 | Preload saat sesi mulai |
| R-04 | Stage speaking | Interview Room | `speaking` | Sama | Sama | Sama | P0 | R-01 | Sama |
| R-05 | Stage encouraging | Feedback, Report | `encouraging` | Sama | Sama | Sama | P0 | R-01 | Lazy |
| R-06 | Connection error | Interview Room, error | `connection_error` | Sama | Sama | Sama | P1 | R-01 | Harus tersedia sebelum offline; cache saat sesi mulai |
| R-07 | Greeting | Welcome, Onboarding | `greeting` | 3:4 | Sama | Sama | P1 | R-00 | Lazy di Onboarding |
| R-08 | Celebrating | Milestone | `celebrating` | 1:1, 800×800 | Sama | Sama | P2 | R-00 | Lazy |
| R-09 | Avatar | Header chat, daftar | Netral | 1:1, 512×512 | SVG diutamakan | Sama | P0 | R-00 | Satu file untuk semua ukuran |

## Adegan dan UI

| ID | Nama | Fungsi / halaman | Pose/ekspresi | Rasio, dimensi | Format | Varian | P | Dependency | Optimasi |
|---|---|---|---|---|---|---|---|---|---|
| S-01 | Hero latihan interview | Welcome, Landing | Rina `greeting` di meja latihan | 4:3 1600×1200; 4:5 1080×1350 | AVIF + WebP | Komposisi terpisah | P0 | R-00 | Kandidat LCP: jangan lazy-load |
| S-02 | Career Target | List kosong, create | Rina menunjuk peta tujuan | 1:1, 800×800 | SVG/WebP | Mobile dikecilkan | P1 | R-00 | Lazy |
| S-03 | Interview setup | Setup | Rina menyiapkan catatan | 4:3, 1200×900 | SVG/WebP | Mobile: crop setengah badan | P1 | R-00 | Lazy |
| S-04 | Report | Pengantar report | Rina meninjau catatan | 1:1, 800×800 | SVG/WebP | Disembunyikan di mobile bila mendorong ringkasan | P1 | R-05 | Lazy |
| S-05 | Learning Path | Overview | Rina di awal jalur | 16:9 1600×900; 1:1 800×800 | SVG/WebP | Dua komposisi | P1 | R-00 | Lazy |
| S-06 | Elemen scene | Latar Landing dan hero | Meja, kursi, kertas, tanaman; maksimum 4 elemen | Sesuai komposisi | SVG | Mobile memakai lebih sedikit | P2 | S-01 | Inline bila kecil |
| E-01 | Empty report | Report kosong | Pakai ulang R-09 dan teks dulu | 1:1 | Pakai ulang | Sama | P2 | R-09 | Tanpa aset baru |
| I-01 | Icon family | Seluruh UI | Tidak ada | 24 grid | SVG | Sama | P0 | Audit FE | Impor per ikon |
| B-01 | Logo InCarrier | Navigasi, Auth | Tidak ada | Sesuai aslinya | SVG | Lockup dan mark | P0 | Audit aset lama | Jangan digambar ulang tanpa persetujuan |

Rive/Lottie tidak diusulkan untuk rilis pertama. Pergantian pose dengan crossfade sudah cukup.

## Checklist produksi per aset

- [ ] Sesuai master sheet (siluet, jepit, outfit, tebal garis, cahaya).
- [ ] Terbaca pada ukuran tampil terkecil.
- [ ] Crop mobile dan desktop tidak memotong wajah atau tangan.
- [ ] Ukuran file dicatat setelah ekspor.
- [ ] Creator, metode, sumber, dan lisensi terisi.
- [ ] Alt text atau keputusan dekoratif dicatat.

## Placeholder

Selama aset belum ada: bidang `color.surface.sunken` sesuai rasio final, bertuliskan `PLACEHOLDER R-01` (ID terkait). Jangan diganti stock anime. Aset buatan AI wajib dicatat sebagai buatan AI.
