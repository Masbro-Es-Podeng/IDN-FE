import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { JudulHalaman, KotakError, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { BarProgres, Tombol } from '../../components/ui'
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
    <div className="space-y-6 pb-8">
      <JudulHalaman
        judul="Learning Path Personal"
        sub="Disusun oleh AI berdasarkan bukti evaluasi wawancara aktualmu. Tidak ada modul generik atau data contoh."
      />

      {q.memuat && <Memuat pesan="Memuat learning path personal…" />}
      {q.error && <KotakError pesan={q.error} onUlang={() => void q.muat()} />}

      {noInterviewData && q.data && (
        <section className="kartu space-y-4 p-6" aria-label="Belum ada data wawancara">
          <span className="pill text-[12px]">
            {q.data.eligibility.actual_evaluated_answers}/{q.data.eligibility.min_evaluated_answers} jawaban terevaluasi AI
          </span>
          <h2 className="font-display text-[20px] font-bold">
            Learning Path personal belum tersedia
          </h2>
          <p className="text-[15px] text-muted">
            {q.data.eligibility.reason ??
              `Tentukan Career Target dan selesaikan minimal satu sesi wawancara dengan ${q.data.eligibility.min_evaluated_answers} jawaban terevaluasi AI untuk memulai.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/latihan" className="btn btn-accent">
              Mulai latihan wawancara
            </Link>
            <Link to="/target" className="btn btn-secondary">
              Kelola target karier
            </Link>
          </div>
        </section>
      )}

      {insufficientEvidence && q.data && (
        <section className="kartu space-y-4 p-6" aria-label="Bukti evaluasi belum cukup">
          <span className="pill text-[12px]">
            Bukti belum cukup · {q.data.eligibility.actual_evaluated_answers}/{q.data.eligibility.min_evaluated_answers} jawaban valid · {q.data.eligibility.completed_sessions} sesi selesai
          </span>
          <h2 className="font-display text-[20px] font-bold">
            Bukti evaluasi wawancara belum mencukupi
          </h2>
          <p className="text-[15px] text-muted">
            {q.data.eligibility.reason ??
              `Diperlukan minimal 1 sesi wawancara selesai dan ${q.data.eligibility.min_evaluated_answers} jawaban berbeda dengan bukti evaluasi AI yang memadai.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/latihan" className="btn btn-accent">
              Lanjutkan latihan wawancara
            </Link>
            <Link to="/laporan" className="btn btn-secondary">
              Lihat laporan
            </Link>
          </div>
        </section>
      )}

      {q.data && q.data.eligible && !q.data.path && (
        <section className="kartu space-y-4 p-6" aria-label="Susun Learning Path Personal">
          <span className="pill text-[12px]">
            Bukti evaluasi siap ({q.data.eligibility.actual_evaluated_answers} jawaban valid · {q.data.eligibility.completed_sessions} sesi selesai)
          </span>
          <h2 className="font-display text-[20px] font-bold">
            Siap menyusun jalur belajar untuk {q.data.eligibility.target_role ?? 'targetmu'}
          </h2>
          <p className="text-[15px] text-muted">
            AI akan menganalisis dimensi STAR terlemah dan pola kesalahan dari evaluasimu untuk membuat 1–3 modul serta soal latihan terarah.
          </p>
          {errorBuat && (
            <div className="space-y-2">
              <PesanError>{errorBuat}</PesanError>
              {unsupportedFeatureError && (
                <p className="text-[13px] text-muted">
                  Perbarui bahasa atau tingkat pengalaman target pada halaman{' '}
                  <Link to="/target" className="font-semibold underline">
                    Target Karier
                  </Link>
                  .
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Tombol disabled={membuat} onClick={() => void susunPath()}>
              {membuat
                ? 'AI sedang menyusun modul…'
                : errorBuat && !unsupportedFeatureError
                  ? 'Coba susun lagi'
                  : 'Susun Learning Path Personal'}
            </Tombol>
            {q.data.eligibility.latest_report_id && (
              <Link to={`/laporan/${q.data.eligibility.latest_report_id}`} className="btn btn-secondary">
                Lihat laporan terakhir
              </Link>
            )}
          </div>
        </section>
      )}

      {q.data?.path && (
        <>
          <section className="kartu space-y-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="label-kecil">
                  Target: {q.data.path.target_role} · Dibuat {tanggalID(q.data.path.created_at)}
                </span>
                <h2 className="mt-1 font-display text-[20px] font-bold">Ringkasan jalur belajar</h2>
              </div>
              <span className="pill text-[12px]">
                {q.data.path.progress.passed_modules}/{q.data.path.progress.total_modules} modul lulus
              </span>
            </div>

            <p className="text-[15px]">{q.data.path.summary}</p>

            {q.data.path.focus_dimensions.length > 0 && (
              <div className="flex flex-wrap gap-2" aria-label="Dimensi fokus">
                {q.data.path.focus_dimensions.map((dim) => (
                  <span key={dim} className="pill text-[12px]">
                    Fokus: {dim}
                  </span>
                ))}
              </div>
            )}

            {(q.data.path.evidence_summary || q.data.path.source_report_id) && (
              <div className="rounded-xl bg-secondary p-3.5 text-[13px] text-muted space-y-1">
                <p>
                  <strong className="text-teks">Sumber bukti:</strong>{' '}
                  {q.data.path.evidence_summary?.actual_evaluated_answers != null
                    ? `${q.data.path.evidence_summary.actual_evaluated_answers} jawaban terevaluasi AI`
                    : 'Evaluasi wawancara aktual'}
                  {q.data.path.source_report_id && (
                    <>
                      {' · '}
                      <Link
                        to={`/laporan/${q.data.path.source_report_id}`}
                        className="font-semibold text-teks underline"
                      >
                        Lihat laporan sumber
                      </Link>
                    </>
                  )}
                </p>
                {q.data.path.evidence_summary &&
                  q.data.path.evidence_summary.recurring_mistakes.length > 0 && (
                    <p>
                      <strong className="text-teks">Pola yang perlu diperkuat:</strong>{' '}
                      {q.data.path.evidence_summary.recurring_mistakes.join('; ')}
                    </p>
                  )}
              </div>
            )}

            <BarProgres
              nilai={q.data.path.progress.progress_percent}
              label={`${q.data.path.progress.passed_modules} dari ${q.data.path.progress.total_modules} modul lulus`}
            />

            {errorBuat && <PesanError>{errorBuat}</PesanError>}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
              <span>
                Estimasi total ~{q.data.path.estimated_total_minutes} menit ·{' '}
                {q.data.path.progress.total_attempts} percobaan tes
              </span>
              {q.data.eligible && (
                <Tombol varian="secondary" disabled={membuat} onClick={() => void susunPath()}>
                  {membuat
                    ? 'Menyusun ulang…'
                    : errorBuat
                      ? 'Coba perbarui lagi'
                      : 'Perbarui dari evaluasi terbaru'}
                </Tombol>
              )}
            </div>
          </section>

          <section aria-labelledby="judul-modul">
            <h2 id="judul-modul" className="mb-3 font-display text-[18px] font-bold">
              Modul latihan prioritas
            </h2>
            {q.data.path.modules.length === 0 ? (
              <div className="kartu space-y-3 p-5">
                <p className="text-[14px] text-muted">
                  Belum ada modul latihan pada jalur belajar ini. Susun ulang dari evaluasi terbarumu.
                </p>
                {q.data.eligible && (
                  <Tombol varian="secondary" disabled={membuat} onClick={() => void susunPath()}>
                    {membuat ? 'Menyusun ulang…' : 'Susun ulang modul'}
                  </Tombol>
                )}
              </div>
            ) : (
              <ol className="space-y-3">
                {q.data.path.modules.map((mod) => (
                  <li key={mod.module_id} className="kartu p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                          <span className="pill">{LABEL_PRIORITAS_MODUL[mod.priority]}</span>
                          <span className="pill">{LABEL_STATUS_MODUL[mod.status]}</span>
                          <span className="pill">Dimensi: {mod.target_dimension}</span>
                          <span>
                            ~{mod.estimated_minutes} menit · {mod.test_items.length} soal
                          </span>
                        </div>
                        <h3 className="font-display text-[18px] font-bold">
                          {mod.order}. {mod.title}
                        </h3>
                        <p className="text-[14px] text-muted">{mod.objective}</p>
                        {mod.practice_tips.length > 0 && (
                          <p className="text-[13px] text-muted">
                            Tip praktik: {mod.practice_tips[0]}
                          </p>
                        )}
                        {mod.best_score_percentage !== null && (
                          <p className="text-[13px] font-semibold">
                            Skor tes modul terbaik: {Math.round(mod.best_score_percentage)}% (batas lulus{' '}
                            {Math.round(mod.pass_threshold_score)}%)
                          </p>
                        )}
                      </div>
                      <Link
                        to={urlModulBelajar(mod.module_id, {
                          targetId: q.data?.path?.target_id ?? targetIdParam,
                          pathId: q.data?.path?.id,
                        })}
                        className={`btn shrink-0 ${mod.status === 'passed' ? 'btn-secondary' : 'btn-accent'}`}
                      >
                        {mod.status === 'passed'
                          ? 'Ulangi latihan'
                          : mod.attempt_count > 0
                            ? 'Lanjutkan latihan'
                            : 'Mulai modul'}
                      </Link>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </div>
  )
}
