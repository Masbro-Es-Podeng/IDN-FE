import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { RinaScene } from '../rina/Rina'
import { useBolehGerak } from '../../lib/bolehGerak'
import { IconArrowRight } from '../ui/Icons'

/** true setelah elemen mendekati layar; langsung true bila browser tidak punya IntersectionObserver. */
// eslint-disable-next-line react-refresh/only-export-components
export function useDekatLayar(ref: RefObject<HTMLElement | null>, jarak = '240px') {
  const [dekat, setDekat] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (dekat || !el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        setDekat(true)
        io.disconnect()
      },
      { rootMargin: jarak },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [dekat, jarak, ref])
  return dekat
}

/** Blok di bawah layar pertama baru muncul saat digulir; yang sudah terlihat tidak pernah disembunyikan. */
export function Tampak({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const gerak = useBolehGerak()
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !gerak || el.getBoundingClientRect().top <= window.innerHeight) return
    el.dataset.muncul = 'tunggu'
    const tampilkan = () => {
      el.dataset.muncul = 'tampil'
      io.disconnect()
      el.removeEventListener('focusin', tampilkan)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e && (e.isIntersecting || e.boundingClientRect.top < 0)) tampilkan()
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    el.addEventListener('focusin', tampilkan)
    return () => {
      io.disconnect()
      el.removeEventListener('focusin', tampilkan)
      el.dataset.muncul = ''
    }
  }, [gerak])
  return (
    <div ref={ref} data-muncul="" className={className}>
      {children}
    </div>
  )
}

/**
 * Angka yang menghitung naik sekali. Nilai akhirnya selalu ada di DOM dan dibaca pembaca layar;
 * hitungan hanya lapisan visual, jadi tidak ada skor sementara yang bisa terbaca sebagai skor asli.
 */
export function AngkaNaik({ nilai, className = '' }: { nilai: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const gerak = useBolehGerak()
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !gerak || nilai <= 0) return
    let raf = 0
    const mulai = performance.now()
    const lama = 650
    el.dataset.hitung = '0'
    const langkah = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - mulai) / lama))
      if (p >= 1) {
        delete el.dataset.hitung
        return
      }
      el.dataset.hitung = String(Math.round(nilai * (1 - (1 - p) ** 3)))
      raf = requestAnimationFrame(langkah)
    }
    raf = requestAnimationFrame(langkah)
    return () => {
      cancelAnimationFrame(raf)
      delete el.dataset.hitung
    }
  }, [nilai, gerak])
  return (
    <span ref={ref} className={`ap-angka-naik ${className}`}>
      {nilai}
    </span>
  )
}

/** Kotak skor yang terisi setinggi nilainya (0–100). Tanpa skor: kotak kosong, bukan nol. */
export function TakaranSkor({ skor }: { skor: number | null }) {
  if (skor === null) {
    return (
      <span className="ap-takaran" data-kosong="" aria-hidden="true">
        –
      </span>
    )
  }
  const n = Math.round(skor)
  return (
    <span className="ap-takaran">
      <span aria-hidden="true" className="ap-takaran-isi" style={{ height: `${Math.max(0, Math.min(100, n))}%` }} />
      <span className="relative">
        <span className="sr-only">Skor AI </span>
        {n}
        <span className="sr-only"> dari 100</span>
      </span>
    </span>
  )
}

/** Baris sesi yang sama dipakai di Beranda, Laporan, dan Progres. */
export function BarisSesi({
  ke,
  judul,
  ket,
  skor,
  aksi,
  tanda,
}: {
  ke: string
  judul: string
  ket: ReactNode
  skor: number | null
  aksi: string
  tanda?: ReactNode
}) {
  return (
    <li>
      <Link to={ke} className="ap-baris">
        <TakaranSkor skor={skor} />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[1.0625rem] leading-snug font-semibold text-text">{judul}</span>
          <span className="type-caption mt-0.5 block text-text-muted">{ket}</span>
          {tanda && <span className="mt-1.5 block">{tanda}</span>}
        </span>
        <span className="ap-baris-aksi">
          <span className="hidden sm:inline">{aksi}</span>
          <IconArrowRight size={18} />
        </span>
      </Link>
    </li>
  )
}

/** Pilihan tersegmentasi; penandanya bergeser ke pilihan baru. */
export function Segmen<T extends string>({
  pilihan,
  nilai,
  onPilih,
  label,
  peran = 'group',
  className = '',
}: {
  pilihan: readonly { id: T; label: string; nonaktif?: boolean }[]
  nilai: T
  onPilih: (id: T) => void
  label: string
  peran?: 'group' | 'tablist'
  className?: string
}) {
  const i = Math.max(0, pilihan.findIndex((p) => p.id === nilai))
  return (
    <div role={peran} aria-label={label} className={`ap-segmen ${className}`}>
      <span
        aria-hidden="true"
        className="ap-segmen-tanda"
        style={{ width: `calc((100% - 8px) / ${pilihan.length})`, transform: `translateX(${i * 100}%)` }}
      />
      {pilihan.map((p) => (
        <button
          key={p.id}
          type="button"
          disabled={p.nonaktif}
          onClick={() => onPilih(p.id)}
          {...(peran === 'tablist'
            ? { role: 'tab', 'aria-selected': p.id === nilai }
            : { 'aria-pressed': p.id === nilai })}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}

const ZONA = 'Asia/Jakarta'

/** Tujuh hari terakhir dari catatan aktivitas nyata; hari tanpa data tampil kosong. */
export function MingguAktif({ hari }: { hari: { date: string; activity_count: number }[] }) {
  const [tujuh] = useState(() =>
    Array.from({ length: 7 }, (_, i) => {
      // Server mencatat hari aktif menurut waktu Jakarta, jadi hari di sini memakai zona yang sama.
      const d = new Date(Date.now() - (6 - i) * 864e5)
      return { kunci: d.toLocaleDateString('en-CA', { timeZone: ZONA }), d }
    }),
  )
  const jumlah = new Map(hari.map((h) => [h.date.slice(0, 10), h.activity_count]))
  return (
    <ol className="ap-minggu" aria-label="Tujuh hari terakhir">
      {tujuh.map(({ kunci, d }, i) => {
        const n = jumlah.get(kunci) ?? 0
        const nama = d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', timeZone: ZONA })
        return (
          <li key={kunci} data-aktif={n > 0 ? 'ya' : undefined} data-hari-ini={i === 6 ? 'ya' : undefined}>
            <span aria-hidden="true">{d.toLocaleDateString('id-ID', { weekday: 'narrow', timeZone: ZONA })}</span>
            <i aria-hidden="true" style={{ animationDelay: `${200 + i * 45}ms` }} />
            <span className="sr-only">
              {nama}: {n > 0 ? `${n} aktivitas` : 'tidak ada aktivitas'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Rina di ruang wawancara; posisinya bergeser tipis mengikuti kursor mouse (tidak di layar sentuh). */
export function PanggungAksi({ children, ...rest }: { children: ReactNode; 'aria-labelledby': string }) {
  const ref = useRef<HTMLElement>(null)
  const geser = (x: number, y: number) => {
    ref.current?.style.setProperty('--px', x.toFixed(2))
    ref.current?.style.setProperty('--py', y.toFixed(2))
  }
  return (
    <section
      ref={ref}
      {...rest}
      className="ap-aksi surface-inverse"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const k = e.currentTarget.getBoundingClientRect()
        geser(((e.clientX - k.left) / k.width) * 2 - 1, ((e.clientY - k.top) / k.height) * 2 - 1)
      }}
      onPointerLeave={() => geser(0, 0)}
    >
      <div className="ap-aksi-gambar" aria-hidden="true">
        <RinaScene id="S-01" />
      </div>
      {children}
    </section>
  )
}
