import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { pesanError } from '../../lib/api'
import { Tombol } from '../ui'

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
    <p className="flex items-center justify-center gap-3 py-10 text-[15px] text-muted" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
      {pesan}
    </p>
  )
}

export function KotakError({ pesan, onUlang }: { pesan: string; onUlang?: () => void }) {
  return (
    <div className="kartu p-6 text-center" role="alert">
      <p className="text-[15px]">{pesan}</p>
      {onUlang && <Tombol className="mt-4" onClick={onUlang}>Coba lagi</Tombol>}
    </div>
  )
}

export function PesanError({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-2.5 text-[14px]">
      {children}
    </p>
  )
}

export function Kosong({ children }: { children: ReactNode }) {
  return <p className="kartu-2 p-5 text-[14px] text-muted">{children}</p>
}

export function JudulHalaman({ judul, sub, aksi }: { judul: string; sub?: ReactNode; aksi?: ReactNode }) {
  return (
    <header className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h1 className="font-display text-[26px] font-bold leading-tight">{judul}</h1>
        {sub && <p className="mt-1 text-[15px] text-muted">{sub}</p>}
      </div>
      {aksi}
    </header>
  )
}

export const kelasInput =
  'w-full min-h-[44px] rounded-xl border border-garis-kuat bg-surface px-3.5 py-2 text-[15px] outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40'
