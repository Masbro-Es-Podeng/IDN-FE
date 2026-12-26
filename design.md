# INKARIER Design System

Sumber kebenaran desain frontend. Token hanya didefinisikan di file ini.

**Status:** terverifikasi terhadap source frontend (2026-12-26). Stack: React 19, React Router 7, Vite 8, TypeScript, Tailwind CSS v4. Logo lama (`public/assets/Logo.png`, monokrom krem `#EBE3CE` & hitam `#000000`) dipertahankan sesuai keputusan tim; palet teal/coral ditetapkan aktif karena tidak bertentangan dengan logo monokrom. Font **Manrope** di-host lokal via `@fontsource-variable/manrope` (SIL OFL). Detail audit ada di [Arsitektur](docs/design/REDESIGN_ARCHITECTURE.md).

Dokumen terkait: [Character Bible](docs/design/CHARACTER_BIBLE_RINA.md) · [Asset Manifest](docs/design/ASSET_MANIFEST.md) · [Figma Handoff](docs/design/FIGMA_HANDOFF.md) · [Responsive](docs/design/RESPONSIVE_UX_SPEC.md) · [Motion](docs/design/MOTION_PERFORMANCE_SPEC.md) · [QA](docs/design/NO_AI_SLOP_QA.md) · [Arsitektur](docs/design/REDESIGN_ARCHITECTURE.md)

## 1. Identitas dan prinsip

INKARIER membantu fresh graduate dan job seeker berpengalaman berlatih interview. Arah: **playful character-driven product + professional UX + Rina 2D anime-inspired**.

1. **Rina bercerita, UI bekerja.** Karakter hadir pada momen yang butuh arahan atau dukungan. Data dan form tetap tenang.
2. **Satu layar, satu aksi utama.**
3. **Jujur.** Tampilan hanya menunjukkan state dan data yang benar-benar ada.
4. **Terbaca lebih dulu.** Report, form, assessment, dan interview tidak dikorbankan demi dekorasi.
5. **Ritme disengaja.** Halaman publik boleh ekspresif; halaman kerja padat dan rata.

| Zona | Halaman | Intensitas karakter dan motion |
|---|---|---|
| Ekspresif | Welcome, Landing | Tinggi |
| Pendamping | Onboarding, Setup, Learning Path, empty state | Sedang |
| Fokus | Interview Room | Rina dominan, motion kecil |
| Kerja | Dashboard, Career Target, Report, Progress, Settings, Assessment | Rendah |

## 2. Analisis referensi

Referensi: rekaman 33 detik sebuah landing page produk "helper" dengan maskot.

| Diambil sebagai prinsip | Tidak boleh disalin |
|---|---|
| Setiap kemunculan karakter punya tugas | Maskot blob 3D dan barisan karakternya |
| Headline besar dan singkat | Teks, gaya sorot kuning pada kata, nama brand |
| Pergantian permukaan terang, gelap, dan blok warna antarseksi | Palet krem, kuning, dan hitam |
| Fitur ditunjukkan sebagai adegan UI (persetujuan, daftar tugas) | Komposisi hero, kartu karakter, kartu harga, footer |
| Transisi masuk bertahap saat scroll | Urutan dan timing yang identik |

Referensi itu menampilkan harga, angka aktivitas, dan integrasi. INKARIER tidak menampilkan hal seperti itu tanpa data nyata.

## 3. Rina

- Satu-satunya karakter. Nama: **Rina**, AI Interviewer dan coach.
- Desain dan state mengikuti [Character Bible](docs/design/CHARACTER_BIBLE_RINA.md).
- Maksimum satu Rina per viewport.
- Rina tidak muncul di tabel, form padat, isi report, atau halaman privacy.
- Teks dari Rina selalu berlabel "Rina". Jelaskan sejak onboarding bahwa Rina adalah AI.

## 4. Warna

Logo FE (`public/assets/Logo.png`) bersifat monokrom krem/hitam sehingga tidak bertentangan dengan palet teal/coral ini. Palet berikut ditetapkan aktif untuk seluruh redesign FE.

| Token | HEX | Role |
|---|---|---|
| `color.brand` | `#0B6E69` | Aksi utama, link, penanda aktif |
| `color.brand.strong` | `#08524E` | Hover dan pressed aksi utama |
| `color.brand.subtle` | `#E0F1EF` | Latar item terpilih |
| `color.accent` | `#FF8A6B` | Aksen cerita dan Rina; bidang saja, dengan teks `color.text` |
| `color.background` | `#F6F8F7` | Latar halaman |
| `color.surface` | `#FFFFFF` | Kartu, form, dialog |
| `color.surface.sunken` | `#EAF0EF` | Area sekunder |
| `color.surface.inverse` | `#152A33` | Seksi gelap dan stage interview |
| `color.text` | `#152A33` | Teks utama |
| `color.text.muted` | `#4A5F68` | Teks sekunder |
| `color.text.inverse` | `#FFFFFF` | Teks di bidang gelap atau brand |
| `color.text.inverse.muted` | `#B9C9CE` | Teks sekunder di bidang gelap |
| `color.border` | `#D5DFE0` | Pemisah dekoratif |
| `color.border.control` | `#6F858D` | Batas input dan kontrol |
| `color.focus` | `#1F55A8` | Cincin fokus di bidang terang |
| `color.focus.inverse` | `#FF8A6B` | Cincin fokus di bidang gelap |
| `color.disabled.bg` | `#E6EBEC` | Latar disabled |
| `color.disabled.text` | `#5C6D74` | Teks disabled |
| `color.success` / `.bg` | `#1D6B3A` / `#E5F4EA` | Berhasil |
| `color.warning` / `.bg` | `#7A4B00` / `#FFF1D6` | Perlu perhatian, bukti kurang |
| `color.error` / `.bg` | `#A8261F` / `#FDEAE8` | Gagal, aksi destruktif |
| `color.info` / `.bg` | `#1F55A8` / `#E8F0FC` | Informasi |

Kontras terhitung (WCAG 2.x): teks pada surface 14,88; muted pada surface 6,71; putih pada brand 6,09; teks pada accent 6,45; border.control pada surface 3,88; pasangan status 5,74 sampai 6,64.

`color.accent` tidak dipakai sebagai teks di bidang terang. Status selalu disertai ikon atau teks, tidak hanya warna.

## 5. Tipografi

Font aktif: **Manrope** (SIL OFL), di-host lokal melalui paket `@fontsource-variable/manrope` (tanpa CDN eksternal), bobot 400, 600, 700, 800. Fallback `system-ui, -apple-system, BlinkMacSystemFont, sans-serif`. Monospace menggunakan system stack `ui-monospace, SFMono-Regular, Menlo, monospace`.

| Token | Mobile | Tablet | Desktop | Line-height | Bobot | Pemakaian |
|---|---|---|---|---|---|---|
| `type.display` | 36 | 48 | 60 | 1.08 | 800 | Welcome dan Landing saja |
| `type.h1` | 28 | 32 | 36 | 1.2 | 800 | Judul halaman, satu per halaman |
| `type.h2` | 22 | 24 | 26 | 1.25 | 700 | Judul seksi |
| `type.h3` | 18 | 18 | 20 | 1.3 | 700 | Judul blok |
| `type.body` | 16 | 16 | 16 | 1.6 | 400 | Teks utama |
| `type.question` | 20 | 22 | 24 | 1.45 | 600 | Pertanyaan interview |
| `type.label` | 14 | 14 | 14 | 1.4 | 600 | Label, tombol |
| `type.caption` | 13 | 13 | 13 | 1.4 | 400 | Helper, metadata |

Ukuran dalam px desain; implementasi memakai rem. Panjang baris baca 60 sampai 75 karakter. Tanpa huruf kapital semua untuk kalimat.

## 6. Layout

- Spacing `space.1..9`: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Gutter: mobile 16, tablet 24, desktop 32.
- Max-width: baca 720, kerja 1120, publik 1200.
- Grid: 4 / 8 / 12 kolom, gap 16 / 24 / 24.
- Jarak antarseksi: kerja 32 sampai 48; publik 64 (mobile) dan 96 (desktop).
- Rata kiri untuk halaman kerja. Rata tengah hanya untuk Welcome, Auth, dan CTA penutup.

## 7. Bentuk dan elevasi

| Token | Nilai | Pemakaian |
|---|---|---|
| `radius.sm` | 8 | Input, tag |
| `radius.md` | 12 | Tombol, kartu |
| `radius.lg` | 24 | Stage, adegan publik, bottom sheet |
| `radius.full` | 999 | Avatar, toggle |
| `border.default` | 1px | Pemisah, kartu |
| `shadow.raised` | `0 2px 8px rgb(21 42 51 / .08)` | Elemen melayang |
| `shadow.overlay` | `0 12px 32px rgb(21 42 51 / .18)` | Dialog, drawer |

Kartu memakai border, bukan shadow. Maksimum satu tingkat kontainer membulat di dalam kontainer lain.

## 8. Tombol

| Varian | Tampilan | Aturan |
|---|---|---|
| Primary | brand, teks inverse | Satu per layar |
| Secondary | surface, border.control | Aksi pendamping |
| Tertiary | teks brand | Aksi ringan |
| Destructive | error, teks inverse | Selalu dengan konfirmasi |

Ukuran: `md` tinggi 44, `lg` 52 (mobile primary). Touch target minimum 44×44, jarak antartarget minimum 8. State: default, hover, focus-visible (cincin 2px, offset 2px), pressed, disabled, loading (lebar tetap, label tetap terbaca). Ikon di kiri; panah maju boleh di kanan. Tombol ikon wajib punya nama aksesibel.

## 9. Form

- Label terlihat di atas field. Placeholder bukan pengganti label.
- Input tinggi 48, teks 16px agar iOS tidak auto-zoom.
- Textarea jawaban: minimum 4 baris, tumbuh sampai 40% tinggi viewport, lalu scroll.
- Select: native di mobile. Search: tombol hapus dan state "tidak ada hasil".
- Helper di bawah field. Error menggantikan helper, berisi penyebab dan cara memperbaiki, terhubung lewat `aria-describedby`.
- Validasi saat blur dan saat submit, bukan setiap ketikan. Saat submit gagal, fokus ke error pertama.
- Nilai yang sudah diketik tidak boleh hilang karena error jaringan.

## 10. Navigasi

Item hanya untuk route yang benar-benar ada. Usulan urutan: Beranda, Career Target, Report, Learning Path, Progress; Profil di menu akun.

- Desktop: sidebar kiri 240, item aktif berlatar brand.subtle, bergaris kiri, dan `aria-current="page"`.
- Tablet: rail ikon dengan label pendek.
- Mobile: bottom bar maksimum 5 item berlabel; sisanya di "Lainnya".
- Interview Room: navigasi global disembunyikan; tersedia tombol keluar dengan konfirmasi.

## 11. Kartu

Pilih bentuk menurut isi:

| Pola | Dipakai untuk |
|---|---|
| Baris daftar | Report, Career Target, riwayat |
| Panel fitur | Satu aksi utama di Dashboard |
| Editorial bergambar | Landing, pengantar Learning Path |
| Timeline | Modul Learning Path |

Grid kartu identik bukan default.

## 12. Overlay dan data

- Dialog hanya untuk keputusan. Mobile memakai bottom sheet. Fokus terkunci, Esc menutup, fokus kembali.
- Drawer untuk detail sekunder. Tabs maksimum 4. Tooltip bukan satu-satunya tempat informasi penting.
- Notifikasi: toast untuk konfirmasi ringan; error yang butuh tindakan tampil menetap di halaman.
- Progress dan grafik hanya dari data BE. Skor selalu disertai skala dan penjelasan. Tren tidak digambar bila titik data kurang dari dua.

## 13. Ikon

Satu keluarga: ikon SVG inline berbasis path **Lucide** (lisensi ISC) di `src/components/ui/Icons.tsx`, ukuran 20 dan 24, stroke seragam (`1.75`–`2`). Tanpa emoji sebagai ikon dan tanpa mencampur SVG ilustratif legacy berwarna.

## 14. Ilustrasi dan gambar

- Ilustrasi 2D, garis bersih, shading sel dua tingkat, palet bagian 4 ditambah warna karakter.
- Rasio: hero 4:3 (desktop) dan 4:5 (mobile); stage 16:10 dan 3:4; spot 1:1.
- Tentukan focal point; wajah Rina tidak boleh terpotong.
- Selalu pasang `width`/`height` atau `aspect-ratio`. Gambar dekoratif memakai `alt=""`.

## 15. Stage dan ekspresi Rina

| State | Pemicu nyata | Teks status |
|---|---|---|
| `idle` | Sesi siap, belum ada aktivitas | Siap saat kamu siap |
| `greeting` | Awal onboarding atau sesi | Halo, aku Rina |
| `listening` | Composer fokus atau user sedang mengetik | Aku membaca jawabanmu setelah kamu kirim |
| `thinking` | Request AI sedang berjalan | Rina sedang menyiapkan respons |
| `speaking` | Pertanyaan atau feedback baru tampil | (teks pertanyaan) |
| `encouraging` | Feedback suportif dari data evaluasi | (teks feedback) |
| `celebrating` | Milestone nyata dari BE | Sebut milestone-nya |
| `connection_error` | Request gagal atau offline | Koneksi bermasalah. Jawabanmu belum terkirim. |

Teks "belum terkirim" hanya dipakai bila kegagalan kirim memang pasti. Bila status kirim tidak diketahui, tulis "Kami belum bisa memastikan jawabanmu terkirim" dan periksa status sebelum mengirim ulang.

## 16. State sistem

| State | Pola |
|---|---|
| Loading | Skeleton sesuai bentuk isi; spinner hanya untuk aksi kecil |
| Empty | Satu kalimat keadaan dan satu aksi |
| Error | Apa yang gagal, data apa yang aman, tombol coba lagi |
| Pending | Evaluasi belum selesai: jelaskan, boleh tinggalkan halaman hanya bila BE memang melanjutkan proses |
| Success | Konfirmasi singkat dan langkah berikutnya |
| Insufficient evidence | Banner warning: bukti belum cukup untuk menilai, plus cara menambah bukti. Tanpa skor tebakan dan tanpa angka nol |

## 17. Responsive dan 18. Motion

Lihat [Responsive UX Spec](docs/design/RESPONSIVE_UX_SPEC.md) dan [Motion & Performance Spec](docs/design/MOTION_PERFORMANCE_SPEC.md). Prinsip: tiap ukuran punya komposisi sendiri; motion menjelaskan perubahan, bukan menghias.

## 19. Aksesibilitas

- Target WCAG 2.2 AA. Kontras teks 4,5:1, teks besar dan kontrol 3:1.
- Semua alur bisa dipakai dengan keyboard; urutan fokus mengikuti urutan baca.
- Landmark dan heading semantik; skip link.
- Perubahan status diumumkan lewat `aria-live="polite"`.
- Zoom 200% dan lebar 320 tanpa kehilangan fungsi.
- `prefers-reduced-motion: reduce`: tanpa parallax, gerak scroll, atau loop; state berganti langsung.
- Bahasa halaman diset sesuai konten.

## 20. Larangan AI slop

Template SaaS generik, grid kartu identik berulang, sparkle dan titik dekoratif, pill untuk metadata biasa, gradient blob, glassmorphism, kontainer bersarang, ikon campuran atau emoji, Rina yang berubah-ubah, statistik atau progress palsu, UI audio/video palsu. Gate lengkap di [QA](docs/design/NO_AI_SLOP_QA.md).

## 21. Ringkasan layout

| Halaman | Komposisi |
|---|---|
| Welcome | Satu adegan Rina dan satu CTA |
| Landing | Seksi bergantian; tiap seksi satu adegan produk |
| Auth | Satu kolom, tombol Google |
| Onboarding | Satu pertanyaan per langkah, Rina pendamping |
| Dashboard | Panel "langkah berikutnya" dan daftar aktivitas |
| Career Target | Daftar dan detail; form satu kolom |
| Interview Setup | Pilihan bertahap dan ringkasan |
| Interview Room | Stage Rina, pertanyaan, composer |
| Report | Kolom baca dengan ringkasan di atas |
| Learning Path | Timeline modul |
| Assessment | Satu tugas, tanpa distraksi |
| Progress | Grafik seperlunya dan riwayat |
| Settings | Daftar berkelompok |

## 22. Contoh

| Diterima | Ditolak |
|---|---|
| "Lanjutkan latihan untuk Data Analyst" sebagai panel utama | Empat kartu statistik seragam berisi angka karangan |
| Rina menunduk ke catatan saat request berjalan | Titik "mengetik" padahal tidak ada request |
| Report berupa kolom baca dengan bukti per kriteria | Skor raksasa bergradasi tanpa penjelasan |
| Stage teks berlabel "Interview berbasis teks" | Tombol mikrofon yang tidak berfungsi |

## 23. Checklist desain

- [ ] Hanya token dari file ini.
- [ ] Satu aksi utama per layar.
- [ ] Komposisi 360, 768, 1440 tersedia.
- [ ] Semua state bagian 16 dirancang.
- [ ] Rina sesuai Character Bible dan state nyata.
- [ ] Fokus, kontras, dan reduced motion diperiksa.
- [ ] Lolos [rejection gate](docs/design/NO_AI_SLOP_QA.md).
