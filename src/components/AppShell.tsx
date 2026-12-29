import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { useSudahGulir } from '../lib/gulir'
import { useLocale } from '../lib/i18n'
import { Drawer } from './ui/Overlay'
import {
  IconBookOpen,
  IconFileText,
  IconHome,
  IconLogOut,
  IconMessageSquare,
  IconMoreHorizontal,
  IconSettings,
  IconShield,
  IconTarget,
  IconTrendingUp,
  IconWifiOff,
  type IconProps,
} from './ui/Icons'

interface NavItem {
  ke: string
  label: string
  shortLabel: string
  Icon: ComponentType<IconProps>
  cocok: string[]
}

function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const a = () => setOn(true)
    const b = () => setOn(false)
    window.addEventListener('online', a)
    window.addEventListener('offline', b)
    return () => {
      window.removeEventListener('online', a)
      window.removeEventListener('offline', b)
    }
  }, [])
  return on
}

function useKeyboardVisible() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const check = () => {
      const diff = window.innerHeight - vv.height
      setOpen(diff > 150)
    }
    vv.addEventListener('resize', check)
    return () => vv.removeEventListener('resize', check)
  }, [])
  return open
}

function aktif(pathname: string, cocok: string[]) {
  return cocok.some((c) => pathname === c || pathname.startsWith(c + '/'))
}

export function AppShell() {
  const lokasi = useLocation()
  const nav = useNavigate()
  const { me, keluar } = useAuth()
  const { locale, t } = useLocale()
  const online = useOnline()
  const sudahGulir = useSudahGulir()
  const keyboardOpen = useKeyboardVisible()
  const [lainnyaBuka, setLainnyaBuka] = useState(false)

  const reportLabel = locale === 'en-US' ? 'Reports' : 'Laporan'
  const moreLabel = locale === 'en-US' ? 'More' : 'Lainnya'
  const privacyLabel = locale === 'en-US' ? 'Privacy & data' : 'Privasi & data'

  // Urutan navigasi sesuai design.md §10 (route yang benar-benar ada di src/App.tsx)
  const navUtama: NavItem[] = [
    { ke: '/beranda', label: t.nav.home, shortLabel: t.nav.home, Icon: IconHome, cocok: ['/beranda'] },
    { ke: '/target', label: t.nav.targets, shortLabel: t.nav.targets, Icon: IconTarget, cocok: ['/target'] },
    { ke: '/latihan', label: t.nav.practice, shortLabel: t.nav.practice, Icon: IconMessageSquare, cocok: ['/latihan'] },
    { ke: '/laporan', label: reportLabel, shortLabel: reportLabel, Icon: IconFileText, cocok: ['/laporan'] },
    { ke: '/belajar', label: t.nav.learn, shortLabel: t.nav.learn, Icon: IconBookOpen, cocok: ['/belajar'] },
    { ke: '/progres', label: t.nav.progress, shortLabel: t.nav.progress, Icon: IconTrendingUp, cocok: ['/progres'] },
  ]

  // Mobile bottom bar: maksimum 5 item berlabel (4 inti + Lainnya) per design.md §10
  const mobileBarItems: NavItem[] = [
    navUtama[0], // Beranda
    navUtama[1], // Target
    navUtama[2], // Latihan
    navUtama[4], // Belajar
  ]
  const lainnyaAktif = aktif(lokasi.pathname, ['/laporan', '/progres', '/pengaturan', '/privasi'])

  const indeksBar = lainnyaAktif ? 4 : mobileBarItems.findIndex((i) => aktif(lokasi.pathname, i.cocok))

  // Penanda menu aktif meluncur ke item baru; posisinya diukur karena rail dan sidebar beda tinggi.
  const navRef = useRef<HTMLElement>(null)
  const [penanda, setPenanda] = useState<{ y: number; t: number } | null>(null)
  useLayoutEffect(() => {
    const n = navRef.current
    if (!n) return
    const ukur = () => {
      const a = n.querySelector<HTMLElement>('[aria-current="page"]')
      setPenanda(a && a.offsetHeight > 0 ? { y: a.offsetTop, t: a.offsetHeight } : null)
    }
    ukur()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(ukur)
    ro.observe(n)
    return () => ro.disconnect()
  }, [lokasi.pathname, locale])

  async function handleSignOut() {
    setLainnyaBuka(false)
    await keluar()
    nav('/login', { replace: true })
  }

  return (
    <div className="flex min-h-dvh bg-background text-text">
      <a href="#app-main" className="skip-link">
        Langsung ke konten utama
      </a>

      {/* Desktop Sidebar (≥1200px: 240px) & Tablet Icon Rail (768–1199px: 88px) */}
      <aside
        className="sticky top-0 hidden h-dvh shrink-0 flex-col bg-surface-sunken md:flex md:w-[88px] xl:w-[240px]"
        aria-label={t.nav.mainAria}
      >
        <div className="flex h-[72px] items-center justify-center px-3 xl:justify-start xl:px-5">
          <Link to="/beranda" className="inline-flex items-center rounded-[8px]" title={t.nav.home}>
            <img
              src="/assets/Logo.png"
              alt="InCarrier"
              className="h-8 w-auto max-w-[68px] object-contain xl:h-10 xl:max-w-[160px]"
              draggable={false}
            />
          </Link>
        </div>

        <nav
          ref={navRef}
          className="relative flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-4 xl:px-3"
          aria-label={t.nav.mainAria}
        >
          {penanda && (
            <span
              aria-hidden="true"
              className="absolute inset-x-2 top-0 rounded-[12px] bg-action-primary transition-[transform,height] duration-[var(--motion-base)] ease-[var(--ease-enter)] xl:inset-x-3"
              style={{ transform: `translateY(${penanda.y}px)`, height: penanda.t }}
            />
          )}
          {navUtama.map((item) => {
            const on = aktif(lokasi.pathname, item.cocok)
            const Icon = item.Icon
            return (
              <NavLink
                key={item.ke}
                to={item.ke}
                aria-current={on ? 'page' : undefined}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-[12px] px-2 py-2 text-[0.6875rem] font-semibold transition-colors duration-[var(--motion-fast)] xl:flex-row xl:justify-start xl:gap-3 xl:px-3.5 xl:text-[0.875rem] ${
                  on
                    ? `text-on-action ${penanda ? 'delay-75' : 'bg-action-primary'}`
                    : 'text-text-muted hover:bg-background hover:text-text'
                }`}
              >
                <Icon size={20} />
                <span className="truncate xl:hidden">{item.shortLabel}</span>
                <span className="hidden truncate xl:inline">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Account footer inside sidebar/rail */}
        <div className="p-2 xl:p-3">
          {me && (
            <div className="mb-2 hidden px-3 py-1.5 xl:block">
              <p className="truncate text-[0.875rem] font-semibold text-text">{me.name}</p>
              <p className="truncate text-[0.75rem] text-text-muted">{me.email}</p>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <NavLink
              to="/pengaturan"
              aria-current={aktif(lokasi.pathname, ['/pengaturan', '/privasi']) ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-[12px] px-2 py-2 text-[0.6875rem] font-semibold transition-colors duration-[var(--motion-fast)] xl:flex-row xl:justify-start xl:gap-3 xl:px-3.5 xl:text-[0.875rem] ${
                aktif(lokasi.pathname, ['/pengaturan', '/privasi'])
                  ? 'bg-action-primary text-on-action'
                  : 'text-text-muted hover:bg-background hover:text-text'
              }`}
            >
              <IconSettings size={20} />
              <span className="truncate xl:hidden">{t.nav.settings}</span>
              <span className="hidden truncate xl:inline">{t.nav.settings}</span>
            </NavLink>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              title={me ? `${t.nav.signOutTitle} ${me.email}` : t.nav.signOut}
              className="flex min-h-[44px] w-full flex-col items-center justify-center gap-1 rounded-[12px] px-2 py-2 text-[0.6875rem] font-semibold text-text-muted transition-colors duration-[var(--motion-fast)] hover:bg-background hover:text-text xl:flex-row xl:justify-start xl:gap-3 xl:px-3.5 xl:text-[0.875rem]"
            >
              <IconLogOut size={20} />
              <span className="truncate xl:hidden">{t.nav.signOut}</span>
              <span className="hidden truncate xl:inline">{t.nav.signOut}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top header (<768px) */}
        <header
          className={`vt-kepala sticky top-0 z-30 flex h-[60px] items-center justify-between gap-3 bg-background px-4 transition-shadow duration-[var(--motion-base)] md:hidden ${
            sudahGulir ? 'shadow-[var(--shadow-raised)]' : ''
          }`}
        >
          <Link to="/beranda" className="shrink-0" title={t.nav.home}>
            <img src="/assets/Logo.png" alt="InCarrier" className="h-8 w-auto" draggable={false} />
          </Link>
          <div className="flex items-center gap-2">
            {me && (
              <span className="max-w-[140px] truncate text-[0.8125rem] font-medium text-text-muted">
                {me.name}
              </span>
            )}
          </div>
        </header>

        {/* Persistent offline banner across all breakpoints */}
        {!online && (
          <div
            role="status"
            className="flex items-center gap-2.5 bg-warning-bg px-4 py-2.5 text-[0.875rem] font-medium text-warning md:px-6 xl:px-8"
          >
            <IconWifiOff size={18} />
            <span>{t.nav.offlineBanner}</span>
          </div>
        )}

        <main
          id="app-main"
          className={`vt-konten mx-auto w-full max-w-[1120px] min-w-0 flex-1 px-4 pt-6 md:px-6 md:pt-8 md:pb-12 xl:px-8 ${
            keyboardOpen ? 'pb-6' : 'pb-[calc(5.5rem+env(safe-area-inset-bottom))]'
          }`}
        >
          <div key={lokasi.pathname} className="min-w-0">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Bar (<768px, max 5 labeled items, hidden when keyboard opens) */}
      {!keyboardOpen && (
        <nav
          className="vt-bar fixed inset-x-0 bottom-0 z-40 bg-surface shadow-[0_-4px_20px_rgb(23_21_15/0.08)] pb-[env(safe-area-inset-bottom)] md:hidden"
          aria-label={t.nav.mainAria}
        >
          <div className="relative mx-auto grid max-w-lg grid-cols-5">
            {indeksBar >= 0 && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 flex w-1/5 justify-center transition-transform duration-[var(--motion-slow)] ease-[var(--ease-enter)]"
                style={{ transform: `translateX(${indeksBar * 100}%)` }}
              >
                <span className="h-[3px] w-8 rounded-b bg-brand" />
              </span>
            )}
            {mobileBarItems.map((item) => {
              const on = aktif(lokasi.pathname, item.cocok)
              const Icon = item.Icon
              return (
                <NavLink
                  key={item.ke}
                  to={item.ke}
                  aria-current={on ? 'page' : undefined}
                  className={`relative flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-1 text-[0.6875rem] font-semibold transition-colors ${
                    on ? 'text-text' : 'text-text-muted'
                  }`}
                >
                  <Icon size={20} />
                  <span className="truncate">{item.shortLabel}</span>
                </NavLink>
              )
            })}

            <button
              type="button"
              onClick={() => setLainnyaBuka(true)}
              aria-expanded={lainnyaBuka}
              className={`relative flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-1 px-1 text-[0.6875rem] font-semibold transition-colors ${
                lainnyaAktif || lainnyaBuka ? 'text-text' : 'text-text-muted'
              }`}
            >
              <IconMoreHorizontal size={20} />
              <span className="truncate">{moreLabel}</span>
            </button>
          </div>
        </nav>
      )}

      {/* Mobile "Lainnya" Bottom Sheet Drawer */}
      <Drawer
        open={lainnyaBuka}
        onClose={() => setLainnyaBuka(false)}
        title={moreLabel}
        subtitle={me ? `${me.name} · ${me.email}` : undefined}
      >
        <div className="space-y-1">
          {[
            { ke: '/laporan', label: reportLabel, Icon: IconFileText },
            { ke: '/progres', label: t.nav.progress, Icon: IconTrendingUp },
            { ke: '/pengaturan', label: t.nav.settings, Icon: IconSettings },
            { ke: '/privasi', label: privacyLabel, Icon: IconShield },
          ].map(({ ke, label, Icon }) => {
            const on = aktif(lokasi.pathname, [ke])
            return (
              <Link
                key={ke}
                to={ke}
                onClick={() => setLainnyaBuka(false)}
                aria-current={on ? 'page' : undefined}
                className={`flex min-h-[48px] items-center gap-3 rounded-[12px] px-3.5 text-[0.9375rem] font-semibold ${
                  on ? 'bg-surface-sunken text-text' : 'text-text hover:bg-surface-sunken'
                }`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </Link>
            )
          })}

          <div className="pt-3">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex min-h-[48px] w-full items-center gap-3 rounded-[12px] px-3.5 text-[0.9375rem] font-semibold text-error hover:bg-error-bg"
            >
              <IconLogOut size={20} />
              <span>{t.nav.signOut}</span>
            </button>
          </div>
        </div>
      </Drawer>
    </div>
  )
}
