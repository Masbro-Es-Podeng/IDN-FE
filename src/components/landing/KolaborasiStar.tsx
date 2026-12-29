import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { IconRefresh } from '../ui/Icons'

const BAGIAN = [
  { kelas: 'sorot-s', unsur: 'Situation', teks: 'Saat menjadi panitia pentas seni sekolah, jumlah pendaftar awal hanya 12 tim' },
  { kelas: 'sorot-t', unsur: 'Task', teks: 'Saya bertugas mengelola publikasi agar target 25 tim tercapai dalam 2' },
  { kelas: 'sorot-a', unsur: 'Action', teks: 'Saya membuat jadwal konten harian dan menghubungi perwakilan tiap kelas' },
  { kelas: 'sorot-r', unsur: 'Result', teks: 'Hasilnya, 28 tim mendaftar sebelum batas waktu berakhir' },
] as const

/** 0 kamu mendekati salah ketik, 1 kamu membetulkan, 2-5 Rina menyorot S-T-A-R, 6 Rina berkomentar, 7 selesai */
const DURASI = [800, 700, 650, 650, 650, 750, 1100] as const
const SELESAI = 7

type Titik = { x: number; y: number }

function Kursor({ nama, titik, tampil, kelas }: { nama: string; titik: Titik; tampil: boolean; kelas: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 left-0 z-10 flex items-start transition-[transform,opacity] duration-[520ms] ease-[var(--ease-enter)] ${
        tampil ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ transform: `translate(${titik.x}px, ${titik.y}px)` }}
    >
      <svg width="20" height="22" viewBox="0 0 20 22" className="shrink-0">
        <path
          d="M3 2.5 17 11l-6.4 1.5L7.4 19z"
          className={kelas === 'rina' ? 'fill-accent' : 'fill-brand'}
          stroke="var(--color-text)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`mt-3 -ml-1 rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold whitespace-nowrap ${
          kelas === 'rina' ? 'bg-accent text-text' : 'bg-brand text-text-inverse'
        }`}
      >
        {nama}
      </span>
    </span>
  )
}

/**
 * Peragaan bergaya kursor kolaborasi: kamu merapikan transkrip, Rina menandai bukti STAR.
 * Ini contoh alur produk, bukan pengguna lain yang sedang online. Teks lengkap selalu ada di DOM.
 */
export function KolaborasiStar() {
  const [langkah, setLangkah] = useState(SELESAI)
  const [kursor, setKursor] = useState<{ kamu: Titik; rina: Titik }>({ kamu: { x: 0, y: 0 }, rina: { x: 0, y: 0 } })
  const kotakRef = useRef<HTMLDivElement>(null)
  const kataRef = useRef<HTMLSpanElement>(null)
  const sorotRef = useRef<(HTMLSpanElement | null)[]>([])

  const ujung = useCallback((el: HTMLElement | null | undefined): Titik | null => {
    const kotak = kotakRef.current?.getBoundingClientRect()
    const baris = el?.getClientRects()
    const akhir = baris?.[baris.length - 1]
    if (!kotak || !akhir) return null
    // Dibatasi agar label nama tidak keluar kotak di layar kecil.
    return { x: Math.min(akhir.right - kotak.left - 6, kotak.width - 78), y: akhir.bottom - kotak.top - 8 }
  }, [])

  const mulai = useCallback(() => {
    const kotak = kotakRef.current
    if (!kotak) return
    setKursor({
      kamu: { x: kotak.clientWidth * 0.2, y: kotak.clientHeight - 24 },
      rina: { x: kotak.clientWidth - 78, y: 0 },
    })
    setLangkah(0)
  }, [])

  // Diputar sekali saat cukup terlihat; bila sudah di layar atau gerak dikurangi, langsung hasil akhir.
  useLayoutEffect(() => {
    const kotak = kotakRef.current
    if (!kotak || typeof IntersectionObserver === 'undefined') return
    if (
      document.documentElement.dataset.kurangiGerak === 'true' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ||
      kotak.getBoundingClientRect().top <= window.innerHeight
    ) {
      return
    }
    setLangkah(-1)
    const pengamat = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        pengamat.disconnect()
        mulai()
      },
      { threshold: 0.6 },
    )
    pengamat.observe(kotak)
    return () => pengamat.disconnect()
  }, [mulai])

  useEffect(() => {
    if (langkah < 0 || langkah >= SELESAI) return
    if (langkah === 0) {
      const t = ujung(kataRef.current)
      if (t) setKursor((k) => ({ ...k, kamu: t }))
    }
    if (langkah >= 2 && langkah <= 5) {
      const t = ujung(sorotRef.current[langkah - 2])
      if (t) setKursor((k) => ({ ...k, rina: t }))
    }
    const id = setTimeout(() => setLangkah(langkah + 1), DURASI[langkah])
    return () => clearTimeout(id)
  }, [langkah, ujung])

  const salahKetik = langkah < 1
  const berjalan = langkah >= 0 && langkah < SELESAI

  return (
    <div className="ganti-isi">
      <div className="mb-2 flex min-h-[44px] items-center justify-between gap-1">
        <p className="type-caption whitespace-nowrap font-semibold text-text-muted">Contoh transkrip jawaban</p>
        <button
          type="button"
          onClick={mulai}
          disabled={langkah !== SELESAI}
          className={`-mr-3 inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-semibold text-text transition-opacity duration-[var(--motion-base)] hover:bg-surface disabled:cursor-default ${
            langkah === SELESAI ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <IconRefresh size={15} />
          Putar ulang
        </button>
      </div>

      <div ref={kotakRef} className="relative">
        <p className="type-body leading-[1.9] text-text">
          “
          {BAGIAN.map((b, i) => (
            <span key={b.unsur}>
              <span
                ref={(el) => {
                  sorotRef.current[i] = el
                }}
                className={`sorot ${b.kelas}`}
                data-nyala={langkah >= i + 2}
              >
                {b.teks}{' '}
                {b.unsur === 'Task' && (
                  <>
                    <span ref={kataRef} className={`whitespace-nowrap ${salahKetik ? 'relative' : ''}`}>
                      <span className={salahKetik ? 'opacity-0' : ''}>minggu</span>
                      {salahKetik && (
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 underline decoration-error decoration-wavy underline-offset-4 ${
                            langkah === 0 ? 'salah-dipilih' : ''
                          }`}
                        >
                          mingu
                        </span>
                      )}
                    </span>{' '}
                  </>
                )}
                <strong>[{b.unsur}]</strong>
              </span>
              {i < BAGIAN.length - 1 ? '. ' : '.”'}
            </span>
          ))}
        </p>

        {/* Komentar selalu memesan tempat, jadi isi halaman tidak bergeser saat muncul. */}
        <p
          className={`mt-4 inline-flex items-start gap-2 rounded-[16px] rounded-tl-[4px] bg-surface px-3.5 py-2.5 text-[0.875rem] text-text transition-[opacity,transform] duration-[var(--motion-slow)] ease-[var(--ease-enter)] ${
            langkah >= 6 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
        >
          <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
          <span>
            <strong>Rina:</strong> hasilnya terukur, dari 12 menjadi 28 tim.
          </span>
        </p>

        <Kursor nama="Kamu" kelas="kamu" titik={kursor.kamu} tampil={berjalan && langkah <= 2} />
        <Kursor nama="Rina" kelas="rina" titik={kursor.rina} tampil={berjalan && langkah >= 1} />
      </div>
    </div>
  )
}
