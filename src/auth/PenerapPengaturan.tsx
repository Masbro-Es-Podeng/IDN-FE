import { useEffect, useState, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { api } from '../lib/api'
import type { Pengaturan } from '../lib/tipeApi'
import { useAuth } from './AuthProvider'

let pendengar: ((p: Pengaturan) => void) | null = null

/** Terapkan preferensi aksesibilitas ke seluruh halaman. */
// eslint-disable-next-line react-refresh/only-export-components
export function terapkanPengaturan(p: Pengaturan) {
  const html = document.documentElement
  html.dataset.ukuran = p.font_size
  html.dataset.kontras = p.contrast_mode
  html.dataset.kurangiGerak = String(p.reduced_motion)
  html.lang = p.locale.slice(0, 2)
  pendengar?.(p)
}

function reset() {
  const html = document.documentElement
  delete html.dataset.ukuran
  delete html.dataset.kontras
  delete html.dataset.kurangiGerak
}

export function PenerapPengaturan({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const [kurangi, setKurangi] = useState(false)

  useEffect(() => {
    pendengar = (p) => setKurangi(p.reduced_motion)
    return () => {
      pendengar = null
    }
  }, [])

  useEffect(() => {
    if (status !== 'masuk') return reset()
    api.get<Pengaturan>('/api/v1/settings').then(terapkanPengaturan).catch(() => {})
  }, [status])

  return <MotionConfig reducedMotion={kurangi ? 'always' : 'user'}>{children}</MotionConfig>
}
