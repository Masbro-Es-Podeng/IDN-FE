import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { useGame } from './store/useGame'
import Sambut from './pages/Sambut'
import Onboarding from './pages/Onboarding'
import Peta from './pages/Peta'
import Pelajaran from './pages/Pelajaran'
import Hasil from './pages/Hasil'
import Wawancara from './pages/Wawancara'
import SesiWawancara from './pages/SesiWawancara'
import Liga from './pages/Liga'
import Misi from './pages/Misi'
import Toko from './pages/Toko'
import Profil from './pages/Profil'

function Wajib({ children }: { children: ReactNode }) {
  const sudah = useGame((s) => s.sudahOnboarding)
  return sudah ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Sambut />} />
        <Route path="/mulai" element={<Onboarding />} />
        <Route element={<Wajib><AppShell /></Wajib>}>
          <Route path="/belajar" element={<Peta />} />
          <Route path="/wawancara" element={<Wawancara />} />
          <Route path="/liga" element={<Liga />} />
          <Route path="/misi" element={<Misi />} />
          <Route path="/toko" element={<Toko />} />
          <Route path="/profil" element={<Profil />} />
        </Route>
        {/* layar fokus penuh (tanpa navigasi), seperti Duolingo */}
        <Route path="/pelajaran/:nodeId" element={<Wajib><Pelajaran /></Wajib>} />
        <Route path="/hasil" element={<Wajib><Hasil /></Wajib>} />
        <Route path="/wawancara/sesi" element={<Wajib><SesiWawancara /></Wajib>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
