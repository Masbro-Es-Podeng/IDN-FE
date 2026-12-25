import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { safeReturnPath } from '../../auth/returnPath'
import { Tombol } from '../../components/ui'
import { pesanError } from '../../lib/api'
import { useLocale, type UiLocale } from '../../lib/i18n'

function pesanOAuthError(code: string | null, description: string | null): string | null {
  if (!code) return null
  if (description && description.trim().length > 0) return description
  if (code === 'access_denied') {
    return 'Login Google dibatalkan. Kamu bisa mencoba masuk lagi kapan saja.'
  }
  if (code === 'state_mismatch' || code === 'invalid_state') {
    return 'Sesi autentikasi tidak valid atau kedaluwarsa. Silakan ulangi login dengan Google.'
  }
  if (code === 'account_not_linked') {
    return 'Email ini sudah terdaftar dengan metode lain dan belum terhubung ke Google. Hubungi dukungan untuk bantuan migrasi akun.'
  }
  return 'Login dengan Google gagal atau dibatalkan. Silakan coba lagi.'
}

export function FormAuth() {
  const { masukGoogle } = useAuth()
  const { locale, setLocale, t } = useLocale()
  const lokasi = useLocation()
  const [params, setParams] = useSearchParams()
  const dari = safeReturnPath((lokasi.state as { dari?: string } | null)?.dari, '/beranda')
  const oauthErrorParam = params.get('error')
  const oauthErrorDesc = params.get('error_description')

  const [mengirimGoogle, setMengirimGoogle] = useState(false)
  const [error, setError] = useState<string | null>(() =>
    pesanOAuthError(oauthErrorParam, oauthErrorDesc),
  )

  async function loginGoogle() {
    if (mengirimGoogle) return
    setError(null)
    if (oauthErrorParam) {
      const nextParams = new URLSearchParams(params)
      nextParams.delete('error')
      nextParams.delete('error_description')
      setParams(nextParams, { replace: true })
    }
    setMengirimGoogle(true)
    try {
      await masukGoogle(dari)
    } catch (err) {
      setError(pesanError(err))
      setMengirimGoogle(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="mb-8 flex justify-center" aria-label={t.common.backHome}>
          <img src="/assets/Logo.png" alt="inCarrier" className="h-12 w-auto" draggable={false} />
        </Link>
        <section className="kartu p-6 sm:p-8">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h1 className="font-display text-[26px] font-bold">{t.auth.title}</h1>
            <select
              aria-label={t.auth.uiLangLabel}
              value={locale}
              onChange={(e) => setLocale(e.target.value as UiLocale)}
              className="rounded-lg border border-garis bg-surface px-2 py-1 text-[12px]"
            >
              <option value="id-ID">ID</option>
              <option value="en-US">EN</option>
            </select>
          </div>
          <p className="mt-1 mb-6 text-[15px] text-muted">
            {t.auth.subtitle}
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-3 text-[14px]"
            >
              <p>{error}</p>
            </div>
          )}

          <Tombol
            type="button"
            varian="primary"
            besar
            penuh
            disabled={mengirimGoogle}
            onClick={() => void loginGoogle()}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
              <path fill="#FFFFFF" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#FFFFFF" fillOpacity="0.88" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FFFFFF" fillOpacity="0.76" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#FFFFFF" fillOpacity="0.92" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {mengirimGoogle
              ? t.auth.redirectingGoogle
              : error
                ? t.auth.retryGoogle
                : t.auth.continueGoogle}
          </Tombol>

          <p className="mt-6 text-[13px] leading-relaxed text-muted">
            {t.auth.disclaimerPrefix}{' '}
            <Link to="/tentang" className="font-semibold text-teks underline">
              {t.auth.privacyLink}
            </Link>
            {t.auth.disclaimerSuffix}
          </p>
        </section>
      </div>
    </div>
  )
}
