# INKARIER — Frontend

Frontend aplikasi web **INKARIER**, platform latihan wawancara berbasis AI dan bukti transkrip (STAR). Dibangun dengan React 19, TypeScript, Vite, Tailwind CSS v4, dan React Router v7, terhubung langsung ke backend `incarrier-be` (Hono + Drizzle ORM + PostgreSQL + Better Auth).

## Fitur Utama

- **Autentikasi (Better Auth)**: Email/password dan Google OAuth (bila kredensial Google dikonfigurasi di backend), memakai cookie sesi (`credentials: 'include'`).
- **Onboarding Akun**: Mengumpulkan kategori pengguna, tingkat pengalaman, konteks pendidikan/pengalaman, dan preferensi privasi (`consent`).
- **Target Wawancara Fleksibel**: Pengguna bebas memasukkan posisi, perusahaan, deskripsi pekerjaan (JD), jenis wawancara, bahasa, dan konteks tambahan.
- **Latihan Wawancara (Batch Flow)**:
  - Pembuatan dan mulai sesi wawancara (`auto`, `ai`, `deferred`, `question_bank`).
  - Mode teks dan suara (Web Speech API dengan pratinjau/sunting transkrip sebelum dikirim).
  - Penanganan status `populated` dan `pending_ai`, error layanan AI, retry evaluasi, serta `Idempotency-Key` pada submit/create.
  - Tanpa mock question, skor palsu, atau laporan palsu.
- **Laporan & Progres Nyata**: Riwayat laporan sesi, evaluasi AI berbasis bukti kutipan transkrip, tren skor, dan streak pribadi yang terpisah dari progres belajar.
- **Learning Path Universal**: 10 dunia dan 45 lesson persiapan wawancara dari BE (konten berversi, tanpa kurikulum hardcoded di FE) dengan 8 tipe aktivitas interaktif, umpan balik setelah submit, progres per akun di PostgreSQL, resume, riwayat, dan pengulangan lesson. Beranda menampilkan ringkasan progres serta aktivitas belajar terbaru tanpa duplikasi katalog.
- **Pengaturan & Privasi**: Aksesibilitas, preferensi suara/subtitle, ekspor data JSON, hapus sesi, hapus akun, dan manajemen consent.

## Environment Variables

Salin `.env.example` menjadi `.env`:

```env
# Kosongkan saat development agar request ke /api dan /health diteruskan oleh proxy Vite.
# Isi URL origin backend (mis. https://api.inkarier.id) saat production bila berbeda origin.
VITE_API_BASE_URL=

# Target backend lokal untuk proxy Vite dev server
VITE_DEV_PROXY_TARGET=http://localhost:3000
```

## Menghubungkan FE dengan BE

1. Pastikan backend `incarrier-be` berjalan (default: `http://localhost:3000`) dan `CORS_ORIGINS` mencakup origin frontend (`http://localhost:5173`).
2. Pastikan migrasi database backend sudah dijalankan.
3. Untuk Google OAuth, backend wajib mengisi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan `AUTH_BASE_URL`. Jika kosong, login Google dinonaktifkan secara kondisional oleh backend dan FE menampilkan pesan yang sesuai.
4. Untuk pembuatan pertanyaan otomatis dan evaluasi jawaban AI, backend wajib mengonfigurasi `AI_SERVICE_BASE_URL` dan `AI_SERVICE_API_KEY`.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev          # http://localhost:5173
```

## API Backend yang Digunakan

Seluruh request menggunakan `credentials: 'include'` melalui `src/lib/api.ts`:

- **Auth (`/api/auth/*`)**: Better Auth session, sign-in/sign-up email, sign-out, dan social sign-in Google (`POST /api/auth/sign-in/social`).
- **Health**: `GET /health/ready`
- **Identity & Onboarding**: `GET /api/v1/me`, `GET/PATCH /api/v1/profile`, `GET/PATCH /api/v1/onboarding`
- **Consents**: `GET/POST /api/v1/consents`, `POST /api/v1/consents/:idOrType/revoke`
- **Interview Targets**: `GET/POST /api/v1/interview-targets`, `GET/PATCH/DELETE /api/v1/interview-targets/:id`
- **Interview Sessions**: `GET/POST /api/v1/interview/sessions`, `GET /api/v1/interview/sessions/active`, `GET /api/v1/interview/sessions/:id`, `POST /api/v1/interview/sessions/:id/{start,pause,resume,complete,cancel,evaluate}`, `POST /api/v1/interview/sessions/:id/turns/:turnId/attempts`, `PATCH /api/v1/interview/attempts/:attemptId/transcript`, `POST /api/v1/interview/attempts/:attemptId/{submit,retry}`, `GET /api/v1/interview/attempts/:attemptId/evaluation`
- **Reports**: `GET /api/v1/reports`, `GET /api/v1/reports/:id`, `GET /api/v1/interview/sessions/:id/report`
- **Learning Path**: `GET /api/v1/learning/path`, `GET /api/v1/learning/worlds/:worldKey`, `GET /api/v1/learning/lessons/:lessonKey`, `POST /api/v1/learning/lessons/:lessonKey/runs`, `GET /api/v1/learning/lessons/:lessonKey/result`, `GET /api/v1/learning/runs/:runId`, `GET /api/v1/learning/runs/:runId/result`, `POST /api/v1/learning/runs/:runId/activities/:activityKey/submit`, `POST /api/v1/learning/runs/:runId/complete`, `GET /api/v1/learning/history`, `GET /api/v1/learning/continue`, `GET /api/v1/learning/progress`. Endpoint legacy (`/learning/units`, `/learning/lessons/:id`, `/learning-resources*`) tetap dipertahankan untuk kompatibilitas.
- **Progress, Settings & Privacy**: `GET /api/v1/progress`, `GET /api/v1/dashboard`, `GET/PATCH /api/v1/settings`, `GET /api/v1/privacy`, `GET /api/v1/privacy/export`, `DELETE /api/v1/interview/sessions/:id`, `DELETE /api/v1/account`

## Build & Validasi

```bash
npx tsc --noEmit -p tsconfig.app.json   # TypeScript check
npm run lint                            # Oxlint
npm test                                # Vitest (komponen, halaman, API learning)
npm run build                           # TypeScript project build + Vite production build
npm run preview                         # Preview hasil build di lokal
```

## Struktur Utama

```
src/
  auth/                 AuthProvider (Better Auth), route guards, PenerapPengaturan
  components/           AppShell, EvaluasiKartu, FormTarget, Maskot, ui
    belajar/            Komponen Learning Path (renderer 8 aktivitas, materi, kartu dunia, umpan balik)
    data/               Hook & komponen state data (Muat, Error, Kosong)
    landing/            LandingLayout, HowItWorksStage, TrackCarousel, RadarExplorer
  data/                 landingData.ts (konten landing page)
  lib/                  api.ts (client + error mapping), learningApi.ts, tipeApi.ts, label.ts, rute.ts, suara.ts, efek.ts
  pages/
    auth/               FormAuth (email/password + Google OAuth)
    belajar/            Belajar, WorldOverview, LessonPlayer, LessonResult
    latihan/            Latihan, SesiLatihan, DaftarLaporan, Laporan
    target/             Manajemen target wawancara
    akun/               Progres, PengaturanPage, Privasi
    landing/            FiturPage, JalurKarierPage, PanduanStarPage, TentangPage
    Sambut.tsx          Landing page publik
    OnboardingAkun.tsx  Wizard onboarding akun
    Beranda.tsx         Dashboard utama pengguna
tests/                  Vitest: API learning, renderer aktivitas, halaman learning
```
