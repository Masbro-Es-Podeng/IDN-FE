import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { HanyaTamu, WajibAlurSelesai, WajibMasuk, WajibTahap } from './auth/guards'
import { PenerapPengaturan } from './auth/PenerapPengaturan'
import { AppShell } from './components/AppShell'
import Sambut from './pages/Sambut'
import FiturPage from './pages/landing/FiturPage'
import JalurKarierPage from './pages/landing/JalurKarierPage'
import PanduanStarPage from './pages/landing/PanduanStarPage'
import TentangPage from './pages/landing/TentangPage'
import { FormAuth } from './pages/auth/FormAuth'
import OnboardingAkun from './pages/OnboardingAkun'
import Asesmen from './pages/Asesmen'
import HasilRiasec from './pages/HasilRiasec'
import Persiapan from './pages/Persiapan'
import Beranda from './pages/Beranda'
import Karier from './pages/karier/Karier'
import DetailKarier from './pages/karier/DetailKarier'
import RoadmapPage from './pages/karier/Roadmap'
import Belajar from './pages/karier/Belajar'
import Latihan from './pages/latihan/Latihan'
import SesiLatihan from './pages/latihan/SesiLatihan'
import Laporan from './pages/latihan/Laporan'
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

/** Wajib login + alur onboarding → RIASEC → persiapan sudah selesai. */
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

            {/* Aktivasi akun: urutan dari GET /api/v1/me → routing.next_step */}
            <Route path="/onboarding" element={<WajibMasuk><OnboardingAkun /></WajibMasuk>} />
            <Route path="/asesmen" element={<WajibMasuk><WajibTahap tahap="onboarding"><Asesmen /></WajibTahap></WajibMasuk>} />
            <Route path="/hasil" element={<WajibMasuk><WajibTahap tahap="riasec"><HasilRiasec /></WajibTahap></WajibMasuk>} />
            <Route path="/persiapan" element={<WajibMasuk><WajibTahap tahap="riasec"><Persiapan /></WajibTahap></WajibMasuk>} />

            {/* Aplikasi utama */}
            <Route element={<Aplikasi><AppShell /></Aplikasi>}>
              <Route path="/beranda" element={<Beranda />} />
              <Route path="/karier" element={<Karier />} />
              <Route path="/karier/:slug" element={<DetailKarier />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
              <Route path="/belajar" element={<Belajar />} />
              <Route path="/latihan" element={<Latihan />} />
              <Route path="/laporan/:id" element={<Laporan />} />
              <Route path="/progres" element={<ProgresPage />} />
              <Route path="/pengaturan" element={<PengaturanPage />} />
              <Route path="/privasi" element={<Privasi />} />
            </Route>
            {/* Ruang wawancara: layar fokus penuh tanpa navigasi */}
            <Route path="/latihan/sesi/:id" element={<Aplikasi><SesiLatihan /></Aplikasi>} />

            {/* Alamat lama → padanan baru */}
            <Route path="/wawancara" element={<Navigate to="/latihan" replace />} />
            <Route path="/profil" element={<Navigate to="/pengaturan" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PenerapPengaturan>
    </AuthProvider>
  )
}
