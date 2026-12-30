import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { RinaScene } from '../../components/rina/Rina'
import { JudulHalaman, KotakError, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { BarProgres, Status, Tombol } from '../../components/ui'
import { IconArrowRight, IconCheck, IconClock, IconRefresh } from '../../components/ui/Icons'
import { StatusBanner } from '../../components/ui/StatusBlock'
import { ApiError, pesanError } from '../../lib/api'
import {
  LABEL_PRIORITAS_MODUL,
  LABEL_STATUS_MODUL,
  learningApi,
  urlModulBelajar,
} from '../../lib/learningApi'
import { tanggalID } from '../../lib/label'

export default function Belajar() {
  const [params] = useSearchParams()
  const targetIdParam = params.get('target_id') || undefined
  const sessionIdParam = params.get('session_id') || undefined

  const q = useMuat(() => learningApi.path(targetIdParam), [targetIdParam])
  const [membuat, setMembuat] = useState(false)
  const [errorBuat, setErrorBuat] = useState<string | null>(null)
  const [errorKode, setErrorKode] = useState<string | null>(null)

  async function susunPath() {
    setMembuat(true)
    setErrorBuat(null)
    setErrorKode(null)
    try {
      await learningApi.generatePath({
        ...(targetIdParam ? { target_id: targetIdParam } : {}),
        ...(sessionIdParam ? { session_id: sessionIdParam } : {}),
      })
      await q.muat()
    } catch (e) {
      setErrorBuat(pesanError(e))
      setErrorKode(e instanceof ApiError ? e.code : null)
    } finally {
      setMembuat(false)
    }
  }

  const unsupportedFeatureError =
    errorKode === 'UNSUPPORTED_LOCALE' || errorKode === 'UNSUPPORTED_EXPERIENCE_LEVEL'

  const noInterviewData =
    !!q.data &&
    !q.data.eligible &&
    !q.data.path &&
    q.data.eligibility.completed_sessions === 0 &&
    q.data.eligibility.actual_evaluated_answers === 0

  const insufficientEvidence =
    !!q.data && !q.data.eligible && !q.data.path && !noInterviewData

  return (
    <div className="masuk-berurutan space-y-6 pb-8">
      <JudulHalaman
        judul="Learning Path Personal"
        rina={q.data?.path ? 'encouraging' : undefined}
        sub="Modul latihan terarah yang disusun AI berdasarkan bukti evaluasi wawancara aktualmu."
      />

      {q.memuat && <Memuat pesan="Memuat learning path personal…" bentuk="dua-kolom" />}
      {q.error && <KotakError pesan={q.error} onUlang={() => void q.muat()} />}

      {/* Empty: No interview data yet */}
      {noInterviewData && q.data && (
        <section className="card grid items-center gap-6 p-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:p-7" aria-label="Belum ada data wawancara">
          <RinaScene id="S-05" />
          <div className="space-y-3">
            <Status jenis="netral">
              {q.data.eligibility.actual_evaluated_answers}/{q.data.eligibility.min_evaluated_answers} jawaban terevaluasi AI
            </Status>
            <h2 className="type-h2 text-text">Learning Path personal belum tersedia</h2>
            <p className="type-body text-text-muted">
              {q.data.eligibility.reason ??
                `Tentukan Career Target dan selesaikan minimal satu sesi wawancara dengan ${q.data.eligibility.min_evaluated_answers} jawaban terevaluasi AI untuk memulai.`}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/latihan" className="btn btn-primary">
                Mulai latihan wawancara
                <IconArrowRight size={18} />
              </Link>
              <Link to="/target" className="btn btn-secondary">
                Kelola target karier
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Insufficient evidence */}
      {insufficientEvidence && q.data && (
        <section className="card grid items-center gap-6 p-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:p-7" aria-label="Bukti evaluasi belum cukup">
          <RinaScene id="S-05" />
          <StatusBanner
            tone="warning"
            title="Bukti evaluasi wawancara belum mencukupi"
            action={
              <div className="flex flex-wrap gap-3">
                <Link to="/latihan" className="btn btn-primary">
                  Lanjutkan latihan wawancara
                </Link>
                <Link to="/laporan" className="btn btn-secondary">
                  Lihat laporan
                </Link>
              </div>
            }
          >
            <p className="type-caption mb-1 font-semibold">
              Bukti belum cukup · {q.data.eligibility.actual_evaluated_answers}/
              {q.data.eligibility.min_evaluated_answers} jawaban valid ·{' '}
              {q.data.eligibility.completed_sessions} sesi selesai
            </p>
            <p>
              {q.data.eligibility.reason ??
                `Diperlukan minimal 1 sesi wawancara selesai dan ${q.data.eligibility.min_evaluated_answers} jawaban berbeda dengan bukti evaluasi AI yang memadai.`}
            </p>
          </StatusBanner>
        </section>
      )}

      {/* Eligible, ready to generate */}
      {q.data && q.data.eligible && !q.data.path && (
        <section className="card grid items-center gap-6 p-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:p-7" aria-label="Susun Learning Path Personal">
          <RinaScene id="S-05" />
          <div className="space-y-4">
            <Status jenis="sukses">
              Bukti evaluasi siap ({q.data.eligibility.actual_evaluated_answers} jawaban valid ·{' '}
              {q.data.eligibility.completed_sessions} sesi selesai)
            </Status>
            <h2 className="type-h2 text-text">
              Siap menyusun jalur belajar untuk {q.data.eligibility.target_role ?? 'targetmu'}
            </h2>
            <p className="type-body text-text-muted">
              AI akan menganalisis dimensi STAR terlemah dan pola kesalahan dari evaluasimu untuk membuat 1–3 modul serta soal latihan terarah.
            </p>

            {errorBuat && (
              <div className="space-y-2">
                <PesanError>{errorBuat}</PesanError>
                {unsupportedFeatureError && (
                  <p className="type-caption text-text-muted">
                    Perbarui bahasa atau tingkat pengalaman target pada halaman{' '}
                    <Link to="/target" className="font-semibold text-brand underline">
                      Target Karier
                    </Link>
                    .
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Tombol besar disabled={membuat} onClick={() => void susunPath()}>
                {membuat
                  ? 'AI sedang menyusun modul…'
                  : errorBuat && !unsupportedFeatureError
                    ? 'Coba susun lagi'
                    : 'Susun Learning Path Personal'}
              </Tombol>
              {q.data.eligibility.latest_report_id && (
                <Link
                  to={`/laporan/${q.data.eligibility.latest_report_id}`}
                  className="btn btn-secondary btn-lg"
                >
                  Lihat laporan terakhir
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Active Path: Desktop 8/4 (Timeline left, Summary right) per P10 spec */}
      {q.data?.path && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          {/* Timeline of modules */}
          <section aria-labelledby="judul-modul" className="min-w-0 space-y-4">
            <h2 id="judul-modul" className="type-h2 text-text">
              Modul latihan prioritas
            </h2>

            {q.data.path.modules.length === 0 ? (
              <div className="card space-y-3 p-5">
                <p className="type-body text-text-muted">
                  Belum ada modul latihan pada jalur belajar ini. Susun ulang dari evaluasi terbarumu.
                </p>
                {q.data.eligible && (
                  <Tombol varian="secondary" disabled={membuat} onClick={() => void susunPath()}>
                    {membuat ? 'Menyusun ulang…' : 'Susun ulang modul'}
                  </Tombol>
                )}
              </div>
            ) : (
              <ol className="relative space-y-4 before:absolute before:top-6 before:bottom-6 before:left-5 before:w-px before:bg-border">
                {q.data.path.modules.map((mod) => {
                  const passed = mod.status === 'passed'
                  return (
                    <li key={mod.module_id} className="relative pl-12">
                      <span
                        aria-hidden="true"
                        className={`absolute top-5 left-1.5 flex h-7 w-7 items-center justify-center rounded-full border text-[0.8125rem] font-bold ${
                          passed
                            ? 'border-success bg-success text-text-inverse'
                            : 'border-transparent bg-action-primary text-on-action'
                        }`}
                      >
                        {passed ? <IconCheck size={16} /> : mod.order}
                      </span>

                      <div className={`space-y-3 rounded-[20px] p-5 ${passed ? 'bg-surface-sunken' : 'bg-surface'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Status jenis={passed ? 'sukses' : mod.priority === 'high' ? 'peringatan' : 'netral'}>
                              {LABEL_STATUS_MODUL[mod.status]}
                            </Status>
                            <span className="type-caption font-semibold text-text-muted">
                              {LABEL_PRIORITAS_MODUL[mod.priority]} · Dimensi {mod.target_dimension}
                            </span>
                          </div>
                          <span className="type-caption inline-flex items-center gap-1 text-text-muted">
                            <IconClock size={14} />
                            ~{mod.estimated_minutes} menit · {mod.test_items.length} soal
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h3 className="type-h3 text-text">
                            {mod.order}. {mod.title}
                          </h3>
                          <p className="type-body text-text-muted">{mod.objective}</p>
                        </div>

                        {mod.practice_tips.length > 0 && (
                          <p className="type-caption rounded-[10px] bg-tone-sky px-3 py-2 text-text">
                            Tip praktik: {mod.practice_tips[0]}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          {mod.best_score_percentage !== null ? (
                            <p className="type-caption font-semibold text-text">
                              Skor terbaik: {Math.round(mod.best_score_percentage)}% (batas lulus{' '}
                              {Math.round(mod.pass_threshold_score)}%)
                            </p>
                          ) : (
                            <span className="type-caption text-text-muted">
                              Batas lulus {Math.round(mod.pass_threshold_score)}%
                            </span>
                          )}

                          <Link
                            to={urlModulBelajar(mod.module_id, {
                              targetId: q.data?.path?.target_id ?? targetIdParam,
                              pathId: q.data?.path?.id,
                            })}
                            className={`btn ${passed ? 'btn-secondary' : 'btn-primary'}`}
                          >
                            {passed
                              ? 'Ulangi latihan'
                              : mod.attempt_count > 0
                                ? 'Lanjutkan latihan'
                                : 'Mulai modul'}
                            <IconArrowRight size={16} />
                          </Link>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>

          {/* Right Summary Sidebar */}
          <aside className="min-w-0 space-y-4 xl:sticky xl:top-6" aria-label="Ringkasan jalur belajar">
            <div className="space-y-4 rounded-[20px] bg-tone-sky p-5">
              <div>
                <p className="type-label text-text">
                  Target: {q.data.path.target_role}
                </p>
                <h2 className="type-h3 mt-1 text-text">Ringkasan jalur belajar</h2>
                <p className="type-caption mt-0.5 text-text-muted">
                  Dibuat {tanggalID(q.data.path.created_at)}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-[0.875rem]">
                  <span className="font-semibold text-text">Progres modul</span>
                  <span className="ap-angka text-[1.5rem] text-text">
                    {q.data.path.progress.passed_modules}/{q.data.path.progress.total_modules} lulus
                  </span>
                </div>
                <BarProgres
                  warna="bg-action-primary"
                  nilai={q.data.path.progress.progress_percent}
                  label={`${q.data.path.progress.passed_modules} dari ${q.data.path.progress.total_modules} modul lulus`}
                />
              </div>

              <p className="type-body text-[0.9375rem] text-text">{q.data.path.summary}</p>

              {q.data.path.focus_dimensions.length > 0 && (
                <p className="type-caption text-text-muted">
                  <strong className="text-text">Dimensi fokus:</strong>{' '}
                  {q.data.path.focus_dimensions.join(', ')}
                </p>
              )}

              {(q.data.path.evidence_summary || q.data.path.source_report_id) && (
                <div className="space-y-1.5 rounded-[10px] bg-surface/70 p-3.5 text-[0.8125rem] text-text-muted">
                  <p>
                    <strong className="text-text">Sumber bukti:</strong>{' '}
                    {q.data.path.evidence_summary?.actual_evaluated_answers != null
                      ? `${q.data.path.evidence_summary.actual_evaluated_answers} jawaban terevaluasi AI`
                      : 'Evaluasi wawancara aktual'}
                  </p>
                  {q.data.path.source_report_id && (
                    <p>
                      <Link
                        to={`/laporan/${q.data.path.source_report_id}`}
                        className="font-semibold text-text underline underline-offset-4"
                      >
                        Lihat laporan sumber →
                      </Link>
                    </p>
                  )}
                  {q.data.path.evidence_summary &&
                    q.data.path.evidence_summary.recurring_mistakes.length > 0 && (
                      <p>
                        <strong className="text-text">Pola yang perlu diperkuat:</strong>{' '}
                        {q.data.path.evidence_summary.recurring_mistakes.join('; ')}
                      </p>
                    )}
                </div>
              )}

              <p className="type-caption text-text-muted">
                Estimasi total ~{q.data.path.estimated_total_minutes} menit ·{' '}
                {q.data.path.progress.total_attempts} percobaan tes
              </p>

              {errorBuat && <PesanError>{errorBuat}</PesanError>}

              {q.data.eligible && (
                <Tombol varian="secondary" penuh disabled={membuat} onClick={() => void susunPath()}>
                  <IconRefresh size={16} />
                  {membuat
                    ? 'Menyusun ulang…'
                    : errorBuat
                      ? 'Coba perbarui lagi'
                      : 'Perbarui dari evaluasi terbaru'}
                </Tombol>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
