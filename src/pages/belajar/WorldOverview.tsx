import { Link, useParams } from 'react-router-dom'
import { BarProgres, Ikon, IkonKunci } from '../../components/ui'
import { KotakError, Memuat, useMuat } from '../../components/data/Muat'
import { LessonNode } from '../../components/belajar/LessonNode'
import {
  LABEL_STATUS_DUNIA,
  ikonDunia,
  learningApi,
} from '../../lib/learningApi'

/** Halaman satu dunia: deskripsi, progres, dan daftar lesson berurutan. */
export default function WorldOverview() {
  const { worldKey = '' } = useParams()
  const dunia = useMuat(() => learningApi.world(worldKey), [worldKey])

  const tautanKembali = (
    <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">
      ← Semua dunia
    </Link>
  )

  if (dunia.memuat) return <Memuat pesan="Memuat dunia belajar…" />
  if (dunia.error || !dunia.data) {
    return (
      <div className="space-y-4">
        {tautanKembali}
        <KotakError
          pesan={dunia.error ?? 'Dunia belajar tidak ditemukan.'}
          onUlang={() => void dunia.muat()}
        />
      </div>
    )
  }

  const { world, lessons } = dunia.data

  return (
    <div className="space-y-5 pb-8">
      {tautanKembali}

      <header className="kartu p-5" style={{ borderTop: `4px solid ${world.accent}` }}>
        <div className="flex items-start gap-3">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${world.accent}1a` }}
            aria-hidden
          >
            <Ikon src={ikonDunia(world.icon)} ukuran={38} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
              Dunia {world.order} · {world.stage}
            </p>
            <h1 className="font-display text-[24px] font-bold leading-tight">{world.title}</h1>
            <p className="mt-1 text-[15px] text-muted">{world.subtitle}</p>
          </div>
        </div>
        <p className="mt-3 text-[14px] leading-relaxed">{world.description}</p>
        <p className="mt-2 text-[14px] leading-relaxed">
          <span className="font-semibold">Tujuan dunia:</span> {world.objective}
        </p>

        <div className="mt-4 flex items-center gap-3">
          <BarProgres
            nilai={world.progress_percent}
            warna={world.status === 'completed' ? 'bg-sukses' : 'bg-accent'}
            label={`Progres ${world.title}`}
          />
          <span className="shrink-0 text-[12px] tabular-nums text-muted">
            {world.completed_lessons}/{world.total_lessons} lesson
          </span>
        </div>
        <p className="mt-2 text-[12px] text-muted">
          Status: {LABEL_STATUS_DUNIA[world.status]} · ±{world.estimated_minutes} menit ·{' '}
          {lessons.length} lesson
        </p>
      </header>

      {!world.unlocked && (
        <div className="kartu flex items-start gap-3 p-4" role="status">
          <IkonKunci className="mt-0.5 shrink-0 text-muted" />
          <p className="text-[14px] leading-relaxed">
            Dunia ini masih terkunci. Selesaikan semua lesson di dunia sebelumnya untuk membuka
            lesson pertamanya.
          </p>
        </div>
      )}

      <section aria-labelledby="judul-daftar-lesson">
        <h2 id="judul-daftar-lesson" className="mb-2 font-display text-[19px] font-bold">
          Lesson di dunia ini
        </h2>
        <ol className="space-y-3">
          {lessons.map((lesson) => (
            <LessonNode key={lesson.key} lesson={lesson} worldKey={world.key} />
          ))}
        </ol>
      </section>
    </div>
  )
}
