import { useLayoutEffect, type DependencyList, type RefObject } from 'react'
import { gsap } from 'gsap'
import { useBolehGerak } from '../../lib/bolehGerak'

/**
 * Menjalankan animasi GSAP di dalam `ref`. Tidak berjalan saat reduced motion aktif,
 * dan semua gaya yang ditulis GSAP dikembalikan saat `deps` berganti atau komponen dilepas.
 */
export function useGerakGsap(ref: RefObject<HTMLElement | null>, jalankan: (g: typeof gsap) => void, deps: DependencyList) {
  const boleh = useBolehGerak()
  useLayoutEffect(() => {
    if (!boleh || !ref.current) return
    const ctx = gsap.context(() => jalankan(gsap), ref.current)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boleh, ...deps])
  return boleh
}
