import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../auth/AuthProvider'
import { useLocale } from '../lib/i18n'
import { Ikon } from './ui'

type NavKey = 'home' | 'targets' | 'practice' | 'learn' | 'progress' | 'settings'

// Navigasi global sesuai FE_SITEMAP_AND_SYNC v2: Beranda, Target, Latihan, Belajar, Progres, Pengaturan.
const NAV: { ke: string; key: NavKey; ikon: string; cocok: string[] }[] = [
  { ke: '/beranda', key: 'home', ikon: '/assets/mulai.svg', cocok: ['/beranda'] },
  { ke: '/target', key: 'targets', ikon: '/assets/bendera.svg', cocok: ['/target'] },
  { ke: '/latihan', key: 'practice', ikon: '/assets/kamera.svg', cocok: ['/latihan', '/laporan'] },
  { ke: '/belajar', key: 'learn', ikon: '/assets/materi.svg', cocok: ['/belajar'] },
  { ke: '/progres', key: 'progress', ikon: '/assets/rapor.svg', cocok: ['/progres'] },
  { ke: '/pengaturan', key: 'settings', ikon: '/assets/pengaturan.svg', cocok: ['/pengaturan', '/privasi'] },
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

function PilStatusJaringan() {
  const on = useOnline()
  const { t } = useLocale()
  return on ? null : (
    <span className="pill bg-accent-soft text-peringatan" role="status">
      {t.nav.offlineBanner}
    </span>
  )
}

function TombolKeluar() {
  const { me, keluar } = useAuth()
  const { t } = useLocale()
  const nav = useNavigate()
  return (
    <button
      type="button"
      onClick={async () => {
        await keluar()
        nav('/login', { replace: true })
      }}
      title={me ? `${t.nav.signOutTitle} ${me.email}` : t.nav.signOut}
      className="min-h-[40px] rounded-[10px] px-2.5 text-[14px] font-semibold text-muted transition-colors hover:bg-secondary hover:text-teks"
    >
      {t.nav.signOut}
    </button>
  )
}

function aktif(pathname: string, cocok: string[]) {
  return cocok.some((c) => pathname === c || pathname.startsWith(c + '/'))
}

export function AppShell() {
  const lokasi = useLocation()
  const { me } = useAuth()
  const { t } = useLocale()

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1240px]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh w-[84px] shrink-0 flex-col items-center gap-2 border-r border-garis pt-24 pb-5 lg:flex" aria-label={t.nav.mainAria}>
        {NAV.map((n) => {
          const on = aktif(lokasi.pathname, n.cocok)
          const label = t.nav[n.key]
          return (
            <NavLink
              key={n.ke}
              to={n.ke}
              aria-label={label}
              aria-current={on ? 'page' : undefined}
              className={`group relative flex h-14 w-14 items-center justify-center rounded-2xl transition-colors duration-150 ${on ? 'bg-secondary ring-1 ring-garis-kuat' : 'hover:bg-secondary'}`}
            >
              {on && <span className="absolute -left-[15px] h-7 w-[3px] rounded-r bg-accent" />}
              <Ikon src={n.ikon} ukuran={38} className="transition-transform duration-150 group-hover:scale-105" />
              <span className="pointer-events-none absolute left-[64px] z-50 whitespace-nowrap rounded-lg bg-primary px-2.5 py-1.5 text-[13px] font-semibold text-background opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                {label}
              </span>
            </NavLink>
          )
        })}
      </aside>

      <main className="min-w-0 flex-1 overflow-x-clip pb-28 lg:pb-12">
        <header className="sticky top-0 z-30 border-b border-garis bg-background/95 backdrop-blur-sm">
          <div className="mx-auto flex h-[72px] max-w-[760px] items-center justify-between gap-3 px-4">
            <div className="flex items-center gap-4">
              <Link to="/beranda" className="shrink-0" title={t.nav.home}>
                <img src="/assets/Logo.png" alt="inCarrier" className="h-10 w-auto sm:h-12" draggable={false} />
              </Link>
              <PilStatusJaringan />
            </div>
            <div className="flex items-center gap-1">
              <span className="hidden text-[14px] text-muted sm:block">{me?.name}</span>
              <TombolKeluar />
            </div>
          </div>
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
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-garis bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label={t.nav.mainAria}>
        <div className="mx-auto flex max-w-md">
          {NAV.map((n) => {
            const on = aktif(lokasi.pathname, n.cocok)
            const label = t.nav[n.key]
            return (
              <NavLink
                key={n.ke}
                to={n.ke}
                aria-current={on ? 'page' : undefined}
                className={`relative flex min-h-[60px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${on ? 'text-teks' : 'text-muted'}`}
              >
                {on && <span className="absolute top-0 h-[3px] w-8 rounded-b bg-accent" />}
                <Ikon src={n.ikon} ukuran={28} className={on ? '' : 'opacity-70'} />
                {label}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
