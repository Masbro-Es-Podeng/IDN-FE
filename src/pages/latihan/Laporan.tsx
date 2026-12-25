import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EvaluasiKartu } from '../../components/EvaluasiKartu'
import { Tombol } from '../../components/ui'
import { KotakError, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api, ApiError, pesanError } from '../../lib/api'
import {
  coachingApi,
  type CoachingArtifact,
  type CoachingInstructorPayload,
  type CoachingReviewPayload,
  type CoachingSummaryPayload,
  type CoachingSummaryStyle,
} from '../../lib/coachingApi'
import { DIMENSI_STAR, JENIS_INTERVIEW, STATUS_LAPORAN, STATUS_SESI, URUTAN_STAR, tanggalID } from '../../lib/label'
import { learningApi, urlLearningPath, type LearningPathOverview } from '../../lib/learningApi'
import type { HasilEvaluasiSesi, Rapor } from '../../lib/tipeApi'

export default function Laporan() {
  const { id = '' } = useParams()
  // GET /reports/:id menerima report_id atau session_id
  const r = useMuat(
    () =>
      api.get<Rapor>(`/api/v1/reports/${id}`).catch((e) => {
        // Laporan belum punya record → ambil laporan sesi langsung
        if (e instanceof ApiError && e.status === 404) return api.get<Rapor>(`/api/v1/interview/sessions/${id}/report`)
        throw e
      }),
    [id],
  )
  const [membuat, setMembuat] = useState(false)
  const [errorBuat, setErrorBuat] = useState<string | null>(null)
  const [lpStatus, setLpStatus] = useState<LearningPathOverview | null>(null)
  const [reviewArt, setReviewArt] = useState<CoachingArtifact<CoachingReviewPayload> | null>(null)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewErr, setReviewErr] = useState<string | null>(null)
  const [summaryStyle, setSummaryStyle] = useState<CoachingSummaryStyle>('brief')
  const [summaries, setSummaries] = useState<Record<string, CoachingArtifact<CoachingSummaryPayload>>>({})
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryErr, setSummaryErr] = useState<string | null>(null)
  const [instructors, setInstructors] = useState<Record<string, CoachingArtifact<CoachingInstructorPayload>>>({})
  const [instructorLoading, setInstructorLoading] = useState<Record<string, boolean>>({})
  const [instructorErr, setInstructorErr] = useState<Record<string, string | null>>({})
  const sudahMinta = useRef(false)

  const targetIdSesi = r.data?.session.interview_target_id ?? null
  const sessionIdAktif = r.data?.session.id ?? null
  const sesiSelesai = r.data?.session.status === 'completed'

  useEffect(() => {
    if (!sessionIdAktif) return
    let aktif = true
    coachingApi
      .listForSession(sessionIdAktif)
      .then((res) => {
        if (!aktif) return
        setReviewArt((prev) => prev ?? res.review)
        setSummaries((prev) => {
          const sumMap: Record<string, CoachingArtifact<CoachingSummaryPayload>> = { ...prev }
          for (const item of res.summaries) {
            if (item.status === 'completed' && item.payload && !sumMap[item.variant_key]) {
              sumMap[item.variant_key] = item
            }
          }
          return sumMap
        })
        setInstructors((prev) => {
          const instMap: Record<string, CoachingArtifact<CoachingInstructorPayload>> = { ...prev }
          for (const item of res.instructors) {
            if (item.turn_id && item.status === 'completed' && item.payload && !instMap[item.turn_id]) {
              instMap[item.turn_id] = item
            }
          }
          return instMap
        })
      })
      .catch(() => {})
    return () => {
      aktif = false
    }
  }, [sessionIdAktif])

  async function muatReview(force = false) {
    if (!sessionIdAktif) return
    setReviewLoading(true)
    setReviewErr(null)
    try {
      const res = await coachingApi.requestReview(sessionIdAktif, force)
      setReviewArt(res.artifact)
    } catch (e) {
      setReviewErr(pesanError(e))
    } finally {
      setReviewLoading(false)
    }
  }

  async function muatRingkasan(style: CoachingSummaryStyle, force = false) {
    if (!sessionIdAktif) return
    setSummaryStyle(style)
    setSummaryLoading(true)
    setSummaryErr(null)
    try {
      const res = await coachingApi.requestSummary(sessionIdAktif, style, force)
      setSummaries((prev) => ({ ...prev, [style]: res.artifact }))
    } catch (e) {
      setSummaryErr(pesanError(e))
    } finally {
      setSummaryLoading(false)
    }
  }

  async function muatInstruktur(turnId: string, force = false) {
    if (!sessionIdAktif) return
    setInstructorLoading((prev) => ({ ...prev, [turnId]: true }))
    setInstructorErr((prev) => ({ ...prev, [turnId]: null }))
    try {
      const res = await coachingApi.requestInstructor(sessionIdAktif, {
        turn_id: turnId,
        force_refresh: force,
      })
      setInstructors((prev) => ({ ...prev, [turnId]: res.artifact }))
    } catch (e) {
      setInstructorErr((prev) => ({ ...prev, [turnId]: pesanError(e) }))
    } finally {
      setInstructorLoading((prev) => ({ ...prev, [turnId]: false }))
    }
  }

  useEffect(() => {
    if (!sesiSelesai) return
    let aktif = true
    learningApi
      .path(targetIdSesi)
      .then((res) => {
        if (aktif) setLpStatus(res)
      })
      .catch(() => {})
    return () => {
      aktif = false
    }
  }, [sesiSelesai, targetIdSesi])

  /** POST /interview/sessions/:id/evaluate — minta laporan sesi ke AI/ML, lalu muat ulang. */
  async function buatLaporan(sessionId: string) {
    setMembuat(true)
    setErrorBuat(null)
    try {
      await api.post<HasilEvaluasiSesi>(`/api/v1/interview/sessions/${sessionId}/evaluate`, {})
      await r.muat()
    } catch (e) {
      setErrorBuat(pesanError(e))
    } finally {
      setMembuat(false)
    }
  }

  // Sesi selesai tapi laporan AI belum dibuat → minta sekali secara otomatis.
  const perluDibuat = !!r.data && r.data.session.status === 'completed' && (!r.data.report_id || r.data.summary.evaluation_status === 'pending') && r.data.summary.evaluated_turns > 0
  useEffect(() => {
    if (perluDibuat && r.data && !sudahMinta.current) {
      sudahMinta.current = true
      void buatLaporan(r.data.session.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perluDibuat])

  if (r.memuat) return <Memuat pesan="Memuat laporan…" />
  if (r.error || !r.data) return <KotakError pesan={r.error ?? 'Laporan tidak ditemukan.'} onUlang={() => void r.muat()} />
  const { session: s, summary: sum, turns } = r.data
  const cukup = sum.overall_score !== null
  const lemah = turns.filter((t) => sum.weak_turn_ids.includes(t.turn_id))

  // Dua dimensi terlemah yang punya skor → prioritas perbaikan
  const prioritas = URUTAN_STAR.filter((d) => sum.dimension_scores[d] != null)
    .sort((a, b) => (sum.dimension_scores[a] ?? 0) - (sum.dimension_scores[b] ?? 0))
    .slice(0, 2)

  return (
    <article className="space-y-5 pb-10 print:pb-0">
      <div className="flex items-center justify-between print:hidden">
        <Link to="/laporan" className="text-[14px] font-semibold text-muted hover:underline">← Semua laporan</Link>
        <Tombol varian="secondary" onClick={() => window.print()}>Cetak / simpan PDF</Tombol>
      </div>

      <header>
        <span className="label-kecil">Laporan latihan wawancara · {tanggalID(s.completed_at ?? s.started_at)}</span>
        <h1 className="mt-1 font-display text-[26px] font-bold leading-tight">{s.target_role}{s.company_name ? ` · ${s.company_name}` : ''}</h1>
        <p className="text-[14px] text-muted">
          {JENIS_INTERVIEW[s.interview_type]?.nama ?? s.interview_type} · {s.total_questions} pertanyaan · {s.modality === 'voice' ? 'suara' : 'teks'} · {STATUS_SESI[s.status] ?? s.status} · {sum.evaluated_turns}/{sum.total_turns} dinilai · {STATUS_LAPORAN[sum.evaluation_status] ?? sum.evaluation_status}
        </p>
      </header>

      {(membuat || errorBuat || (s.status === 'completed' && sum.evaluation_status !== 'completed' && sum.evaluated_turns > 0)) && (
        <section className="kartu space-y-2 p-4 print:hidden" aria-live="polite">
          {membuat ? (
            <p className="flex items-center gap-3 text-[14px] text-muted">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
              Meminta AI menyusun laporan sesi…
            </p>
          ) : (
            <>
              {errorBuat && <PesanError>{errorBuat}</PesanError>}
              <Tombol varian="secondary" onClick={() => void buatLaporan(s.id)}>{errorBuat ? 'Coba buat laporan lagi' : 'Buat ulang laporan AI'}</Tombol>
            </>
          )}
        </section>
      )}

      <section className={`rounded-2xl p-5 ${cukup ? 'bg-secondary' : 'border border-dashed border-garis-kuat'}`}>
        {cukup ? (
          <>
            <span className="label-kecil">Skor keseluruhan</span>
            <p className="font-display text-[40px] font-bold tabular-nums">
              {Math.round(sum.overall_score!)}
              <span className="text-[18px] font-normal text-muted"> / 100</span>
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-[20px] font-bold">Skor keseluruhan belum tersedia dari AI</p>
            <p className="mt-1 text-[14px] text-muted">Skor muncul bila evaluasi AI selesai dan bukti dari jawabanmu cukup. Lihat rincian per pertanyaan di bawah.</p>
          </>
        )}
        {sum.summary_text && <p className="mt-3 text-[15px]">{sum.summary_text}</p>}
      </section>

      {(sum.strengths.length > 0 || sum.weaknesses.length > 0 || sum.improvement_suggestions.length > 0) && (
        <section className="grid gap-3 sm:grid-cols-3">
          {(
            [
              ['Kekuatan', sum.strengths],
              ['Kelemahan', sum.weaknesses],
              ['Saran perbaikan', sum.improvement_suggestions],
            ] as const
          ).map(([judul, isi]) =>
            isi.length ? (
              <div key={judul} className="kartu p-4">
                <h2 className="mb-1 font-display text-[16px] font-bold">{judul}</h2>
                <ul className="list-disc space-y-1 pl-5 text-[14px]">{isi.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            ) : null,
          )}
        </section>
      )}

      <section className="kartu p-5" aria-labelledby="judul-dimensi">
        <h2 id="judul-dimensi" className="font-display text-[18px] font-bold">Enam dimensi</h2>
        <ul className="mt-3 space-y-3">
          {URUTAN_STAR.map((d) => {
            const v = sum.dimension_scores[d]
            return (
              <li key={d}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[14px] font-semibold">{DIMENSI_STAR[d].nama}</span>
                  <span className="text-[13px] tabular-nums text-muted">{v == null ? 'Tidak disebutkan' : `${Math.round(v)}/100`}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                  {v != null && <div className="h-full rounded-full bg-primary/70" style={{ width: `${v}%` }} />}
                </div>
                <p className="text-[12px] text-muted">{DIMENSI_STAR[d].ket}</p>
              </li>
            )
          })}
        </ul>
      </section>

      {prioritas.length > 0 && sum.improvement_suggestions.length === 0 && (
        <section className="kartu p-5">
          <h2 className="font-display text-[18px] font-bold">Prioritas perbaikan</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">
            {prioritas.map((d) => (
              <li key={d}><strong>{DIMENSI_STAR[d].nama}</strong>: {DIMENSI_STAR[d].ket.toLowerCase()} perlu dijelaskan lebih spesifik.</li>
            ))}
          </ul>
        </section>
      )}

      <section className="kartu space-y-4 p-5 print:hidden" aria-labelledby="judul-coaching">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="judul-coaching" className="font-display text-[18px] font-bold">Coaching & Ringkasan AI</h2>
            <p className="text-[12px] text-muted">Panduan tambahan dari bukti jawabanmu. Tidak mengubah skor resmi laporan.</p>
          </div>
          <span className="pill text-[11px]">Coaching tambahan · bukan skor resmi</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-garis p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold">Review Mendalam</h3>
              <Tombol varian="secondary" onClick={() => void muatReview(Boolean(reviewArt?.payload))} disabled={reviewLoading || sum.evaluated_turns === 0}>
                {reviewLoading ? 'Menyusun…' : reviewArt?.payload ? 'Muat ulang' : 'Minta Review AI'}
              </Tombol>
            </div>
            {reviewErr && <PesanError>{reviewErr}</PesanError>}
            {reviewArt?.payload ? (
              <div className="space-y-2 text-[14px]">
                <p>{reviewArt.payload.review_narrative}</p>
                {reviewArt.payload.actionable_checklist.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-[13px]">
                    {reviewArt.payload.actionable_checklist.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </div>
            ) : !reviewLoading && !reviewErr ? (
              <p className="text-[13px] text-muted">Klik tombol di atas untuk menyusun review coaching berbasis jawaban tersimpan.</p>
            ) : null}
          </div>

          <div className="space-y-2 rounded-xl border border-garis p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Ringkasan</h3>
              <div className="flex gap-1" role="group" aria-label="Gaya ringkasan">
                {(['brief', 'detailed', 'bullet_points'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={summaryStyle === st}
                    onClick={() => void muatRingkasan(st, false)}
                    disabled={summaryLoading || sum.evaluated_turns === 0}
                    className={`rounded-lg px-2.5 py-1 text-[12px] font-semibold ${summaryStyle === st ? 'bg-primary text-white' : 'bg-secondary text-muted'}`}
                  >
                    {st === 'brief' ? 'Singkat' : st === 'detailed' ? 'Rinci' : 'Poin'}
                  </button>
                ))}
              </div>
            </div>
            {summaryErr && <PesanError>{summaryErr}</PesanError>}
            {summaryLoading ? (
              <p className="text-[13px] text-muted">Menyusun ringkasan…</p>
            ) : summaries[summaryStyle]?.payload ? (
              <div className="space-y-2 text-[14px]">
                <p>{summaries[summaryStyle]!.payload!.executive_summary}</p>
                {summaries[summaryStyle]!.payload!.key_points.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-[13px]">
                    {summaries[summaryStyle]!.payload!.key_points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                )}
                <p className="text-[12px] text-muted">Fokus berikutnya: {summaries[summaryStyle]!.payload!.next_focus}</p>
              </div>
            ) : !summaryErr ? (
              <p className="text-[13px] text-muted">Pilih gaya ringkasan untuk menampilkan rangkuman sesi.</p>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="judul-per">
        <h2 id="judul-per" className="mb-3 font-display text-[18px] font-bold">Per pertanyaan</h2>
        <ol className="space-y-4">
          {turns.map((t) => {
            const ev = t.latest_attempt?.latest_evaluation
            const inst = instructors[t.turn_id]?.payload
            const instBusy = Boolean(instructorLoading[t.turn_id])
            const instErrMsg = instructorErr[t.turn_id]
            return (
              <li key={t.turn_id} className="kartu break-inside-avoid p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{t.turn_order}. {t.question_text}</h3>
                  {sum.weak_turn_ids.includes(t.turn_id) && <span className="pill shrink-0 text-[12px]">perlu dilatih</span>}
                </div>
                <p className="mt-1 text-[12px] text-muted">
                  {t.latest_attempt
                    ? `Percobaan ke-${t.latest_attempt.attempt_number} · ${t.latest_attempt.transcript_source === 'voice' ? 'suara' : 'teks'}${t.latest_attempt.transcript_edited ? ' · transkrip diedit' : ''} · ${t.retry_count} kali ulang`
                    : 'Belum dijawab'}
                </p>
                {ev ? <div className="mt-3"><EvaluasiKartu ev={ev} ringkas /></div> : <p className="mt-2 text-[14px] text-muted">Belum ada evaluasi.</p>}
                {t.latest_attempt && (
                  <div className="mt-3 border-t border-garis pt-3 print:hidden">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-muted">Diagnosis Instruktur AI (coaching)</span>
                      <Tombol varian="ghost" onClick={() => void muatInstruktur(t.turn_id, Boolean(inst))} disabled={instBusy}>
                        {instBusy ? 'Menganalisis…' : inst ? 'Muat ulang diagnosis' : 'Tanya Instruktur AI'}
                      </Tombol>
                    </div>
                    {instErrMsg && <div className="mt-2"><PesanError>{instErrMsg}</PesanError></div>}
                    {inst && (
                      <div className="mt-2 space-y-2 rounded-xl bg-secondary/60 p-3 text-[13px]">
                        <p>{inst.instructor_guidance}</p>
                        {inst.step_by_step_fix.length > 0 && (
                          <ol className="list-decimal space-y-1 pl-5">
                            {inst.step_by_step_fix.map((sItem) => <li key={sItem}>{sItem}</li>)}
                          </ol>
                        )}
                        <p className="text-[12px] text-muted"><strong>Template jawaban:</strong> {inst.answer_structure_template}</p>
                      </div>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      {s.status === 'completed' && lpStatus && !lpStatus.eligible && !lpStatus.path && (
        <section className="kartu space-y-2 p-4 print:hidden" aria-label="Syarat Learning Path">
          <h2 className="font-display text-[16px] font-bold">Learning Path Personal belum memenuhi syarat</h2>
          <p className="text-[14px] text-muted">
            {lpStatus.eligibility.reason ??
              `Diperlukan minimal ${lpStatus.eligibility.min_evaluated_answers} jawaban wawancara dengan bukti evaluasi AI yang memadai (saat ini ${lpStatus.eligibility.actual_evaluated_answers}).`}
          </p>
        </section>
      )}

      <div className="flex flex-col gap-2 sm:flex-row print:hidden">
        {s.status === 'in_progress' || s.status === 'paused' || s.status === 'created' ? (
          <Link to={`/latihan/sesi/${s.id}`} className="btn btn-accent flex-1">Lanjutkan sesi</Link>
        ) : lpStatus?.path ? (
          <Link
            to={urlLearningPath({ targetId: s.interview_target_id, sessionId: s.id })}
            className="btn btn-accent flex-1"
          >
            Buka Learning Path Personal ({lpStatus.path.progress.passed_modules}/{lpStatus.path.progress.total_modules} modul)
          </Link>
        ) : lpStatus?.eligible || (!lpStatus && sum.sufficient_turns >= 2) ? (
          <Link
            to={urlLearningPath({ targetId: s.interview_target_id, sessionId: s.id })}
            className="btn btn-accent flex-1"
          >
            Susun Learning Path Personal
          </Link>
        ) : (
          <Link to="/latihan" className="btn btn-accent flex-1">Lanjutkan latihan untuk buka Learning Path</Link>
        )}
        <Link to="/latihan" className="btn btn-secondary flex-1">{lemah.length ? 'Latihan ulang' : 'Latihan lagi'}</Link>
        <Link to="/progres" className="btn btn-ghost flex-1">Lihat progres</Link>
      </div>

      <p className="text-[12px] text-muted">
        {r.data.evaluation_limits} Ini simulasi latihan, bukan penilaian resmi atau prediksi hasil rekrutmen. {sum.evaluation_version ? `Evaluasi ${sum.evaluation_version} · ` : ''}Rubrik {s.rubric_version ?? 'belum ditetapkan'} · model {s.model_manifest_version ?? 'belum ditetapkan'}.
      </p>
    </article>
  )
}
