import { useEffect, useState, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { api } from '../lib/api'
import { isSupportedUiLocale, LocaleProvider, useLocale } from '../lib/i18n'
import type { Pengaturan } from '../lib/tipeApi'
import { useAuth } from './AuthProvider'

let pendengar: ((p: Pengaturan) => void) | null = null

/** Terapkan preferensi aksesibilitas & ui_locale ke seluruh halaman. */
// eslint-disable-next-line react-refresh/only-export-components
export function terapkanPengaturan(p: Pengaturan) {
  const html = document.documentElement
  html.dataset.ukuran = p.font_size
  html.dataset.kontras = p.contrast_mode
  html.dataset.kurangiGerak = String(p.reduced_motion)
  if (isSupportedUiLocale(p.locale)) {
    html.lang = p.locale.slice(0, 2)
  }
  pendengar?.(p)
}

function reset() {
  const html = document.documentElement
  delete html.dataset.ukuran
  delete html.dataset.kontras
  delete html.dataset.kurangiGerak
}

function SinkronPengaturan({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const { setLocale } = useLocale()
  const [kurangi, setKurangi] = useState(false)

  useEffect(() => {
    pendengar = (p) => {
      setKurangi(p.reduced_motion)
      if (isSupportedUiLocale(p.locale)) {
        setLocale(p.locale)
      }
    }
    return () => {
      pendengar = null
    }
  }, [setLocale])

  useEffect(() => {
    if (status !== 'masuk') return reset()
    api.get<Pengaturan>('/api/v1/settings').then(terapkanPengaturan).catch(() => {})
  }, [status])

  return <MotionConfig reducedMotion={kurangi ? 'always' : 'user'}>{children}</MotionConfig>
}

export function PenerapPengaturan({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <SinkronPengaturan>{children}</SinkronPengaturan>
    </LocaleProvider>
  )
}
