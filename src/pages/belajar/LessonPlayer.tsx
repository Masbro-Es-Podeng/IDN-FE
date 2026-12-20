import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError, buatIdempotencyKey, pesanError } from '../../lib/api'
import {
  LABEL_AKTIVITAS,
  learningApi,
  urlHasil,
  urlLesson,
  type LessonDetail,
  type RunDetail,
} from '../../lib/learningApi'
import { tanggalID } from '../../lib/label'
import {
  ActivityRenderer,
} from '../../components/belajar/ActivityRenderer'
import { MateriLesson } from '../../components/belajar/MateriLesson'
import { BarProgres, IkonCentang, IkonKunci, Tombol } from '../../components/ui'
import { KotakError, Kosong, Memuat, PesanError } from '../../components/data/Muat'

type InfoTerkunci = {
  requiredLessonKey: string | null
  requiredLessonTitle: string | null
  requiredWorldKey: string | null
}

/** Pemutar lesson: materi, aktivitas bertahap, simpan otomatis, dan penyelesaian. */
export default function LessonPlayer() {
  const { worldKey = '', lessonKey = '' } = useParams()
  const navigate = useNavigate()

  const [detail, setDetail] = useState<LessonDetail | null>(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [terkunci, setTerkunci] = useState<InfoTerkunci | null>(null)

  const [run, setRun] = useState<RunDetail | null>(null)
  const [memuatRun, setMemuatRun] = useState(false)
  const [runError, setRunError] = useState<string | null>(null)

  const [mulai, setMulai] = useState(false)
  const [aksiError, setAksiError] = useState<string | null>(null)
  const [aktifKey, setAktifKey] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState<string | null>(null)
  const [submittingKey, setSubmittingKey] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [errorKey, setErrorKey] = useState<string | null>(null)
  const [menyelesaikan, setMenyelesaikan] = useState(false)

  const idemRef = useRef<Record<string, string>>({})

  const muatDetail = useCallback(async () => {
    setMemuat(true)
    setError(null)
    setTerkunci(null)
    try {
      const data = await learningApi.lesson(lessonKey)
      setDetail(data)
    } catch (e) {
      if (e instanceof ApiError && e.code === 'LESSON_LOCKED') {
        const details = (e.details ?? {}) as {
          required_lesson_key?: string | null
          required_lesson_title?: string | null
          required_world_key?: string | null
        }
        setTerkunci({
          requiredLessonKey: details.required_lesson_key ?? null,
          requiredLessonTitle: details.required_lesson_title ?? null,
          requiredWorldKey: details.required_world_key ?? null,
        })
      } else {
        setError(pesanError(e))
      }
    } finally {
      setMemuat(false)
    }
  }, [lessonKey])

  useEffect(() => {
    void muatDetail()
  }, [muatDetail])

  const muatRun = useCallback(async (runId: string) => {
    setMemuatRun(true)
    setRunError(null)
    try {
      setRun(await learningApi.run(runId))
    } catch (e) {
      setRunError(pesanError(e))
    } finally {
      setMemuatRun(false)
    }
  }, [])

  const activeRunId = detail?.state.active_run_id ?? null

  useEffect(() => {
    idemRef.current = {}
    setRun(null)
    setAktifKey(null)
    setRetryKey(null)
    setSubmitError(null)
    setErrorKey(null)
    setAksiError(null)
    if (activeRunId) {
      void muatRun(activeRunId)
    }
  }, [activeRunId, muatRun])

  useEffect(() => {
    if (!run) return
    if (!aktifKey || !run.lesson.activities.some((activity) => activity.key === aktifKey)) {
      setAktifKey(run.progress.next_activity_key ?? run.lesson.activities[0]?.key ?? null)
    }
  }, [run, aktifKey])

  const mulaiLesson = async () => {
    setMulai(true)
    setAksiError(null)
    try {
      const hasil = await learningApi.startRun(lessonKey)
      setDetail((now) =>
        now
          ? {
              ...now,
              state: {
                ...now.state,
                in_progress: true,
                status: 'in_progress',
                active_run_id: hasil.run.id,
                active_run_number: hasil.run.run_number,
              },
            }
          : now,
      )
    } catch (e) {
      setAksiError(pesanError(e))
    } finally {
      setMulai(false)
    }
  }

  const kirimJawaban = async (activityKey: string, response: Record<string, unknown>) => {
    if (!run) return
    const idemKey = idemRef.current[activityKey] ?? buatIdempotencyKey('learn')
    idemRef.current[activityKey] = idemKey
    setSubmittingKey(activityKey)
    setSubmitError(null)
    setErrorKey(null)
    try {
      await learningApi.submitActivity(run.run.id, activityKey, response, idemKey)
      delete idemRef.current[activityKey]
      setRetryKey(null)
      const segar = await learningApi.run(run.run.id)
      setRun(segar)
    } catch (e) {
      if (e instanceof ApiError && e.code === 'VALIDATION_ERROR') {
        delete idemRef.current[activityKey]
      }
      setSubmitError(pesanError(e))
      setErrorKey(activityKey)
    } finally {
      setSubmittingKey(null)
    }
  }

  const mulaiCoba = (activityKey: string) => {
    delete idemRef.current[activityKey]
    setRetryKey(activityKey)
    setSubmitError(null)
    setErrorKey(null)
  }

  const selesaikan = async () => {
    if (!run) return
    setMenyelesaikan(true)
    setAksiError(null)
    try {
      await learningApi.completeRun(run.run.id)
      navigate(urlHasil(worldKey, lessonKey, run.run.id))
    } catch (e) {
      setAksiError(pesanError(e))
    } finally {
      setMenyelesaikan(false)
    }
  }

  const keAktivitas = (key: string) => {
    setAktifKey(key)
    setRetryKey(null)
    setSubmitError(null)
    setErrorKey(null)
  }

  if (memuat) return <Memuat pesan="Memuat lesson…" />

  if (terkunci) {
    return (
      <div className="space-y-4 pb-8">
        <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">
          ← Semua dunia
        </Link>
        <section className="kartu p-6 text-center" role="status">
          <IkonKunci className="mx-auto text-muted" />
          <h1 className="mt-2 font-display text-[20px] font-bold">Lesson masih terkunci</h1>
          <p className="mt-1 text-[14px] text-muted">
            Selesaikan lesson sebelumnya terlebih dahulu
            {terkunci.requiredLessonTitle || terkunci.requiredLessonKey
              ? ` (${terkunci.requiredLessonTitle ?? terkunci.requiredLessonKey})`
              : ''}{' '}
            agar lesson ini terbuka.
          </p>
          {terkunci.requiredLessonKey && (
            <Link
              to={urlLesson(
                terkunci.requiredWorldKey ?? worldKey,
                terkunci.requiredLessonKey,
              )}
              className="btn btn-secondary mt-4 min-h-[44px] px-4 text-[14px]"
            >
              Buka lesson sebelumnya
            </Link>
          )}
          <Link to="/belajar" className="btn btn-primary mt-4 min-h-[44px] px-4 text-[14px]">
            Kembali ke jalur belajar
          </Link>
        </section>
      </div>
    )
  }

  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">
          ← Semua dunia
        </Link>
        <KotakError
          pesan={error ?? 'Lesson tidak ditemukan.'}
          onUlang={() => void muatDetail()}
        />
      </div>
    )
  }

  if (detail.lesson.world_key !== worldKey) {
    return (
      <div className="space-y-4">
        <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">
          ← Semua dunia
        </Link>
        <KotakError pesan="Lesson ini bukan bagian dari dunia yang diminta." />
      </div>
    )
  }

  const { lesson, state, world } = detail
  const sedangMengerjakan = run !== null && run.run.status === 'in_progress'
  const aktivitasAktif = run
    ? (run.lesson.activities.find((activity) => activity.key === aktifKey) ??
      run.lesson.activities[0] ??
      null)
    : null
  const stateAktif = aktivitasAktif
    ? run?.activity_states.find((item) => item.activity_key === aktivitasAktif.key)
    : undefined
  const attemptAktif = stateAktif?.latest_attempt ?? null
  const indeksAktif = aktivitasAktif
    ? run!.lesson.activities.findIndex((activity) => activity.key === aktivitasAktif.key)
    : -1
  const sebelumnya =
    run && indeksAktif > 0 ? run.lesson.activities[indeksAktif - 1] : undefined
  const berikutnya =
    run && indeksAktif >= 0 && indeksAktif < run.lesson.activities.length - 1
      ? run.lesson.activities[indeksAktif + 1]
      : undefined

  return (
    <div className="space-y-5 pb-8">
      <Link
        to={`/belajar/${encodeURIComponent(worldKey)}`}
        className="text-[14px] font-semibold text-accent-dark hover:underline"
      >
        ← {world?.title ?? 'Dunia belajar'}
      </Link>

      <header className="kartu p-5" style={{ borderTop: `4px solid ${world?.accent ?? 'var(--color-accent)'}` }}>
        <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
          {world?.title ?? worldKey} · Lesson {lesson.order}
        </p>
        <h1 className="font-display text-[24px] font-bold leading-tight">{lesson.title}</h1>
        <p className="mt-1 text-[14px] text-muted">{lesson.summary}</p>
        <p className="mt-2 text-[12px] text-muted">
          ±{lesson.estimated_minutes} menit · {lesson.activity_count} aktivitas (·
          {lesson.objective_activity_count} dinilai otomatis)
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {state.completed && (
            <span className="pill bg-sukses-bg text-[12px] text-sukses">
              <IkonCentang className="mr-1 inline h-3.5 w-3.5" /> Sudah selesai
            </span>
          )}
          {state.completed && state.completed_at && (
            <span className="pill bg-secondary text-[12px]">
              Selesai {tanggalID(state.completed_at)}
            </span>
          )}
          {state.runs_count > 1 && (
            <span className="pill bg-secondary text-[12px]">Dikerjakan {state.runs_count} kali</span>
          )}
          {state.content_updated && (
            <span className="pill bg-accent-soft text-[12px] text-peringatan">Materi diperbarui</span>
          )}
        </div>
      </header>

      {state.content_updated && (
        <p className="rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-2.5 text-[13px]">
          Materi lesson ini sudah diperbarui sejak hasil terakhirmu. Hasil dan jawaban lama tetap
          tersimpan; jika kamu mengulang, kamu akan mengerjakan versi materi terbaru.
        </p>
      )}

      {/* Status sesi belajar */}
      {activeRunId && (memuatRun || !run) && !runError && (
        <Memuat pesan="Memuat sesi belajar…" />
      )}

      {activeRunId && runError && (
        <KotakError pesan={runError} onUlang={() => void muatRun(activeRunId)} />
      )}

      {!activeRunId && state.completed && (
        <section className="kartu p-5" aria-labelledby="judul-selesai">
          <h2 id="judul-selesai" className="font-display text-[18px] font-bold text-sukses">
            Lesson selesai
          </h2>
          <p className="mt-1 text-[14px] text-muted">
            Lesson berikutnya sudah terbuka di jalur belajarmu. Kamu bisa melihat hasil atau
            mengulang lesson ini kapan saja; riwayat sebelumnya tetap tersimpan.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to={urlHasil(worldKey, lessonKey, state.latest_completed_run_id)}
              className="btn btn-primary min-h-[44px] px-4 text-[14px]"
            >
              Lihat hasil terakhir
            </Link>
            <Tombol varian="secondary" onClick={() => void mulaiLesson()} disabled={mulai}>
              {mulai ? 'Menyiapkan sesi…' : 'Ulangi lesson'}
            </Tombol>
          </div>
          {aksiError && (
            <div className="mt-3">
              <PesanError>{aksiError}</PesanError>
            </div>
          )}
        </section>
      )}

      {!activeRunId && !state.completed && (
        <section className="kartu p-5" aria-labelledby="judul-mulai">
          <h2 id="judul-mulai" className="font-display text-[18px] font-bold">
            Siap mengerjakan lesson ini?
          </h2>
          <p className="mt-1 text-[14px] text-muted">
            Baca materinya, lalu kerjakan {lesson.activity_count} aktivitas berurutan. Jawaban
            tersimpan otomatis setelah setiap aktivitas dikirim, jadi kamu bisa berhenti dan
            melanjutkan nanti.
          </p>
          <Tombol className="mt-3 min-h-[44px]" onClick={() => void mulaiLesson()} disabled={mulai}>
            {mulai ? 'Menyiapkan sesi…' : 'Mulai lesson'}
          </Tombol>
          {aksiError && (
            <div className="mt-3">
              <PesanError>{aksiError}</PesanError>
            </div>
          )}
        </section>
      )}

      {sedangMengerjakan && run && (
        <section className="kartu p-4 sm:p-5" aria-labelledby="judul-sesi-belajar">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="judul-sesi-belajar" className="font-display text-[18px] font-bold">
              Sesi belajar{run.run.is_repeat ? ` · percobaan ke-${run.run.run_number}` : ''}
            </h2>
            <span className="text-[13px] tabular-nums text-muted">
              {run.progress.completed_activities}/{run.progress.total_activities} aktivitas
            </span>
          </div>
          <BarProgres
            className="mt-2"
            nilai={
              run.progress.total_activities > 0
                ? Math.round((run.progress.completed_activities / run.progress.total_activities) * 100)
                : 0
            }
            warna={run.progress.ready_to_complete ? 'bg-sukses' : 'bg-accent'}
            label="Progres aktivitas sesi ini"
          />
          {run.score.scored_activities > 0 && run.score.max > 0 && (
            <p className="mt-2 text-[12px] text-muted">
              Skor objektif sementara: {run.score.earned}/{run.score.max} dari{' '}
              {run.score.scored_activities} aktivitas yang dinilai otomatis. Latihan mandiri dan
              refleksi tidak diberi skor.
            </p>
          )}
          {run.run.content_updated && (
            <p className="mt-2 text-[12px] text-peringatan">
              Materi telah diperbarui sejak sesi ini dimulai; jawabanmu tetap tersimpan.
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2" role="list" aria-label="Daftar aktivitas lesson">
            {run.lesson.activities.map((activity, index) => {
              const stateA = run.activity_states.find((item) => item.activity_key === activity.key)
              const selesai = stateA?.latest_attempt != null
              const aktif = activity.key === aktivitasAktif?.key
              return (
                <button
                  key={activity.key}
                  type="button"
                  role="listitem"
                  onClick={() => keAktivitas(activity.key)}
                  aria-current={aktif ? 'step' : undefined}
                  aria-label={`Aktivitas ${index + 1}: ${LABEL_AKTIVITAS[activity.type]}${
                    selesai ? ' (sudah dikerjakan)' : ' (belum dikerjakan)'
                  }`}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-[13px] font-bold transition-colors ${
                    aktif
                      ? 'border-accent bg-accent text-teks'
                      : selesai
                        ? 'border-sukses bg-sukses-bg text-sukses'
                        : 'border-garis-kuat bg-surface text-muted hover:bg-secondary'
                  }`}
                >
                  {selesai && !aktif ? <IkonCentang className="h-4 w-4" /> : index + 1}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {sedangMengerjakan && run && aktivitasAktif && (
        <div className="space-y-3">
          <p className="text-[13px] font-semibold text-muted">
            Aktivitas {indeksAktif + 1} dari {run.lesson.activities.length}
          </p>
          <ActivityRenderer
            key={`${aktivitasAktif.key}:${attemptAktif?.id ?? 'baru'}:${retryKey === aktivitasAktif.key ? 'ulang' : 'hasil'}`}
            activity={aktivitasAktif}
            attempt={attemptAktif}
            showResult={attemptAktif !== null && retryKey !== aktivitasAktif.key}
            submitting={submittingKey === aktivitasAktif.key}
            error={errorKey === aktivitasAktif.key ? submitError : null}
            allowRetry={run.run.status === 'in_progress'}
            onSubmit={(response) => void kirimJawaban(aktivitasAktif.key, response)}
            onRetry={() => mulaiCoba(aktivitasAktif.key)}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            {sebelumnya ? (
              <Tombol varian="ghost" onClick={() => keAktivitas(sebelumnya.key)}>
                ← Aktivitas sebelumnya
              </Tombol>
            ) : (
              <span />
            )}
            {berikutnya && (
              <Tombol varian="secondary" onClick={() => keAktivitas(berikutnya.key)}>
                Aktivitas berikutnya →
              </Tombol>
            )}
          </div>

          {run.progress.ready_to_complete ? (
            <section className="kartu border-sukses/50 p-5" aria-labelledby="judul-siap-selesai">
              <h2 id="judul-siap-selesai" className="font-display text-[17px] font-bold">
                Semua aktivitas sudah dikerjakan
              </h2>
              <p className="mt-1 text-[14px] text-muted">
                Selesaikan lesson untuk menyimpan hasil dan membuka lesson berikutnya. Kamu masih
                bisa meninjau atau mencoba lagi aktivitas mana pun sebelum menekan tombol ini.
              </p>
              <Tombol
                className="mt-3 min-h-[44px]"
                onClick={() => void selesaikan()}
                disabled={menyelesaikan}
              >
                {menyelesaikan ? 'Menyimpan hasil…' : 'Selesaikan lesson'}
              </Tombol>
              {aksiError && (
                <div className="mt-3">
                  <PesanError>{aksiError}</PesanError>
                </div>
              )}
            </section>
          ) : (
            <p className="text-[13px] text-muted">
              Selesaikan semua aktivitas di sesi ini untuk bisa menandai lesson selesai. Kamu bisa
              berpindah nomor aktivitas kapan saja.
            </p>
          )}
        </div>
      )}

      {detail.lesson.activities.length === 0 && <Kosong>Lesson ini belum memiliki aktivitas.</Kosong>}

      <details className="kartu p-4 sm:p-5" open={!sedangMengerjakan}>
        <summary className="cursor-pointer font-display text-[18px] font-bold">
          Materi lesson
        </summary>
        <div className="mt-4">
          <MateriLesson lesson={lesson} />
        </div>
      </details>

      {state.completed && !sedangMengerjakan && (
        <div className="flex flex-wrap gap-2">
          <Link
            to={urlHasil(worldKey, lessonKey, state.latest_completed_run_id)}
            className="btn btn-secondary min-h-[44px] px-4 text-[14px]"
          >
            Lihat hasil
          </Link>
          <Link
            to={`/belajar/${encodeURIComponent(worldKey)}`}
            className="btn btn-ghost min-h-[44px] px-4 text-[14px]"
          >
            Kembali ke dunia
          </Link>
        </div>
      )}
    </div>
  )
}
