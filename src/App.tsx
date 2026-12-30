import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { HanyaOnboarding, HanyaTamu, WajibAlurSelesai, WajibMasuk } from './auth/guards'
import { PenerapPengaturan } from './auth/PenerapPengaturan'
import { Memuat } from './components/data/Muat'
import { RouteErrorBoundary } from './components/RouteErrorBoundary'
import { useLokasiTransisi } from './lib/transisiHalaman'

// Route-level code splitting (T-15): keep auth/bootstrap lean; split heavy public,
// interview, coaching/report, learning, and progress bundles by route boundary.
const muat = {
  AppShell: () => import('./components/AppShell'),
  Sambut: () => import('./pages/Sambut'),
  FiturPage: () => import('./pages/landing/FiturPage'),
  JalurKarierPage: () => import('./pages/landing/JalurKarierPage'),
  PanduanStarPage: () => import('./pages/landing/PanduanStarPage'),
  TentangPage: () => import('./pages/landing/TentangPage'),
  FormAuth: () => import('./pages/auth/FormAuth'),
  OnboardingAkun: () => import('./pages/OnboardingAkun'),
  Beranda: () => import('./pages/Beranda'),
  Target: () => import('./pages/target/Target'),
  Belajar: () => import('./pages/belajar/Belajar'),
  ModulBelajar: () => import('./pages/belajar/ModulBelajar'),
  Latihan: () => import('./pages/latihan/Latihan'),
  SesiLatihan: () => import('./pages/latihan/SesiLatihan'),
  DaftarLaporan: () => import('./pages/latihan/DaftarLaporan'),
  Laporan: () => import('./pages/latihan/Laporan'),
  ProgresPage: () => import('./pages/akun/Progres'),
  PengaturanPage: () => import('./pages/akun/PengaturanPage'),
  Privasi: () => import('./pages/akun/Privasi'),
}
const AppShell = lazy(() => muat.AppShell().then((m) => ({ default: m.AppShell })))
const Sambut = lazy(() => muat.Sambut())
const FiturPage = lazy(() => muat.FiturPage())
const JalurKarierPage = lazy(() => muat.JalurKarierPage())
const PanduanStarPage = lazy(() => muat.PanduanStarPage())
const TentangPage = lazy(() => muat.TentangPage())
const FormAuth = lazy(() => muat.FormAuth().then((m) => ({ default: m.FormAuth })))
const OnboardingAkun = lazy(() => muat.OnboardingAkun())
const Beranda = lazy(() => muat.Beranda())
const Target = lazy(() => muat.Target())
const Belajar = lazy(() => muat.Belajar())
const ModulBelajar = lazy(() => muat.ModulBelajar())
const Latihan = lazy(() => muat.Latihan())
const SesiLatihan = lazy(() => muat.SesiLatihan())
const DaftarLaporan = lazy(() => muat.DaftarLaporan())
const Laporan = lazy(() => muat.Laporan())
const ProgresPage = lazy(() => muat.ProgresPage())
const PengaturanPage = lazy(() => muat.PengaturanPage())
const Privasi = lazy(() => muat.Privasi())

/** Wajib login + onboarding selesai (routing.next_step === 'dashboard'). */
function Aplikasi({ children }: { children: ReactNode }) {
  return (
    <WajibMasuk>
      <WajibAlurSelesai>{children}</WajibAlurSelesai>
    </WajibMasuk>
  )
}

/** Saat browser senggang, siapkan halaman sezona supaya perpindahan tidak menunggu unduhan. */
function usePramuat(path: string) {
  const publik = ['/', '/fitur', '/jalur-karier', '/panduan-star', '/tentang'].includes(path)
  const aplikasi = !publik && path !== '/login' && path !== '/onboarding'
  useEffect(() => {
    const hemat = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (hemat || typeof requestIdleCallback !== 'function' || (!publik && !aplikasi)) return
    const daftar = publik
      ? [muat.Sambut, muat.FiturPage, muat.JalurKarierPage, muat.PanduanStarPage, muat.TentangPage, muat.FormAuth]
      : [muat.AppShell, muat.Beranda, muat.Target, muat.Latihan, muat.DaftarLaporan, muat.Belajar, muat.ProgresPage, muat.PengaturanPage]
    const id = requestIdleCallback(() => daftar.forEach((ambil) => void ambil().catch(() => {})), { timeout: 4000 })
    return () => cancelIdleCallback(id)
  }, [publik, aplikasi])
}

export function AppRoutes() {
  const lokasi = useLokasiTransisi()
  usePramuat(lokasi.pathname)

  return (
    <RouteErrorBoundary>
      <Suspense
        fallback={
          <div data-memuat-halaman className="mx-auto max-w-[1120px] px-4 md:px-6">
            <Memuat />
          </div>
        }
      >
        <Routes location={lokasi}>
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
