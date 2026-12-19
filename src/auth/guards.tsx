import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Maskot } from '../components/Maskot'
import { Tombol } from '../components/ui'
import { pesanError } from '../lib/api'
import { RUTE_LANGKAH } from '../lib/rute'
import { useAuth } from './AuthProvider'


function LayarTengah({ children }: { children: ReactNode }) {
  return <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">{children}</div>
}

export function LayarMemuat({ pesan = 'Memeriksa sesi akun…' }: { pesan?: string }) {
  return (
    <LayarTengah>
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
      <p className="text-[15px] text-muted" role="status">{pesan}</p>
    </LayarTengah>
  )
}

function LayarErrorSesi() {
  const { errorMuat, muatUlang } = useAuth()
  return (
    <LayarTengah>
      <Maskot ekspresi="mikir" ukuran={96} />
      <h1 className="font-display text-[22px] font-bold">Tidak bisa memuat akun</h1>
      <p className="max-w-sm text-[15px] text-muted">{pesanError(errorMuat)}</p>
      <Tombol onClick={() => void muatUlang()}>Coba lagi</Tombol>
    </LayarTengah>
  )
}

/** Halaman aplikasi wajib login. Tidak ada guest mode. */
export function WajibMasuk({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const lokasi = useLocation()
  if (status === 'memuat') return <LayarMemuat />
  if (status === 'error') return <LayarErrorSesi />
  if (status === 'tamu') return <Navigate to="/login" replace state={{ dari: lokasi.pathname + lokasi.search }} />
  return children
}

/**
 * Halaman utama aplikasi (beranda, karier, latihan, ...) hanya terbuka bila
 * onboarding → RIASEC → persiapan sudah selesai. Selain itu diarahkan ke langkah berikutnya.
 */
export function WajibAlurSelesai({ children }: { children: ReactNode }) {
  const { me } = useAuth()
  const langkah = me?.routing.next_step
  if (langkah && langkah !== 'dashboard') return <Navigate to={RUTE_LANGKAH[langkah]} replace />
  return children
}

/** Login/register: pengguna yang sudah masuk langsung diarahkan ke langkahnya. */
export function HanyaTamu({ children }: { children: ReactNode }) {
  const { status, me } = useAuth()
  if (status === 'memuat') return <LayarMemuat />
  if (status === 'masuk' && me) return <Navigate to={RUTE_LANGKAH[me.routing.next_step]} replace />
  return children
}

/**
 * Halaman tahap aktivasi butuh tahap sebelumnya selesai (sama dengan requireStage di BE):
 * /asesmen butuh onboarding; /hasil & /persiapan butuh RIASEC.
 */
export function WajibTahap({ tahap, children }: { tahap: 'onboarding' | 'riasec'; children: ReactNode }) {
  const { me } = useAuth()
  const r = me?.routing
  const ok = tahap === 'onboarding' ? r?.onboarding_done : r?.onboarding_done && r?.riasec_done
  if (r && !ok) return <Navigate to={RUTE_LANGKAH[r.next_step]} replace />
  return children
}
