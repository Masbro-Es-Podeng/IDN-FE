import { useLayoutEffect, type RefObject } from 'react'

/**
 * Memunculkan elemen `[data-muncul]` satu kali saat digulir ke layar (tanpa library tambahan).
 * - Hanya elemen di bawah layar yang disembunyikan, jadi layar pertama tidak pernah berkedip.
 * - `data-urut="1|2"` memberi jeda berurutan, `data-jenis="gambar"` memilih gerakan ilustrasi.
 * - Tanpa IntersectionObserver atau saat gerak dikurangi, semua konten langsung tampil.
 */
export function useMunculSaatGulir(akar: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = akar.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (
      document.documentElement.dataset.kurangiGerak === 'true' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    ) {
      return
    }

    const target = Array.from(el.querySelectorAll<HTMLElement>('[data-muncul]')).filter(
      (x) => x.getBoundingClientRect().top > window.innerHeight,
    )
    const tampilkan = (x: HTMLElement) => {
      x.dataset.muncul = 'tampil'
      pengamat.unobserve(x)
    }
    const cek = (entri: IntersectionObserverEntry[]) => {
      for (const e of entri) {
        // top < 0: terlewati oleh lompatan scroll, tampilkan saja.
        if (e.isIntersecting || e.boundingClientRect.top < 0) tampilkan(e.target as HTMLElement)
      }
    }
    const pengamat = new IntersectionObserver(cek, { rootMargin: '0px 0px -8% 0px' })

    for (const x of target) {
      x.dataset.muncul = 'tunggu'
      pengamat.observe(x)
    }
    const fokus = (e: FocusEvent) => {
      const x = (e.target as HTMLElement).closest<HTMLElement>('[data-muncul="tunggu"]')
      if (x) tampilkan(x)
    }
    el.addEventListener('focusin', fokus)

    return () => {
      pengamat.disconnect()
      el.removeEventListener('focusin', fokus)
      for (const x of target) x.dataset.muncul = ''
    }
  }, [akar])
}
