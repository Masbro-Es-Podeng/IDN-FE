import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { TRACKS_LANDING } from '../../data/landingData'
import { sfx } from '../../lib/efek'

export function TrackCarousel() {
  const [idx, setIdx] = useState(0)
  const track = TRACKS_LANDING[idx]

  const prev = () => {
    sfx.klik()
    setIdx((i) => (i === 0 ? TRACKS_LANDING.length - 1 : i - 1))
  }
  const next = () => {
    sfx.klik()
    setIdx((i) => (i === TRACKS_LANDING.length - 1 ? 0 : i + 1))
  }

  return (
    <div className="nb-card-lg overflow-hidden bg-surface">
      <div className="grid md:grid-cols-[1fr_1.15fr]">
        {/* Kartu Visual Track ala layar kiri video */}
        <div className="flex flex-col justify-between border-b-2 border-primary bg-accent-soft p-6 md:border-r-2 md:border-b-0 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[12px] font-bold text-teks">{track.kode}</span>
            <span className="font-mono text-[12px] font-bold text-accent-dark">+{track.xpPerUnit} XP / Unit</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={track.id}
              initial={{ opacity: 0, x: 18, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -18, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="my-6 flex flex-col items-center text-center"
            >
              <div className="nb-card flex h-36 w-36 items-center justify-center bg-surface p-5">
                <img src={track.ikon} alt={track.judul} className="h-24 w-24 object-contain" draggable={false} />
              </div>
              <span className="nb-card mt-4 inline-block -rotate-1 bg-accent px-4 py-1.5 font-display text-[18px] font-bold text-teks">
                {track.judul}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Navigasi Panah & Indikator Dot ala video */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Jalur karier sebelumnya"
              className="nb-btn nb-btn-secondary h-11 w-12 px-0 font-mono text-[18px]"
            >
              ←
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Pilih jalur karier">
              {TRACKS_LANDING.map((item, i) => {
                const aktif = i === idx
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={aktif}
                    aria-label={item.judul}
                    onClick={() => {
                      sfx.klik()
                      setIdx(i)
                    }}
                    className={`h-3 cursor-pointer rounded-full border-2 border-primary transition-all ${
                      aktif ? 'w-8 bg-primary' : 'w-3 bg-surface hover:bg-secondary'
                    }`}
                  />
                )
              })}
            </div>

            <button
              type="button"
              onClick={next}
              aria-label="Jalur karier berikutnya"
              className="nb-btn nb-btn-secondary h-11 w-12 px-0 font-mono text-[18px]"
            >
              →
            </button>
          </div>
        </div>

        {/* Detail Jalur Aktif */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-accent-dark">
                Katalog Jalur Latihan
              </p>
              <h3 className="mt-2 font-display text-[26px] font-bold sm:text-[32px]">{track.tagline}</h3>
              <p className="mt-3 text-[15px] text-muted sm:text-[16px]">{track.ringkasan}</p>

              <div className="mt-5">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">Kompetensi Inti</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {track.kompetensi.map((komp) => (
                    <span key={komp} className="nb-pill bg-secondary">
                      {komp}
                    </span>
                  ))}
                </div>
              </div>

              <div className="nb-card-secondary mt-5 p-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent-dark">
                  Contoh Pertanyaan Rina
                </p>
                <p className="mt-1 text-[14px] font-semibold text-teks">“{track.contohPertanyaan}”</p>
                <p className="mt-2 text-[12px] text-muted">
                  <strong className="text-teks">Fokus Bukti:</strong> {track.fokusStar}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-garis pt-4">
            <Link to="/jalur-karier" onClick={() => sfx.klik()} className="nb-btn nb-btn-secondary">
              Lihat semua jalur
            </Link>
            <Link to="/mulai" onClick={() => sfx.klik()} className="nb-btn nb-btn-primary">
              Latih jalur ini
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
