import { Link, useNavigate } from 'react-router-dom'
import { sfx } from '../../../lib/efek'
import { IconArrowRight } from '../../ui/Icons'

const HALAMAN = [
  { ke: '/fitur', label: 'Fitur' },
  { ke: '/jalur-karier', label: 'Contoh Posisi' },
  { ke: '/panduan-star', label: 'Panduan STAR' },
  { ke: '/tentang', label: 'Tentang & FAQ' },
] as const

/** Ajakan terakhir sekaligus footer khusus landing. */
export function Penutup({ sudah }: { sudah: boolean }) {
  const nav = useNavigate()

  return (
    <footer role="contentinfo" className="lp-kaki surface-inverse">
      <div className="lp-kaki-kolom">
        <div className="space-y-6">
          <p className="lp-teks max-w-[34ch]">
            Tentukan posisi yang kamu tuju, berlatih dengan tenang, dan periksa umpan balik berbasis bukti dari jawabanmu sendiri.
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.klik()
              nav(sudah ? '/latihan' : '/login')
            }}
            className="btn btn-inverse-primary btn-lg"
          >
            Mulai latihan
            <IconArrowRight size={18} />
          </button>
        </div>

        <nav aria-label="Halaman lain">
          <ul className="lp-teks">
            {HALAMAN.map((h) => (
              <li key={h.ke}>
                <Link to={h.ke} onClick={() => sfx.klik()} className="inline-flex min-h-[44px] items-center">
                  {h.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:text-right">
          <button
            type="button"
            onClick={() => {
              sfx.klik()
              window.scrollTo({ top: 0, behavior: 'instant' })
            }}
            className="lp-teks min-h-[44px] cursor-pointer font-semibold text-accent hover:underline hover:underline-offset-4"
          >
            Kembali ke atas
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <h2 className="lp-besar lp-kaki-raksasa" aria-label="Siap wawancara?">
          <span aria-hidden="true">Siap</span>
          <span aria-hidden="true">Wawancara?</span>
        </h2>
        <div className="lp-kecil flex flex-col gap-1 text-text-inverse-muted sm:flex-row sm:justify-between">
          <span>INKARIER · Latihan wawancara berbasis bukti transkrip, bukan alat seleksi kerja.</span>
          <span>WCAG 2.2 AA · Data akun tersimpan di server backend</span>
        </div>
      </div>
    </footer>
  )
}
