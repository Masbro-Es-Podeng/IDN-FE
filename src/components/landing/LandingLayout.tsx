import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { sfx } from '../../lib/efek'
import { IconArrowRight, IconMenu } from '../ui/Icons'
import { Drawer } from '../ui/Overlay'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda' },
  { to: '/fitur', label: 'Fitur' },
  { to: '/jalur-karier', label: 'Contoh Posisi' },
  { to: '/panduan-star', label: 'Panduan STAR' },
  { to: '/tentang', label: 'Tentang' },
] as const

export function LandingLayout({ children }: { children: ReactNode }) {
  const [menuBuka, setMenuBuka] = useState(false)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const { status } = useAuth()
  const sudah = status === 'masuk'

  const handleNav = (to: string) => {
    sfx.klik()
    setMenuBuka(false)
    nav(to)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-text">
      <a href="#public-main" className="skip-link">
        Langsung ke konten utama
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-surface">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-4 md:px-6 xl:px-8">
          <Link
            to="/"
            onClick={() => {
              sfx.klik()
              setMenuBuka(false)
            }}
            className="inline-flex items-center rounded-[8px]"
            aria-label="Beranda INKARIER"
          >
            <img
              src="/assets/Logo.png"
              alt="inCarrier"
              className="h-10 w-auto md:h-11"
              draggable={false}
            />
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Navigasi publik">
            {NAV_ITEMS.map((item) => {
              const aktif = pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={aktif ? 'page' : undefined}
                  onClick={() => sfx.klik()}
                  className={`min-h-[44px] inline-flex items-center rounded-[12px] px-3.5 text-[0.875rem] font-semibold transition-colors ${
                    aktif
                      ? 'bg-brand-subtle text-brand'
                      : 'text-text-muted hover:bg-surface-sunken hover:text-text'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to={sudah ? '/beranda' : '/login'}
              onClick={() => sfx.klik()}
              className="btn btn-secondary hidden sm:inline-flex"
            >
              {sudah ? 'Buka aplikasi' : 'Masuk'}
            </Link>
            <button
              type="button"
              onClick={() => handleNav(sudah ? '/latihan' : '/login')}
              className="btn btn-primary hidden md:inline-flex"
            >
              <span>Mulai latihan</span>
              <IconArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.klik()
                setMenuBuka(true)
              }}
              aria-expanded={menuBuka}
              aria-label="Buka menu navigasi"
              className="btn btn-secondary h-11 w-11 !px-0 xl:hidden"
            >
              <IconMenu size={20} />
            </button>
          </div>
        </div>
      </header>

      <main id="public-main" className="min-w-0 flex-1">
        {children}
      </main>

      <footer className="mt-16 border-t border-border bg-surface-sunken xl:mt-24">
        <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 xl:px-8">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div className="space-y-3">
              <img src="/assets/Logo.png" alt="inCarrier" className="h-10 w-auto" draggable={false} />
              <p className="type-caption max-w-[40ch] text-text-muted">
                Platform latihan wawancara kerja bersama Rina (AI Interviewer) dengan laporan berbasis bukti transkrip STAR dan Learning Path personal.
              </p>
            </div>

            <div>
              <p className="type-label text-text">Halaman</p>
              <ul className="mt-3 space-y-2 text-[0.875rem]">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => {
                        sfx.klik()
                        window.scrollTo({ top: 0 })
                      }}
                      className="text-text-muted hover:text-brand hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <p className="type-label text-text">Mulai berlatih</p>
              <p className="type-caption text-text-muted">
                Tentukan target pekerjaanmu, jawab pertanyaan bersama Rina, lalu tinjau bukti evaluasi per kriteria.
              </p>
              <button
                type="button"
                onClick={() => handleNav(sudah ? '/latihan' : '/login')}
                className="btn btn-primary"
              >
                {sudah ? 'Mulai latihan' : 'Masuk dengan Google'}
                <IconArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="type-caption mt-10 flex flex-col gap-2 border-t border-border pt-6 text-text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>INKARIER · Latihan wawancara berbasis bukti transkrip, bukan alat seleksi kerja.</span>
            <span>WCAG 2.2 AA · Data akun tersimpan di server backend</span>
          </div>
        </div>
      </footer>

      <Drawer
        open={menuBuka}
        onClose={() => setMenuBuka(false)}
        title="Navigasi INKARIER"
      >
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const aktif = pathname === item.to
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => handleNav(item.to)}
                aria-current={aktif ? 'page' : undefined}
                className={`flex min-h-[48px] w-full items-center justify-between rounded-[12px] px-4 text-left text-[0.9375rem] font-semibold ${
                  aktif
                    ? 'bg-brand-subtle text-brand'
                    : 'text-text hover:bg-surface-sunken'
                }`}
              >
                <span>{item.label}</span>
              </button>
            )
          })}

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => handleNav(sudah ? '/latihan' : '/login')}
              className="btn btn-primary btn-lg w-full"
            >
              {sudah ? 'Mulai latihan' : 'Masuk & mulai latihan'}
              <IconArrowRight size={18} />
            </button>
            {sudah && (
              <button
                type="button"
                onClick={() => handleNav('/beranda')}
                className="btn btn-secondary btn-lg w-full"
              >
                Buka beranda
              </button>
            )}
          </div>
        </div>
      </Drawer>
    </div>
  )
}
