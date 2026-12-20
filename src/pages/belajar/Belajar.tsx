import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarProgres } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { LEVEL_MATERI } from '../../lib/label'
import type { ProgresBelajar, UnitBelajar } from '../../lib/tipeApi'
import { DaftarResource } from './Resource'

export default function Belajar() {
  const [tab, setTab] = useState<'unit' | 'resource'>('unit')
  const units = useMuat(() => api.get<{ units: UnitBelajar[]; total: number }>('/api/v1/learning/units'))
  const progres = useMuat(() => api.get<ProgresBelajar>('/api/v1/learning/progress'))
  const p = progres.data

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman judul="Belajar" sub="Materi persiapan wawancara yang berlaku untuk posisi apa pun." />

      {p && (
        <section className="grid grid-cols-3 gap-3">
          {[
            ['Lesson selesai', `${p.lessons.completed}/${p.lessons.total_available}`],
            ['Sedang dibaca', String(p.lessons.in_progress)],
            ['Resource disimpan', String(p.resources.bookmarked)],
          ].map(([k, v]) => (
            <div key={k} className="kartu p-3 text-center">
              <p className="text-[12px] text-muted">{k}</p>
              <p className="font-display text-[20px] font-bold tabular-nums">{v}</p>
            </div>
          ))}
        </section>
      )}

      <div className="flex gap-1 rounded-xl bg-secondary p-1" role="tablist">
        {(
          [
            ['unit', 'Unit materi'],
            ['resource', 'Resource eksternal'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-[40px] flex-1 rounded-lg text-[14px] font-semibold ${tab === k ? 'bg-surface shadow-sm' : 'text-muted'}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'resource' ? (
        <DaftarResource />
      ) : (
        <>
          {units.memuat && <Memuat />}
          {units.error && <KotakError pesan={units.error} onUlang={() => void units.muat()} />}
          {units.data && units.data.units.length === 0 && <Kosong>Belum ada unit materi yang diterbitkan.</Kosong>}
          <ul className="grid gap-3">
            {units.data?.units.map((u) => (
              <li key={u.id}>
                <Link to={`/belajar/${u.slug}`} className="kartu block p-5 transition-colors hover:bg-secondary">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-[18px] font-bold">{u.title}</h2>
                    {u.progress_percent === 100 && <span className="pill shrink-0 text-[12px]">Selesai</span>}
                  </div>
                  {u.description && <p className="mt-1 text-[14px] text-muted">{u.description}</p>}
                  <p className="mt-2 text-[12px] text-muted">
                    {u.total_lessons ?? 0} lesson{u.estimated_minutes ? ` · ±${u.estimated_minutes} menit` : ''} · {LEVEL_MATERI[u.level] ?? u.level}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <BarProgres nilai={u.progress_percent ?? 0} label={`Progres ${u.title}`} />
                    <span className="shrink-0 text-[12px] tabular-nums text-muted">{u.completed_lessons ?? 0}/{u.total_lessons ?? 0}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
