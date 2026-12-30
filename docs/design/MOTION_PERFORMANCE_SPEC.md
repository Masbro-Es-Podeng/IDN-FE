# Motion & Performance Spec

Rujukan: [design.md](../../design.md), [Responsive](RESPONSIVE_UX_SPEC.md). GSAP 3.15.1 terpasang (2026-12-29, atas permintaan pemilik proyek) dan **hanya dipakai landing `/`**. React Bits tidak terpasang; penambahannya perlu persetujuan.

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

### Yang terpasang (2026-12-29, CSS + IntersectionObserver, tanpa library tambahan)

| Momen | Alasan | Implementasi |
|---|---|---|
| Rina melambai 1 kali di hero | Mengenalkan Rina sebagai pewawancara | `.tangan-rina`, tangan di `adegan-hero-tangan.svg` |
| Seksi publik muncul saat digulir | Menuntun urutan baca | `data-muncul` + `src/lib/muncul.ts`; hanya elemen di bawah layar pertama |
| Kursor "Kamu" dan "Rina" di contoh transkrip | Memperagakan alur nyata: pengguna merapikan transkrip, Rina menandai bukti STAR | `KolaborasiStar.tsx`, sekali ± 5,3 s lalu berhenti, ada "Putar ulang". Bukan indikator pengguna lain yang online |
| Pindah halaman publik dan antar zona | Menandai masuk ke tempat baru; Back membalik arahnya | View Transitions, `src/lib/transisiHalaman.ts`, 520/460 ms. Browser tanpa dukungan langsung berpindah |
| Pindah halaman aplikasi | Hanya isi berganti, navigasi tetap diam | `data-transisi="aplikasi"`, ± 280 ms |
| Lekukan menu aktif | Memperlihatkan perpindahan posisi | `.ap-lekuk`, `.ap-bar-alas`, 380 ms |
| Buka/tutup sidebar | Label muncul dari ikonnya | `.ap-sisi-panel`, 340 ms |
| Blok halaman aplikasi | Menuntun urutan baca | `.masuk-berurutan`, 360 ms, jeda maks. 150 ms |
| Garis tren dan api streak | Urutan waktu, pencapaian nyata | `.garis-tumbuh`, `.api-nyala`, sekali |
| Bar skor mengisi dari nol | Memperlihatkan perbandingan nilai | `.bar-isi`; angka tampil sejak awal, tanpa hitung naik |
| Tab, filter, ekspresi Rina | Menandai isi berganti | `.ganti-isi` 220 ms |
| FAQ, dialog, panel | Memperlihatkan asal elemen | grid 0fr/1fr, `.panel-dialog`, `.panel-samping` |
| Kerangka loading | Menandai proses berjalan | `.muncul-tunda` 180 ms agar tidak berkedip, `.kerangka` |

### Landing `/` (GSAP ScrollTrigger + SplitText)

Kode: `src/pages/Sambut.tsx`, `src/components/landing/sambut/`. Dimuat dinamis setelah hero tampil; `mm.revert()` saat unmount.

| Adegan | Teknik |
|---|---|
| Judul terisi, Rina mengintip | CSS saja, 1 kali, tombol langsung bisa ditekan |
| Celah gelap terbuka, stabilo terisi | `clip-path` + `scaleX`, scrub |
| Tiga langkah | Galeri horizontal ≥ 1024 px (tinggi ≥ 620 px); di bawah itu tumpukan biasa |
| Ruang Latihan | Jendela kecil membesar jadi satu layar, scrub |
| Laci STAR | CSS, diklik/diketuk |
| Kartu posisi | `translateZ` + perspektif, scrub |

Adegan diam memakai `position: sticky`, bukan pin ScrollTrigger, jadi DOM dan tinggi halaman tidak diubah JavaScript. Reduced motion, atau GSAP gagal dimuat: `data-gerak="tidak"`, semua isi tampil statis. Tidak memakai pustaka smooth-scroll.

### Dashboard (AppShell)

Kode: `src/components/app/`. Dipakai setiap hari, jadi geraknya pendek (≤ 650 ms), sekali jalan, dan selalu menjelaskan data atau perpindahan. Tanpa GSAP: CSS dan IntersectionObserver cukup, sehingga chunk dashboard tetap kecil.

| Gerak | Arti | Kode |
|---|---|---|
| Penanda menu meluncur dan berganti warna area | Kamu pindah ke mana | `.ap-penanda`, `.ap-bar-tanda` |
| Rina mengintip dari kepala halaman | Penghubung dengan landing | `RinaIntip`, `.ap-kepala-rina` |
| Kotak skor terisi setinggi nilainya | Skor sebagai takaran | `TakaranSkor` |
| Angka menghitung naik | Menarik mata ke angka utama; nilai asli selalu ada di DOM | `AngkaNaik` |
| Kepala halaman tersapu warna area, judul naik per kata | Halaman baru siap dibaca | `.ap-kepala`, `JudulNaik` |
| Rina melambai dan bergeser tipis mengikuti kursor | Sapaan; hanya mouse | `PanggungAksi` |
| Baris masuk berurutan, warna menyapu saat hover | Urutan dan baris yang akan dibuka | `.ap-baris` |
| Langkah persiapan terbuka, centang tergores | Kemajuan persiapan | `.ap-langkah` |
| Kotak hari aktif dicap satu per satu | Urutan hari | `MingguAktif` |
| Penanda pilihan bergeser | Pilihan mana yang aktif | `Segmen` |

Pemuatan bertahap: halaman per chunk, kerangka sesuai bentuk halaman (`Memuat bentuk=…`), blok di bawah layar (`Tampak`), gambar `loading="lazy"`, dan analisis AI di Progres baru diminta saat bagiannya mendekati layar (`useDekatLayar`).

Interview Room tidak memakai animasi gulir. Jangan memasang `data-muncul` pada semua elemen.

Tidak ada scroll-jacking. Tidak ada loop dekoratif. Gerak otomatis lebih dari 5 detik harus bisa dihentikan. Tidak ada efek mengetik yang menahan pertanyaan agar tidak terbaca.

### Masuk dan onboarding (GSAP inti, `components/masuk/gerak.ts`)

| Gerak | Tujuan | Catatan |
| --- | --- | --- |
| Panel naik, layar Rina masuk, isi menyusul | Urutan baca halaman masuk | sekali, ± 1,2 dtk |
| Subtitle kata per kata | Memperkenalkan format ruang wawancara | diputar lagi saat bahasa diganti |
| Isi langkah masuk dari kanan / kiri | Arah maju atau kembali | 500 ms |
| Angka bergulir, warna panel berganti | Kemajuan langkah | CSS, 560 ms |
| Warna menyapu dan centang tergores | Pilihan tersimpan di layar | CSS, 420 ms |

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
