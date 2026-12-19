import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../auth/AuthProvider'
import { Ikon } from './ui'

// Navigasi global sesuai dokumen sinkronisasi (maks. 5 menu).
// Versi lama (Belajar/Wawancara/Liga/Misi/Toko/Profil + koin, energi, panel misi/liga)
// disimpan di riwayat git; tidak ada di BE/dokumen.
const NAV: { ke: string; label: string; ikon: string; cocok: string[] }[] = [
  { ke: '/beranda', label: 'Beranda', ikon: '/assets/mulai.svg', cocok: ['/beranda'] },
  { ke: '/karier', label: 'Eksplorasi', ikon: '/assets/materi.svg', cocok: ['/karier', '/roadmap', '/belajar', '/hasil'] },
  { ke: '/latihan', label: 'Latihan', ikon: '/assets/kamera.svg', cocok: ['/latihan', '/laporan'] },
  { ke: '/progres', label: 'Progres', ikon: '/assets/rapor.svg', cocok: ['/progres'] },
  { ke: '/pengaturan', label: 'Pengaturan', ikon: '/assets/pengaturan.svg', cocok: ['/pengaturan', '/privasi'] },
]

const SUB_EKSPLORASI = [
  { ke: '/karier', label: 'Karier' },
  { ke: '/roadmap', label: 'Skill & roadmap' },
  { ke: '/belajar', label: 'Learning Hub' },
  { ke: '/hasil', label: 'Hasil minat' },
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
  return on ? null : (
    <span className="pill bg-accent-soft text-peringatan" role="status">
      Offline: data tersimpan di akun belum bisa dimuat atau dikirim
    </span>
  )
}

function TombolKeluar() {
  const { me, keluar } = useAuth()
  const nav = useNavigate()
  return (
    <button
      type="button"
      onClick={async () => {
        await keluar()
        nav('/login', { replace: true })
      }}
      title={me ? `Keluar dari akun ${me.email}` : 'Keluar'}
      className="min-h-[40px] rounded-[10px] px-2.5 text-[14px] font-semibold text-muted transition-colors hover:bg-secondary hover:text-teks"
    >
      Keluar
    </button>
  )
}

function aktif(pathname: string, cocok: string[]) {
  return cocok.some((c) => pathname === c || pathname.startsWith(c + '/'))
}

export function AppShell() {
  const lokasi = useLocation()
  const { me } = useAuth()
  const diEksplorasi = aktif(lokasi.pathname, NAV[1].cocok)

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1240px]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh w-[84px] shrink-0 flex-col items-center gap-2 border-r border-garis pt-24 pb-5 lg:flex" aria-label="Navigasi utama">
        {NAV.map((n) => {
          const on = aktif(lokasi.pathname, n.cocok)
          return (
            <NavLink
              key={n.ke}
              to={n.ke}
              aria-label={n.label}
              aria-current={on ? 'page' : undefined}
              className={`group relative flex h-14 w-14 items-center justify-center rounded-2xl transition-colors duration-150 ${on ? 'bg-secondary ring-1 ring-garis-kuat' : 'hover:bg-secondary'}`}
            >
              {on && <span className="absolute -left-[15px] h-7 w-[3px] rounded-r bg-accent" />}
              <Ikon src={n.ikon} ukuran={38} className="transition-transform duration-150 group-hover:scale-105" />
              <span className="pointer-events-none absolute left-[64px] z-50 whitespace-nowrap rounded-lg bg-primary px-2.5 py-1.5 text-[13px] font-semibold text-background opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                {n.label}
              </span>
            </NavLink>
          )
        })}
      </aside>

      <main className="min-w-0 flex-1 overflow-x-clip pb-28 lg:pb-12">
        <header className="sticky top-0 z-30 border-b border-garis bg-background/95 backdrop-blur-sm">
          <div className="mx-auto flex h-[72px] max-w-[760px] items-center justify-between gap-3 px-4">
            <div className="flex items-center gap-4">
              <Link to="/beranda" className="shrink-0" title="Beranda">
                <img src="/assets/Logo.png" alt="inCarrier" className="h-10 w-auto sm:h-12" draggable={false} />
              </Link>
              <PilStatusJaringan />
            </div>
            <div className="flex items-center gap-1">
              <span className="hidden text-[14px] text-muted sm:block">{me?.name}</span>
              <TombolKeluar />
            </div>
          </div>
          {diEksplorasi && (
            <nav className="mx-auto flex max-w-[760px] gap-1 overflow-x-auto px-4 pb-2 no-scrollbar" aria-label="Eksplorasi">
              {SUB_EKSPLORASI.map((s) => (
                <NavLink key={s.ke} to={s.ke} className={({ isActive }) => `pill min-h-[34px] shrink-0 px-3 text-[13px] ${isActive ? '!bg-primary !text-background' : ''}`}>
                  {s.label}
                </NavLink>
              ))}
            </nav>
          )}
        </header>
        <AnimatePresence mode="wait">
          <motion.div
            key={lokasi.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            className="mx-auto max-w-[760px] px-4 pt-6"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom bar HP */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-garis bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navigasi utama">
        <div className="mx-auto flex max-w-md">
          {NAV.map((n) => {
            const on = aktif(lokasi.pathname, n.cocok)
            return (
              <NavLink
                key={n.ke}
                to={n.ke}
                aria-current={on ? 'page' : undefined}
                className={`relative flex min-h-[60px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${on ? 'text-teks' : 'text-muted'}`}
              >
                {on && <span className="absolute top-0 h-[3px] w-8 rounded-b bg-accent" />}
                <Ikon src={n.ikon} ukuran={28} className={on ? '' : 'opacity-70'} />
                {n.label}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
