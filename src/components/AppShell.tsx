import { Link, NavLink, Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import { ENERGI_MAKS, sisaKuotaInterview, useGame } from '../store/useGame'
import { BarProgres, Ikon } from './ui'
import { MISI_HARIAN, LIGA } from '../data/dummy'
import { KARIER } from '../data/kurikulum'

const NAV = [
  { ke: '/belajar', label: 'Belajar', ikon: '/assets/materi.svg' },
  { ke: '/wawancara', label: 'Wawancara AI', ikon: '/assets/kamera.svg' },
  { ke: '/liga', label: 'Liga', ikon: '/assets/piala.svg' },
  { ke: '/misi', label: 'Misi', ikon: '/assets/misi.svg' },
  { ke: '/toko', label: 'Toko', ikon: '/assets/toko.svg', hanyaDesktop: true },
  { ke: '/profil', label: 'Profil', ikon: '/assets/rapor.svg' },
]

export function BarStatus() {
  const { streak, koin, energi, karier, tanggalAktifTerakhir } = useGame()
  const k = KARIER.find((x) => x.id === karier)!
  const aktifHariIni = tanggalAktifTerakhir === new Date().toLocaleDateString('en-CA')
  return (
    <div className="flex items-center justify-between gap-2">
      <Link to="/profil" className={`brutal-sm flex h-11 w-11 items-center justify-center ${k.warna}`} title={k.nama}>
        <Ikon src={k.ikon} ukuran={30} />
      </Link>
      <div className="flex items-center gap-2">
        <Chip ikon="/assets/streak.svg" nilai={streak} redup={!aktifHariIni} warna="bg-kuning" judul="Streak harian" ke="/misi" />
        <Chip ikon="/assets/koin.svg" nilai={koin} warna="bg-white" judul="Koin" ke="/toko" />
        <Chip ikon={null} nilai={`${energi}/${ENERGI_MAKS}`} warna={energi === 0 ? 'bg-merah text-white' : 'bg-pink text-white'} judul="Energi" ke="/toko" hati />
      </div>
    </div>
  )
}

function Chip({ ikon, nilai, warna, judul, ke, redup, hati }: { ikon: string | null; nilai: number | string; warna: string; judul: string; ke: string; redup?: boolean; hati?: boolean }) {
  return (
    <Link to={ke} title={judul} className={`brutal-sm flex items-center gap-1 px-2.5 py-1.5 font-display text-sm font-extrabold ${warna} ${redup ? 'grayscale' : ''}`}>
      {hati ? <span aria-hidden className="text-base leading-none">♥</span> : ikon && <Ikon src={ikon} ukuran={20} />}
      {nilai}
    </Link>
  )
}

export function AppShell() {
  const sinkron = useGame((s) => s.sinkronHarian)
  useEffect(() => {
    sinkron()
    const t = setInterval(sinkron, 30_000)
    return () => clearInterval(t)
  }, [sinkron])

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1180px]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-2 border-r-[3px] border-ink bg-kertas px-4 py-6 lg:flex">
        <Logo className="mb-6 px-2" />
        {NAV.map((n) => (
          <NavLink
            key={n.ke}
            to={n.ke}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl border-[3px] px-3 py-2.5 font-display text-base font-extrabold uppercase transition ${
                isActive ? 'border-ink bg-cyan shadow-[3px_3px_0_#231f20]' : 'border-transparent hover:border-ink hover:bg-white'
              }`
            }
          >
            <Ikon src={n.ikon} ukuran={34} />
            {n.label}
          </NavLink>
        ))}
      </aside>

      {/* Konten utama */}
      <main className="min-w-0 flex-1 overflow-x-clip pb-28 lg:pb-10">
        <div className="sticky top-0 z-30 border-b-[3px] border-ink bg-kertas/95 px-4 py-3 backdrop-blur lg:hidden">
          <BarStatus />
        </div>
        <div className="mx-auto max-w-[600px] px-4 pt-5">
          <Outlet />
        </div>
      </main>

      {/* Panel kanan desktop */}
      <PanelKanan />

      {/* Nav bawah HP */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-ink bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        <div className="mx-auto flex max-w-md justify-between">
          {NAV.filter((n) => !n.hanyaDesktop).map((n) => (
            <NavLink
              key={n.ke}
              to={n.ke}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-0.5 rounded-xl border-[2.5px] py-1 text-[10px] font-black uppercase ${isActive ? 'border-ink bg-cyan' : 'border-transparent'}`
              }
            >
              <Ikon src={n.ikon} ukuran={30} />
              {n.label.replace(' AI', '')}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

function PanelKanan() {
  const s = useGame()
  const kuota = sisaKuotaInterview(s)
  return (
    <aside className="sticky top-0 hidden h-dvh w-80 shrink-0 flex-col gap-5 overflow-y-auto px-5 py-6 xl:flex">
      <BarStatus />
      <div className="brutal bg-white p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-lg font-extrabold">Liga {LIGA[0]}</h3>
          <Link to="/liga" className="text-sm font-black uppercase text-biru">Lihat</Link>
        </div>
        <div className="flex items-center gap-3">
          <Ikon src="/assets/piala.svg" ukuran={48} />
          <p className="text-sm font-bold">Kamu punya <b>{s.xpMinggu} XP</b> minggu ini. Masuk 5 besar untuk naik ke Liga {LIGA[1]}!</p>
        </div>
      </div>
      <div className="brutal bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-extrabold">Misi Harian</h3>
          <Link to="/misi" className="text-sm font-black uppercase text-biru">Lihat</Link>
        </div>
        <div className="space-y-3">
          {MISI_HARIAN.map((m) => (
            <div key={m.id}>
              <p className="mb-1 text-sm font-bold">{m.judul}</p>
              <BarProgres nilai={(s.harian[m.kunci] / m.target) * 100} warna="bg-kuning" tinggi="h-4" />
            </div>
          ))}
        </div>
      </div>
      <div className="brutal bg-biru p-4 text-white">
        <div className="flex items-center gap-3">
          <Ikon src="/assets/kamera.svg" ukuran={46} />
          <div>
            <h3 className="font-display text-lg font-extrabold">Wawancara AI</h3>
            <p className="text-sm font-bold">Sisa {kuota} sesi hari ini</p>
          </div>
        </div>
        <Link to="/wawancara" className="btn mt-3 w-full bg-kuning px-4 py-2 text-sm text-ink">Latihan sekarang</Link>
      </div>
    </aside>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/belajar" className={`inline-flex items-center gap-1 font-display text-2xl font-extrabold tracking-tight ${className}`}>
      <span className="rounded-lg border-[3px] border-ink bg-biru px-1.5 text-white shadow-[3px_3px_0_#231f20]">IN</span>
      <span>KARIER</span>
    </Link>
  )
}
