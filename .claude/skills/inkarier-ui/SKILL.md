---
name: inkarier-ui
description: Gunakan untuk setiap pekerjaan UI/UX frontend InCarrier (halaman, komponen, styling, motion, aset, karakter Rina). Mewajibkan membaca design.md dan docs/design sebelum mengubah UI.
---

# InCarrier UI

Panggil dengan `/inkarier-ui`, atau biarkan Claude Code memuatnya saat tugas menyentuh UI INKARIER.

Skill ini tidak membuat aset dan tidak menjamin kualitas. Kualitas dibuktikan lewat pemeriksaan di bawah.

## 1. Baca sebelum menulis kode

Semua path dihitung dari root repository.

1. `design.md` (satu-satunya sumber token)
2. `docs/design/REDESIGN_ARCHITECTURE.md`
3. `docs/design/RESPONSIVE_UX_SPEC.md`
4. `docs/design/MOTION_PERFORMANCE_SPEC.md`
5. `docs/design/CHARACTER_BIBLE_RINA.md` untuk semua pekerjaan yang menampilkan Rina
6. `docs/design/ASSET_MANIFEST.md` sebelum menambah atau mengganti aset
7. `docs/design/NO_AI_SLOP_QA.md`
8. `docs/design/FIGMA_HANDOFF.md` bila ada frame Figma dari tim

## 2. Sebelum implementasi

- Catat `git status`. Jangan menimpa perubahan pengguna.
- Selesaikan butir `NEEDS SOURCE VERIFICATION` yang menyangkut tugas dengan membaca source, lalu catat temuannya di `REDESIGN_ARCHITECTURE.md`.
- Ganti token berstatus PROVISIONAL hanya setelah audit logo/brand, dan hanya di `design.md`.

## 3. Aturan kerja

- Ubah hanya frontend. Dilarang mengubah backend, AI, database, migration, `.env`, atau deployment.
- FE hanya berbicara ke BE. Jangan memanggil AI langsung.
- Pertahankan API contract, endpoint, payload, auth, session, ownership, routes, dan business logic.
- Pakai token dari `design.md`. Jangan menulis warna, spacing, atau radius lepas.
- Buat komposisi mobile, tablet, dan desktop sesuai spec.
- GSAP dan React Bits: hanya sesuai motion spec. Periksa `package.json` dulu; jangan menganggap sudah terpasang. Menambah dependency perlu persetujuan pengguna.
- Nama karakter adalah Rina. Tidak ada maskot kedua.

## 4. Kapan harus berhenti dan melapor

Berhenti pada bagian yang terdampak bila:
- aset yang dibutuhkan belum ada dan placeholder berlabel tidak cukup,
- dua dokumen saling bertentangan,
- desain membutuhkan data atau kemampuan yang tidak disediakan BE,
- perubahan menuntut modifikasi di luar FE.

Jangan mengisi celah dengan visual generik atau AI art. Lanjutkan bagian lain yang tidak bergantung pada masalah itu.

## 5. Bukti selesai

- Jalankan lint, typecheck, test, dan build yang memang tersedia di project. Laporkan hasil apa adanya.
- Ambil screenshot di lebar 360, 768, dan 1440 serta lakukan interaction review bila tool tersedia. Bila tidak tersedia, tulis "belum diverifikasi".
- Jalankan rejection gate di `NO_AI_SLOP_QA.md`. Satu kegagalan kritis menggagalkan halaman.
