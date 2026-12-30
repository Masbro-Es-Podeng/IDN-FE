import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AngkaNaik, Tampak } from '../../components/app/Dasbor'
import { EvaluasiKartu } from '../../components/EvaluasiKartu'
import { Status, Tombol } from '../../components/ui'
import { IconArrowLeft, IconPrinter, IconVolume2 } from '../../components/ui/Icons'
import { PendingBlock, StatusBanner } from '../../components/ui/StatusBlock'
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
import { bicara, dukungan, hentikanBicara } from '../../lib/suara'
import type { HasilEvaluasiSesi, Pengaturan, Rapor } from '../../lib/tipeApi'

const TOC_ITEMS = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'dimensi', label: 'Enam dimensi' },
  { id: 'coaching', label: 'Coaching AI' },
  { id: 'per-pertanyaan', label: 'Per pertanyaan' },
] as const

export default function Laporan() {
  const { id = '' } = useParams()
  const r = useMuat(
    () =>
      api.get<Rapor>(`/api/v1/reports/${id}`).catch((e) => {
        if (e instanceof ApiError && e.status === 404) return api.get<Rapor>(`/api/v1/interview/sessions/${id}/report`)
        throw e
      }),
    [id],
  )
  const setelan = useMuat(() => api.get<Pengaturan>('/api/v1/settings'))
  const [sedangBicaraId, setSedangBicaraId] = useState<string | null>(null)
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

  useEffect(() => () => hentikanBicara(), [])

  function putarSuara(kunci: string, teksSuara: string, locale?: string) {
    if (sedangBicaraId === kunci) {
      hentikanBicara()
      setSedangBicaraId(null)
      return
    }
    const cleaned = teksSuara.trim()
    if (!cleaned) return
    setSedangBicaraId(kunci)
    void bicara(cleaned, {
      lang: locale || 'id-ID',
      rate: (setelan.data?.voice_rate ?? 100) / 100,
      volume: (setelan.data?.voice_volume ?? 100) / 100,
    }).finally(() => {
      setSedangBicaraId((prev) => (prev === kunci ? null : prev))
    })
  }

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

  const perluDibuat =
    !!r.data &&
    r.data.session.status === 'completed' &&
    (!r.data.report_id || r.data.summary.evaluation_status === 'pending') &&
    r.data.summary.evaluated_turns > 0

  useEffect(() => {
    if (perluDibuat && r.data && !sudahMinta.current) {
      sudahMinta.current = true
      void buatLaporan(r.data.session.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perluDibuat])

  if (r.memuat) return <Memuat pesan="Memuat laporan…" bentuk="halaman" />
  if (r.error || !r.data) {
    return <KotakError pesan={r.error ?? 'Laporan tidak ditemukan.'} onUlang={() => void r.muat()} />
  }

  const { session: s, summary: sum, turns } = r.data
  const cukup = sum.overall_score !== null
  const lemah = turns.filter((t) => sum.weak_turn_ids.includes(t.turn_id))
  const prioritas = URUTAN_STAR.filter((d) => sum.dimension_scores[d] != null)
    .sort((a, b) => (sum.dimension_scores[a] ?? 0) - (sum.dimension_scores[b] ?? 0))
    .slice(0, 2)

  return (
    <div className="masuk-berurutan space-y-6 pb-10 print:pb-0">
      {/* Top action row */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/laporan" className="btn btn-tertiary -ml-2 px-2.5 text-text-muted">
          <IconArrowLeft size={18} />
          Semua laporan
        </Link>
        <Tombol varian="secondary" onClick={() => window.print()}>
          <IconPrinter size={18} />
          Cetak / simpan PDF
        </Tombol>
      </div>

      {/* Responsive Report layout per P09 spec: Desktop sticky TOC (3 cols) + calm reading column (720px max) */}
      <div className="grid items-start gap-8 xl:grid-cols-[200px_minmax(0,1fr)]">
        {/* Desktop sticky TOC */}
        <nav
          aria-label="Daftar isi laporan"
          className="hidden xl:sticky xl:top-6 xl:block print:hidden"
        >
          <p className="type-caption mb-2 font-semibold text-text-muted">Daftar isi</p>
          <ul className="space-y-1 border-l border-border pl-3">
            {TOC_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="block rounded-[8px] py-1.5 text-[0.875rem] font-medium text-text-muted transition-colors hover:text-brand"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Main reading column (max-width 720px per design.md §6) */}
        <article className="min-w-0 max-w-[840px] space-y-6">
          <header className="space-y-2">
            <p className="type-label text-text-muted">
              Laporan latihan wawancara · {tanggalID(s.completed_at ?? s.started_at)}
            </p>
            <h1 className="ap-judul text-text">
              {s.target_role}
              {s.company_name ? ` · ${s.company_name}` : ''}
            </h1>
            <p className="type-caption text-text-muted">
              {JENIS_INTERVIEW[s.interview_type]?.nama ?? s.interview_type} · {s.total_questions} pertanyaan ·{' '}
              {s.modality === 'voice' ? 'Suara & teks' : 'Teks'} · {STATUS_SESI[s.status] ?? s.status} ·{' '}
              {sum.evaluated_turns}/{sum.total_turns} dinilai ·{' '}
              {STATUS_LAPORAN[sum.evaluation_status] ?? sum.evaluation_status}
            </p>
          </header>

          {/* Tablet horizontal jump tabs (md to xl) */}
          <nav
            aria-label="Navigasi seksi laporan"
            className="hidden gap-2 border-b border-border pb-2 md:flex xl:hidden print:hidden"
          >
            {TOC_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="flex min-h-[44px] items-center rounded-[10px] px-3 text-[0.875rem] font-semibold text-text-muted hover:bg-surface-sunken hover:text-text"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Pending / Rebuild evaluation status */}
          {(membuat || errorBuat || (s.status === 'completed' && sum.evaluation_status !== 'completed' && sum.evaluated_turns > 0)) && (
            <div className="print:hidden">
              {membuat ? (
                <PendingBlock
                  title="Evaluasi laporan sedang disusun"
                  description="AI sedang merangkum seluruh jawaban yang dinilai. Hasil akan otomatis tampil setelah selesai."
                />
              ) : (
                <div className="space-y-2">
                  {errorBuat && <PesanError>{errorBuat}</PesanError>}
                  <Tombol varian="secondary" onClick={() => void buatLaporan(s.id)}>
                    {errorBuat ? 'Coba buat laporan lagi' : 'Buat ulang laporan AI'}
                  </Tombol>
                </div>
              )}
            </div>
          )}

          {/* Summary / Canonical Score */}
          <section id="ringkasan" className="space-y-4">
            {cukup ? (
              <div className="grid gap-5 rounded-[20px] bg-tone-peach p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end sm:gap-8 md:p-7">
                <div>
                  <p className="type-label text-text">Skor keseluruhan resmi (skala 0–100)</p>
                  <p className="ap-angka mt-4 text-text">
                    <AngkaNaik nilai={Math.round(sum.overall_score!)} className="text-[7.5rem]" />
                    <span className="text-[2rem]"> / 100</span>
                  </p>
                </div>
                {sum.summary_text && (
                  <p className="max-w-[44ch] text-[1.125rem] leading-snug font-medium text-text">{sum.summary_text}</p>
                )}
              </div>
            ) : (
              <StatusBanner tone="warning" title="Skor keseluruhan belum tersedia dari AI">
                <p>
                  Bukti dari jawabanmu belum cukup untuk menghitung skor keseluruhan, atau evaluasi belum selesai. Tidak ada skor tebakan atau angka nol yang ditampilkan. Lihat rincian per pertanyaan di bawah.
                </p>
                {sum.summary_text && <p className="mt-2">{sum.summary_text}</p>}
              </StatusBanner>
            )}

            {(sum.strengths.length > 0 || sum.weaknesses.length > 0 || sum.improvement_suggestions.length > 0) && (
              <div className="card grid divide-y divide-border md:auto-cols-fr md:grid-flow-col md:divide-x md:divide-y-0">
                {(
                  [
                    ['Kekuatan', sum.strengths],
                    ['Kelemahan', sum.weaknesses],
                    ['Saran perbaikan', sum.improvement_suggestions],
                  ] as const
                ).map(([judul, isi]) =>
                  isi.length ? (
                    <div key={judul} className="p-5">
                      <h2 className="type-h3 mb-2 text-text">{judul}</h2>
                      <ul className="list-disc space-y-1.5 pl-5 text-[0.9375rem] text-text">
                        {isi.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null,
                )}
              </div>
            )}
          </section>

          {/* Six Dimensions */}
          <Tampak>
          <section id="dimensi" className="card space-y-5 p-5 md:p-7" aria-labelledby="judul-dimensi">
            <h2 id="judul-dimensi" className="type-h2 text-text">
              Enam dimensi evaluasi
            </h2>
            <ul className="ap-dimensi grid gap-x-10 gap-y-6 md:grid-cols-2">
              {URUTAN_STAR.map((d) => {
                const v = sum.dimension_scores[d]
                return (
                  <li key={d} className="flex items-start gap-4">
                    <span aria-hidden="true" className="ap-huruf" data-d={d}>
                      {DIMENSI_STAR[d].nama.slice(0, d === 'RELEVANCE' || d === 'COMMUNICATION_CLARITY' ? 2 : 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="type-label text-text">{DIMENSI_STAR[d].nama}</span>
                      <span className="type-caption font-semibold tabular-nums text-text-muted">
                        {v == null ? 'Tidak disebutkan' : `${Math.round(v)} / 100`}
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-sunken"
                      role={v != null ? 'progressbar' : undefined}
                      aria-valuenow={v != null ? Math.round(v) : undefined}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${DIMENSI_STAR[d].nama}: ${v == null ? 'tidak disebutkan' : `${Math.round(v)} dari 100`}`}
                    >
                      {v != null && (
                        <div className="bar-isi h-full rounded-full bg-action-primary" style={{ width: `${v}%` }} />
                      )}
                    </div>
                    <p className="type-caption mt-1.5 text-text-muted">{DIMENSI_STAR[d].ket}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
          </Tampak>

          {prioritas.length > 0 && sum.improvement_suggestions.length === 0 && (
            <section className="card p-5 md:p-6">
              <h2 className="type-h2 text-text">Prioritas perbaikan</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.9375rem] text-text">
                {prioritas.map((d) => (
                  <li key={d}>
                    <strong>{DIMENSI_STAR[d].nama}</strong>: {DIMENSI_STAR[d].ket.toLowerCase()} perlu dijelaskan lebih spesifik.
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Isolated Derived Coaching Section */}
          <section
            id="coaching"
            className="card space-y-4 p-5 md:p-6 print:hidden"
            aria-labelledby="judul-coaching"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
              <div>
                <h2 id="judul-coaching" className="type-h2 text-text">
                  Coaching & Ringkasan AI
                </h2>
                <p className="type-caption mt-0.5 text-text-muted">
                  Panduan tambahan dari bukti jawabanmu. Tidak mengubah skor resmi laporan.
                </p>
              </div>
              <Status jenis="info">Coaching tambahan · bukan skor resmi</Status>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3 rounded-[12px] bg-surface-sunken/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="type-h3 text-text">Review Mendalam</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    {dukungan.tts && reviewArt?.payload?.review_narrative && (
                      <Tombol
                        varian="tertiary"
                        onClick={() => putarSuara('review', reviewArt.payload!.review_narrative, s.locale)}
                      >
                        <IconVolume2 size={16} />
                        {sedangBicaraId === 'review' ? 'Hentikan' : 'Dengarkan'}
                      </Tombol>
                    )}
                    <Tombol
                      varian="secondary"
                      onClick={() => void muatReview(Boolean(reviewArt?.payload))}
                      disabled={reviewLoading || sum.evaluated_turns === 0}
                    >
                      {reviewLoading ? 'Menyusun…' : reviewArt?.payload ? 'Muat ulang' : 'Minta Review AI'}
                    </Tombol>
                  </div>
                </div>
                {reviewErr && <PesanError>{reviewErr}</PesanError>}
                {reviewArt?.payload ? (
                  <div className="space-y-2 text-[0.9375rem] text-text">
                    <p>{reviewArt.payload.review_narrative}</p>
                    {reviewArt.payload.actionable_checklist.length > 0 && (
                      <ul className="list-disc space-y-1 pl-5 text-[0.875rem]">
                        {reviewArt.payload.actionable_checklist.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : !reviewLoading && !reviewErr ? (
                  <p className="type-caption text-text-muted">
                    Klik tombol di atas untuk menyusun review coaching berbasis jawaban tersimpan.
                  </p>
                ) : null}
              </div>

              <div className="space-y-3 rounded-[12px] bg-surface-sunken/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="type-h3 text-text">Ringkasan</h3>
                  <div className="flex gap-1" role="group" aria-label="Gaya ringkasan">
                    {(['brief', 'detailed', 'bullet_points'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        aria-pressed={summaryStyle === st}
                        onClick={() => void muatRingkasan(st, false)}
                        disabled={summaryLoading || sum.evaluated_turns === 0}
                        className={`min-h-[44px] rounded-[10px] px-3 text-[0.8125rem] font-semibold transition-colors ${
                          summaryStyle === st
                            ? 'bg-action-primary text-on-action'
                            : 'border border-border bg-surface text-text-muted hover:text-text'
                        }`}
                      >
                        {st === 'brief' ? 'Singkat' : st === 'detailed' ? 'Rinci' : 'Poin'}
                      </button>
                    ))}
                  </div>
                </div>
                {summaryErr && <PesanError>{summaryErr}</PesanError>}
                {summaryLoading ? (
                  <p className="type-caption text-text-muted">Menyusun ringkasan…</p>
                ) : summaries[summaryStyle]?.payload ? (
                  <div className="space-y-2 text-[0.9375rem] text-text">
                    <p>{summaries[summaryStyle]!.payload!.executive_summary}</p>
                    {summaries[summaryStyle]!.payload!.key_points.length > 0 && (
                      <ul className="list-disc space-y-1 pl-5 text-[0.875rem]">
                        {summaries[summaryStyle]!.payload!.key_points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    )}
                    <p className="type-caption text-text-muted">
                      Fokus berikutnya: {summaries[summaryStyle]!.payload!.next_focus}
                    </p>
                    {dukungan.tts && (
                      <Tombol
                        varian="tertiary"
                        onClick={() =>
                          putarSuara(
                            'summary',
                            `${summaries[summaryStyle]!.payload!.executive_summary} Fokus berikutnya: ${summaries[summaryStyle]!.payload!.next_focus}`,
                            s.locale,
                          )
                        }
                      >
                        <IconVolume2 size={16} />
                        {sedangBicaraId === 'summary' ? 'Hentikan' : 'Dengarkan'}
                      </Tombol>
                    )}
                  </div>
                ) : !summaryErr ? (
                  <p className="type-caption text-text-muted">
                    Pilih gaya ringkasan untuk menampilkan rangkuman sesi.
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          {/* Per Question Breakdown (accordion friendly on mobile, first open) */}
          <section id="per-pertanyaan" aria-labelledby="judul-per" className="space-y-3">
            <h2 id="judul-per" className="type-h2 text-text">
              Per pertanyaan
            </h2>
            <ol className="space-y-4">
              {turns.map((t, index) => {
                const ev = t.latest_attempt?.latest_evaluation
                const inst = instructors[t.turn_id]?.payload
                const instBusy = Boolean(instructorLoading[t.turn_id])
                const instErrMsg = instructorErr[t.turn_id]
                return (
                  <li key={t.turn_id} className="card break-inside-avoid overflow-hidden">
                    <details open={index === 0 || turns.length <= 3}>
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-5 hover:bg-surface-sunken/50">
                        <div className="min-w-0 space-y-1">
                          <h3 className="type-h3 text-text">
                            {t.turn_order}. {t.question_text}
                          </h3>
                          <p className="type-caption text-text-muted">
                            {t.latest_attempt
                              ? `Percobaan ke-${t.latest_attempt.attempt_number} · ${t.latest_attempt.transcript_source === 'voice' ? 'Suara' : 'Teks'}${t.latest_attempt.transcript_edited ? ' · transkrip diedit' : ''} · ${t.retry_count} kali ulang`
                              : 'Belum dijawab'}
                          </p>
                        </div>
                        {sum.weak_turn_ids.includes(t.turn_id) && (
                          <Status jenis="peringatan">Perlu dilatih</Status>
                        )}
                      </summary>

                      <div className="space-y-4 border-t border-border px-5 py-4">
                        {ev ? (
                          <EvaluasiKartu ev={ev} ringkas />
                        ) : (
                          <p className="type-body text-text-muted">Belum ada evaluasi.</p>
                        )}

                        {t.latest_attempt && (
                          <div className="border-t border-border pt-3 print:hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="type-caption font-semibold text-text-muted">
                                Diagnosis Instruktur AI (coaching)
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                {dukungan.tts && inst?.instructor_guidance && (
                                  <Tombol
                                    varian="tertiary"
                                    onClick={() => putarSuara(`instructor:${t.turn_id}`, inst.instructor_guidance, s.locale)}
                                  >
                                    <IconVolume2 size={16} />
                                    {sedangBicaraId === `instructor:${t.turn_id}` ? 'Hentikan' : 'Dengarkan'}
                                  </Tombol>
                                )}
                                <Tombol
                                  varian="tertiary"
                                  onClick={() => void muatInstruktur(t.turn_id, Boolean(inst))}
                                  disabled={instBusy}
                                >
                                  {instBusy ? 'Menganalisis…' : inst ? 'Muat ulang diagnosis' : 'Tanya Instruktur AI'}
                                </Tombol>
                              </div>
                            </div>
                            {instErrMsg && (
                              <div className="mt-2">
                                <PesanError>{instErrMsg}</PesanError>
                              </div>
                            )}
                            {inst && (
                              <div className="mt-2 space-y-2 rounded-[8px] bg-surface-sunken p-3.5 text-[0.875rem] text-text">
                                <p>{inst.instructor_guidance}</p>
                                {inst.step_by_step_fix.length > 0 && (
                                  <ol className="list-decimal space-y-1 pl-5">
                                    {inst.step_by_step_fix.map((sItem) => (
                                      <li key={sItem}>{sItem}</li>
                                    ))}
                                  </ol>
                                )}
                                <p className="type-caption text-text-muted">
                                  <strong>Template jawaban:</strong> {inst.answer_structure_template}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </details>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* Learning Path eligibility note */}
          {s.status === 'completed' && lpStatus && !lpStatus.eligible && !lpStatus.path && (
            <StatusBanner
              tone="warning"
              title="Learning Path Personal belum memenuhi syarat"
              className="print:hidden"
            >
              {lpStatus.eligibility.reason ??
                `Diperlukan minimal ${lpStatus.eligibility.min_evaluated_answers} jawaban wawancara dengan bukti evaluasi AI yang memadai (saat ini ${lpStatus.eligibility.actual_evaluated_answers}).`}
            </StatusBanner>
          )}

          {/* Next Action Row */}
          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row print:hidden">
            {s.status === 'in_progress' || s.status === 'paused' || s.status === 'created' ? (
              <Link to={`/latihan/sesi/${s.id}`} className="btn btn-primary btn-lg flex-1">
                Lanjutkan sesi
              </Link>
            ) : lpStatus?.path ? (
              <Link
                to={urlLearningPath({ targetId: s.interview_target_id, sessionId: s.id })}
                className="btn btn-primary btn-lg flex-1"
              >
                Buka Learning Path Personal ({lpStatus.path.progress.passed_modules}/
                {lpStatus.path.progress.total_modules} modul)
              </Link>
            ) : lpStatus?.eligible || (!lpStatus && sum.sufficient_turns >= 2) ? (
              <Link
                to={urlLearningPath({ targetId: s.interview_target_id, sessionId: s.id })}
                className="btn btn-primary btn-lg flex-1"
              >
                Susun Learning Path Personal
              </Link>
            ) : (
              <Link to="/latihan" className="btn btn-primary btn-lg flex-1">
                Lanjutkan latihan untuk buka Learning Path
              </Link>
            )}
            <Link to="/latihan" className="btn btn-secondary btn-lg">
              {lemah.length ? 'Latihan ulang' : 'Latihan lagi'}
            </Link>
            <Link to="/progres" className="btn btn-tertiary btn-lg">
              Lihat progres
            </Link>
          </div>

          <p className="type-caption text-text-muted">
            {r.data.evaluation_limits} Ini simulasi latihan, bukan penilaian resmi atau prediksi hasil rekrutmen.{' '}
            {sum.evaluation_version ? `Evaluasi ${sum.evaluation_version} · ` : ''}Rubrik{' '}
            {s.rubric_version ?? 'belum ditetapkan'} · model {s.model_manifest_version ?? 'belum ditetapkan'}.
          </p>
        </article>
      </div>
    </div>
  )
}
