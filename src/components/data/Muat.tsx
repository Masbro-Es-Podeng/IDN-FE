import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { pesanError } from '../../lib/api'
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

export function Memuat({ pesan = 'Memuat…' }: { pesan?: string }) {
  return (
    <div className="muncul-tunda space-y-4 py-6" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-[0.9375rem] text-text-muted">
        <span
          className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-border-control border-t-brand"
          aria-hidden="true"
        />
        <span>{pesan}</span>
      </div>
      <div className="card kerangka space-y-3 p-5" aria-hidden="true">
        <div className="h-5 w-48 rounded-[8px] bg-surface-sunken" />
        <div className="h-4 w-full rounded-[8px] bg-surface-sunken" />
        <div className="h-4 w-3/4 rounded-[8px] bg-surface-sunken" />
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

export function JudulHalaman({
  judul,
  sub,
  aksi,
}: {
  judul: string
  sub?: ReactNode
  aksi?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1">
        <h1 className="type-h1 text-text">{judul}</h1>
        {sub && <p className="type-body max-w-[65ch] text-text-muted">{sub}</p>}
      </div>
      {aksi && <div className="shrink-0">{aksi}</div>}
    </header>
  )
}

export const kelasInput = 'field-control'
