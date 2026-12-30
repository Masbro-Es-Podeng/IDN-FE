# Redesign Architecture & Preservation Map

Rujukan: [design.md](../../design.md), [Responsive](RESPONSIVE_UX_SPEC.md).

**Audit source:** 2026-12-26, branch `redesign-inkarier-ui` (dari `final` @ `9c00685`). Fakta di tabel audit di bawah dibaca langsung dari source; struktur target di bagian akhir tetap usulan.

## Hasil audit

| Item | Temuan | Cara memeriksa |
|---|---|---|
| Framework dan bundler | React 19.3, React Router DOM 7.18, TypeScript 7.0, Vite 8.4 (rolldown, chunk `vendor-react` dan `vendor-motion`), Vitest 5 + jsdom + Testing Library, oxlint. Tanpa CSS-in-JS. | `package.json`, `vite.config.ts`, `vitest.config.ts` |
| Routes dan guard | `src/App.tsx`, `BrowserRouter`, semua page di-`lazy()`. Publik: `/`, `/fitur`, `/jalur-karier`, `/panduan-star`, `/tentang`. Tamu saja (`HanyaTamu`): `/login` (`/register`, `/mulai` dialihkan ke sana). `HanyaOnboarding`: `/onboarding`. `WajibMasuk` + `WajibAlurSelesai` di dalam `AppShell`: `/beranda`, `/target`, `/latihan`, `/laporan`, `/laporan/:id`, `/belajar`, `/belajar/modul/:moduleId`, `/progres`, `/pengaturan`, `/privasi`. Fokus penuh tanpa shell: `/latihan/sesi/:id`. Alamat lama dialihkan. Routing berikutnya dari `me.routing.next_step` (`src/lib/rute.ts`). | `src/App.tsx`, `src/auth/guards.tsx` |
| Pages dan shared components | 19 page di `src/pages` (lihat peta P01–P13 di bawah). Shared: `AppShell`, `ui.tsx` (`Tombol`, `Ikon`, `BarProgres`, `Status`, `IkonKunci`, `IkonCentang`), `data/Muat.tsx` (`useMuat`, `Memuat`, `KotakError`, `PesanError`, `Kosong`, `JudulHalaman`, `kelasInput`), `EvaluasiKartu`, `FormTarget`, `RealtimeCuePanel`, `RouteErrorBoundary`, `Maskot` (legacy), `landing/*` (`LandingLayout`, `HowItWorksStage`, `RadarExplorer`, `TrackCarousel`). | `src/components`, `src/pages` |
| Styling/design framework | Tailwind CSS v4 lewat `@tailwindcss/vite`, token di blok `@theme` pada `src/index.css` (palet "Warm Editorial": paper `#f7f6f2`, ink `#18181b`, primary `#1f242d`, accent amber `#db7706`). Kelas komponen global `.kartu`, `.btn-*`, `.opsi`, `.pill`, dan gaya neo-brutalism `.nb-*` khusus landing. Banyak nilai lepas (`text-[13px]`, `rounded-2xl`, `bg-[#1a1d24]`, `emerald-400`, `amber-300`). Preferensi akun diterapkan lewat `html[data-ukuran|data-kontras|data-kurangi-gerak]`. Spec lama di root sudah dihapus; acuan aktif ada di `design.md`. | `src/index.css`, `index.html` |
| Logo, font, warna brand | Logo hanya `public/assets/Logo.png` (887×233, PNG, tanpa SVG dan tanpa mark terpisah): wordmark pixel/bitmap **"inCarrier"** hitam `#000000` di bidang krem `#EBE3CE` dengan bingkai hitam dan sorot putih. Logo tidak punya warna hue. Font: Cabinet Grotesk + Satoshi dari CDN Fontshare, JetBrains Mono dari Google Fonts (tidak di-host lokal). `theme-color` `#1F242D`. | `public/assets`, `index.html` |
| Inventaris aset dan pemakaian | `public/assets/*.svg` (bendera, kamera, materi, mulai, pengaturan, rapor, streak, karier-desain/it/konten/perbankan): ikon ilustratif berwarna (kuning `#FFE236`, biru `#4587FF`, ungu) bergaris hitam, bukan satu keluarga garis seragam. Dipakai di nav `AppShell`, `Sambut`, landing, `Progres`. `favicon.svg` ikut gaya yang sama. Tidak ada artwork Rina. | Folder aset, `Select-String` impor |
| Aset karakter legacy | `src/components/Maskot.tsx`: maskot SVG inline **"Inko"** (tetesan tinta biru berdasi, 6 ekspresi) + `Gelembung`. Dipakai di `auth/guards.tsx`, `OnboardingAkun.tsx`, `SesiLatihan.tsx`. Identitas berbeda dari Rina, dicatat sebagai legacy; file tidak diubah, pemakaian dihentikan di UI redesign. | `src/components/Maskot.tsx` |
| Dependency animasi | `motion` 15 (Framer Motion) terpasang dan dipakai (`AppShell` transisi route, `PenerapPengaturan` `MotionConfig`, landing). GSAP dan React Bits **tidak** terpasang. | `package.json`, `package-lock.json` |
| API client | `src/lib/api.ts`: `fetch` dengan `credentials: 'include'`, amplop `{ data }`, `ApiError` (status, code, retryable, requestId), header `Idempotency-Key`, handler terpusat `403 ONBOARDING_REQUIRED`. Modul turunan: `learningApi.ts`, `coachingApi.ts`, `realtimeApi.ts`; tipe di `tipeApi.ts`. FE tidak memanggil AI langsung. | `src/lib` |
| Auth/session | Better Auth, Google OAuth saja, cookie sesi first-party (proxy Vite `/api`). `AuthProvider` memuat `GET /api/v1/me`; status `memuat`/`tamu`/`masuk`/`error`. Tidak ada token di storage. `safeReturnPath` untuk redirect balik. | `src/auth/*` |
| State/query management | Tanpa library query. Hook lokal `useMuat` (loading/error/muat ulang). i18n buatan sendiri `LocaleProvider` (`id-ID`, `en-US`) di `src/lib/i18n.tsx`; sebagian besar copy page masih hardcode Indonesia. | `src/components/data/Muat.tsx`, `src/lib/i18n.tsx` |
| Test dan script yang tersedia | `npm run lint` (oxlint), `npm test` (vitest, 6 file, 28 test), `npm run build` (`tsc -b && vite build`, sekaligus typecheck). Tidak ada script typecheck terpisah, e2e, atau screenshot. | `package.json`, `tests/` |

### Baseline sebelum redesign (2026-12-26)

| Pemeriksaan | Hasil |
|---|---|
| Lint | 0 error, 2 warning (`set-state-in-effect` di `AuthProvider.tsx:53` dan satu lagi) |
| Test | 6 file, 28 test lulus |
| Build | Lulus. CSS 53,32 kB (gzip 9,78). JS terbesar: `vendor-react` 257,33 kB (gzip 81,57), `vendor-motion` 155,38 kB (gzip 54,19), `index` 34,55 kB, `SesiLatihan` 30,60 kB, `Sambut` 18,83 kB |
| Screenshot baseline | Belum diambil: tidak ada BE lokal/staging dan akun uji di sesi ini |

### Peta halaman logis ke route

| ID | Halaman | Route dan file |
|---|---|---|
| P01 | Welcome | `/` `pages/Sambut.tsx` (saat ini gabungan welcome + landing panjang) |
| P02 | Landing | `/fitur`, `/jalur-karier`, `/panduan-star`, `/tentang` (`pages/landing/*`, `LandingLayout`) |
| P03 | Auth | `/login` `pages/auth/FormAuth.tsx` |
| P04 | Onboarding | `/onboarding` `pages/OnboardingAkun.tsx` |
| P05 | Dashboard | `/beranda` `pages/Beranda.tsx` |
| P06 | Career Target | `/target` `pages/target/Target.tsx` + `components/FormTarget.tsx` (list dan form di satu halaman, tanpa route detail) |
| P07 | Interview Setup | `/latihan` `pages/latihan/Latihan.tsx` |
| P08 | Interview Room | `/latihan/sesi/:id` `pages/latihan/SesiLatihan.tsx` |
| P09 | Report | `/laporan` `DaftarLaporan.tsx`, `/laporan/:id` `Laporan.tsx` |
| P10 | Learning Path | `/belajar` `pages/belajar/Belajar.tsx` |
| P11 | Module / assessment | `/belajar/modul/:moduleId` `ModulBelajar.tsx` |
| P12 | Progress | `/progres` `pages/akun/Progres.tsx` |
| P13 | Settings, privacy | `/pengaturan` `PengaturanPage.tsx`, `/privasi` `Privasi.tsx` |

### Jawaban pertanyaan audit

- **Hanya teks?** Tidak. Sesi punya `modality: 'voice' | 'text'` dari BE. Mode suara memakai TTS dan STT Web Speech API di browser (`src/lib/suara.ts`), consent `microphone` dikirim ke BE saat memulai sesi suara. Interview Room juga punya pratinjau kamera lokal opsional (`getUserMedia`, consent `camera`). Lihat konflik K-02.
- **Bisa dilanjutkan?** Ya. `pause`/`resume` lewat BE; reload memulihkan giliran, draft attempt, dan status evaluasi dari `GET /interview/sessions/:id`.
- **Jumlah pertanyaan dan progress?** Ya: `session.total_questions` dan `turn.turn_order`; sesi adaptif meminta pertanyaan satu per satu (`next-question`).
- **Evaluasi asinkron?** Submit mengembalikan evaluasi langsung; bila attempt masih `evaluating`/`evaluation_failed`, status dibaca lewat `GET /interview/attempts/:id/evaluation` dan diulang lewat `retry`. Report punya `evaluation_status`.
- **Eligibility Learning Path?** `GET /learning/path` memberi `eligible`, `status` (`needs_interview_data`/`eligible`/`ready`), dan `eligibility` (`completed_sessions`, `actual_evaluated_answers`, `min_evaluated_answers`, `reason`, `latest_report_id`, `target_role`). Path dibuat lewat `POST /learning/path/generate`.
- **Kirim ulang aman?** Ya untuk submit, retry, dan next-question: `Idempotency-Key` disimpan per attempt + `transcript_version` atau per urutan giliran.

### Konflik dengan spec & keputusan tim (2026-12-26)

| ID | Konflik | Keputusan tim | Dampak |
|---|---|---|---|
| K-01 | Lokasi spec sebelumnya di `docs/` datar. | Dipindahkan ke `design.md`, `docs/design/`, dan `.claude/skills/inkarier-ui/SKILL.md`. **Tidak di-commit/push** ke GitHub atas instruksi pengguna. | Dokumentasi |
| K-02 | Interview Room & Setup punya mode suara nyata (TTS/STT Web Speech API, consent mikrofon) dan pratinjau kamera lokal (`getUserMedia`, consent kamera). Spec awal melarang mikrofon dan kamera. | **Keputusan eksplisit pengguna:** pertahankan suara (TTS/STT) dan pratinjau kamera lokal opsional seperti sekarang (menyimpang dari larangan awal spec), dengan label jujur (tanpa waveform palsu, tanpa timer panggilan palsu, tanpa klaim "live call", kamera OFF default dan hanya lokal). | P07, P08, P13 |
| K-03 | Logo bertuliskan "inCarrier", copy produk memakai "INKARIER". | Logo lama (`public/assets/Logo.png`) dipertahankan apa adanya (`B-01`). | Header, Auth |
| K-04 | Palet PROVISIONAL teal/coral vs logo monokrom krem/hitam. | Logo monokrom tidak bertentangan; palet teal/coral `design.md` ditetapkan aktif. | Token `src/index.css` |
| K-05 | Maskot legacy "Inko" masih dipakai; artwork Rina belum ada. | `Maskot.tsx` dibiarkan sebagai file legacy tanpa diubah; UI redesign memakai komponen Rina (`PLACEHOLDER R-01..R-09`, `S-01..S-05`) sampai artwork tim masuk. | Guards, Onboarding, Interview Room, Landing |
| K-06 | Ikon ilustratif berwarna campur. | Diganti satu keluarga SVG inline berbasis path Lucide (ISC) di `src/components/ui/Icons.tsx` tanpa dependency baru. | Seluruh UI |
| K-07 | Font sebelumnya dari CDN Fontshare/Google. | Memasang `@fontsource-variable/manrope` (SIL OFL, local bundle); tautan CDN di `index.html` dihapus. | `index.html`, `src/main.tsx`, `src/index.css` |
| K-08 | Nav lama 6 item termasuk Pengaturan di bottom bar mobile. | Desktop sidebar `240px` + tablet rail ikon berlabel + mobile bottom bar 5 item (`Beranda`, `Target`, `Latihan`, `Belajar`, `Lainnya` sheet untuk `Laporan`, `Progres`, `Pengaturan`, `Privasi`, `Keluar`). | `AppShell` |
| K-09 | Landing memakai carousel (`TrackCarousel`) dan gaya neo-brutalism. | Neo-brutalism dihapus; konten lintas bidang ditampilkan sebagai daftar/grid terstruktur tanpa carousel wajib baca. | P01, P02 |

## Peta pelestarian

| Boleh diganti | Wajib dipertahankan |
|---|---|
| Layout, markup presentasi, styling | API contract, endpoint, payload |
| Komponen visual dan ikon | OAuth, session, refresh, logout |
| Motion dan ilustrasi | Route dan guard |
| Copy tampilan (maknanya tetap) | Ownership dan izin |
| Susunan komponen | Validasi bisnis, eligibility, scoring |
| | Query key, cache, retry, dan penanganan error yang bermakna |

FE hanya berkomunikasi ke BE dan tidak memanggil AI langsung.

Shared component yang ada di-style ulang bila perilakunya benar; API props dipertahankan agar pemakai lain tidak rusak. Aset lama dipakai ulang hanya setelah dicek lisensi, kualitas, dan kesesuaian identitas.

## Struktur target (usulan, sesuaikan dengan konvensi FE)

```
ui/          primitif: Button, Field, Dialog, Tabs, StatusBlock
layout/      AppShell, PublicShell, FocusShell
rina/        RinaStage, RinaAvatar, peta state ke aset
features/    <fitur>/view (presentasi) terpisah dari hooks/data yang sudah ada
```

- `RinaStage` menerima state sebagai prop; ia tidak memanggil API.
- State Rina diturunkan dari status request dan sesi yang sudah ada, bukan timer.
- `FocusShell` dipakai Interview Room dan Assessment.

## Urutan migrasi

1. Audit dan baseline (screenshot, test, ukuran build).
2. Token dan primitif.
3. Shell dan navigasi.
4. Interview Room.
5. Setup, Career Target, Report, Learning Path, Assessment, Progress.
6. Dashboard, Onboarding, Auth, Settings, Welcome, Landing.
7. QA gate seluruh halaman.

## Pertanyaan yang harus dijawab audit

- Apakah interview hanya teks? Apakah sesi bisa dilanjutkan?
- Apakah jumlah pertanyaan dan progress tersedia?
- Apakah evaluasi asinkron, dan bagaimana statusnya dibaca?
- Apa aturan eligibility Learning Path di respons BE?
- Apakah pengiriman ulang jawaban aman (idempotent)?
