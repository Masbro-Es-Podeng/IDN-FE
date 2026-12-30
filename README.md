# InCarrier — Frontend

Frontend aplikasi web **InCarrier**, platform latihan wawancara kerja berbasis AI dan bukti transkrip (metode STAR).

- **Produksi**: https://inkarier.nusagarudastudio.com/

## Fitur Utama

- **Landing Page Publik**: Halaman perkenalan produk (`/`, `/fitur`, `/jalur-karier`, `/panduan-star`, `/tentang`) lengkap dengan ilustrasi karakter Rina dan contoh struktur laporan.
- **Autentikasi Google OAuth (Better Auth)**: Masuk hanya menggunakan Google OAuth (`/login`; rute `/register` dan `/mulai` dialihkan ke `/login`) dengan cookie sesi (`credentials: 'include'`) tanpa menyimpan token di `localStorage` atau `sessionStorage`.
- **Onboarding & Target Wawancara**: Wizard aktivasi akun (`/onboarding`) serta pengelolaan target wawancara fleksibel (`/target`) untuk posisi, perusahaan, deskripsi pekerjaan, jenis wawancara, dan bahasa wawancara.
- **Latihan Wawancara Adaptif (Teks & Suara)**:
  - Pertanyaan wawancara adaptif dan evaluasi berbasis bukti transkrip melalui backend, dilengkapi `Idempotency-Key` pada pembuatan/submit/retry serta dukungan `pause`/`resume`.
  - **TTS/STT lewat Backend dengan Fallback Browser** (`src/lib/suara.ts`):
    - TTS menggunakan proxy backend (`POST /api/v1/speech/tts`) dengan fallback otomatis ke Web Speech API (`speechSynthesis`) bila gagal atau offline.
    - STT mendukung mode server (`MediaRecorder` → `POST /api/v1/speech/stt`, audio mentah tidak disimpan di server) maupun mode browser (Web Speech API live), dengan transkrip yang dapat ditinjau sebelum dikirim.
  - Pratinjau kamera lokal opsional di ruang latihan (membutuhkan consent `camera`).
- **Realtime Assessment (Provisional Live Feedback)**: Umpan balik sementara selama menjawab (`POST /api/v1/interview/sessions/:id/turns/:turnId/realtime-assessment`, ditampilkan melalui `RealtimeCuePanel`) untuk pacing, filler word, dan cakupan STAR; terpisah dan tidak mengubah skor resmi.
- **Laporan & Derived Coaching**: Daftar dan detail laporan sesi tersimpan (`/laporan`, `/laporan/:id`) serta artefak coaching turunan (`review`, `summary`, `instructor`) lewat `/api/v1/interview/sessions/:id/coaching/*` tanpa mengubah skor kanonik laporan.
- **Personalized Learning Path**: Modul belajar dan latihan interaktif (`multiple_choice`, `error_spotting`, `star_scenario`) di `/belajar` dan `/belajar/modul/:moduleId` yang dihasilkan berdasarkan bukti evaluasi wawancara aktual pengguna.
- **Progress Tracking & Dasbor**: Ringkasan progres di `/beranda` dan `/progres` yang memuat data dari `/api/v1/dashboard`, `/api/v1/progress`, dan `/api/v1/progress/tracking`.
- **Dua Bahasa (`id-ID` dan `en-US`)**: Pengaturan bahasa antarmuka (`ui_locale`) melalui `LocaleProvider` (`src/lib/i18n.tsx`) terpisah dari bahasa wawancara (`interview_locale`).
- **Pengaturan & Privasi**: Preferensi aksesibilitas, suara/subtitle, manajemen consent (`/api/v1/consents`), ekspor data (`/api/v1/privacy/export`), hapus sesi, dan hapus akun.

## Tech Stack

- **Framework & Router**: React 19 (`react` ^19.3.1), TypeScript (~7.0.2), React Router DOM 7 (`react-router-dom` ^7.18.8)
- **Build & Bundler**: Vite 8 (`vite` ^8.4.3) dengan route-level code splitting (`React.lazy` + chunk `vendor-react` & `vendor-motion`)
- **Styling & Animasi**: Tailwind CSS v4 (`@tailwindcss/vite` ^4.3.5), `motion` (^15.0.3), `gsap` (^3.15.1), font lokal Barlow Condensed & Outfit
- **Testing & Lint**: Vitest 5 (`vitest` ^5.1.2), jsdom, Testing Library (`@testing-library/react`), Oxlint (`oxlint` ^1.97.0)

## Hubungan FE ↔ BE ↔ AI & Prinsip Keamanan

- **FE hanya berkomunikasi dengan BE** melalui `src/lib/api.ts` dan `src/lib/suara.ts` (`credentials: 'include'`). Browser tidak pernah memanggil AI service secara langsung.
- **BE adalah sumber kebenaran** untuk sesi autentikasi, izin/ownership, skor resmi, laporan, learning path, dan progres, sekaligus meneruskan permintaan ke AI service (pertanyaan adaptif, evaluasi, coaching, realtime assessment, serta proxy TTS/STT).
- **Keamanan Sesi & Privasi**: Tidak menyimpan token sesi/access/refresh di `localStorage` atau `sessionStorage`; semua request terautentikasi memakai cookie sesi first-party. FE tidak menerima atau menampilkan answer key, API key internal, HMAC secret, maupun prompt internal.
- **Pemisahan Locale**: `ui_locale` dan `interview_locale` dikelola terpisah dengan allowlist `id-ID` dan `en-US`.
- Saat development lokal, Vite dev server meneruskan request `/api` dan `/health` ke backend melalui proxy agar cookie sesi Better Auth tetap first-party.

## Daftar Route (`src/App.tsx`)

- **Publik**: `/`, `/fitur`, `/jalur-karier`, `/panduan-star`, `/tentang`
- **Autentikasi (tamu saja)**: `/login` (`/register` dan `/mulai` dialihkan ke `/login`)
- **Onboarding (terautentikasi, onboarding belum selesai)**: `/onboarding`
- **Aplikasi utama (wajib masuk + onboarding selesai, dalam `AppShell`)**:
  - `/beranda`
  - `/target`
  - `/belajar`, `/belajar/modul/:moduleId`
  - `/latihan`
  - `/laporan`, `/laporan/:id`
  - `/progres`
  - `/pengaturan`
  - `/privasi`
- **Ruang wawancara (layar fokus penuh tanpa navigasi)**: `/latihan/sesi/:id`
- **Redirect alamat lama**: `/wawancara` → `/latihan`, `/profil` → `/pengaturan`, `/asesmen`, `/hasil`, `/persiapan`, `/karier`, `/karier/:slug`, `/roadmap` → `/beranda`, rute tak dikenal (`*`) → `/`

## Endpoint Backend yang Digunakan

Seluruh panggilan berasal dari `src/auth/`, `src/lib/`, dan `src/pages/`:

- **Auth (Better Auth)**: `POST /api/auth/sign-in/social`, `POST /api/auth/sign-out`
- **Health**: `GET /health/ready`
- **Identity, Profile & Onboarding**: `GET /api/v1/me`, `PATCH /api/v1/profile`, `PATCH /api/v1/onboarding`
- **Consents**: `GET /api/v1/consents`, `POST /api/v1/consents`, `POST /api/v1/consents/:type/revoke`
- **Interview Targets**: `GET /api/v1/interview-targets`, `POST /api/v1/interview-targets`, `PATCH /api/v1/interview-targets/:id`, `DELETE /api/v1/interview-targets/:id`
- **Interview Sessions & Attempts**:
  - `GET /api/v1/interview/sessions`, `POST /api/v1/interview/sessions`, `GET /api/v1/interview/sessions/active`, `GET /api/v1/interview/sessions/:id`, `DELETE /api/v1/interview/sessions/:id`
  - `POST /api/v1/interview/sessions/:id/{start,next-question,pause,resume,complete,cancel,evaluate}`
  - `POST /api/v1/interview/sessions/:id/turns/:turnId/attempts`
  - `PATCH /api/v1/interview/attempts/:attemptId/transcript`
  - `POST /api/v1/interview/attempts/:attemptId/{submit,retry}`
  - `GET /api/v1/interview/attempts/:attemptId/evaluation`
- **Realtime Assessment**: `POST /api/v1/interview/sessions/:id/turns/:turnId/realtime-assessment`
- **Speech (TTS & STT Proxy)**: `POST /api/v1/speech/tts`, `POST /api/v1/speech/stt`
- **Reports & Coaching**:
  - `GET /api/v1/reports`, `GET /api/v1/reports/:id`, `GET /api/v1/interview/sessions/:id/report`
  - `GET /api/v1/interview/sessions/:id/coaching`
  - `POST /api/v1/interview/sessions/:id/coaching/{review,summary,instructor}`
- **Personalized Learning Path**:
  - `GET /api/v1/learning/path`, `POST /api/v1/learning/path/generate`
  - `GET /api/v1/learning/path/modules/:moduleId`, `POST /api/v1/learning/path/modules/:moduleId/attempts`
  - `GET /api/v1/learning/history`
- **Dashboard, Progress, Settings & Privacy**:
  - `GET /api/v1/dashboard`, `GET /api/v1/progress`, `GET /api/v1/progress/tracking`
  - `GET /api/v1/settings`, `PATCH /api/v1/settings`
  - `GET /api/v1/privacy`, `GET /api/v1/privacy/export`, `DELETE /api/v1/account`

## Environment Variables

Variabel lingkungan yang dibaca oleh frontend dan konfigurasi Vite (tanpa menyimpan nilai rahasia di FE):

- `VITE_API_BASE_URL` — Origin URL backend (dibaca di `src/lib/api.ts` dan `src/lib/suara.ts`). Kosongkan saat development lokal agar request `/api` dan `/health` melewati proxy Vite.
- `VITE_DEV_PROXY_TARGET` — Target backend lokal untuk proxy Vite dev server (dibaca di `vite.config.ts`, default `http://localhost:3000`).

## Menjalankan Secara Lokal

```bash
npm ci
npm run dev          # menjalankan Vite dev server (default http://localhost:5173)
```

Pastikan backend berjalan dan mengizinkan origin frontend lokal pada konfigurasi CORS serta mengonfigurasi Google OAuth dan koneksi ke AI service.

## Test, Lint, dan Build

```bash
npm run lint         # Oxlint
npm test             # Vitest (14 file test, 54 test)
npm run build        # TypeScript project build (tsc -b) + Vite production build
npm run preview      # Preview hasil production build di lokal
```

## Struktur Folder

```text
public/
  assets/               Aset statis publik (Logo.png dan ikon SVG)
src/
  assets/
    fonts/              Font lokal Barlow Condensed & Outfit beserta lisensi OFL
    rina/               Video/gambar Rina dan folder ilustrasi/ (SVG ekspresi & adegan)
  auth/                 AuthProvider (Better Auth), guards, PenerapPengaturan, returnPath
  components/
    app/                Dasbor, aplikasi.css
    data/               Muat (useMuat, Memuat, KotakError, Kosong, JudulNaik)
    landing/            LandingLayout, NavLinks, KolaborasiStar, sambut/ (LaciStar, Penutup, animasi, sambut.css)
    layout/             FocusShell
    masuk/              Animasi & gaya halaman login (gerak.ts, masuk.css)
    rina/               Komponen karakter Rina & RinaVideo
    ui/                 Icons, Overlay, StatusBlock
    AppShell.tsx, EvaluasiKartu.tsx, FormTarget.tsx, RealtimeCuePanel.tsx, RouteErrorBoundary.tsx, ui.tsx
  data/                 landingData.ts (konten landing page publik)
  lib/                  api.ts, coachingApi.ts, learningApi.ts, realtimeApi.ts, suara.ts, i18n.tsx, tipeApi.ts, rute.ts, label.ts, efek.ts, gulir.ts, muncul.ts, bolehGerak.ts, transisiHalaman.ts
  pages/
    akun/               Progres, PengaturanPage, Privasi
    auth/               FormAuth (Google OAuth)
    belajar/            Belajar, ModulBelajar
    landing/            FiturPage, JalurKarierPage, PanduanStarPage, TentangPage
    latihan/            Latihan, SesiLatihan, DaftarLaporan, Laporan
    target/             Target
    Sambut.tsx, OnboardingAkun.tsx, Beranda.tsx
  App.tsx, main.tsx, index.css
tests/                  Unit & integration tests (Vitest + Testing Library)
docs/                   Dokumen spesifikasi produk, arsitektur, kontrak API, keamanan, dan desain
```

## Dokumentasi

Dokumen aktif yang tersedia di repositori ini:

- **Panduan Kerja & Konteks**:
  - `AGENTS.md` — Aturan kerja dan batasan keamanan frontend
  - `docs/FRONTEND_WORK_GUIDE.md` — Panduan pengembangan frontend
- **Produk & Arsitektur**:
  - `docs/PRD.md` — Product Requirements Document
  - `docs/PRODUCT_SPEC.md` — Spesifikasi produk dan alur pengguna
  - `docs/ARCHITECTURE.md` — Arsitektur lintas layanan (FE, BE, AI)
  - `docs/API_CONTRACT.md` — Kontrak API dan format data FE ↔ BE
  - `docs/AUTH_SECURITY.md` — Aturan autentikasi, sesi, dan keamanan UI
  - `docs/DECISIONS.md` — Architecture Decision Records (ADR)
- **Desain & Sistem UI**:
  - `design.md` — Sistem desain utama InCarrier
  - `docs/design/REDESIGN_ARCHITECTURE.md` — Peta arsitektur redesign & pelestarian
  - `docs/design/RESPONSIVE_UX_SPEC.md` — Spesifikasi layout responsif
  - `docs/design/MOTION_PERFORMANCE_SPEC.md` — Spesifikasi animasi dan performa
  - `docs/design/CHARACTER_BIBLE_RINA.md` — Panduan karakter Rina
  - `docs/design/ASSET_MANIFEST.md` — Inventaris aset visual
  - `docs/design/FIGMA_HANDOFF.md` — Panduan handoff desain
  - `docs/design/NO_AI_SLOP_QA.md` — Daftar periksa kualitas visual UI
