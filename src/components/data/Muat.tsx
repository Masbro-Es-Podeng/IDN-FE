import { useCallback, useEffect, useLayoutEffect, useRef, useState, Fragment, type CSSProperties, type ReactNode } from 'react'
import { pesanError } from '../../lib/api'
import { RinaIntip, type RinaState } from '../rina/Rina'
import { Tombol } from '../ui'
import { IconAlertCircle } from '../ui/Icons'

/** Memuat data dari API dengan state loading/error/muat-ulang yang konsisten. */
// eslint-disable-next-line react-refresh/only-export-components
export function useMuat<T>(ambil: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [memuat, setMemuat] = useState(true)
  const ambilRef = useRef(ambil)
  useLayoutEffect(() => {
    ambilRef.current = ambil
  })

  const muat = useCallback(async () => {
    setMemuat(true)
    setError(null)
    try {
      setData(await ambilRef.current())
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setMemuat(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    void muat()
  }, [muat])

  return { data, setData, error, memuat, muat }
}

/** Balok kerangka; warnanya mengikuti area supaya halaman tidak "berganti baju" saat data tiba. */
function Balok({ className }: { className: string }) {
  return <div className={`kerangka rounded-[14px] bg-surface-sunken ${className}`} />
}

/**
 * Status memuat. `bentuk` meniru susunan halaman aslinya, jadi isi tidak melompat saat data tiba.
 */
export function Memuat({
  pesan = 'Memuat…',
  bentuk = 'umum',
}: {
  pesan?: string
  bentuk?: 'umum' | 'beranda' | 'daftar' | 'dua-kolom' | 'halaman'
}) {
  if (bentuk !== 'umum') {
    return (
      <div className="muncul-tunda" role="status" aria-live="polite">
        <span className="sr-only">{pesan}</span>
        <div aria-hidden="true">
          {bentuk === 'beranda' && (
            <div className="space-y-6">
              <Balok className="h-14 w-64" />
              <div className="grid gap-4 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
                <Balok className="h-[320px] xl:h-[300px]" />
                <Balok className="h-[190px] xl:h-[300px]" />
              </div>
              <Balok className="h-[92px]" />
              <Balok className="h-[240px]" />
            </div>
          )}
          {bentuk === 'daftar' && (
            <div className="space-y-2">
              {[0, 1, 2, 3].map((i) => (
                <Balok key={i} className="h-[88px]" />
              ))}
            </div>
          )}
          {bentuk === 'halaman' && <Balok className="mb-6 h-[132px]" />}
          {(bentuk === 'dua-kolom' || bentuk === 'halaman') && (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
              <Balok className="h-[320px]" />
              <Balok className="h-[220px]" />
            </div>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="muncul-tunda py-6" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-[0.9375rem] text-text-muted">
        <span
          className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-border-control border-t-text"
          aria-hidden="true"
        />
        <span>{pesan}</span>
      </div>
    </div>
  )
}

export function KotakError({ pesan, onUlang }: { pesan: string; onUlang?: () => void }) {
  return (
    <div className="card flex flex-col items-start gap-3 border-error/30 bg-error-bg/40 p-6" role="alert">
      <div className="flex items-start gap-3">
        <IconAlertCircle size={20} className="mt-0.5 text-error" />
        <div className="space-y-1">
          <p className="type-label text-error">Gagal memuat data</p>
          <p className="type-body text-text">{pesan}</p>
        </div>
      </div>
      {onUlang && (
        <Tombol varian="secondary" onClick={onUlang}>
          Coba lagi
        </Tombol>
      )}
    </div>
  )
}

export function PesanError({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-[12px] border border-error/35 bg-error-bg px-4 py-3 text-[0.875rem] text-error"
    >
      <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
      <p className="min-w-0 flex-1 text-text">{children}</p>
    </div>
  )
}

export function Kosong({ children }: { children: ReactNode }) {
  return (
    <div className="card-sunken p-5 text-[0.9375rem] text-text-muted">
      {children}
    </div>
  )
}

/** Judul yang naik kata per kata; pembaca layar menerima kalimat utuh. */
export function JudulNaik({ teks }: { teks: string }) {
  return (
    <>
      <span className="sr-only">{teks}</span>
      <span aria-hidden="true">
        {teks.split(' ').map((k, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            <span className="ap-kata" style={{ '--i': i } as CSSProperties}>
              <span>{k}</span>
            </span>
          </Fragment>
        ))}
      </span>
    </>
  )
}

/** Kepala halaman dashboard. Warnanya datang dari --area yang dipasang AppShell sesuai menu. */
export function JudulHalaman({
  judul,
  sub,
  aksi,
  rina,
}: {
  judul: string
  sub?: ReactNode
  aksi?: ReactNode
  rina?: RinaState
}) {
  return (
    <header className="ap-kepala" data-rina={rina ? 'ya' : undefined}>
      <div className="min-w-0 space-y-2">
        <h1 className="ap-judul text-text">
          <JudulNaik teks={judul} />
        </h1>
        {sub && <p className="type-body max-w-[52ch] text-text">{sub}</p>}
      </div>
      {aksi && <div className="shrink-0">{aksi}</div>}
      {rina && <RinaIntip state={rina} className="ap-kepala-rina" />}
    </header>
  )
}

export const kelasInput = 'field-control'
