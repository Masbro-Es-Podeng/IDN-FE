import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { useGame, hariIni } from './store/useGame'

// Mode demo (untuk presentasi lomba): buka URL dengan ?demo
if (new URLSearchParams(location.search).has('demo')) {
  const s = useGame.getState()
  s.reset()
  useGame.setState({
    sudahOnboarding: true, nama: 'Rina', status: 'fresh-grad', karier: 'perbankan', targetHarian: 20,
    xp: 245, xpMinggu: 245, koin: 180, energi: 4, streak: 6, streakTerbaik: 9, tanggalAktifTerakhir: hariIni(), pembekuStreak: 1,
    selesai: { 'u1-1': { bintang: 3 }, 'u1-2': { bintang: 2 }, 'u1-3': { bintang: 3 }, 'u1-4': { bintang: 3 }, 'u1-5': { bintang: 2 }, 'u2-1': { bintang: 3 } },
    harian: { tanggal: hariIni(), xpHariIni: 18, pelajaranHariIni: 1, interviewHariIni: 0, misiDiklaim: [] },
    riwayat: [58, 66, 71, 79].map((skor, i) => ({
      id: `demo-${i}`, tanggal: new Date(Date.now() - (4 - i) * 864e5).toISOString(), karier: 'perbankan' as const, skor, rubrik: {},
    })).reverse(),
  })
  history.replaceState(null, '', '/belajar')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
