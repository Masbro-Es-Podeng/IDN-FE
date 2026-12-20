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
import Unit from './pages/belajar/Unit'
import Latihan from './pages/latihan/Latihan'
import SesiLatihan from './pages/latihan/SesiLatihan'
import DaftarLaporan from './pages/latihan/DaftarLaporan'
import Laporan from './pages/latihan/Laporan'
// BE v2 (restrukturisasi): route RIASEC, personalization, careers, skill-profile, roadmap sudah di-unmount (404).
// Halaman terkait dinonaktifkan sesuai FE_SITEMAP_AND_SYNC v2 (file tetap disimpan):
// import Asesmen from './pages/Asesmen'                 // /asesmen
// import HasilRiasec from './pages/HasilRiasec'         // /hasil
// import Persiapan from './pages/Persiapan'             // /persiapan
// import Karier from './pages/karier/Karier'            // /karier
// import DetailKarier from './pages/karier/DetailKarier' // /karier/:slug
// import RoadmapPage from './pages/karier/Roadmap'      // /roadmap
// import BelajarLama from './pages/karier/Belajar'      // diganti pages/belajar (unit & lesson)
import ProgresPage from './pages/akun/Progres'
import PengaturanPage from './pages/akun/PengaturanPage'
import Privasi from './pages/akun/Privasi'
// Halaman versi dummy lama (localStorage, gamified) — tidak ada di BE/dokumen sinkronisasi, dinonaktifkan:
// import Onboarding from './pages/Onboarding'
// import Peta from './pages/Peta'              // diganti /belajar (Learning Hub)
// import Pelajaran from './pages/Pelajaran'
// import Hasil from './pages/Hasil'
// import Wawancara from './pages/Wawancara'    // diganti /latihan
// import SesiWawancara from './pages/SesiWawancara' // diganti /latihan/sesi/:id
// import Profil from './pages/Profil'          // diganti /progres, /pengaturan, /privasi
// import Liga from './pages/Liga'
// import Misi from './pages/Misi'
// import Toko from './pages/Toko'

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

            {/* Aktivasi akun: GET /api/v1/me → routing.next_step (onboarding | dashboard) */}
            <Route path="/onboarding" element={<WajibMasuk><OnboardingAkun /></WajibMasuk>} />
            {/* <Route path="/asesmen" … /> <Route path="/hasil" … /> <Route path="/persiapan" … /> — dihapus di BE v2 */}

            {/* Aplikasi utama */}
            <Route element={<Aplikasi><AppShell /></Aplikasi>}>
              <Route path="/beranda" element={<Beranda />} />
              <Route path="/target" element={<Target />} />
              <Route path="/belajar" element={<Belajar />} />
              <Route path="/belajar/:unitSlug" element={<Unit />} />
              <Route path="/latihan" element={<Latihan />} />
              <Route path="/laporan" element={<DaftarLaporan />} />
              <Route path="/laporan/:id" element={<Laporan />} />
              {/* <Route path="/karier" … /> <Route path="/karier/:slug" … /> <Route path="/roadmap" … /> — dihapus di BE v2 */}
              <Route path="/progres" element={<ProgresPage />} />
              <Route path="/pengaturan" element={<PengaturanPage />} />
              <Route path="/privasi" element={<Privasi />} />
            </Route>
            {/* Ruang wawancara: layar fokus penuh tanpa navigasi */}
            <Route path="/latihan/sesi/:id" element={<Aplikasi><SesiLatihan /></Aplikasi>} />

            {/* Alamat lama → padanan baru */}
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
