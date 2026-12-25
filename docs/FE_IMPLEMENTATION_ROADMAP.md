# FE Implementation Roadmap — INKARIER (`IDN-FE`)

Tanggal: 2026-12-25  
Status: Draft Rencana Perbaikan Phase 3 (menunggu persetujuan sebelum implementasi).

---

## Tahap 1 — Auth, Guards & Error Semantics (P0–P1)
*Dependensi: Koordinasi dengan BE Tahap 1 (migrasi akun & onboarding gate).*

1. **Perbaiki Route Guards** (`src/auth/guards.tsx`, `src/App.tsx`):
   - Tambah guard `OnboardingOnly` pada `/onboarding` agar user dengan `routing.next_step === 'dashboard'` diarahkan ke `/beranda`.
   - Perbarui `HanyaTamu` agar menampilkan layar error recovery (bukan form login) saat `status === 'error'`.
   - Terapkan helper `safeReturnPath()` di `FormAuth.tsx` dan `AuthProvider.tsx`.
2. **Tangani `403 ONBOARDING_REQUIRED`** (`src/lib/api.ts`, `src/auth/AuthProvider.tsx`):
   - Tambah `ONBOARDING_REQUIRED` ke `PESAN_KODE` dan sinkronkan state/redirect ke `/onboarding` jika BE menolak request inti.
3. **Migrasi ke Google OAuth-Only** (`src/pages/auth/FormAuth.tsx`, `src/auth/AuthProvider.tsx`, `src/App.tsx`):
   - Ubah `FormAuth.tsx` menjadi Google OAuth-only screen; arahkan `/register` ke `/login` atau tampilkan Google sign-in tunggal.
   - Hapus `masuk` dan `daftar` (email/password) dari `AuthProvider.tsx` setelah BE siap menonaktifkan `emailAndPassword`.

---

## Tahap 2 — Personalized Learning Path & AI Features UI (P1)
*Dependensi: BE Tahap 2 & 3 (adapter AI Learning Path + tabel snapshot).*

1. **Integrasi Personalized Learning Path** (`src/lib/learningApi.ts`, `src/pages/belajar/Belajar.tsx`, `src/pages/latihan/Laporan.tsx`):
   - Tampilkan Personalized Learning Path yang dibuat dari hasil evaluasi wawancara aktual (terpisah jelas dari kurikulum universal 10 dunia).
   - Tambah UI pengerjaan & grading modul personal (`multiple_choice`, `error_spotting`, `star_scenario`) tanpa menyimpan answer key di browser.
   - Tambah CTA dari `Laporan.tsx` menuju Personalized Learning Path untuk memperbaiki dimensi lemah.
2. **Fitur AI Pendukung** (jika masuk scope rilis):
   - Integrasikan Coaching Review/Summary/Instructor pada halaman Laporan dan Tracking Analysis pada halaman Progres melalui endpoint BE.

---

## Tahap 3 — Bilingual UI, Test Coverage & Code Quality (P1–P2)
1. **Test Coverage Auth & Core Flows** (`tests/`):
   - Tambah unit/component test untuk `guards.tsx`, `AuthProvider.tsx` (status `200`, `401`, `5xx`), `FormAuth.tsx`, serta smoke test `Target`, `Latihan`, `Laporan`, dan `Progres`.
2. **Bilingual UI (`id-ID` & `en-US`)** (`src/pages/akun/PengaturanPage.tsx`, i18n layer):
   - Aktifkan pilihan bahasa UI (`ui_locale`) terpisah dari `interview_locale`.
3. **Lint & Bundle Optimization** (`src/App.tsx`, `src/components/data/Muat.tsx`, `src/pages/belajar/*`):
   - Selesaikan 6 warning `oxlint` dan terapkan `React.lazy()` per route untuk mengecilkan chunk awal (`590.17 kB`).
