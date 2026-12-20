import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ApiError, pesanError } from '../../lib/api'
import {
  LABEL_AKTIVITAS,
  learningApi,
  urlHasil,
  urlLesson,
  type RunResult,
} from '../../lib/learningApi'
import { tanggalID } from '../../lib/label'
import { UmpanBalik } from '../../components/belajar/UmpanBalik'
import { BarProgres, IkonCentang, Tombol } from '../../components/ui'
import { KotakError, Memuat, PesanError } from '../../components/data/Muat'

/** Halaman hasil lesson: skor objektif, pembahasan tiap aktivitas, dan langkah berikutnya. */
export default function LessonResult() {
  const { worldKey = '', lessonKey = '' } = useParams()
  const [params] = useSearchParams()
  const runId = params.get('run_id')
  const navigate = useNavigate()

  const [hasil, setHasil] = useState<RunResult | null>(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [belumAda, setBelumAda] = useState(false)
  const [mengulang, setMengulang] = useState(false)
  const [ulangError, setUlangError] = useState<string | null>(null)

  const muat = useCallback(async () => {
    setMemuat(true)
    setError(null)
    setBelumAda(false)
    try {
      setHasil(await learningApi.lessonResult(lessonKey, runId))
    } catch (e) {
      if (
        e instanceof ApiError &&
        (e.status === 404 ||
          e.code === 'LESSON_RESULT_NOT_FOUND' ||
          e.code === 'RUN_NOT_FOUND')
      ) {
        setBelumAda(true)
      } else {
        setError(pesanError(e))
      }
    } finally {
      setMemuat(false)
    }
  }, [lessonKey, runId])

  useEffect(() => {
    void muat()
  }, [muat])

  const ulangi = async () => {
    setMengulang(true)
    setUlangError(null)
    try {
      const mulai = await learningApi.startRun(lessonKey)
      navigate(urlLesson(worldKey, lessonKey, mulai.run.id))
    } catch (e) {
      setUlangError(pesanError(e))
    } finally {
      setMengulang(false)
    }
  }

  const tautanKembali = (
    <div className="flex flex-wrap gap-3 text-[14px] font-semibold">
      <Link
        to={`/belajar/${encodeURIComponent(worldKey)}`}
        className="text-accent-dark hover:underline"
      >
        ← Dunia {worldKey}
      </Link>
      <Link to="/belajar" className="text-accent-dark hover:underline">
        Semua dunia
      </Link>
    </div>
  )

  if (memuat) return <Memuat pesan="Memuat hasil lesson…" />

  if (belumAda) {
    return (
      <div className="space-y-4 pb-8">
        {tautanKembali}
        <section className="kartu p-6 text-center">
          <h1 className="font-display text-[20px] font-bold">Belum ada hasil untuk lesson ini</h1>
          <p className="mx-auto mt-1 max-w-[46ch] text-[14px] text-muted">
            Selesaikan semua aktivitas lesson terlebih dahulu. Setelah selesai, skor objektif dan
            pembahasan tiap aktivitas akan muncul di sini.
          </p>
          <Link
            to={urlLesson(worldKey, lessonKey, runId)}
            className="btn btn-primary mt-4 min-h-[44px] px-4 text-[14px]"
          >
            Buka lesson
          </Link>
        </section>
      </div>
    )
  }

  if (error || !hasil) {
    return (
      <div className="space-y-4">
        {tautanKembali}
        <KotakError pesan={error ?? 'Hasil lesson belum dapat dimuat.'} onUlang={() => void muat()} />
      </div>
    )
  }

  const r = hasil
  const arahkanKembali = r.world_key !== worldKey

  return (
    <div className="space-y-5 pb-8">
      {tautanKembali}

      <header className="kartu p-5">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
          Hasil lesson · {r.world_title}
        </p>
        <h1 className="font-display text-[24px] font-bold leading-tight">{r.lesson_title}</h1>
        <p className="mt-1 text-[13px] text-muted">
          Sesi ke-{r.run_number} · selesai {tanggalID(r.completed_at)} · versi materi{' '}
          {r.lesson_version}
        </p>
        {r.content_updated && (
          <p className="mt-2 rounded-xl border border-peringatan/40 bg-accent-soft px-3 py-2 text-[13px]">
            Materi lesson sudah diperbarui sejak sesi ini dikerjakan. Skor dan jawaban di bawah
            adalah hasil yang tersimpan saat kamu mengerjakan versi sebelumnya.
          </p>
        )}
        {arahkanKembali && (
          <p className="mt-2 text-[13px]">
            Lesson ini sebenarnya ada di dunia{' '}
            <Link
              to={`/belajar/${encodeURIComponent(r.world_key)}`}
              className="font-semibold text-accent-dark underline"
            >
              {r.world_title}
            </Link>
            .
          </p>
        )}
      </header>

      <section className="kartu p-5" aria-labelledby="judul-skor">
        <div className="flex flex-wrap items-center gap-5">
          <div className="min-w-[140px] flex-1">
            <h2 id="judul-skor" className="font-display text-[18px] font-bold">
              Skor aktivitas objektif
            </h2>
            <p className="mt-1 text-[14px] text-muted">
              {r.score.percent === null
                ? 'Belum ada aktivitas objektif yang dinilai pada sesi ini.'
                : `${r.score.earned} dari ${r.score.max} poin (${r.score.percent}%)`}
            </p>
            <p className="mt-1 text-[12px] text-muted">
              {r.score.scored_activities} aktivitas dinilai otomatis · {r.score.unscored_activities}{' '}
              aktivitas tanpa skor (latihan mandiri/refleksi)
            </p>
          </div>
          <div className="text-center">
            <p className="font-display text-[38px] font-bold leading-none tabular-nums">
              {r.score.percent === null ? '–' : r.score.percent}
              {r.score.percent !== null && <span className="text-[20px]">%</span>}
            </p>
            <BarProgres
              className="mt-2 w-[140px]"
              nilai={r.score.percent ?? 0}
              warna="bg-sukses"
              label="Skor objektif lesson"
            />
          </div>
        </div>
        <p className="mt-3 rounded-xl border border-garis bg-secondary/60 p-3 text-[13px] leading-relaxed">
          {r.score_note}
        </p>
        <p className="mt-2 text-[13px] text-muted">
          {r.activity_summary.attempted} dari {r.activity_summary.total} aktivitas dikerjakan:{' '}
          {r.activity_summary.objective_attempted}/{r.activity_summary.objective_total} objektif dan{' '}
          {r.activity_summary.subjective_attempted}/{r.activity_summary.subjective_total} latihan
          mandiri/refleksi.
        </p>
      </section>

      <section aria-labelledby="judul-pembahasan" className="space-y-3">
        <h2 id="judul-pembahasan" className="font-display text-[19px] font-bold">
          Pembahasan per aktivitas
        </h2>
        {r.activities.length === 0 && (
          <p className="kartu-2 p-4 text-[14px] text-muted">Tidak ada aktivitas pada sesi ini.</p>
        )}
        <ol className="space-y-3">
          {r.activities.map((activity, index) => {
            const attempt = activity.latest_attempt
            const labelJenis = LABEL_AKTIVITAS[activity.activity_type] ?? activity.activity_type
            return (
              <li key={activity.activity_key} className="kartu p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
                      Aktivitas {index + 1} · {labelJenis}
                    </p>
                    <h3 className="mt-0.5 text-[15px] font-semibold leading-snug">
                      {activity.instruction ?? activity.activity_key}
                    </h3>
                  </div>
                  {attempt === null ? (
                    <span className="pill bg-netral-bg text-[12px] text-netral">Belum dikerjakan</span>
                  ) : attempt.is_correct === null ? (
                    <span className="pill bg-netral-bg text-[12px] text-netral">
                      Tanpa skor otomatis
                    </span>
                  ) : (
                    <span
                      className={`pill text-[12px] ${
                        attempt.is_correct
                          ? 'bg-sukses-bg text-sukses'
                          : 'bg-peringatan-bg text-peringatan'
                      }`}
                    >
                      {attempt.is_correct && <IkonCentang className="mr-1 inline h-3.5 w-3.5" />}
                      {attempt.is_correct ? 'Tepat' : 'Belum tepat'} · {attempt.score}/
                      {attempt.max_score}
                    </span>
                  )}
                </div>
                {attempt ? (
                  <div className="mt-3 space-y-2">
                    {activity.attempt_count > 1 && (
                      <p className="text-[12px] text-muted">
                        Dikerjakan {activity.attempt_count} kali di sesi ini; hasil terakhir yang
                        ditampilkan.
                      </p>
                    )}
                    <UmpanBalik attempt={attempt} />
                  </div>
                ) : (
                  <p className="mt-2 text-[13px] text-muted">
                    Aktivitas ini belum dikerjakan pada sesi tersebut.
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      <section className="kartu p-5" aria-labelledby="judul-langkah-lanjut">
        <h2 id="judul-langkah-lanjut" className="font-display text-[18px] font-bold">
          Langkah berikutnya
        </h2>
        {r.next_lesson_key && r.next_world_key ? (
          <p className="mt-1 text-[14px] text-muted">
            Lesson berikutnya: <strong>{r.next_lesson_title ?? r.next_lesson_key}</strong>
          </p>
        ) : (
          <p className="mt-1 text-[14px] text-muted">
            Ini lesson terakhir di jalur belajar. Kamu bisa mengulang lesson mana pun untuk
            memperdalam.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {r.next_lesson_key && r.next_world_key && (
            <Link
              to={urlLesson(r.next_world_key, r.next_lesson_key)}
              className="btn btn-accent min-h-[44px] px-4 text-[14px]"
            >
              Lanjut ke lesson berikutnya
            </Link>
          )}
          <Tombol varian="secondary" onClick={() => void ulangi()} disabled={mengulang}>
            {mengulang ? 'Menyiapkan sesi…' : 'Ulangi lesson ini'}
          </Tombol>
          <Link
            to={urlHasil(worldKey, lessonKey, r.run_id)}
            className="btn btn-ghost min-h-[44px] px-4 text-[14px]"
          >
            Lihat hasil sesi ini
          </Link>
        </div>
        {ulangError && (
          <div className="mt-3">
            <PesanError>{ulangError}</PesanError>
          </div>
        )}
      </section>
    </div>
  )
}
