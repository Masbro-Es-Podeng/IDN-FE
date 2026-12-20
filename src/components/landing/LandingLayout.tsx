import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../../auth/AuthProvider'
import { sfx } from '../../lib/efek'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', tag: '01' },
  { to: '/fitur', label: 'Fitur & Gamifikasi', tag: '02' },
  { to: '/jalur-karier', label: 'Jalur Karier', tag: '03' },
  { to: '/panduan-star', label: 'Panduan STAR', tag: '04' },
  { to: '/tentang', label: 'Tentang & Prinsip', tag: '05' },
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-dvh bg-background text-teks">
      {/* Header Neo-Brutalist */}
      <header className="sticky top-0 z-40 border-b-2 border-primary bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-20 max-w-[1120px] items-center justify-between gap-3 px-5">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              onClick={() => {
                sfx.klik()
                setMenuBuka(false)
              }}
              className="flex items-center gap-2 rounded-xl focus-visible:outline-2"
            >
              <img src="/assets/Logo.png" alt="INKARIER" className="h-12 w-auto sm:h-14" draggable={false} />
            </Link>
            {/* <span className="hidden items-center gap-2 text-[12px] font-semibold text-muted sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-sukses" aria-hidden="true" />
              Lokal &amp; Online
            </span> */}
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const aktif = pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => sfx.klik()}
                  className={`rounded-xl px-3 py-2 text-[14px] font-bold transition-colors ${
                    aktif
                      ? 'border-2 border-primary bg-accent-soft text-teks shadow-[2px_2px_0_0_var(--color-primary)]'
                      : 'text-teks hover:bg-secondary'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="relative flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleNav(sudah ? '/belajar' : '/mulai')}
              className="nb-btn nb-btn-accent hidden sm:inline-flex"
            >
              {sudah ? 'Lanjut Belajar' : 'Mulai Latihan'}
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.klik()
                setMenuBuka((v) => !v)
              }}
              aria-expanded={menuBuka}
              aria-controls="landing-menu-drawer"
              className="nb-btn nb-btn-primary min-w-[96px]"
            >
              <span>{menuBuka ? 'TUTUP' : 'MENU'}</span>
              <span className="font-mono text-[12px] text-accent">{menuBuka ? '×' : '≡'}</span>
            </button>

            {/* Dropdown Menu Drawer ala video referensi */}
            <AnimatePresence>
              {menuBuka && (
                <motion.div
                  id="landing-menu-drawer"
                  initial={{ opacity: 0, y: -10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                  className="nb-card-primary absolute top-14 right-0 z-50 w-[290px] p-3 sm:w-[320px]"
                >
                  <div className="mb-2 flex items-center justify-between border-b border-background/20 px-2 pb-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-accent-soft">
                      Navigasi Halaman
                    </span>
                    <span className="font-mono text-[11px] text-background/70">5 Halaman</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {NAV_ITEMS.map((item) => {
                      const aktif = pathname === item.to
                      return (
                        <button
                          key={item.to}
                          type="button"
                          onClick={() => handleNav(item.to)}
                          className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left text-[14px] font-bold transition-transform active:translate-x-0.5 active:translate-y-0.5 ${
                            aktif
                              ? 'border-teks bg-accent text-teks shadow-[2px_2px_0_0_#18181b]'
                              : 'border-background/20 bg-primary-hover text-background hover:border-accent hover:bg-primary'
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className="font-mono text-[12px] opacity-80">{item.tag}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-3 border-t border-background/20 pt-3">
                    <button
                      type="button"
                      onClick={() => handleNav(sudah ? '/belajar' : '/mulai')}
                      className="nb-btn nb-btn-accent w-full"
                    >
                      {sudah ? 'Buka Peta Belajar' : 'Mulai Latihan Gratis'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Footer Neo-Brutalist */}
      <footer className="mt-16 border-t-2 border-primary bg-secondary">
        <div className="mx-auto max-w-[1120px] px-5 py-12">
          <div className="nb-card grid gap-8 p-6 sm:p-8 md:grid-cols-[1.2fr_1fr_1fr]">
            <div>
              <img src="/assets/Logo.png" alt="INKARIER" className="h-12 w-auto" draggable={false} />
              <p className="mt-3 max-w-[38ch] text-[14px] text-muted">
                Platform latihan kesiapan kerja dan simulasi wawancara berbasis bukti STAR untuk siswa SMK, mahasiswa tingkat akhir, dan pencari kerja pertama.
              </p>
              <p className="mt-3 font-mono text-[12px] text-muted">
                Aksesibilitas WCAG 2.2 AA • Umpan balik berbasis transkrip
              </p>
            </div>

            <div>
              <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-muted">Halaman Publik</p>
              <ul className="mt-3 space-y-2 text-[14px] font-bold">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => {
                        sfx.klik()
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      className="inline-flex items-center gap-2 hover:text-accent-dark hover:underline"
                    >
                      <span className="font-mono text-[12px] text-muted">{item.tag}</span>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-muted">Siap Mencoba?</p>
                <p className="mt-2 text-[14px] text-muted">
                  Pilih jalur kariermu dan selesaikan 1 unit latihan dalam 5 menit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleNav(sudah ? '/belajar' : '/mulai')}
                className="nb-btn nb-btn-primary w-full"
              >
                {sudah ? 'Lanjutkan Latihan' : 'Mulai Latihan Sekarang'}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 text-[12px] text-muted sm:flex-row sm:items-center">
            <span>INKARIER (Jejak Karier) • Desain selaras dengan spesifikasi aksesibilitas &amp; anti-slop.</span>
            <span className="font-mono">Data progres tersimpan lokal di browser</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
