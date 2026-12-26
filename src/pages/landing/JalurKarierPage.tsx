import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { Status } from '../../components/ui'
import { IconArrowRight } from '../../components/ui/Icons'
import { TRACKS_LANDING } from '../../data/landingData'
import { sfx } from '../../lib/efek'

export default function JalurKarierPage() {
  const [filterId, setFilterId] = useState<'semua' | 'it' | 'desain' | 'perbankan' | 'konten'>('semua')

  const daftar =
    filterId === 'semua' ? TRACKS_LANDING : TRACKS_LANDING.filter((t) => t.id === filterId)

  return (
    <LandingLayout>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 md:py-16 xl:px-8">
          <p className="type-caption font-semibold text-brand">Contoh Skenario Latihan</p>
          <h1 className="type-h1 mt-2 max-w-[22ch] text-text">
            Latihan untuk target pekerjaan apa pun.
          </h1>
          <p className="type-body mt-4 max-w-[58ch] text-text-muted">
            INKARIER tidak membatasi daftar profesi. Contoh di bawah membantu kamu membayangkan jenis pertanyaan wawancara dan fokus bukti STAR di berbagai bidang.
          </p>

          <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filter contoh bidang">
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
                aria-pressed={filterId === id}
                onClick={() => {
                  sfx.klik()
                  setFilterId(id as typeof filterId)
                }}
                className={`min-h-[44px] rounded-[12px] border px-4 text-[0.875rem] font-semibold transition-colors ${
                  filterId === id
                    ? 'border-brand bg-brand text-text-inverse'
                    : 'border-border-control bg-surface text-text hover:bg-surface-sunken'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-6 xl:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {daftar.map((t) => (
            <article key={t.id} className="card flex flex-col justify-between gap-5 p-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="type-caption font-semibold text-brand">{t.kode}</p>
                    <h2 className="type-h2 mt-0.5 text-text">{t.judul}</h2>
                  </div>
                  <Status jenis="netral">{t.tipeSesi}</Status>
                </div>

                <p className="type-body text-text-muted">{t.ringkasan}</p>

                <p className="type-caption text-text-muted">
                  <strong className="text-text">Kompetensi inti:</strong> {t.kompetensi.join(' · ')}
                </p>

                <div className="rounded-[12px] border border-border bg-surface-sunken p-4">
                  <p className="type-caption font-semibold text-brand">Contoh pertanyaan</p>
                  <p className="type-body mt-1 font-medium text-text">“{t.contohPertanyaan}”</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <span className="type-caption text-text-muted">Fokus: {t.fokusStar}</span>
                <Link to="/latihan" onClick={() => sfx.klik()} className="btn btn-primary shrink-0">
                  Mulai latihan
                  <IconArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </LandingLayout>
  )
}
