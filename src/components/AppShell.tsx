import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { useSudahGulir } from '../lib/gulir'
import { useLocale } from '../lib/i18n'
import './app/aplikasi.css'
import { Drawer } from './ui/Overlay'
import {
  IconBookOpen,
  IconFileText,
  IconHome,
  IconLogOut,
  IconMenu,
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

  // Satu warna per menu; dipakai penanda menu, kepala halaman, dan bar bawah (aplikasi.css).
  const area = navUtama.find((i) => aktif(lokasi.pathname, i.cocok))?.ke.slice(1) ?? 'akun'
  const indeksBar = lainnyaAktif ? 4 : mobileBarItems.findIndex((i) => aktif(lokasi.pathname, i.cocok))

  // Sidebar selalu mulai tertutup. Di ≥1200px isi halaman ikut bergeser; di tablet panel menumpang di atas isi.
  const [sisiBuka, setSisiBuka] = useState(false)
  const sisiRef = useRef<HTMLElement>(null)
  const tombolSisiRef = useRef<HTMLButtonElement>(null)
  const sisiLabel =
    locale === 'en-US' ? (sisiBuka ? 'Close menu' : 'Open menu') : sisiBuka ? 'Tutup menu' : 'Buka menu'
  useEffect(() => {
    if (!sisiBuka) return
    const menumpang = () => !window.matchMedia?.('(min-width: 1200px)').matches
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !(menumpang() || sisiRef.current?.contains(document.activeElement))) return
      setSisiBuka(false)
      tombolSisiRef.current?.focus()
    }
    const luar = (e: PointerEvent) => {
      if (menumpang() && !sisiRef.current?.contains(e.target as Node)) setSisiBuka(false)
    }
    document.addEventListener('keydown', tekan)
    document.addEventListener('pointerdown', luar)
    return () => {
      document.removeEventListener('keydown', tekan)
      document.removeEventListener('pointerdown', luar)
    }
  }, [sisiBuka])
  const pilihMenu = () => {
    if (!window.matchMedia?.('(min-width: 1200px)').matches) setSisiBuka(false)
  }
  const inisial = (me?.name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0].toUpperCase())
    .join('')

  // Lekukan menu aktif meluncur ke item baru; posisinya diukur karena tinggi item mengikuti tinggi layar.
  const navRef = useRef<HTMLDivElement>(null)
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
    <div className="ap flex min-h-dvh bg-background text-text" data-area={area}>
      <a href="#app-main" className="skip-link">
        Langsung ke konten utama
      </a>

      {/* Sidebar (≥768px): pil gelap, tertutup secara bawaan */}
      <aside ref={sisiRef} className="ap-sisi" data-buka={sisiBuka || undefined} aria-label={t.nav.mainAria}>
        <div className="ap-sisi-panel">
          <Link to="/beranda" className="ap-sisi-logo" title={t.nav.home} onClick={pilihMenu}>
            <img src="/assets/Logo.png" alt="InCarrier" draggable={false} />
          </Link>

          <div ref={navRef} id="menu-sisi" className="ap-pil">
            {penanda && (
              <span
                aria-hidden="true"
                className="ap-lekuk"
                style={{ transform: `translateY(${penanda.y + penanda.t / 2 - 28}px)` }}
              />
            )}
            <button
              ref={tombolSisiRef}
              type="button"
              className="ap-menu"
              aria-expanded={sisiBuka}
              aria-controls="menu-sisi"
              onClick={() => setSisiBuka((b) => !b)}
            >
              <span className="ap-menu-ikon">
                <IconMenu size={20} />
              </span>
              <span className="ap-menu-teks">{sisiLabel}</span>
            </button>

            <nav className="ap-pil-nav" aria-label={t.nav.mainAria}>
              {navUtama.map((item) => {
                const Icon = item.Icon
                return (
                  <NavLink
                    key={item.ke}
                    to={item.ke}
                    onClick={pilihMenu}
                    aria-current={aktif(lokasi.pathname, item.cocok) ? 'page' : undefined}
                    className="ap-menu"
                  >
                    <span className="ap-menu-ikon">
                      <Icon size={20} />
                    </span>
                    <span className="ap-menu-teks">{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>

            <div className="ap-pil-akun">
              {me && (
                <div className="ap-menu ap-menu-akun">
                  <span className="ap-menu-ikon" aria-hidden="true">
                    <span className="ap-inisial">{inisial}</span>
                  </span>
                  <span className="ap-menu-teks">
                    <span className="block truncate">{me.name}</span>
                    <span className="ap-menu-email block truncate">{me.email}</span>
                  </span>
                </div>
              )}
              <NavLink
                to="/pengaturan"
                onClick={pilihMenu}
                aria-current={aktif(lokasi.pathname, ['/pengaturan', '/privasi']) ? 'page' : undefined}
                className="ap-menu"
              >
                <span className="ap-menu-ikon">
                  <IconSettings size={20} />
                </span>
                <span className="ap-menu-teks">{t.nav.settings}</span>
              </NavLink>
              <button type="button" className="ap-menu" onClick={() => void handleSignOut()}>
                <span className="ap-menu-ikon">
                  <IconLogOut size={20} />
                </span>
                <span className="ap-menu-teks">{t.nav.signOut}</span>
              </button>
            </div>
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
          className={`vt-konten w-full min-w-0 flex-1 px-4 pt-6 md:max-w-[1360px] md:pt-8 md:pr-6 md:pb-12 md:pl-3 xl:pr-8 ${
            keyboardOpen ? 'pb-6' : 'pb-[calc(7.5rem+env(safe-area-inset-bottom))]'
          }`}
        >
          <div key={lokasi.pathname} className="min-w-0">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Bar bawah (<768px): pil yang sama direbahkan; sembunyi saat keyboard terbuka */}
      {!keyboardOpen && (
        <nav
          className="ap-bar vt-bar"
          style={{ '--i': Math.max(indeksBar, 0) } as CSSProperties}
          aria-label={t.nav.mainAria}
        >
          <span aria-hidden="true" className="ap-bar-alas" />
          <span aria-hidden="true" className="ap-bar-tanda" />
          {mobileBarItems.map((item, i) => {
            const Icon = item.Icon
            return (
              <NavLink
                key={item.ke}
                to={item.ke}
                aria-current={aktif(lokasi.pathname, item.cocok) ? 'page' : undefined}
                data-aktif={indeksBar === i || undefined}
                className="ap-bar-menu"
              >
                <span className="ap-bar-ikon">
                  <Icon size={21} />
                </span>
                <span className="max-w-full truncate">{item.shortLabel}</span>
              </NavLink>
            )
          })}
          <button
            type="button"
            onClick={() => setLainnyaBuka(true)}
            aria-expanded={lainnyaBuka}
            data-aktif={lainnyaAktif || undefined}
            className="ap-bar-menu"
          >
            <span className="ap-bar-ikon">
              <IconMoreHorizontal size={21} />
            </span>
            <span className="max-w-full truncate">{moreLabel}</span>
          </button>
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
