import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, requestRaw, setOnboardingRequiredHandler } from '../lib/api'
import type { Me, Routing } from '../lib/tipeApi'
import { safeReturnPath } from './returnPath'

type StatusAuth = 'memuat' | 'masuk' | 'tamu' | 'error'

type NilaiAuth = {
  status: StatusAuth
  me: Me | null
  /** Error saat memuat sesi (mis. server mati), bukan 401. */
  errorMuat: ApiError | null
  muatUlang: () => Promise<Me | null>
  masukGoogle: (callbackPath?: string) => Promise<void>
  keluar: () => Promise<void>
}

const AuthContext = createContext<NilaiAuth | null>(null)

/** Hapus state/cache pribadi di browser (wajib saat logout, perangkat bersama). */
function bersihkanDataLokal() {
  localStorage.removeItem('inkarier-v1')
  localStorage.removeItem('inkarier-riasec-draft')
  sessionStorage.clear()
}

/** Penanda (bukan token): logout diminta, tetapi server belum mengonfirmasi sesi dicabut. */
const KUNCI_LOGOUT_TERTUNDA = 'inkarier-logout-tertunda'

/** Cabut sesi di server; penanda baru dihapus setelah server mengonfirmasi. */
async function cabutSesi() {
  localStorage.setItem(KUNCI_LOGOUT_TERTUNDA, '1')
  await requestRaw('POST', '/api/auth/sign-out', { body: {} })
  localStorage.removeItem(KUNCI_LOGOUT_TERTUNDA)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<StatusAuth>('memuat')
  const [me, setMe] = useState<Me | null>(null)
  const [errorMuat, setErrorMuat] = useState<ApiError | null>(null)

  const muatUlang = useCallback(async () => {
    // Logout sebelumnya gagal di server: cookie mungkin masih hidup, jadi jangan masuk lagi lewat /me.
    if (localStorage.getItem(KUNCI_LOGOUT_TERTUNDA)) {
      await cabutSesi().catch(() => {})
      setMe(null)
      setStatus('tamu')
      setErrorMuat(null)
      return null
    }
    try {
      const data = await api.get<Me>('/api/v1/me')
      setMe(data)
      setStatus('masuk')
      setErrorMuat(null)
      return data
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setMe(null)
        setStatus('tamu')
        setErrorMuat(null)
        return null
      }
      setErrorMuat(e instanceof ApiError ? e : new ApiError({ status: 0, code: 'UNKNOWN', message: String(e) }))
      setStatus('error')
      return null
    }
  }, [])

  useEffect(() => {
    void muatUlang()
  }, [muatUlang])

  useEffect(() => {
    setOnboardingRequiredHandler((err) => {
      const routingDetail = (err.details as { routing?: Partial<Routing> } | undefined)?.routing
      setMe((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          routing: {
            ...prev.routing,
            ...(routingDetail ?? {}),
            onboarding_done: false,
            next_step: 'onboarding',
          },
        }
      })
    })
    return () => setOnboardingRequiredHandler(null)
  }, [])

  const masukGoogle = useCallback(async (callbackPath = '/beranda') => {
    // Sesi lama harus tuntas dicabut dulu; bila gagal, error tampil di halaman login.
    if (localStorage.getItem(KUNCI_LOGOUT_TERTUNDA)) await cabutSesi()
    const origin = window.location.origin
    const safePath = safeReturnPath(callbackPath, '/beranda')
    const res = await requestRaw<{ url?: string; redirect?: boolean }>('POST', '/api/auth/sign-in/social', {
      body: {
        provider: 'google',
        callbackURL: `${origin}${safePath}`,
        newUserCallbackURL: `${origin}/onboarding`,
        errorCallbackURL: `${origin}/login`,
      },
    })
    if (!res?.url) {
      throw new ApiError({
        status: 500,
        code: 'OAUTH_URL_MISSING',
        message: 'Server tidak mengembalikan URL login Google.',
      })
    }
    window.location.assign(res.url)
  }, [])

  const keluar = useCallback(async () => {
    try {
      await cabutSesi()
    } catch {
      // Penanda tetap tersimpan; pencabutan diulang saat halaman dimuat atau sebelum login berikutnya.
    } finally {
      bersihkanDataLokal()
      setMe(null)
      setStatus('tamu')
      setErrorMuat(null)
    }
  }, [])

  const nilai = useMemo(
    () => ({ status, me, errorMuat, muatUlang, masukGoogle, keluar }),
    [status, me, errorMuat, muatUlang, masukGoogle, keluar],
  )
  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}
