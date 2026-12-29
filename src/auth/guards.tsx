import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { RinaAvatar } from '../components/rina/Rina'
import { Tombol } from '../components/ui'
import { pesanError } from '../lib/api'
import { RUTE_LANGKAH } from '../lib/rute'
import { useAuth } from './AuthProvider'
import { safeReturnPath } from './returnPath'

function LayarTengah({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12 text-center">
      {children}
    </div>
  )
}

function LayarMemuat({ pesan = 'Memeriksa sesi akun…' }: { pesan?: string }) {
  return (
    <LayarTengah>
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-border-control border-t-brand"
          aria-hidden="true"
        />
        <p className="type-body text-text-muted" role="status">
          {pesan}
        </p>
      </div>
    </LayarTengah>
  )
}

function LayarErrorSesi() {
  const { errorMuat, muatUlang } = useAuth()
  return (
    <LayarTengah>
      <div className="card w-full max-w-[420px] space-y-4 p-6 text-center">
        <div className="flex justify-center">
          <RinaAvatar size={56} />
        </div>
        <div className="space-y-1.5">
          <h1 className="type-h2 text-text">Tidak bisa memuat akun</h1>
          <p className="type-body text-text-muted">{pesanError(errorMuat)}</p>
        </div>
        <Tombol penuh onClick={() => void muatUlang()}>
          Coba lagi
        </Tombol>
      </div>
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
