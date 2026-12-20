import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, requestRaw } from '../lib/api'
import type { Me } from '../lib/tipeApi'
import { useGame } from '../store/useGame'

type StatusAuth = 'memuat' | 'masuk' | 'tamu' | 'error'

type NilaiAuth = {
  status: StatusAuth
  me: Me | null
  /** Error saat memuat sesi (mis. server mati), bukan 401. */
  errorMuat: ApiError | null
  muatUlang: () => Promise<Me | null>
  masuk: (email: string, password: string) => Promise<Me | null>
  masukGoogle: (callbackPath?: string) => Promise<void>
  daftar: (nama: string, email: string, password: string) => Promise<Me | null>
  keluar: () => Promise<void>
}

const AuthContext = createContext<NilaiAuth | null>(null)

/** Hapus state/cache pribadi di browser (wajib saat logout, perangkat bersama). */
function bersihkanDataLokal() {
  useGame.getState().reset()
  localStorage.removeItem('inkarier-v1')
  localStorage.removeItem('inkarier-riasec-draft')
  sessionStorage.clear()
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<StatusAuth>('memuat')
  const [me, setMe] = useState<Me | null>(null)
  const [errorMuat, setErrorMuat] = useState<ApiError | null>(null)

  const muatUlang = useCallback(async () => {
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

  const masuk = useCallback(
    async (email: string, password: string) => {
      await requestRaw('POST', '/api/auth/sign-in/email', { body: { email, password } })
      return muatUlang()
    },
    [muatUlang],
  )

  const masukGoogle = useCallback(async (callbackPath = '/beranda') => {
    const origin = window.location.origin
    const safePath = callbackPath.startsWith('/') && !callbackPath.startsWith('//') ? callbackPath : '/beranda'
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

  const daftar = useCallback(
    async (nama: string, email: string, password: string) => {
      bersihkanDataLokal()
      await requestRaw('POST', '/api/auth/sign-up/email', { body: { name: nama, email, password } })
      return muatUlang()
    },
    [muatUlang],
  )

  const keluar = useCallback(async () => {
    try {
      await requestRaw('POST', '/api/auth/sign-out', { body: {} })
    } finally {
      bersihkanDataLokal()
      setMe(null)
      setStatus('tamu')
    }
  }, [])

  const nilai = useMemo(() => ({ status, me, errorMuat, muatUlang, masuk, masukGoogle, daftar, keluar }), [status, me, errorMuat, muatUlang, masuk, masukGoogle, daftar, keluar])
  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}
