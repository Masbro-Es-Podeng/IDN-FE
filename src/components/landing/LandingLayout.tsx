import { useRef, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { sfx } from '../../lib/efek'
import { useLewatHero } from '../../lib/gulir'
import { useMunculSaatGulir } from '../../lib/muncul'
import { IconArrowRight } from '../ui/Icons'
import { NavLinks } from './NavLinks'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda' },
  { to: '/fitur', label: 'Fitur' },
  { to: '/jalur-karier', label: 'Contoh Posisi' },
  { to: '/panduan-star', label: 'Panduan STAR' },
  { to: '/tentang', label: 'Tentang' },
] as const

/** `kaki` mengganti footer bawaan; `null` berarti halaman membawa footernya sendiri. */
export function LandingLayout({ children, kaki }: { children: ReactNode; kaki?: ReactNode }) {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const { status } = useAuth()
  const sudah = status === 'masuk'
  const lewatHero = useLewatHero(pathname)
  const utamaRef = useRef<HTMLElement>(null)
  useMunculSaatGulir(utamaRef)

  const handleNav = (to: string) => {
    sfx.klik()
    nav(to)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-text">
      <a href="#public-main" className="skip-link">
        Langsung ke konten utama
      </a>

      <NavLinks tampil={lewatHero} halaman={NAV_ITEMS} />

      <main
        ref={utamaRef}
        id="public-main"
        className={`min-w-0 flex-1 ${pathname === '/' ? '' : 'animate-fade-enter pt-16 md:pt-[72px]'}`}
      >
        {children}
      </main>

      {kaki !== undefined ? (
        kaki
      ) : (
        <footer className="mt-16 bg-surface-sunken xl:mt-24">
          <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 xl:px-8">
            <div className="grid gap-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <div className="space-y-3">
                <img src="/assets/Logo.png" alt="InCarrier" className="h-10 w-auto" draggable={false} />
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

            {/* <div className="type-caption mt-12 flex flex-col gap-2 text-text-muted sm:flex-row sm:items-center sm:justify-between">
              <span>InCarrier · Latihan wawancara berbasis bukti transkrip, bukan alat seleksi kerja.</span>
              <span>WCAG 2.2 AA · Data akun tersimpan di server backend</span>
            </div> */}
          </div>
        </footer>
      )}
    </div>
  )
}
