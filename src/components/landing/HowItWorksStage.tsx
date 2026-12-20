import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LANGKAH_CARA_KERJA } from '../../data/landingData'
import { sfx } from '../../lib/efek'

export function HowItWorksStage() {
  const [step, setStep] = useState(1)
  const aktif = LANGKAH_CARA_KERJA[step - 1]

  return (
    <div className="nb-card-lg overflow-hidden bg-surface">
      <div className="grid md:grid-cols-[1.1fr_1fr]">
        {/* Stage Visual: Kotak Siap Kerja yang terisi bertahap (terinspirasi layar tengah video) */}
        <div className="relative flex min-h-[340px] flex-col items-center justify-between border-b-2 border-primary bg-secondary p-6 md:border-r-2 md:border-b-0">
          <div className="flex w-full items-center justify-between">
            <span className="font-mono text-[12px] font-bold text-teks">Langkah 0{step} / 04</span>
            <span className="font-mono text-[12px] font-bold text-accent-dark">{aktif.badge}</span>
          </div>

          {/* Item yang sedang masuk */}
          <div className="relative my-4 flex h-[170px] w-full max-w-[300px] items-center justify-center">
            {/* Kotak Kemasan Neo-Brutalist */}
            <div className="nb-card absolute bottom-0 flex h-[108px] w-full items-center justify-between bg-surface px-4 pt-4">
              {LANGKAH_CARA_KERJA.map((item) => {
                const masuk = item.nomor <= step
                return (
                  <div key={item.nomor} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
                        masuk
                          ? 'border-primary bg-accent-soft shadow-[2px_2px_0_0_var(--color-primary)]'
                          : 'border-dashed border-garis-kuat bg-secondary/70 opacity-45'
                      }`}
                    >
                      {masuk ? (
                        <motion.img
                          key={`img-${item.nomor}`}
                          initial={{ y: -22, scale: 0.7, opacity: 0 }}
                          animate={{ y: 0, scale: 1, opacity: 1 }}
                          transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                          src={item.ikon}
                          alt={item.itemLabel}
                          className="h-7 w-7 object-contain"
                          draggable={false}
                        />
                      ) : (
                        <span className="font-mono text-[11px] font-bold text-muted">{item.nomor}</span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] font-bold text-muted">
                      {masuk ? 'SIAP' : `0${item.nomor}`}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Label item aktif yang meluncur di atas kotak */}
            <AnimatePresence mode="wait">
              <motion.div
                key={aktif.nomor}
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 8, opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                className="nb-card-accent absolute top-0 flex items-center gap-2.5 px-3.5 py-2"
              >
                <img src={aktif.ikon} alt="" className="h-6 w-6 object-contain" draggable={false} />
                <span className="font-display text-[14px] font-bold">{aktif.itemLabel} masuk ke paket</span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Stepper 1 - 2 - 3 - 4 ala video */}
          <div className="flex w-full items-center justify-center gap-2.5 pt-2">
            {LANGKAH_CARA_KERJA.map((item) => {
              const dipilih = item.nomor === step
              const selesai = item.nomor < step
              return (
                <button
                  key={item.nomor}
                  type="button"
                  onClick={() => {
                    sfx.klik()
                    setStep(item.nomor)
                  }}
                  aria-label={`Langkah ${item.nomor}: ${item.judul}`}
                  aria-current={dipilih ? 'step' : undefined}
                  className={`flex h-11 min-w-[44px] items-center justify-center rounded-xl border-2 border-primary font-mono text-[15px] font-bold transition-all cursor-pointer ${
                    dipilih
                      ? 'bg-accent text-teks shadow-[3px_3px_0_0_var(--color-primary)] -translate-y-0.5'
                      : selesai
                        ? 'bg-primary text-background shadow-[2px_2px_0_0_var(--color-accent)]'
                        : 'bg-surface text-teks hover:bg-accent-soft'
                  }`}
                >
                  {item.nomor}
                </button>
              )
            })}
          </div>
        </div>

        {/* Penjelasan langkah aktif */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-accent-dark">
              Cara Kerja • 4 Langkah Ringkas
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={aktif.nomor}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                className="mt-4"
              >
                <span className="nb-pill bg-secondary">{aktif.sub}</span>
                <h3 className="mt-3 font-display text-[28px] font-bold sm:text-[32px]">{aktif.judul}</h3>
                <p className="mt-3 text-[16px] text-muted">{aktif.isi}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between border-t-2 border-garis pt-4">
            <button
              type="button"
              onClick={() => {
                sfx.klik()
                setStep((s) => (s === 1 ? 4 : s - 1))
              }}
              className="nb-btn nb-btn-secondary"
            >
              ← Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.klik()
                setStep((s) => (s === 4 ? 1 : s + 1))
              }}
              className="nb-btn nb-btn-primary"
            >
              Berikutnya →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
