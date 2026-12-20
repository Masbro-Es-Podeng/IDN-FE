import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { HanyaTamu, WajibAlurSelesai, WajibMasuk } from './auth/guards'
import { PenerapPengaturan } from './auth/PenerapPengaturan'
import { AppShell } from './components/AppShell'
import Sambut from './pages/Sambut'
import FiturPage from './pages/landing/FiturPage'
import JalurKarierPage from './pages/landing/JalurKarierPage'
import PanduanStarPage from './pages/landing/PanduanStarPage'
import TentangPage from './pages/landing/TentangPage'
import { FormAuth } from './pages/auth/FormAuth'
import OnboardingAkun from './pages/OnboardingAkun'
import Beranda from './pages/Beranda'
import Target from './pages/target/Target'
import Belajar from './pages/belajar/Belajar'
import WorldOverview from './pages/belajar/WorldOverview'
import LessonPlayer from './pages/belajar/LessonPlayer'
import LessonResult from './pages/belajar/LessonResult'
import Latihan from './pages/latihan/Latihan'
import SesiLatihan from './pages/latihan/SesiLatihan'
import DaftarLaporan from './pages/latihan/DaftarLaporan'
import Laporan from './pages/latihan/Laporan'
import ProgresPage from './pages/akun/Progres'
import PengaturanPage from './pages/akun/PengaturanPage'
import Privasi from './pages/akun/Privasi'

/** Wajib login + onboarding selesai (routing.next_step === 'dashboard'). */
function Aplikasi({ children }: { children: ReactNode }) {
  return (
    <WajibMasuk>
      <WajibAlurSelesai>{children}</WajibAlurSelesai>
    </WajibMasuk>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <PenerapPengaturan>
        <BrowserRouter>
          <Routes>
            {/* Publik */}
            <Route path="/" element={<Sambut />} />
            <Route path="/fitur" element={<FiturPage />} />
            <Route path="/jalur-karier" element={<JalurKarierPage />} />
            <Route path="/panduan-star" element={<PanduanStarPage />} />
            <Route path="/tentang" element={<TentangPage />} />

            {/* Autentikasi (Better Auth) */}
            <Route path="/register" element={<HanyaTamu><FormAuth mode="daftar" /></HanyaTamu>} />
            <Route path="/login" element={<HanyaTamu><FormAuth mode="masuk" /></HanyaTamu>} />
            <Route path="/mulai" element={<Navigate to="/register" replace />} />

            {/* Aktivasi akun: GET /api/v1/me -> routing.next_step (onboarding | dashboard) */}
            <Route path="/onboarding" element={<WajibMasuk><OnboardingAkun /></WajibMasuk>} />

            {/* Aplikasi utama */}
            <Route element={<Aplikasi><AppShell /></Aplikasi>}>
              <Route path="/beranda" element={<Beranda />} />
              <Route path="/target" element={<Target />} />
              <Route path="/belajar" element={<Belajar />} />
              <Route path="/belajar/:worldKey" element={<WorldOverview />} />
              <Route path="/belajar/:worldKey/:lessonKey" element={<LessonPlayer />} />
              <Route path="/belajar/:worldKey/:lessonKey/hasil" element={<LessonResult />} />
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
        </BrowserRouter>
      </PenerapPengaturan>
    </AuthProvider>
  )
}
