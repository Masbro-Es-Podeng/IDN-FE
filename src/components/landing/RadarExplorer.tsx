import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { RADAR_NODES } from '../../data/landingData'
import { sfx } from '../../lib/efek'

export function RadarExplorer() {
  const [aktifId, setAktifId] = useState<string>(RADAR_NODES[0].id)
  const node = RADAR_NODES.find((n) => n.id === aktifId) ?? RADAR_NODES[0]

  return (
    <div className="nb-card-lg grid overflow-hidden bg-surface md:grid-cols-[1fr_1.05fr]">
      {/* Peta Radar Melingkar ala layar kanan video, dengan palet Primary + Background + Accent */}
      <div className="relative flex flex-col items-center justify-center border-b-2 border-primary bg-primary p-6 text-background md:border-r-2 md:border-b-0 sm:p-8">
        <div className="mb-4 flex w-full items-center justify-between">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent-soft">
            PETA DIMENSI EVALUASI
          </span>
          <span className="rounded-full border border-background/30 px-2.5 py-0.5 font-mono text-[11px] text-background/80">
            Klik pin dimensi
          </span>
        </div>

        <div className="relative aspect-square w-full max-w-[300px]">
          {/* Latar Lingkaran Radar SVG */}
          <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
            <circle cx="100" cy="100" r="94" fill="#272d38" stroke="#f7f6f2" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="100" cy="100" r="68" fill="none" stroke="#f7f6f2" strokeOpacity="0.3" strokeWidth="1" />
            <circle cx="100" cy="100" r="42" fill="none" stroke="#f7f6f2" strokeOpacity="0.25" strokeWidth="1" />
            <circle cx="100" cy="100" r="16" fill="none" stroke="#db7706" strokeWidth="1.5" />
            <line x1="100" y1="6" x2="100" y2="194" stroke="#f7f6f2" strokeOpacity="0.2" strokeWidth="1" />
            <line x1="6" y1="100" x2="194" y2="100" stroke="#f7f6f2" strokeOpacity="0.2" strokeWidth="1" />
            <line x1="33" y1="33" x2="167" y2="167" stroke="#f7f6f2" strokeOpacity="0.12" strokeWidth="1" />
            <line x1="167" y1="33" x2="33" y2="167" stroke="#f7f6f2" strokeOpacity="0.12" strokeWidth="1" />
          </svg>

          {/* Pin Lokasi Interaktif */}
          {RADAR_NODES.map((item) => {
            const dipilih = item.id === aktifId
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.klik()
                  setAktifId(item.id)
                }}
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                aria-label={`Pilih koordinat ${item.minat}`}
                aria-pressed={dipilih}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl border-2 px-2.5 py-1.5 font-mono text-[12px] font-bold transition-all ${
                  dipilih
                    ? 'z-20 scale-110 border-teks bg-accent text-teks shadow-[3px_3px_0_0_#f7f6f2]'
                    : 'z-10 border-primary bg-surface text-teks shadow-[2px_2px_0_0_#18181b] hover:bg-accent-soft'
                }`}
              >
                {item.kode}
              </button>
            )
          })}
        </div>

        <p className="mt-4 text-center font-mono text-[11px] text-background/70">
          Evaluasi AI berbasis bukti transkrip • Bukan keputusan seleksi HRD
        </p>
      </div>

      {/* Kartu Pop-up Detail Koordinat ala kartu kuning video */}
      <div className="flex flex-col justify-between bg-background p-6 sm:p-8">
        <div>
          <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-muted">
            Detail Dimensi Terpilih
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={node.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
              className="nb-card-accent mt-4 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="nb-pill bg-surface font-mono">{node.kode}</span>
                <span className="font-mono text-[12px] font-bold text-accent-dark">{node.jamFokus}</span>
              </div>

              <h3 className="mt-3 font-display text-[24px] font-bold text-teks">{node.minat}</h3>
              <p className="mt-2 text-[15px] text-teks/90">{node.deskripsi}</p>

              <div className="mt-4 border-t-2 border-primary/20 pt-3">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-teks/75">
                  Elemen yang Dicari:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {node.peranContoh.map((peran) => (
                    <span
                      key={peran}
                      className="rounded-lg border-2 border-primary bg-surface px-2.5 py-1 text-[13px] font-bold text-teks"
                    >
                      {peran}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-xl border-2 border-primary bg-surface p-3">
                <p className="font-mono text-[11px] font-bold uppercase text-accent-dark">Tips Bukti di Transkrip</p>
                <p className="mt-1 text-[13px] font-medium text-teks">{node.buktiKunci}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {RADAR_NODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sfx.klik()
                setAktifId(item.id)
              }}
              className={`cursor-pointer rounded-lg border-2 px-3 py-1.5 text-[12px] font-bold transition-colors ${
                item.id === aktifId
                  ? 'border-primary bg-primary text-background'
                  : 'border-primary bg-surface text-teks hover:bg-secondary'
              }`}
            >
              {item.labelPendek}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
