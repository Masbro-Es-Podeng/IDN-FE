# FE ↔ BE API Compatibility Matrix — INKARIER

Tanggal: 2026-12-25  
Referensi FE: `IDN-FE/src/lib/{api.ts,learningApi.ts}`, `IDN-FE/src/auth/AuthProvider.tsx`, `IDN-FE/src/pages/**`  
Referensi BE: `incarrier-be/src/app.ts`, `incarrier-be/src/modules/*/routes.ts`

| Area | Call FE (Method & Path) | Endpoint BE Aktual | Status Kecocokan | Catatan / Gap |
|---|---|---|---|---|
| **Auth** | `POST /api/auth/sign-in/social` (`provider: 'google'`) | `app.on(["GET","POST"], "/api/auth/*", auth.handler)` | **Compatible** (saat Google env aktif) | Jika `GOOGLE_CLIENT_ID`/`SECRET` kosong di BE, BE mengembalikan `PROVIDER_NOT_FOUND`. |
| **Auth (Legacy)** | `POST /api/auth/sign-in/email`, `POST /api/auth/sign-up/email` | Better Auth `emailAndPassword.enabled: true` | **Compatible (Legacy)** | Wajib dihapus/dinonaktifkan bersamaan saat migrasi ke Google OAuth-only. |
| **Auth** | `POST /api/auth/sign-out` | Better Auth `sign-out` | **Compatible** | Menutup session di server dan membersihkan `localStorage`/`sessionStorage` di FE. |
| **Identity** | `GET /api/v1/me` | `identityRoutes.get("/me")` | **Compatible** | Mengembalikan `{ id, name, email, roles, profile, routing }`. |
| **Identity** | `PATCH /api/v1/profile`, `PATCH /api/v1/onboarding` | `identityRoutes.patch("/profile" \| "/onboarding")` | **Compatible** | `OnboardingAkun.tsx` & `PengaturanPage.tsx` selaras. |
| **Consent** | `GET /api/v1/consents`, `POST /api/v1/consents`, `POST /api/v1/consents/:type/revoke` | `consentRoutes` (`/api/v1/consents*`) | **Compatible** | Dipakai di `OnboardingAkun`, `Latihan`, `SesiLatihan`, `Privasi`. |
| **Targets** | `GET/POST /api/v1/interview-targets`, `PATCH/DELETE /api/v1/interview-targets/:id` | `interviewTargetRoutes` (`/api/v1/interview-targets*`) | **Compatible** | Belum ada handling `403 ONBOARDING_REQUIRED` di FE jika BE memasang gate. |
| **Interview** | `GET /sessions/active`, `POST /sessions`, `GET /sessions/:id`, `POST /sessions/:id/{start,next-question,pause,resume,complete,cancel}` | `interviewRoutes` (`/api/v1/interview/sessions*`) | **Compatible** | Menggunakan `Idempotency-Key` di FE untuk `POST /sessions` & `next-question`. |
| **Interview** | `POST /sessions/:id/turns/:turnId/attempts`, `PATCH /attempts/:id/transcript`, `POST /attempts/:id/{submit,retry}`, `GET /attempts/:id/evaluation` | `interviewRoutes` (`/api/v1/interview/*`) | **Compatible** | `submit` mengirim `Idempotency-Key` wajib. |
| **Reports** | `GET /api/v1/reports`, `GET /api/v1/reports/:id`, `GET /api/v1/interview/sessions/:id/report`, `POST /api/v1/interview/sessions/:id/evaluate` | `reportRoutes` + `interviewRoutes` | **Compatible** | `Laporan.tsx` punya fallback ke `/interview/sessions/:id/report` saat 404. |
| **Dashboard & Progress** | `GET /api/v1/dashboard`, `GET /api/v1/progress` | `progressRoutes` | **Compatible** | Seluruh metrik berasal dari BE. |
| **Settings & Privacy** | `GET/PATCH /api/v1/settings`, `GET /api/v1/privacy`, `GET /api/v1/privacy/export`, `DELETE /api/v1/interview/sessions/:id`, `DELETE /api/v1/account` | `settingsRoutes` + `privacyRoutes` | **Compatible** | `PengaturanPage` mengunci `locale` UI di `id-ID`. |
| **Universal Learning** | `GET /api/v1/learning/{path,worlds/:key,lessons/:key,runs/:id,runs/:id/result,lessons/:key/result,history,continue}`, `POST /lessons/:key/runs`, `POST /runs/:id/activities/:key/submit`, `POST /runs/:id/complete` | `learningRoutes` | **Compatible** | Seluruhnya untuk **Universal 10-World Path** (bukan Personalized Learning Path). |
| **Health** | `GET /health/ready` | `healthRoutes.get("/ready")` | **Compatible** | Dipakai `Latihan.tsx` untuk mendeteksi `ai_service === 'not_configured'`. |
| **Personalized Learning Path** | *Belum ada di FE* | *Belum ada di BE* (tersedia di AI `/internal/ai/v1/learning-path/*`) | **Missing (Both FE & BE)** | Gap utama alur produk INKARIER. |
| **AI Coaching / Tracking / Realtime** | *Belum ada di FE* | *Belum ada di BE* (tersedia di AI `/internal/ai/v1/*`) | **Missing (Both FE & BE)** | Perlu adapter BE terlebih dahulu; FE tidak boleh memanggil AI langsung. |
