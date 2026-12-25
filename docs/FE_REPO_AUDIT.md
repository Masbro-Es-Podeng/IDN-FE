# FE Repository Audit — INKARIER (`IDN-FE`)

Tanggal Audit: 2026-12-25  
Scope: Phase 3 — Audit Kesiapan Frontend (`IDN-FE`) tanpa mengubah source code, konfigurasi, atau dependency.

---

## 1. Ringkasan Kondisi FE Saat Ini

Frontend INKARIER dibangun dengan **React 19**, **React Router 7**, **Vite 8**, **TypeScript**, dan **Tailwind CSS v4** (`IDN-FE/package.json`).
- **Build & Quality Checks**:
  - `npm run lint` (`oxlint`): **0 errors**, **6 warnings** (`react(use-memo)` di `Muat.tsx:27`, `react(set-state-in-effect)` di `AuthProvider.tsx:54`, `LessonResult.tsx:53`, `LessonPlayer.tsx:79,98,112`).
  - `npm test` (`vitest run`): **3 passed (3)**, **30 passed (30)** — seluruh test saat ini hanya mencakup modul `learning` (`learningApi.test.ts`, `activityRenderer.test.tsx`, `learningPages.test.tsx`).
  - `npm run build` (`tsc -b && vite build`): **Lulus** (0 error; catatan chunk `index-*.js` berukuran `590.17 kB`).
- **Arsitektur**:
  - Komunikasi ke BE terpusat di [api.ts](file:///E:/IDNFEST/IDN-FE/src/lib/api.ts) (`credentials: 'include'`, `Idempotency-Key`, envelope `{ data }`) dan [learningApi.ts](file:///E:/IDNFEST/IDN-FE/src/lib/learningApi.ts).
  - Tidak ada pemanggilan langsung ke AI service dari browser; tidak ada penyimpanan session token di `localStorage`/`sessionStorage`.
  - Data dashboard, target, sesi wawancara, laporan, progres, dan pengaturan seluruhnya berasal dari API BE (tidak ada skor/progres palsu).

---

## 2. Daftar Temuan Audit

### [FE-P0-1] Login/Register Email-Password Masih Tersedia di UI & AuthProvider
- **Deskripsi**: `FormAuth.tsx` masih menampilkan form input Email + Password dan mode daftar/masuk bersama tombol Google OAuth. `AuthProvider.tsx` masih mengekspor `masuk()` (`/api/auth/sign-in/email`) dan `daftar()` (`/api/auth/sign-up/email`).
- **Bukti Lokasi**:
  - [FormAuth.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/auth/FormAuth.tsx#L21-L120)
  - [AuthProvider.tsx](file:///E:/IDNFEST/IDN-FE/src/auth/AuthProvider.tsx#L57-L93)
- **Dampak**: Bertentangan dengan keputusan produk Google OAuth-only (`AUTH_SECURITY.md`). Jika BE menonaktifkan `emailAndPassword` tanpa pembaruan FE, form email/password di UI akan gagal.
- **Prioritas**: **P0 (Critical)**
- **Rekomendasi**: Hapus form email/password dan method `masuk`/`daftar` menjadi layar Google OAuth-only secara terkoordinasi dengan strategi migrasi akun BE.
- **Dependensi**: BE (`src/config/auth.ts`, `AUTH_SECURITY.md` §3).

---

### [FE-P0-2] Route `/onboarding` Dapat Diakses Ulang oleh User yang Sudah Selesai Onboarding & `HanyaTamu` Tidak Menangani State `error`
- **Deskripsi**:
  1. Di `App.tsx`, route `/onboarding` hanya dibungkus `<WajibMasuk>`, tanpa guard yang menolak user dengan `routing.next_step === 'dashboard'`. User yang sudah selesai onboarding tetap bisa membuka `/onboarding` via URL.
  2. Di `guards.tsx`, `HanyaTamu` hanya memeriksa `status === 'memuat'` dan `status === 'masuk' && me`. Jika `status === 'error'` (mis. BE down 5xx), `HanyaTamu` merender halaman login seolah-olah user guest.
- **Bukti Lokasi**:
  - [App.tsx](file:///E:/IDNFEST/IDN-FE/src/App.tsx#L53)
  - [guards.tsx](file:///E:/IDNFEST/IDN-FE/src/auth/guards.tsx#L44-L58)
- **Dampak**: Melanggar state machine `AUTH_SECURITY.md` §4 & §7 (`OnboardingOnly` dan `GuestOnly`).
- **Prioritas**: **P0 (Critical)**
- **Rekomendasi**: Tambahkan guard `OnboardingOnly` (redirect ke `/beranda` jika `next_step === 'dashboard'`) pada `/onboarding`, dan tampilkan layar error recovery pada `HanyaTamu` saat `status === 'error'`.
- **Dependensi**: BE (`GET /api/v1/me` dan perbaikan `requireAuth` 5xx).

---

### [FE-P1-1] Personalized Learning Path Belum Tersedia di FE
- **Deskripsi**: Halaman `/belajar` ([Belajar.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/belajar/Belajar.tsx)) hanya memanggil `learningApi.path()` (`GET /api/v1/learning/path`) yang menyajikan kurikulum statis 10 dunia universal. Belum ada UI maupun API client untuk Personalized Learning Path yang dibuat dari hasil evaluasi wawancara aktual.
- **Bukti Lokasi**:
  - [Belajar.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/belajar/Belajar.tsx#L1-L69)
  - [learningApi.ts](file:///E:/IDNFEST/IDN-FE/src/lib/learningApi.ts#L449-L482)
- **Dampak**: Alur produk utama (`Report → Personalized Learning Path → Practice/Assessment → Progress → Repeat Interview`) terputus; user hanya menerima materi generik.
- **Prioritas**: **P1 (High)**
- **Rekomendasi**: Tambahkan tab/section atau alur Personalized Learning Path di `/belajar` dan tautan langsung dari [Laporan.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/latihan/Laporan.tsx) setelah BE menyediakan endpoint snapshot & grading-nya.
- **Dependensi**: BE + AI (`/internal/ai/v1/learning-path/generate` & `grade-test`).

---

### [FE-P1-2] Tidak Ada Penanganan Error `403 ONBOARDING_REQUIRED`
- **Deskripsi**: Di `api.ts`, `PESAN_KODE` hanya memiliki `ONBOARDING_INCOMPLETE`, bukan `ONBOARDING_REQUIRED` (kode yang dikembalikan oleh `requireStage("onboarding")` BE). Tidak ada handler terpusat untuk mengarahkan user ke `/onboarding` bila BE mengembalikan `403 ONBOARDING_REQUIRED`.
- **Bukti Lokasi**:
  - [api.ts](file:///E:/IDNFEST/IDN-FE/src/lib/api.ts#L109-L162)
  - BE referensi: [guards.ts](file:///E:/IDNFEST/incarrier-be/src/middleware/guards.ts#L16)
- **Dampak**: Setelah BE memasang onboarding gate di route inti, user dengan sesi onboarding incomplete yang memanggil API inti akan mendapat pesan error mentah alih-alih diarahkan ke `/onboarding`.
- **Prioritas**: **P1 (High)**
- **Rekomendasi**: Tambahkan `ONBOARDING_REQUIRED` di `PESAN_KODE` dan mekanisme refresh `/me` atau redirect ke `/onboarding` saat menerima `403 ONBOARDING_REQUIRED`.
- **Dependensi**: BE (`requireStage` / `requireOnboardingComplete`).

---

### [FE-P1-3] Cakupan Test FE Hanya Meliputi Modul `learning`
- **Deskripsi**: `IDN-FE/tests/` hanya berisi 3 file test (`learningApi.test.ts`, `activityRenderer.test.tsx`, `learningPages.test.tsx`). Tidak ada unit/component test untuk `AuthProvider`, `guards.tsx`, `FormAuth`, `OnboardingAkun`, `Latihan`, `SesiLatihan`, `Laporan`, atau `Progres`.
- **Bukti Lokasi**: `IDN-FE/tests/*`
- **Dampak**: Perubahan pada auth guard, OAuth flow, atau alur wawancara berisiko regresi tanpa terdeteksi oleh `npm test`.
- **Prioritas**: **P1 (High)**
- **Rekomendasi**: Tambahkan Vitest + Testing Library suite untuk `guards.tsx`, `AuthProvider.tsx` (status 200/401/500), dan alur inti wawancara/laporan.
- **Dependensi**: Tidak ada.

---

### [FE-P1-4] Fitur AI Lanjutan (Coaching, Tracking Analysis, Realtime Assessment) Belum Memiliki UI/Integrasi
- **Deskripsi**: FE belum memiliki UI maupun endpoint client untuk `/coaching/review`, `/coaching/summary`, `/coaching/instructor`, `/tracking/analyze`, dan `/assessment/realtime` (yang sudah tersedia di AI service).
- **Bukti Lokasi**: Seluruh `IDN-FE/src/pages/*` & `IDN-FE/src/lib/*`.
- **Dampak**: Kemampuan coaching terstruktur, analisis tren AI, dan umpan balik realtime belum dapat dimanfaatkan oleh pengguna.
- **Prioritas**: **P1 (High)** (sesuai prioritas produk).
- **Rekomendasi**: Tentukan fitur AI mana yang masuk scope rilis, lalu buat kontrak FE ↔ BE sebelum membangun UI.
- **Dependensi**: BE adapter untuk `/internal/ai/v1/*`.

---

### [FE-P2-1] Bahasa UI (`ui_locale`) Masih Terkunci ke `id-ID`
- **Deskripsi**: Produk mendukung Bahasa Indonesia dan Bahasa Inggris, dan [FormTarget.tsx](file:///E:/IDNFEST/IDN-FE/src/components/FormTarget.tsx#L67-L71) sudah memisahkan `interview_language` (`id-ID` dan `en-US`). Namun, UI aplikasi di [PengaturanPage.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/akun/PengaturanPage.tsx#L91-L93) mengunci dropdown bahasa UI (`disabled`, *"Bahasa Inggris belum tersedia"*).
- **Bukti Lokasi**: [PengaturanPage.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/akun/PengaturanPage.tsx#L91-L93)
- **Dampak**: Pengguna yang memilih Bahasa Inggris hanya mendapatkan pertanyaan interview berbahasa Inggris, sementara seluruh antarmuka tetap berbahasa Indonesia.
- **Prioritas**: **P2 (Medium)**
- **Rekomendasi**: Implementasikan i18n dictionary (`id-ID` & `en-US`) secara bertahap dan aktifkan pilihan `locale` di `PengaturanPage.tsx`.
- **Dependensi**: BE `user_settings.locale` (sudah mendukung string locale).

---

### [FE-P2-2] Return Path Sanitizing Setelah Login Belum Konsisten di `FormAuth.tsx`
- **Deskripsi**: Di `FormAuth.tsx`, `dari` diambil dari `location.state?.dari` dan dipakai untuk `masukGoogle(dari ?? '/beranda')` serta `nav(tujuan)`. `AuthProvider.masukGoogle` sudah memeriksa `callbackPath.startsWith('/') && !callbackPath.startsWith('//')`, namun `FormAuth.tsx` tidak memvalidasi `dari` sebelum dipakai di `nav(tujuan)`.
- **Bukti Lokasi**: [FormAuth.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/auth/FormAuth.tsx#L25,L70)
- **Dampak**: Risiko minor open redirect internal jika `state.dari` dimanipulasi.
- **Prioritas**: **P2 (Medium)**
- **Rekomendasi**: Gunakan helper `safeReturnPath(path)` di satu tempat untuk `masukGoogle` dan `nav`.
- **Dependensi**: Tidak ada.

---

### [FE-P2-3] Lint Warnings (`oxlint`) & Bundle Chunk Size
- **Deskripsi**: `npm run lint` melaporkan 6 warning (`react(use-memo)` dan `react(set-state-in-effect)`). Build Vite menghasilkan satu bundle utama `590.17 kB` tanpa route-level `React.lazy()` code-splitting.
- **Bukti Lokasi**: `src/components/data/Muat.tsx:27`, `src/auth/AuthProvider.tsx:54`, `src/pages/belajar/LessonPlayer.tsx`, `src/pages/belajar/LessonResult.tsx`, `src/App.tsx`.
- **Dampak**: Maintainability warning pada React Compiler rules dan initial load bundle lebih besar dari 500 kB.
- **Prioritas**: **P2 (Medium)**
- **Rekomendasi**: Rapikan effect state initialization dan terapkan lazy loading per route di `App.tsx`.
- **Dependensi**: Tidak ada.

---

### [FE-P3-1] `Laporan.tsx` Mengarahkan User Kembali ke `/latihan` Tanpa Tautan ke Learning Path
- **Deskripsi**: Tombol aksi di bagian bawah [Laporan.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/latihan/Laporan.tsx#L186-L192) hanya mengarah ke `/latihan`, `/progres`, dan `/beranda`, tanpa CTA menuju materi/learning path perbaikan kelemahan.
- **Bukti Lokasi**: [Laporan.tsx](file:///E:/IDNFEST/IDN-FE/src/pages/latihan/Laporan.tsx#L186-L192)
- **Dampak**: Alur `Report → Personalized Learning Path` tidak terhubung di UI.
- **Prioritas**: **P3 (Low)** (akan menjadi bagian dari integrasi Learning Path P1).
- **Rekomendasi**: Tambahkan CTA ke Personalized Learning Path setelah fitur tersedia.
