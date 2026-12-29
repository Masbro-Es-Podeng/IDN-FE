import { useEffect, useState } from 'react'

/** true setelah halaman digulir; dipakai header sticky untuk bayangan tipis pengganti garis. */
export function useSudahGulir(ambang = 8) {
  const [sudah, setSudah] = useState(false)
  useEffect(() => {
    const cek = () => setSudah(window.scrollY > ambang)
    cek()
    window.addEventListener('scroll', cek, { passive: true })
    return () => window.removeEventListener('scroll', cek)
  }, [ambang])
  return sudah
}

/** true setelah hero (`[data-hero]`) hampir lewat dari layar; halaman tanpa hero selalu true. */
export function useLewatHero(kunci: string) {
  const [lewat, setLewat] = useState(false)
  useEffect(() => {
    const cek = () => {
      const hero = document.querySelector('[data-hero]')
      setLewat(!hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.35)
    }
    cek()
    window.addEventListener('scroll', cek, { passive: true })
    window.addEventListener('resize', cek)
    return () => {
      window.removeEventListener('scroll', cek)
      window.removeEventListener('resize', cek)
    }
  }, [kunci])
  return lewat
}
