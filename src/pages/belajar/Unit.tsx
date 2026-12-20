import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Markdown } from '../../components/Markdown'
import { Tombol } from '../../components/ui'
import { KotakError, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import type { DetailLesson, DetailUnit } from '../../lib/tipeApi'

export default function Unit() {
  const { unitSlug = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const lessonId = params.get('lesson')
  const unit = useMuat(() => api.get<DetailUnit>(`/api/v1/learning/units/${encodeURIComponent(unitSlug)}`), [unitSlug])
  const lesson = useMuat(() => (lessonId ? api.get<DetailLesson>(`/api/v1/learning/lessons/${lessonId}`) : Promise.resolve(null)), [lessonId])
  const [error, setError] = useState<string | null>(null)

  async function tandai(id: string, selesai: boolean) {
    setError(null)
    try {
      await api.patch(`/api/v1/learning/lessons/${id}/progress`, { is_completed: selesai, progress_percent: selesai ? 100 : 0 })
      await Promise.all([unit.muat(), lesson.muat()])
    } catch (e) {
      setError(pesanError(e))
    }
  }

  if (unit.memuat) return <Memuat />
  if (unit.error || !unit.data) return <KotakError pesan={unit.error ?? 'Unit tidak ditemukan.'} onUlang={() => void unit.muat()} />
  const { lessons } = unit.data
  const idx = lessons.findIndex((l) => l.id === lessonId)
  const berikut = idx >= 0 ? lessons[idx + 1] : undefined

  return (
    <div className="space-y-5 pb-8">
      <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">← Semua unit</Link>
      <header>
        <h1 className="font-display text-[26px] font-bold">{unit.data.unit.title}</h1>
        {unit.data.unit.description && <p className="text-[15px] text-muted">{unit.data.unit.description}</p>}
      </header>
      {error && <PesanError>{error}</PesanError>}

      {lessonId ? (
        <article className="kartu p-5">
          {lesson.memuat && <Memuat />}
          {lesson.error && <KotakError pesan={lesson.error} onUlang={() => void lesson.muat()} />}
          {lesson.data && (
            <>
              <p className="mb-3 text-[12px] text-muted">Lesson {idx + 1} dari {lessons.length}{lesson.data.lesson.estimated_minutes ? ` · ±${lesson.data.lesson.estimated_minutes} menit` : ''}</p>
              <Markdown isi={lesson.data.lesson.content_markdown} />
              <div className="mt-6 flex flex-wrap gap-2 border-t border-garis pt-4">
                {lesson.data.user_progress.is_completed ? (
                  <Tombol varian="secondary" onClick={() => void tandai(lesson.data!.lesson.id, false)}>✓ Selesai · tandai belum</Tombol>
                ) : (
                  <Tombol onClick={() => void tandai(lesson.data!.lesson.id, true)}>Tandai selesai</Tombol>
                )}
                {berikut ? (
                  <Tombol varian="ghost" onClick={() => setParams({ lesson: berikut.id })}>Lesson berikutnya →</Tombol>
                ) : (
                  <Link to="/latihan" className="btn btn-accent px-4">Praktikkan di latihan</Link>
                )}
                <Tombol varian="ghost" onClick={() => setParams({})}>Daftar lesson</Tombol>
              </div>
            </>
          )}
        </article>
      ) : (
        <ol className="kartu divide-y divide-garis">
          {lessons.map((l, i) => (
            <li key={l.id}>
              <button type="button" onClick={() => setParams({ lesson: l.id })} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-secondary">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${l.user_progress.is_completed ? 'bg-sukses text-white' : 'border border-garis-kuat text-muted'}`} aria-hidden>
                  {l.user_progress.is_completed ? '✓' : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{l.title}</span>
                  {l.summary && <span className="block text-[13px] text-muted">{l.summary}</span>}
                </span>
                <span className="sr-only">{l.user_progress.is_completed ? '(selesai)' : ''}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
