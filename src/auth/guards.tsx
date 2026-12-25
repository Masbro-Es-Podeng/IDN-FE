import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Maskot } from '../components/Maskot'
import { Tombol } from '../components/ui'
import { pesanError } from '../lib/api'
import { RUTE_LANGKAH } from '../lib/rute'
import { useAuth } from './AuthProvider'
import { safeReturnPath } from './returnPath'

function LayarTengah({ children }: { children: ReactNode }) {
  return <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">{children}</div>
}

function LayarMemuat({ pesan = 'Memeriksa sesi akun…' }: { pesan?: string }) {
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

/** AuthenticatedOnly: halaman aplikasi wajib login. Error sesi tidak dianggap guest. */
export function WajibMasuk({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const lokasi = useLocation()
  if (status === 'memuat') return <LayarMemuat />
  if (status === 'error') return <LayarErrorSesi />
  if (status === 'tamu') {
    const dari = safeReturnPath(lokasi.pathname + lokasi.search, '/beranda')
    return <Navigate to="/login" replace state={{ dari }} />
  }
  return children
}

/** OnboardingCompleteOnly: halaman inti hanya terbuka bila onboarding sudah selesai. */
export function WajibAlurSelesai({ children }: { children: ReactNode }) {
  const { me } = useAuth()
  if (!me || !me.routing.onboarding_done || me.routing.next_step !== 'dashboard') {
    return <Navigate to={RUTE_LANGKAH[me?.routing.next_step ?? 'onboarding'] ?? '/onboarding'} replace />
  }
  return children
}

/** OnboardingOnly: hanya untuk pengguna terautentikasi yang belum menyelesaikan onboarding. */
export function HanyaOnboarding({ children }: { children: ReactNode }) {
  const { status, me } = useAuth()
  if (status === 'memuat') return <LayarMemuat />
  if (status === 'error') return <LayarErrorSesi />
  if (status === 'tamu') return <Navigate to="/login" replace />
  if (me && (me.routing.onboarding_done || me.routing.next_step !== 'onboarding')) {
    return <Navigate to={RUTE_LANGKAH[me.routing.next_step] ?? '/beranda'} replace />
  }
  return children
}

/** GuestOnly: hanya untuk tamu; error sesi menampilkan pemulihan, bukan form login. */
export function HanyaTamu({ children }: { children: ReactNode }) {
  const { status, me } = useAuth()
  if (status === 'memuat') return <LayarMemuat />
  if (status === 'error') return <LayarErrorSesi />
  if (status === 'masuk' && me) {
    return <Navigate to={RUTE_LANGKAH[me.routing.next_step] ?? '/beranda'} replace />
  }
  return children
}
