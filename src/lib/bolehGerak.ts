import { useSyncExternalStore } from 'react'

const KUERI = '(prefers-reduced-motion: reduce)'

function boleh() {
  return (
    typeof window.matchMedia === 'function' &&
    typeof IntersectionObserver === 'function' &&
    document.documentElement.dataset.kurangiGerak !== 'true' &&
    !window.matchMedia(KUERI).matches
  )
}

function langgani(kabari: () => void) {
  const mq = window.matchMedia?.(KUERI)
  mq?.addEventListener?.('change', kabari)
  const mo = new MutationObserver(kabari)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-kurangi-gerak'] })
  return () => {
    mq?.removeEventListener?.('change', kabari)
    mo.disconnect()
  }
}

/** Mengikuti setelan sistem dan pilihan "Kurangi animasi" di akun, termasuk saat berubah di tengah jalan. */
export function useBolehGerak() {
  return useSyncExternalStore(langgani, boleh)
}
