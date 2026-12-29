import { useState, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Status, Tombol } from '../../components/ui'
import { IconArrowRight, IconFlame } from '../../components/ui/Icons'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { coachingApi } from '../../lib/coachingApi'
import { useLocale } from '../../lib/i18n'
import { STATUS_SESI } from '../../lib/label'
import type { Progres } from '../../lib/tipeApi'

const PERIODE = [
  { id: 'semua', hari: Infinity },
  { id: '30', hari: 30 },
  { id: '7', hari: 7 },
] as const

/** Grafik garis sederhana dari skor sesi nyata (tidak menggambar garis bila titik < 2 per design.md §12). */
function GrafikTren({
  data,
  minNote,
  formatDate,
}: {
  data: { session_id?: string; date?: string; overall_score: number | null }[]
  minNote: string
  formatDate: (iso?: string | null) => string
}) {
  // Lebar kanvas mengikuti wadah agar angka tetap 12px di layar kecil.
  const wadahRef = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(600)
  useLayoutEffect(() => {
    const el = wadahRef.current
    if (!el) return
    const ukur = () => el.clientWidth > 0 && setW(el.clientWidth)
    ukur()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(ukur)
    ro.observe(el)
    return () => ro.disconnect()
  }, [data.length])

  const titik = data.filter((d) => d.overall_score !== null) as {
    session_id?: string
    date?: string
    overall_score: number
  }[]

  if (titik.length < 2) {
    return <p className="type-body text-text-muted">{minNote}</p>
  }

  const h = 170
  const x = (i: number) => 28 + (i * (w - 56)) / (titik.length - 1)
  // Bila titik terlalu rapat, hanya skor terakhir yang diberi angka; tabel tetap memuat semuanya.
  const rapat = (w - 56) / (titik.length - 1) < 26
  const y = (v: number) => h - 24 - (v / 100) * (h - 48)

  return (
    <div ref={wadahRef} className="space-y-3">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label={`Tren skor AI skala 0–100: ${titik.map((t) => Math.round(t.overall_score)).join(', ')}`}
      >
        <line
          x1="28"
          x2={w - 28}
          y1={y(50)}
          y2={y(50)}
          stroke="currentColor"
          className="text-border"
          strokeDasharray="4 4"
        />
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          pathLength={1}
          className="garis-tumbuh text-brand"
          points={titik.map((t, i) => `${x(i)},${y(t.overall_score)}`).join(' ')}
        />
        {titik.map((t, i) => (
          <g
            key={t.session_id ?? i}
            className="titik-tren"
            style={{ animationDelay: `${Math.round((i / (titik.length - 1)) * 800)}ms` }}
          >
            <circle cx={x(i)} cy={y(t.overall_score)} r="5" className="fill-brand" />
            {(!rapat || i === titik.length - 1) && (
              <text
                x={x(i)}
                y={y(t.overall_score) - 10}
                textAnchor="middle"
                className="fill-text text-[12px] font-semibold"
              >
                {Math.round(t.overall_score)}
              </text>
            )}
          </g>
        ))}
      </svg>

      {/* Accessible data table alternative per P12 A11y spec */}
      <details className="type-caption text-text-muted">
        <summary className="cursor-pointer py-3 font-semibold text-brand">
          Lihat data grafik dalam tabel ({titik.length} sesi)
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[0.8125rem]">
            <thead>
              <tr className="border-b border-border">
                <th className="py-1.5 pr-4 font-semibold text-text">Tanggal</th>
                <th className="py-1.5 font-semibold text-text">Skor AI (0–100)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {titik.map((t, i) => (
                <tr key={t.session_id ?? i}>
                  <td className="py-1.5 pr-4">{formatDate(t.date)}</td>
                  <td className="py-1.5 font-semibold tabular-nums text-text">
                    {Math.round(t.overall_score)} / 100
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}

export default function ProgresPage() {
  const { t, formatDate } = useLocale()
  const p = useMuat(() => api.get<Progres>('/api/v1/progress'))
  const [periode, setPeriode] = useState<(typeof PERIODE)[number]['id']>('semua')
  const [targetFilter, setTargetFilter] = useState<string>('')
  const tracking = useMuat(() => coachingApi.tracking(targetFilter || null), [targetFilter])

  if (p.memuat) return <Memuat />
  if (p.error || !p.data) {
    return <KotakError pesan={p.error ?? t.common.loadFailed} onUlang={() => void p.muat()} />
  }

  const d = p.data
  const batas = PERIODE.find((x) => x.id === periode)!.hari
  // eslint-disable-next-line react-hooks/purity
  const sekarang = Date.now()
  const dalamPeriode = (iso?: string | null) =>
    batas === Infinity || (!!iso && sekarang - new Date(iso).getTime() <= batas * 864e5)
  const riwayat = d.interview_history.filter((h) => dalamPeriode(h.created_at))
  const tren = d.score_trend.filter((item) => dalamPeriode(item.date))

  return (
    <div className="masuk-berurutan space-y-6 pb-8">
      <JudulHalaman
        judul={t.progress.title}
        sub={t.progress.subtitle}
        aksi={
          <Link to="/latihan" className="btn btn-primary">
            {t.progress.startPractice}
            <IconArrowRight size={18} />
          </Link>
        }
      />

      {/* Period segmented selector */}
      <div
        className="inline-flex w-full max-w-[360px] gap-1 rounded-[12px] bg-surface-sunken p-1"
        role="group"
        aria-label={t.progress.periodAria}
      >
        {PERIODE.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={periode === x.id}
            onClick={() => setPeriode(x.id)}
            className={`min-h-[40px] flex-1 rounded-[8px] px-3 text-[0.875rem] font-semibold transition-colors ${
              periode === x.id
                ? 'bg-surface text-text shadow-[var(--shadow-raised)]'
                : 'text-text-muted hover:text-text'
            }`}
          >
            {x.id === 'semua'
              ? t.progress.periodAll
              : x.id === '30'
                ? t.progress.period30
                : t.progress.period7}
          </button>
        ))}
      </div>

      {/* Desktop 8/4 layout per P12 spec: Trend + AI Tracking left, Breakdown + Streak right */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div className="min-w-0 space-y-6">
          {/* Trend Chart */}
          <section className="card space-y-3 p-5 md:p-6">
            <h2 className="type-h2 text-text">{t.progress.trendTitle}</h2>
            <GrafikTren
              data={tren}
              minNote={t.progress.trendMinNote}
              formatDate={formatDate}
            />
          </section>

          {/* Interview Progress Tracking (strictly separated from learning module scores) */}
          <section className="card space-y-4 p-5 md:p-6" aria-labelledby="judul-tracking">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="judul-tracking" className="type-h2 text-text">
                  {t.progress.trackingTitle}
                </h2>
                <p className="type-caption mt-0.5 text-text-muted">
                  {t.progress.trackingSubtitle}
                </p>
              </div>

              {d.interview_targets.length > 0 && (
                <label className="flex items-center gap-2 text-[0.875rem]">
                  <span className="text-text-muted">{t.progress.targetFilterLabel}:</span>
                  <select
                    value={targetFilter}
                    onChange={(e) => setTargetFilter(e.target.value)}
                    className="min-h-[40px] rounded-[8px] border border-border-control bg-surface px-3 py-1.5 text-[0.875rem] text-text"
                  >
                    <option value="">{t.progress.allTargets}</option>
                    {d.interview_targets.map((tg) => (
                      <option key={tg.id} value={tg.id}>
                        {tg.target_role}
                        {tg.company_name ? ` · ${tg.company_name}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {tracking.memuat ? (
              <p className="type-body text-text-muted">{t.progress.loadingTracking}</p>
            ) : tracking.error ? (
              <div className="space-y-3">
                <PesanError>{tracking.error}</PesanError>
                <Tombol varian="secondary" onClick={() => void tracking.muat()}>
                  {t.common.retry}
                </Tombol>
              </div>
            ) : tracking.data ? (
              <>
                {tracking.data.ai_tracking_error && (
                  <div className="space-y-3">
                    <PesanError>{tracking.data.ai_tracking_error.message}</PesanError>
                    <Tombol varian="secondary" onClick={() => void tracking.muat()}>
                      {t.progress.retryAiTracking}
                    </Tombol>
                  </div>
                )}

                {(tracking.data.status === 'empty' ||
                  tracking.data.status === 'insufficient_data' ||
                  tracking.data.status === 'incompatible_history') && (
                  <p className="type-body text-text-muted">
                    {tracking.data.compatibility.reason ??
                      'Belum cukup sesi kompatibel untuk menampilkan tren analisis.'}
                  </p>
                )}

                {tracking.data.ai_tracking && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Status jenis="info">Tren: {tracking.data.ai_tracking.trend}</Status>
                      <Status jenis="sukses">
                        Kesiapan: {tracking.data.ai_tracking.readiness_level}
                      </Status>
                      <Status jenis="netral">
                        Sesi valid: {tracking.data.official_metrics.valid_scored_sessions}
                      </Status>
                    </div>

                    {tracking.data.ai_tracking.insights.length > 0 && (
                      <ul className="list-disc space-y-1.5 pl-5 text-[0.9375rem] text-text">
                        {tracking.data.ai_tracking.insights.map((ins) => (
                          <li key={ins}>{ins}</li>
                        ))}
                      </ul>
                    )}

                    {tracking.data.ai_tracking.dimension_progress.length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {tracking.data.ai_tracking.dimension_progress.map((dp) => (
                          <div
                            key={dp.dimension}
                            className="rounded-[12px] bg-surface-sunken/50 p-3.5"
                          >
                            <div className="flex justify-between font-semibold text-text">
                              <span>{dp.dimension}</span>
                              <span className="tabular-nums">{Math.round(dp.latest_score)}/100</span>
                            </div>
                            <p className="type-caption mt-1 text-text-muted">
                              Rata-rata {Math.round(dp.average_score)} · {dp.mastery_level} ·{' '}
                              {dp.trend}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : null}
          </section>
        </div>

        {/* Right Column: Official Metrics Breakdown & Private Streak */}
        <aside className="min-w-0 space-y-6">
          <section className="card space-y-3 p-5" aria-label="Ringkasan metrik nyata">
            <h2 className="type-h3 text-text">Ringkasan metrik</h2>
            <dl className="divide-y divide-border text-[0.9375rem]">
              <div className="flex items-baseline justify-between gap-2 py-2.5">
                <dt className="text-text-muted">{t.dashboard.statCompleted}</dt>
                <dd className="font-display text-[1.125rem] font-bold tabular-nums text-text">
                  {d.interview_stats.completed_sessions}/{d.interview_stats.total_sessions}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-2 py-2.5">
                <dt className="text-text-muted">{t.dashboard.statAvgScore}</dt>
                <dd className="font-display text-[1.125rem] font-bold tabular-nums text-text">
                  {d.interview_stats.average_score === null
                    ? '–'
                    : `${Math.round(d.interview_stats.average_score)}/100`}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-2 py-2.5">
                <dt className="text-text-muted">{t.dashboard.statReports}</dt>
                <dd className="font-display text-[1.125rem] font-bold tabular-nums text-text">
                  {d.interview_stats.total_reports}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-2 py-2.5">
                <dt className="text-text-muted">{t.dashboard.statModules}</dt>
                <dd className="font-display text-[1.125rem] font-bold tabular-nums text-text">
                  {d.learning_stats.has_active_path
                    ? `${d.learning_stats.passed_modules}/${d.learning_stats.total_modules}`
                    : '–'}
                </dd>
              </div>
            </dl>
            {d.interview_stats.average_score === null && (
              <p className="type-caption text-text-muted">{t.dashboard.avgScoreHint}</p>
            )}
          </section>

          <section className="card space-y-3 p-5" aria-label={t.progress.streakTitle}>
            <div className="flex items-center gap-2 text-brand">
              <IconFlame size={20} />
              <h2 className="type-h3 text-text">{t.progress.streakTitle}</h2>
            </div>
            <p className="type-body text-text">
              <strong>{d.private_streak.current_streak_days} hari</strong> berturut-turut ·{' '}
              {d.private_streak.active_days_total} hari aktif total
            </p>
            {d.private_streak.recent_activity_days.length > 0 && (
              <div className="flex flex-wrap gap-1.5" aria-label="Hari aktif terakhir">
                {d.private_streak.recent_activity_days
                  .slice(0, 30)
                  .reverse()
                  .map((a) => (
                    <span
                      key={a.date}
                      title={`${a.date}: ${a.activity_count} aktivitas`}
                      className="h-4 w-4 rounded-[4px] bg-brand"
                      style={{ opacity: Math.min(1, 0.35 + a.activity_count / 10) }}
                    />
                  ))}
              </div>
            )}
            <p className="type-caption text-text-muted">{t.progress.streakPrivateNote}</p>
          </section>
        </aside>
      </div>

      {/* Full-width Session History List */}
      <section aria-labelledby="judul-riwayat" className="space-y-3">
        <h2 id="judul-riwayat" className="type-h2 text-text">
          {t.progress.historyTitle}
        </h2>
        {riwayat.length === 0 ? (
          <Kosong>
            {t.progress.noSessionsPeriod}{' '}
            <Link to="/latihan" className="font-semibold text-brand underline">
              {t.progress.startPractice}
            </Link>
          </Kosong>
        ) : (
          <div className="card overflow-hidden">
            <ul className="divide-y divide-border">
              {riwayat.map((h) => (
                <li
                  key={h.session_id}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="type-label text-text">
                      {h.target_role}
                      {h.company_name ? ` · ${h.company_name}` : ''}
                    </p>
                    <p className="type-caption text-text-muted">
                      {formatDate(h.created_at)} · {h.total_questions} pertanyaan ·{' '}
                      {STATUS_SESI[h.status] ?? h.status} ·{' '}
                      {h.overall_score === null
                        ? t.progress.noScoreYet
                        : `${t.progress.scorePrefix} ${Math.round(h.overall_score)}/100`}
                    </p>
                  </div>
                  <Link
                    to={`/laporan/${h.session_id}`}
                    className="btn btn-tertiary shrink-0 self-start sm:self-auto"
                  >
                    {t.progress.reportLink}
                    <IconArrowRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
