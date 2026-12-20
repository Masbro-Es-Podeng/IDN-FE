import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { RadarExplorer } from '../../components/landing/RadarExplorer'
import { TRACKS_LANDING } from '../../data/landingData'
import { sfx } from '../../lib/efek'

export default function JalurKarierPage() {
  const [filterId, setFilterId] = useState<'semua' | 'it' | 'desain' | 'perbankan' | 'konten'>('semua')

  const daftar =
    filterId === 'semua' ? TRACKS_LANDING : TRACKS_LANDING.filter((t) => t.id === filterId)

  return (
    <LandingLayout>
      <section className="border-b-2 border-primary bg-background">
        <div className="mx-auto max-w-[1120px] px-5 py-12 sm:py-16">
          <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-accent-dark">
            Contoh Skenario Latihan
          </p>
          <h1 className="mt-3 max-w-[20ch] font-display text-[34px] font-bold leading-[1.08] sm:text-[48px]">
            Latihan untuk Target Pekerjaan Apa Pun.
          </h1>
          <p className="mt-4 max-w-[58ch] text-[16px] text-muted sm:text-[18px]">
            INKARIER tidak membatasi daftar profesi. Contoh di bawah membantu kamu membayangkan jenis pertanyaan wawancara dan fokus bukti STAR di berbagai bidang.
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            {[
              ['semua', 'Semua Contoh'],
              ['it', 'IT & Programmer'],
              ['desain', 'Desain & Multimedia'],
              ['perbankan', 'Perbankan & Keuangan'],
              ['konten', 'Marketing & Konten'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  sfx.klik()
                  setFilterId(id as typeof filterId)
                }}
                className={`nb-btn px-4 py-2 text-[13px] ${
                  filterId === id ? 'nb-btn-primary' : 'nb-btn-secondary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pt-12">
        <div className="grid gap-6 md:grid-cols-2">
          {daftar.map((t) => (
            <article key={t.id} className="nb-card-lg flex flex-col justify-between bg-surface p-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-primary bg-accent-soft p-2">
                      <img src={t.ikon} alt={t.judul} className="h-9 w-9 object-contain" draggable={false} />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] font-bold text-accent-dark">{t.kode}</span>
                      <h2 className="font-display text-[22px] font-bold">{t.judul}</h2>
                    </div>
                  </div>
                  <span className="font-mono text-[12px] font-bold text-muted">{t.tipeSesi}</span>
                </div>

                <p className="mt-4 text-[15px] text-muted">{t.ringkasan}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {t.kompetensi.map((k) => (
                    <span key={k} className="nb-pill bg-secondary">
                      {k}
                    </span>
                  ))}
                </div>

                <div className="nb-card-secondary mt-5 p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-accent-dark">Contoh Pertanyaan</p>
                  <p className="mt-1 text-[14px] font-semibold">“{t.contohPertanyaan}”</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-garis pt-4 text-[12px] text-muted">
                <span>Fokus: {t.fokusStar}</span>
                <Link to="/latihan" onClick={() => sfx.klik()} className="nb-btn nb-btn-accent shrink-0 px-4 py-2 text-[12px]">
                  Mulai latihan
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pt-14">
        <h2 className="mb-5 font-display text-[26px] font-bold sm:text-[32px]">Dimensi Evaluasi Jawaban STAR</h2>
        <RadarExplorer />
      </section>
    </LandingLayout>
  )
}
