import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { sfx } from '../../lib/efek'
import { IconArrowRight } from '../ui/Icons'

/**
 * Navigasi publik: hanya logo yang tampil; daftar halaman terbuka saat logo ditekan.
 * `tampil` false selama hero masih di layar, sehingga nav ikut hilang dari urutan Tab.
 */
export function NavLinks({
  tampil,
  halaman,
}: {
  tampil: boolean
  halaman: readonly { to: string; label: string }[]
}) {
  const [buka, setBuka] = useState(false)
  const wadahRef = useRef<HTMLDivElement>(null)
  const tombolRef = useRef<HTMLButtonElement>(null)
  const idDaftar = useId()
  const { pathname } = useLocation()
  const { status } = useAuth()
  const sudah = status === 'masuk'
  const terbuka = buka && tampil

  // Kembali ke hero menutup daftar, jadi saat logo muncul lagi keadaannya selalu tertutup.
  const [tampilSebelumnya, setTampilSebelumnya] = useState(tampil)
  if (tampil !== tampilSebelumnya) {
    setTampilSebelumnya(tampil)
    if (!tampil) setBuka(false)
  }

  useEffect(() => {
    if (!terbuka) return
    const diLuar = (e: PointerEvent) => {
      if (!wadahRef.current?.contains(e.target as Node)) setBuka(false)
    }
    const tombol = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setBuka(false)
      tombolRef.current?.focus()
    }
    document.addEventListener('pointerdown', diLuar)
    document.addEventListener('keydown', tombol)
    return () => {
      document.removeEventListener('pointerdown', diLuar)
      document.removeEventListener('keydown', tombol)
    }
  }, [terbuka])

  const pilih = () => {
    sfx.klik()
    setBuka(false)
  }

  return (
    <header
      data-nav={tampil ? 'tampil' : 'sembunyi'}
      className={`pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 transition-[opacity,transform,visibility] duration-[var(--motion-slow)] ease-[var(--ease-enter)] md:top-4 ${
        tampil ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'
      }`}
    >
      <div
        ref={wadahRef}
        className="flex flex-col items-center xl:flex-row"
      >
        <button
          ref={tombolRef}
          type="button"
          aria-expanded={terbuka}
          aria-controls={idDaftar}
          aria-label={terbuka ? 'Tutup menu halaman InCarrier' : 'Buka menu halaman InCarrier'}
          onClick={() => {
            sfx.klik()
            setBuka(!terbuka)
          }}
          className="pointer-events-auto flex min-h-[44px] shrink-0 cursor-pointer items-center rounded-[6px] transition-transform duration-[var(--motion-fast)] hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-background"
        >
          <img src="/assets/Logo.png" alt="" width={887} height={233} className="h-10 w-auto" draggable={false} />
        </button>

        {/* Baris/kolom grid 0fr -> 1fr: buka dan tutup sama-sama beranimasi tanpa mengukur tinggi. */}
        <nav
          id={idDaftar}
          inert={!terbuka}
          aria-hidden={!terbuka}
          aria-label="Navigasi publik"
          className={`grid transition-[grid-template-rows,grid-template-columns,opacity,visibility] duration-[var(--motion-slow)] ease-[var(--ease-enter)] xl:grid-rows-[1fr] ${
            terbuka
              ? 'pointer-events-auto visible grid-rows-[1fr] opacity-100 xl:grid-cols-[1fr]'
              : 'invisible grid-rows-[0fr] opacity-0 xl:grid-cols-[0fr]'
          }`}
        >
          <div className="min-h-0 min-w-0 overflow-hidden">
            {/* Lebar isi tetap agar teks tidak melipat ulang selama animasi. */}
            <div className="flex w-[min(344px,calc(100vw-24px))] flex-col gap-2 p-2.5 xl:w-max xl:flex-row xl:items-center xl:gap-3 xl:pl-3">
              {/* Hanya daftar halaman yang berlatar putih; logo dan tombol berdiri sendiri. */}
              <div className="flex flex-col gap-1 rounded-[22px] bg-surface p-1.5 shadow-[var(--shadow-raised)] xl:flex-row xl:rounded-full">
                {halaman.map((item) => {
                  const aktif = pathname === item.to
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      aria-current={aktif ? 'page' : undefined}
                      onClick={pilih}
                      className={`flex min-h-[44px] items-center rounded-[16px] px-4 text-[0.9375rem] xl:rounded-full font-medium whitespace-nowrap transition-colors ${
                        aktif ? 'bg-surface-sunken text-text' : 'text-text-muted hover:bg-background hover:text-text'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
              <div className="flex gap-2">
                {/* <Link
                  to={sudah ? '/beranda' : '/login'}
                  onClick={pilih}
                  className="btn btn-secondary flex-1 whitespace-nowrap xl:flex-none"
                >
                  {sudah ? 'Buka aplikasi' : 'Masuk'}
                </Link> */}
                <Link
                  to={sudah ? '/latihan' : '/login'}
                  onClick={pilih}
                  className="btn btn-primary flex-1 whitespace-nowrap ring-2 ring-background xl:flex-none"
                >
                  Mulai latihan
                  <IconArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  )
}
