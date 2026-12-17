import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ENERGI_MAKS, sisaKuotaInterview, useGame } from '../store/useGame'
import { BarProgres, Ikon } from './ui'
import { MISI_HARIAN, LIGA } from '../data/dummy'

const NAV = [
  { ke: '/belajar', label: 'Belajar', ikon: '/assets/materi.svg' },
  { ke: '/wawancara', label: 'Wawancara', ikon: '/assets/kamera.svg' },
  { ke: '/liga', label: 'Liga', ikon: '/assets/piala.svg' },
  { ke: '/misi', label: 'Misi', ikon: '/assets/misi.svg' },
  { ke: '/toko', label: 'Toko', ikon: '/assets/toko.svg', hanyaDesktop: true },
  { ke: '/profil', label: 'Profil', ikon: '/assets/rapor.svg' },
]

function useOnline() {
  const [on, setOn] = useState(navigator.onLine)
  useEffect(() => {
    const a = () => setOn(true)
    const b = () => setOn(false)
    addEventListener('online', a)
    addEventListener('offline', b)
    return () => {
      removeEventListener('online', a)
      removeEventListener('offline', b)
    }
  }, [])
  return on
}

export function PilStatusJaringan() {
  const on = useOnline()
  return on ? (
    <span className="pill bg-transparent text-muted" title="Data tersimpan di perangkat ini">
      <span className="h-2 w-2 rounded-full bg-sukses/70" /> Lokal & Online
    </span>
  ) : (
    <span className="pill bg-accent-soft text-peringatan">Mode Offline: latihan teks & data lokal tersedia</span>
  )
}

export function BarStatus() {
  const { streak, koin, energi, tanggalAktifTerakhir } = useGame()
  const aktifHariIni = tanggalAktifTerakhir === new Date().toLocaleDateString('en-CA')
  return (
    <div className="flex items-center gap-1">
      <Chip ke="/misi" judul={`Streak ${streak} hari${aktifHariIni ? '' : ' (belum latihan hari ini)'}`}>
        <Ikon src="/assets/streak.svg" ukuran={20} className={aktifHariIni ? '' : 'opacity-40 grayscale'} />
        {streak}
      </Chip>
      <Chip ke="/toko" judul={`${koin} koin`}>
        <Ikon src="/assets/koin.svg" ukuran={20} />
        {koin}
      </Chip>
      <Chip ke="/toko" judul={`Energi ${energi} dari ${ENERGI_MAKS}`}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden className={energi === 0 ? 'text-garis-kuat' : 'text-accent'}>
          <path fill="currentColor" d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.2 5 6.6 5c2 0 3.6 1.1 4.4 2.6h2C13.8 6.1 15.4 5 17.4 5c3.4 0 5.4 3.6 4.1 6.8C19.5 16.4 12 21 12 21z" />
        </svg>
        {energi}/{ENERGI_MAKS}
      </Chip>
    </div>
  )
}

function Chip({ children, judul, ke }: { children: React.ReactNode; judul: string; ke: string }) {
  return (
    <Link to={ke} title={judul} aria-label={judul} className="flex min-h-[40px] items-center gap-1.5 rounded-[10px] px-2.5 text-[14px] font-bold tabular-nums transition-colors hover:bg-secondary">
      {children}
    </Link>
  )
}

export function AppShell() {
  const sinkron = useGame((s) => s.sinkronHarian)
  const lokasi = useLocation()
  useEffect(() => {
    sinkron()
    const t = setInterval(sinkron, 30_000)
    return () => clearInterval(t)
  }, [sinkron])

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1240px]">
      {/* Sidebar desktop: ikon saja */}
      <aside className="sticky top-0 hidden h-dvh w-[84px] shrink-0 flex-col items-center gap-2 border-r border-garis pt-24 pb-5 lg:flex" aria-label="Navigasi utama">
                {NAV.map((n) => (
          <NavLink
            key={n.ke}
            to={n.ke}
            aria-label={n.label}
            className={({ isActive }) =>
              `group relative flex h-14 w-14 items-center justify-center rounded-2xl transition-colors duration-150 ${isActive ? 'bg-secondary ring-1 ring-garis-kuat' : 'hover:bg-secondary'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute -left-[15px] h-7 w-[3px] rounded-r bg-accent" />}
                <Ikon src={n.ikon} ukuran={38} className="transition-transform duration-150 group-hover:scale-105" />
                <span className="pointer-events-none absolute left-[64px] z-50 whitespace-nowrap rounded-lg bg-primary px-2.5 py-1.5 text-[13px] font-semibold text-background opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {n.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </aside>

      <main className="min-w-0 flex-1 overflow-x-clip pb-28 lg:pb-12">
        <header className="sticky top-0 z-30 border-b border-garis bg-background/95 backdrop-blur-sm">
          <div className="mx-auto flex h-[72px] max-w-[680px] items-center justify-between gap-3 px-4">
            <div className="flex items-center gap-4">
              <Link to="/belajar" className="shrink-0" title="Beranda">
                <img src="/assets/Logo.png" alt="inCarrier" className="h-10 w-auto sm:h-12" draggable={false} />
              </Link>
              <span className="hidden xl:block">
                <PilStatusJaringan />
              </span>
            </div>
            <BarStatus />
          </div>
        </header>
        <AnimatePresence mode="wait">
          <motion.div
            key={lokasi.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            className="mx-auto max-w-[680px] px-4 pt-6"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <PanelKanan />

      {/* Bottom bar HP */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-garis bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navigasi utama">
        <div className="mx-auto flex max-w-md">
          {NAV.filter((n) => !n.hanyaDesktop).map((n) => (
            <NavLink
              key={n.ke}
              to={n.ke}
              className={({ isActive }) =>
                `relative flex min-h-[60px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${isActive ? 'text-teks' : 'text-muted'}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute top-0 h-[3px] w-8 rounded-b bg-accent" />}
                  <Ikon src={n.ikon} ukuran={28} className={isActive ? '' : 'opacity-70'} />
                  {n.label}
                </>
              )}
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
    <aside className="sticky top-0 hidden h-dvh w-[320px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-garis px-5 py-6 xl:flex">
      <section className="kartu p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-[18px] font-bold">Misi hari ini</h3>
          <Link to="/misi" className="text-[13px] font-semibold text-accent-dark hover:underline">Semua</Link>
        </div>
        <ul className="space-y-3">
          {MISI_HARIAN.map((m) => {
            const n = Math.min(s.harian[m.kunci], m.target)
            return (
              <li key={m.id}>
                <div className="mb-1 flex justify-between text-[13px]">
                  <span>{m.judul}</span>
                  <span className="tabular-nums text-muted">{n}/{m.target}</span>
                </div>
                <BarProgres nilai={(n / m.target) * 100} />
              </li>
            )
          })}
        </ul>
      </section>

      <section className="kartu p-4">
        <div className="flex items-center gap-3">
          <Ikon src="/assets/piala.svg" ukuran={40} />
          <div className="min-w-0">
            <h3 className="font-display text-[18px] font-bold">Liga {LIGA[0]}</h3>
            <p className="text-[13px] text-muted">{s.xpMinggu} XP minggu ini. Lima besar naik ke Liga {LIGA[1]}.</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-primary p-4 text-background">
        <h3 className="font-display text-[18px] font-bold">Simulasi wawancara</h3>
        <p className="mb-3 text-[13px] opacity-80">Sisa {kuota} sesi hari ini · bersama Rina</p>
        <Link to="/wawancara" className="btn btn-accent w-full">Mulai latihan</Link>
      </section>
    </aside>
  )
}
