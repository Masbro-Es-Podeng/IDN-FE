import { Link } from 'react-router-dom'
import { BarProgres } from '../ui'
import { urlLesson, type ContinueInfo } from '../../lib/learningApi'

type RingkasanBelajar = {
  completed_lessons: number
  total_lessons: number
  worlds_completed: number
  total_worlds: number
  progress_percent: number
}

/** Kartu "Lanjutkan belajar" untuk Beranda: ringkasan progres + akses cepat. */
export function LanjutkanBelajar({
  info,
  stats,
}: {
  info: ContinueInfo | null
  stats?: RingkasanBelajar
}) {
  const ringkasan = stats && (
    <div className="mt-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[13px] text-muted">
          {stats.completed_lessons}/{stats.total_lessons} lesson · {stats.worlds_completed}/
          {stats.total_worlds} dunia
        </p>
        <span className="text-[13px] font-semibold tabular-nums">{stats.progress_percent}%</span>
      </div>
      <BarProgres className="mt-1.5" nilai={stats.progress_percent} label="Progres jalur belajar" />
    </div>
  )

  if (!info) {
    return (
      <section className="kartu p-5" aria-labelledby="judul-lanjut-belajar">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="judul-lanjut-belajar" className="font-display text-[18px] font-bold">
            Belajar
          </h2>
          <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">
            Buka pusat belajar
          </Link>
        </div>
        {ringkasan}
        <p className="mt-3 text-[14px] text-muted">
          Semua lesson sudah selesai. Kamu bisa mengulang lesson kapan saja untuk memperdalam.
        </p>
        <Link to="/belajar" className="btn btn-secondary mt-3 min-h-[44px] px-4 text-[14px]">
          Buka pusat belajar
        </Link>
      </section>
    )
  }

  const sedangLanjut = info.mode === 'resume'
  return (
    <section className="kartu p-5" aria-labelledby="judul-lanjut-belajar">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="judul-lanjut-belajar" className="font-display text-[18px] font-bold">
          {sedangLanjut ? 'Lanjutkan belajar' : 'Mulai belajar'}
        </h2>
        <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">
          Semua dunia
        </Link>
      </div>
      {ringkasan}
      <p className="mt-3 text-[12px] font-semibold uppercase tracking-wide text-muted">
        {info.world_title}
      </p>
      <p className="text-[15px] font-semibold">{info.lesson_title}</p>
      <p className="mt-1 text-[14px] text-muted">
        {sedangLanjut
          ? `${info.completed_activities} dari ${info.total_activities} aktivitas selesai`
          : `${info.total_activities} aktivitas · jalur belajar wawancara universal`}
      </p>
      <Link
        to={urlLesson(info.world_key, info.lesson_key, sedangLanjut ? info.run_id : null)}
        className="btn btn-accent mt-3 min-h-[44px] w-full px-4 text-[14px]"
      >
        {sedangLanjut
          ? info.ready_to_complete
            ? 'Selesaikan lesson'
            : 'Lanjutkan belajar'
          : 'Mulai lesson'}
      </Link>
    </section>
  )
}

export default LanjutkanBelajar
