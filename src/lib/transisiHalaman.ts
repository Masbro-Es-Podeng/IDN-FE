import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigationType, type Location } from 'react-router-dom'

type TransisiTampilan = { ready: Promise<unknown>; finished: Promise<unknown> }
type DokumenTransisi = Document & {
  startViewTransition?: (ubah: () => Promise<void> | void) => TransisiTampilan
}

const RUTE_APLIKASI = /^\/(beranda|target|belajar|latihan|laporan|progres|pengaturan|privasi)(\/|$)/
const RUANG_FOKUS = /^\/latihan\/sesi\//

function diAplikasi(p: string) {
  return RUTE_APLIKASI.test(p) && !RUANG_FOKUS.test(p)
}

function bisaTransisi() {
  return (
    typeof (document as DokumenTransisi).startViewTransition === 'function' &&
    document.documentElement.dataset.kurangiGerak !== 'true' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  )
}

/** Menunggu chunk halaman selesai dimuat, paling lama 400 ms supaya layar tidak terasa macet. */
async function halamanSiap() {
  const batas = performance.now() + 400
  while (document.querySelector('[data-memuat-halaman]') && performance.now() < batas) {
    await new Promise((r) => setTimeout(r, 16))
  }
}

function gulirKe(y: number) {
  if (window.scrollY !== y) window.scrollTo({ top: y, behavior: 'instant' })
}

/**
 * Lokasi yang dipakai <Routes>. Saat path berubah, halaman lama dan baru dijembatani
 * View Transitions API; browser tanpa dukungan langsung berpindah seperti biasa.
 * - antar halaman aplikasi: hanya isi yang berganti, sidebar dan bar bawah tetap diam
 * - selain itu: halaman baru naik seperti lembar kertas, tombol Back menurunkannya lagi
 */
export function useLokasiTransisi(): Location {
  const lokasi = useLocation()
  const jenis = useNavigationType()
  const [tampil, setTampil] = useState(lokasi)
  const posisiRef = useRef(new Map<string, number>())
  const kunciRef = useRef(lokasi.key)
  const terbaruRef = useRef(lokasi)
  const urutanRef = useRef(0)

  // Posisi scroll dipulihkan sendiri agar halaman lama tidak melompat sebelum transisi.
  useLayoutEffect(() => {
    if (!('scrollRestoration' in history)) return
    const semula = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const catat = () => posisiRef.current.set(kunciRef.current, window.scrollY)
    const lepas = () => {
      history.scrollRestoration = 'auto'
    }
    window.addEventListener('scroll', catat, { passive: true })
    window.addEventListener('pagehide', lepas)
    return () => {
      history.scrollRestoration = semula
      window.removeEventListener('scroll', catat)
      window.removeEventListener('pagehide', lepas)
    }
  }, [])

  useLayoutEffect(() => {
    terbaruRef.current = lokasi
    if (lokasi === tampil) return
    const mundur = jenis === 'POP'
    const tujuan = mundur ? (posisiRef.current.get(lokasi.key) ?? 0) : 0

    if (lokasi.pathname === tampil.pathname) {
      kunciRef.current = lokasi.key
      setTampil(lokasi)
      return
    }
    if (!bisaTransisi()) {
      kunciRef.current = lokasi.key
      setTampil(lokasi)
      gulirKe(tujuan)
      return
    }

    const html = document.documentElement
    const urutan = ++urutanRef.current
    html.dataset.pernahPindah = 'true'
    html.dataset.transisi =
      diAplikasi(lokasi.pathname) && diAplikasi(tampil.pathname) ? 'aplikasi' : 'halaman'
    html.dataset.arah = mundur ? 'mundur' : 'maju'
    const t = (document as DokumenTransisi).startViewTransition!(async () => {
      // Klik cepat: selalu tampilkan tujuan terakhir, bukan tujuan saat transisi ini dimulai.
      const akhir = terbaruRef.current
      kunciRef.current = akhir.key
      flushSync(() => setTampil(akhir))
      await halamanSiap()
      gulirKe(tujuan)
    })
    t.ready.catch(() => {})
    // Penanda dilepas setelah selesai: view-transition-name membuat lapisan sendiri
    // yang akan menaruh dialog di bawah bar navigasi.
    const beres = () => {
      if (urutan !== urutanRef.current) return
      delete html.dataset.transisi
      delete html.dataset.arah
    }
    t.finished.then(beres, beres)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lokasi])

  // Tanpa dukungan transisi, jangan menunda satu render pun.
  return lokasi.pathname === tampil.pathname || !bisaTransisi() ? lokasi : tampil
}
