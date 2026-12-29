# Motion & Performance Spec

Rujukan: [design.md](../../design.md), [Responsive](RESPONSIVE_UX_SPEC.md). GSAP dan React Bits **belum diverifikasi terpasang** (`NEEDS SOURCE VERIFICATION`); keduanya opsi, dan penambahannya perlu persetujuan.

## Prinsip

Setiap gerak menjawab: apa yang berubah, dari mana, atau apa yang harus diperhatikan. Bila tidak menjawab, hapus.

| Token motion | Durasi | Easing | Pemakaian |
|---|---|---|---|
| fast | 120 ms | ease-out | Press, hover, fokus |
| base | 200 ms | ease-out | Dialog, tabs, pergantian ekspresi |
| slow | 400 ms | cubic-bezier(.2,.8,.2,1) | Masuk seksi dan hero |

Nilai ini adalah target desain.

## Katalog

| Momen | Teknik | Detail | Reduced motion |
|---|---|---|---|
| Hero masuk | GSAP timeline atau CSS | Teks lalu Rina, total ≤ 900 ms, CTA langsung bisa diklik | Tampil langsung |
| Seksi Landing | IntersectionObserver + CSS; ScrollTrigger hanya untuk satu adegan bercerita | Opacity dan translateY ≤ 16, sekali jalan | Statis |
| Ganti ekspresi Rina | CSS crossfade 200 ms | Aset sudah ter-decode sebelum ditukar | Tukar langsung |
| Thinking | CSS, gerak kecil pada properti | Hanya selama request | Teks status saja |
| Celebrating | Satu kali ≤ 1,2 s | Milestone nyata | Pose statis |
| Micro-interaction | CSS | Tombol, toggle, accordion | Tanpa transform |

Tidak ada scroll-jacking. Tidak ada loop dekoratif. Gerak otomatis lebih dari 5 detik harus bisa dihentikan. Tidak ada efek mengetik yang menahan pertanyaan agar tidak terbaca.

## Aturan GSAP

- Batasi dengan `gsap.context()` atau `useGSAP` pada root ref.
- Cleanup: `ctx.revert()` saat unmount; hapus listener, observer, dan ScrollTrigger.
- Pakai `gsap.matchMedia()` untuk breakpoint dan reduced motion.
- Konten terlihat bila JavaScript animasi gagal: jangan sembunyikan lewat CSS awal tanpa fallback.
- Periksa lisensi versi yang dipasang.

## Aturan React Bits

- Referensi, bukan paket borongan. Maksimum satu efek per halaman publik; nol di halaman kerja dan Interview Room.
- Salin hanya komponen terpilih, ganti warna, radius, dan font dengan token.
- Catat nama komponen, sumber, dan lisensinya.
- Tolak efek partikel, background WebGL, kursor kustom, dan teks glitch.

## Performa

- Animasikan `transform` dan `opacity`. Hindari animasi ukuran atau posisi layout.
- Lazy-load GSAP plugin dan efek berat per route.
- Gambar di bawah fold lazy; gambar LCP tidak lazy. `srcset`/`sizes`, AVIF dengan fallback WebP, dimensi eksplisit.
- Font di-subset, `font-display: swap`.
- Pause animasi saat off-screen atau tab tersembunyi.
- Hindari blur besar dan `backdrop-filter`. State ketikan composer jangan me-render ulang stage.
- Tanpa CDN untuk React, React DOM, GSAP, atau kode inti; pakai dependency dan lockfile. Aset brand disimpan lokal dan version-controlled. CDN aset hanya dengan version pinning, CORS, fallback, dan alasan tertulis.

## Pengukuran

Ukur sebelum dan sesudah redesign pada kondisi yang sama. Belum ada angka baseline.

| Yang diukur | Cara | Target (ambang Google "good", bukan hasil ukur) |
|---|---|---|
| Bundle dan route chunk | Laporan build atau visualizer yang cocok dengan bundler | Tidak naik tanpa alasan tercatat |
| LCP | Lighthouse, web-vitals | ≤ 2,5 s |
| INP | web-vitals, panel Performance | ≤ 200 ms |
| CLS | Lighthouse, web-vitals | ≤ 0,1 |
| Kelancaran mobile | Perangkat menengah asli; panel Performance dengan CPU throttling | Tidak ada jank terlihat saat mengetik dan berganti state |
