# FE Feature Readiness Matrix — INKARIER

Tanggal: 2026-12-25

| Alur / Fitur | Halaman / Komponen FE | Koneksi BE | State (Loading/Empty/Error) | Sumber Data | Status Kesiapan | Catatan Gap |
|---|---|---|---|---|---|---|
| **1. Landing Pages** (`/`, `/fitur`, `/jalur-karier`, `/panduan-star`, `/tentang`) | `Sambut.tsx`, `pages/landing/*` | N/A (publik) | Static render | `src/data/landingData.ts` | **Ready** | Copy statis untuk halaman pemasaran publik (wajar). |
| **2. Authentication** (`/login`, `/register`) | `FormAuth.tsx`, `AuthProvider.tsx`, `guards.tsx` | Better Auth (`/api/auth/*`, `/api/v1/me`) | Loading, Error, Guest | BE Session | **Partial (Needs Migration)** | Email/password masih aktif; `HanyaTamu` belum tangani state `error`; return path `dari` belum disanitasi di `FormAuth`. |
| **3. Onboarding** (`/onboarding`) | `OnboardingAkun.tsx` | `PATCH /api/v1/onboarding`, `POST /api/v1/consents` | Loading, Error, Saving | BE Profile & Consent | **Partial (Guard Gap)** | User yang sudah selesai onboarding masih bisa membuka `/onboarding` via URL langsung. |
| **4. Interview Target** (`/target`) | `Target.tsx`, `FormTarget.tsx` | `/api/v1/interview-targets*` | Loading, Empty, Error | BE PostgreSQL | **Ready** (perlu `403 ONBOARDING_REQUIRED` handling) | Mendukung fresh graduate & experienced, serta `interview_language` `id-ID`/`en-US`. |
| **5. Interview Simulation** (`/latihan`, `/latihan/sesi/:id`) | `Latihan.tsx`, `SesiLatihan.tsx` | `/api/v1/interview/*` | Lengkap (state machine + mic/cam cleanup) | BE + AI (`/next-question`) | **Ready** | Cek kesiapan AI via `/health/ready`; mendukung voice (Web Speech) & text. |
| **6. AI Evaluation** (per turn) | `SesiLatihan.tsx`, `EvaluasiKartu.tsx` | `/attempts/:id/{submit,retry,evaluation}` | Evaluating, Feedback, Eval Gagal | BE + AI (`/evidence-extractions`) | **Ready** | Menampilkan evidence quotes, missing aspects, dan pesan jujur jika AI tidak tersedia. |
| **7. Interview Report** (`/laporan`, `/laporan/:id`) | `DaftarLaporan.tsx`, `Laporan.tsx` | `/api/v1/reports*`, `/sessions/:id/evaluate` | Loading, Empty, Pending, Error | BE + AI (`/interview/reports`) | **Ready** | Belum ada CTA ke Personalized Learning Path. |
| **8. Personalized Learning Path** | *Tidak ada* (saat ini `/belajar` hanya 10 dunia statis) | *Belum ada* | N/A | Static universal content (`Belajar.tsx`) | **Not Ready (Missing)** | Baru tersedia Universal Learning Path; Personalized Learning Path dari kelemahan aktual belum ada. |
| **9. Practice & Assessment** | `Belajar.tsx`, `WorldOverview.tsx`, `LessonPlayer.tsx`, `LessonResult.tsx` | `/api/v1/learning/*` | Lengkap + 30 unit/component tests | BE content package | **Ready (Universal Only)** | Untuk kurikulum universal sudah matang; untuk tes modul personal belum ada. |
| **10. Progress Tracking** (`/progres`, `/beranda`) | `Progres.tsx`, `Beranda.tsx` | `/api/v1/progress`, `/api/v1/dashboard` | Loading, Empty, Error | BE PostgreSQL | **Ready** | Semua skor, tren, dan streak berasal dari data aktual akun. |
| **11. Repeat Interview** | CTA di `Laporan.tsx` → `/latihan` | `/api/v1/interview/sessions` | Lengkap | BE PostgreSQL | **Ready** | User dapat memulai sesi baru dari target yang sama atau baru. |
| **12. Settings & Privacy** (`/pengaturan`, `/privasi`) | `PengaturanPage.tsx`, `Privasi.tsx` | `/api/v1/settings`, `/profile`, `/privacy*`, `/account` | Loading, Error, Saving | BE PostgreSQL | **Partial (i18n)** | Bahasa UI terkunci di `id-ID` ("Bahasa Inggris belum tersedia"). |
| **13. AI Coaching / Tracking / Realtime** | *Tidak ada* | *Belum ada di BE* | N/A | N/A | **Not Ready (Missing)** | Belum ada integrasi UI maupun BE adapter. |
