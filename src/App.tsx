import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { HanyaOnboarding, HanyaTamu, WajibAlurSelesai, WajibMasuk } from './auth/guards'
import { PenerapPengaturan } from './auth/PenerapPengaturan'
import { Memuat } from './components/data/Muat'
import { RouteErrorBoundary } from './components/RouteErrorBoundary'
import { FormAuth } from './pages/auth/FormAuth'

// Route-level code splitting (T-15): keep auth/bootstrap lean; split heavy public,
// interview, coaching/report, learning, and progress bundles by route boundary.
const AppShell = lazy(() => import('./components/AppShell').then((m) => ({ default: m.AppShell })))
const Sambut = lazy(() => import('./pages/Sambut'))
const FiturPage = lazy(() => import('./pages/landing/FiturPage'))
const JalurKarierPage = lazy(() => import('./pages/landing/JalurKarierPage'))
const PanduanStarPage = lazy(() => import('./pages/landing/PanduanStarPage'))
const TentangPage = lazy(() => import('./pages/landing/TentangPage'))
const OnboardingAkun = lazy(() => import('./pages/OnboardingAkun'))
const Beranda = lazy(() => import('./pages/Beranda'))
const Target = lazy(() => import('./pages/target/Target'))
const Belajar = lazy(() => import('./pages/belajar/Belajar'))
const ModulBelajar = lazy(() => import('./pages/belajar/ModulBelajar'))
const Latihan = lazy(() => import('./pages/latihan/Latihan'))
const SesiLatihan = lazy(() => import('./pages/latihan/SesiLatihan'))
const DaftarLaporan = lazy(() => import('./pages/latihan/DaftarLaporan'))
const Laporan = lazy(() => import('./pages/latihan/Laporan'))
const ProgresPage = lazy(() => import('./pages/akun/Progres'))
const PengaturanPage = lazy(() => import('./pages/akun/PengaturanPage'))
const Privasi = lazy(() => import('./pages/akun/Privasi'))

/** Wajib login + onboarding selesai (routing.next_step === 'dashboard'). */
function Aplikasi({ children }: { children: ReactNode }) {
  return (
    <WajibMasuk>
      <WajibAlurSelesai>{children}</WajibAlurSelesai>
    </WajibMasuk>
  )
}

export function AppRoutes() {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<Memuat />}>
        <Routes>
          {/* Publik */}
          <Route path="/" element={<Sambut />} />
          <Route path="/fitur" element={<FiturPage />} />
          <Route path="/jalur-karier" element={<JalurKarierPage />} />
          <Route path="/panduan-star" element={<PanduanStarPage />} />
          <Route path="/tentang" element={<TentangPage />} />

          {/* Autentikasi (Better Auth — Google OAuth-only) */}
          <Route path="/login" element={<HanyaTamu><FormAuth /></HanyaTamu>} />
          <Route path="/register" element={<Navigate to="/login" replace />} />
          <Route path="/mulai" element={<Navigate to="/login" replace />} />

          {/* Aktivasi akun: hanya untuk user terautentikasi yang onboarding-nya belum selesai */}
          <Route path="/onboarding" element={<HanyaOnboarding><OnboardingAkun /></HanyaOnboarding>} />

          {/* Aplikasi utama */}
          <Route element={<Aplikasi><AppShell /></Aplikasi>}>
            <Route path="/beranda" element={<Beranda />} />
            <Route path="/target" element={<Target />} />
            <Route path="/belajar" element={<Belajar />} />
            <Route path="/belajar/modul/:moduleId" element={<ModulBelajar />} />
            <Route path="/latihan" element={<Latihan />} />
            <Route path="/laporan" element={<DaftarLaporan />} />
            <Route path="/laporan/:id" element={<Laporan />} />
            <Route path="/progres" element={<ProgresPage />} />
            <Route path="/pengaturan" element={<PengaturanPage />} />
            <Route path="/privasi" element={<Privasi />} />
          </Route>

          {/* Ruang wawancara: layar fokus penuh tanpa navigasi */}
          <Route path="/latihan/sesi/:id" element={<Aplikasi><SesiLatihan /></Aplikasi>} />

          {/* Alamat lama -> padanan baru */}
          <Route path="/wawancara" element={<Navigate to="/latihan" replace />} />
          <Route path="/profil" element={<Navigate to="/pengaturan" replace />} />
          {['/asesmen', '/hasil', '/persiapan', '/karier', '/karier/:slug', '/roadmap'].map((p) => (
            <Route key={p} path={p} element={<Navigate to="/beranda" replace />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <PenerapPengaturan>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </PenerapPengaturan>
    </AuthProvider>
  )
}
