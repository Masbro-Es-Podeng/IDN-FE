# InCarrier — Frontend

Frontend aplikasi web **InCarrier**, platform latihan wawancara berbasis AI dan bukti transkrip (STAR). Dibangun dengan React 19, TypeScript, Vite, Tailwind CSS v4, dan React Router v7, terhubung langsung ke backend `incarrier-be` (Hono + Drizzle ORM + PostgreSQL + Better Auth).

## Fitur Utama

- **Autentikasi (Better Auth)**: Email/password dan Google OAuth (bila kredensial Google dikonfigurasi di backend), memakai cookie sesi (`credentials: 'include'`).
- **Onboarding Akun**: Mengumpulkan kategori pengguna, tingkat pengalaman, konteks pendidikan/pengalaman, dan preferensi privasi (`consent`).
- **Target Wawancara Fleksibel**: Pengguna bebas memasukkan posisi, perusahaan, deskripsi pekerjaan (JD), jenis wawancara, bahasa, dan konteks tambahan.
- **Latihan Wawancara (AI Adaptif)**:
  - Pertanyaan dihasilkan secara dinamis oleh layanan AI berdasarkan konteks Career Target dan riwayat percakapan (tanpa static question bank atau fallback pertanyaan contoh).
  - Mode teks dan suara (Web Speech API dengan pratinjau/sunting transkrip sebelum dikirim).
  - Penanganan error layanan AI (error state & retry), retry evaluasi, serta `Idempotency-Key` pada submit/create.
  - Tanpa mock question, skor palsu, atau laporan palsu.
- **Laporan & Progres Nyata**: Riwayat laporan sesi yang benar-benar tersimpan, evaluasi AI berbasis bukti kutipan transkrip, tren skor, dan streak pribadi.
- **Personalized Learning Path (AI)**: Modul dan latihan (`multiple_choice`, `error_spotting`, `star_scenario`) yang dihasilkan dan dinilai oleh layanan AI berdasarkan bukti evaluasi wawancara aktual pengguna (minimal 2 jawaban terevaluasi). Tidak ada kurikulum statis atau dummy progress.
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
- **Interview Sessions**: `GET/POST /api/v1/interview/sessions`, `GET /api/v1/interview/sessions/active`, `GET /api/v1/interview/sessions/:id`, `POST /api/v1/interview/sessions/:id/{start,next-question,pause,resume,complete,cancel,evaluate}`, `POST /api/v1/interview/sessions/:id/turns/:turnId/attempts`, `PATCH /api/v1/interview/attempts/:attemptId/transcript`, `POST /api/v1/interview/attempts/:attemptId/{submit,retry}`, `GET /api/v1/interview/attempts/:attemptId/evaluation`
- **Reports**: `GET /api/v1/reports` (hanya laporan tersimpan), `GET /api/v1/reports/:id`, `GET /api/v1/interview/sessions/:id/report`
- **Personalized Learning Path**: `GET /api/v1/learning/path`, `POST /api/v1/learning/path/generate`, `GET /api/v1/learning/path/modules/:moduleId`, `POST /api/v1/learning/path/modules/:moduleId/attempts`, `GET /api/v1/learning/history`, `GET /api/v1/learning/progress`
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
    data/               Hook & komponen state data (Muat, Error, Kosong)
    landing/            LandingLayout, HowItWorksStage, TrackCarousel, RadarExplorer
  data/                 landingData.ts (konten landing page publik)
  lib/                  api.ts (client + error mapping), learningApi.ts, tipeApi.ts, label.ts, rute.ts, suara.ts, efek.ts
  pages/
    auth/               FormAuth (email/password + Google OAuth)
    belajar/            Belajar, ModulBelajar (Personalized Learning Path AI)
    latihan/            Latihan, SesiLatihan, DaftarLaporan, Laporan
    target/             Manajemen target wawancara
    akun/               Progres, PengaturanPage, Privasi
    landing/            FiturPage, JalurKarierPage, PanduanStarPage, TentangPage
    Sambut.tsx          Landing page publik
    OnboardingAkun.tsx  Wizard onboarding akun
    Beranda.tsx         Dashboard utama pengguna
tests/                  Vitest: Personalized Learning Path, empty states, dan zero static content
```
