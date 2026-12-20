import { Link } from 'react-router-dom'
import { IkonCentang, IkonKunci } from '../ui'
import {
  LABEL_STATUS_LESSON,
  urlHasil,
  urlLesson,
  type LessonState,
} from '../../lib/learningApi'

/** Satu lesson di dalam halaman dunia: status, aksi, dan tautan hasil. */
export function LessonNode({ lesson, worldKey }: { lesson: LessonState; worldKey: string }) {
  const statusClass =
    lesson.status === 'completed'
      ? 'bg-sukses-bg text-sukses'
      : lesson.status === 'in_progress'
        ? 'bg-peringatan-bg text-peringatan'
        : lesson.status === 'locked'
          ? 'bg-netral-bg text-netral'
          : 'bg-secondary text-teks'

  return (
    <li className="kartu p-4" aria-label={`${lesson.title} — ${LABEL_STATUS_LESSON[lesson.status]}`}>
      <div className="flex items-start gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
            lesson.completed
              ? 'bg-sukses text-white'
              : lesson.status === 'locked'
                ? 'border border-garis-kuat text-muted'
                : 'border border-accent text-accent-dark'
          }`}
          aria-hidden
        >
          {lesson.completed ? (
            <IkonCentang className="h-4 w-4" />
          ) : lesson.status === 'locked' ? (
            <IkonKunci className="h-4 w-4" />
          ) : (
            lesson.order
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-display text-[16px] font-bold leading-snug">{lesson.title}</h3>
            <span className={`pill text-[12px] ${statusClass}`}>
              {LABEL_STATUS_LESSON[lesson.status]}
            </span>
          </div>
          <p className="mt-1 text-[14px] leading-relaxed text-muted">{lesson.summary}</p>
          <p className="mt-1.5 text-[12px] text-muted">
            {lesson.activity_count} aktivitas · ±{lesson.estimated_minutes} menit
            {lesson.runs_count > 1 ? ` · sudah dikerjakan ${lesson.runs_count} kali` : ''}
          </p>

          {(lesson.content_updated || lesson.in_progress) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {lesson.content_updated && (
                <span className="pill bg-accent-soft text-[11px] text-peringatan">Materi diperbarui</span>
              )}
              {lesson.in_progress && !lesson.completed && (
                <span className="pill bg-peringatan-bg text-[11px] text-peringatan">Sesi berjalan tersimpan</span>
              )}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {lesson.unlocked ? (
              <>
                <Link
                  to={urlLesson(worldKey, lesson.key, lesson.active_run_id)}
                  className="btn btn-primary min-h-[40px] px-4 text-[14px]"
                >
                  {lesson.status === 'completed'
                    ? 'Buka lagi'
                    : lesson.status === 'in_progress'
                      ? 'Lanjutkan'
                      : 'Mulai lesson'}
                </Link>
                {lesson.completed && (
                  <Link
                    to={urlHasil(worldKey, lesson.key, lesson.latest_completed_run_id)}
                    className="btn btn-secondary min-h-[40px] px-4 text-[14px]"
                  >
                    Lihat hasil
                  </Link>
                )}
              </>
            ) : (
              <p className="text-[13px] text-muted">
                Terkunci — selesaikan lesson sebelumnya terlebih dahulu.
              </p>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}

export default LessonNode
