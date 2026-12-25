import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ikon, Tombol } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { coachingApi } from '../../lib/coachingApi'
import { useLocale } from '../../lib/i18n'
import { STATUS_SESI } from '../../lib/label'
import type { Progres } from '../../lib/tipeApi'

const PERIODE = [
  { id: 'semua', label: 'Semua', hari: Infinity },
  { id: '30', label: '30 hari', hari: 30 },
  { id: '7', label: '7 hari', hari: 7 },
] as const

/** Grafik garis sederhana dari skor sesi nyata (tanpa interpolasi/angka buatan). */
function GrafikTren({ data }: { data: { date?: string; overall_score: number | null }[] }) {
  const titik = data.filter((d) => d.overall_score !== null) as { date?: string; overall_score: number }[]
  if (titik.length < 2) return <p className="text-[14px] text-muted">Tren muncul setelah minimal dua sesi punya skor.</p>
  const w = 600
  const h = 160
  const x = (i: number) => 24 + (i * (w - 48)) / (titik.length - 1)
  const y = (v: number) => h - 20 - (v / 100) * (h - 40)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={`Tren skor: ${titik.map((t) => Math.round(t.overall_score)).join(', ')}`}>
      <line x1="24" x2={w - 24} y1={y(50)} y2={y(50)} stroke="currentColor" className="text-garis" strokeDasharray="4 4" />
      <polyline fill="none" stroke="currentColor" strokeWidth="2.5" className="text-primary" points={titik.map((t, i) => `${x(i)},${y(t.overall_score)}`).join(' ')} />
      {titik.map((t, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(t.overall_score)} r="4.5" className="fill-accent" />
          <text x={x(i)} y={y(t.overall_score) - 10} textAnchor="middle" className="fill-current text-[12px]">{Math.round(t.overall_score)}</text>
        </g>
      ))}
    </svg>
  )
}

export default function ProgresPage() {
  const { t, formatDate } = useLocale()
  const p = useMuat(() => api.get<Progres>('/api/v1/progress'))
  const [periode, setPeriode] = useState<(typeof PERIODE)[number]['id']>('semua')
  const [targetFilter, setTargetFilter] = useState<string>('')
  const tracking = useMuat(() => coachingApi.tracking(targetFilter || null), [targetFilter])

  if (p.memuat) return <Memuat />
  if (p.error || !p.data) return <KotakError pesan={p.error ?? t.common.loadFailed} onUlang={() => void p.muat()} />
  const d = p.data
  const batas = PERIODE.find((x) => x.id === periode)!.hari
  // eslint-disable-next-line react-hooks/purity
  const sekarang = Date.now()
  const dalamPeriode = (iso?: string | null) => batas === Infinity || (!!iso && sekarang - new Date(iso).getTime() <= batas * 864e5)
  const riwayat = d.interview_history.filter((h) => dalamPeriode(h.created_at))
  const tren = d.score_trend.filter((item) => dalamPeriode(item.date))

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman judul={t.progress.title} sub={t.progress.subtitle} />

      <div className="flex gap-1 rounded-xl bg-secondary p-1" role="group" aria-label={t.progress.periodAria}>
        {PERIODE.map((x) => (
          <button key={x.id} type="button" aria-pressed={periode === x.id} onClick={() => setPeriode(x.id)} className={`min-h-[38px] flex-1 rounded-lg text-[14px] font-semibold ${periode === x.id ? 'bg-surface shadow-sm' : 'text-muted'}`}>
            {x.id === 'semua' ? t.progress.periodAll : x.id === '30' ? t.progress.period30 : t.progress.period7}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [t.dashboard.statCompleted, `${d.interview_stats.completed_sessions}/${d.interview_stats.total_sessions}`],
          [t.dashboard.statAvgScore, d.interview_stats.average_score === null ? '–' : String(Math.round(d.interview_stats.average_score))],
          [t.dashboard.statReports, String(d.interview_stats.total_reports)],
          [
            t.dashboard.statModules,
            d.learning_stats.has_active_path
              ? `${d.learning_stats.passed_modules}/${d.learning_stats.total_modules}`
              : '–',
          ],
        ].map(([k, v]) => (
          <div key={k} className="kartu p-3 text-center">
            <p className="text-[12px] text-muted">{k}</p>
            <p className="font-display text-[22px] font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </section>
      {d.interview_stats.average_score === null && <p className="-mt-3 text-[12px] text-muted">{t.dashboard.avgScoreHint}</p>}

      <section className="kartu p-5">
        <h2 className="mb-2 font-display text-[18px] font-bold">{t.progress.trendTitle}</h2>
        <GrafikTren data={tren} />
      </section>

      <section className="kartu space-y-3 p-5" aria-labelledby="judul-tracking">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="judul-tracking" className="font-display text-[18px] font-bold">{t.progress.trackingTitle}</h2>
            <p className="text-[12px] text-muted">{t.progress.trackingSubtitle}</p>
          </div>
          {d.interview_targets.length > 0 && (
            <label className="flex items-center gap-2 text-[13px]">
              <span className="text-muted">{t.progress.targetFilterLabel}:</span>
              <select
                value={targetFilter}
                onChange={(e) => setTargetFilter(e.target.value)}
                className="rounded-lg border border-garis bg-surface px-2.5 py-1.5 text-[13px]"
              >
                <option value="">{t.progress.allTargets}</option>
                {d.interview_targets.map((tg) => (
                  <option key={tg.id} value={tg.id}>{tg.target_role}{tg.company_name ? ` · ${tg.company_name}` : ''}</option>
                ))}
              </select>
            </label>
          )}
        </div>

        {tracking.memuat ? (
          <p className="text-[14px] text-muted">{t.progress.loadingTracking}</p>
        ) : tracking.error ? (
          <div className="space-y-2">
            <PesanError>{tracking.error}</PesanError>
            <Tombol varian="secondary" onClick={() => void tracking.muat()}>{t.common.retry}</Tombol>
          </div>
        ) : tracking.data ? (
          <>
            {tracking.data.ai_tracking_error && (
              <div className="space-y-2">
                <PesanError>{tracking.data.ai_tracking_error.message}</PesanError>
                <Tombol varian="secondary" onClick={() => void tracking.muat()}>{t.progress.retryAiTracking}</Tombol>
              </div>
            )}
            {(tracking.data.status === 'empty' ||
              tracking.data.status === 'insufficient_data' ||
              tracking.data.status === 'incompatible_history') && (
              <p className="text-[14px] text-muted">
                {tracking.data.compatibility.reason ?? 'Belum cukup sesi kompatibel untuk menampilkan tren analisis.'}
              </p>
            )}
            {tracking.data.ai_tracking && (
              <div className="space-y-3 text-[14px]">
                <div className="flex flex-wrap gap-2 text-[12px]">
                  <span className="pill">Tren: {tracking.data.ai_tracking.trend}</span>
                  <span className="pill">Kesiapan: {tracking.data.ai_tracking.readiness_level}</span>
                  <span className="pill">Sesi valid: {tracking.data.official_metrics.valid_scored_sessions}</span>
                </div>
                {tracking.data.ai_tracking.insights.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5">
                    {tracking.data.ai_tracking.insights.map((ins) => <li key={ins}>{ins}</li>)}
                  </ul>
                )}
                {tracking.data.ai_tracking.dimension_progress.length > 0 && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {tracking.data.ai_tracking.dimension_progress.map((dp) => (
                      <div key={dp.dimension} className="rounded-xl border border-garis p-3 text-[13px]">
                        <div className="flex justify-between font-semibold">
                          <span>{dp.dimension}</span>
                          <span className="tabular-nums">{Math.round(dp.latest_score)}/100</span>
                        </div>
                        <p className="text-[12px] text-muted">Rata-rata {Math.round(dp.average_score)} · {dp.mastery_level} · {dp.trend}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        ) : null}
      </section>

      <section className="kartu p-5">
        <h2 className="flex items-center gap-2 font-display text-[18px] font-bold">
          <Ikon src="/assets/streak.svg" ukuran={22} /> Streak pribadi
        </h2>
        <p className="mt-1 text-[15px]">
          <strong>{d.private_streak.current_streak_days} hari</strong> berturut-turut · {d.private_streak.active_days_total} hari aktif total
        </p>
        <div className="mt-3 flex flex-wrap gap-1" aria-label="Hari aktif terakhir">
          {d.private_streak.recent_activity_days.slice(0, 30).reverse().map((a) => (
            <span key={a.date} title={`${a.date}: ${a.activity_count} aktivitas`} className="h-4 w-4 rounded bg-accent" style={{ opacity: Math.min(1, 0.35 + a.activity_count / 10) }} />
          ))}
        </div>
        <p className="mt-2 text-[12px] text-muted">Hanya kamu yang bisa melihat streak ini. Tidak ada peringkat atau hukuman bila terputus.</p>
      </section>

      <section aria-labelledby="judul-riwayat">
        <h2 id="judul-riwayat" className="mb-2 font-display text-[18px] font-bold">Riwayat sesi</h2>
        {riwayat.length === 0 ? (
          <Kosong>
            Belum ada sesi pada periode ini. <Link to="/latihan" className="font-semibold underline">Mulai latihan</Link>
          </Kosong>
        ) : (
          <ul className="kartu divide-y divide-garis">
            {riwayat.map((h) => (
              <li key={h.session_id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-[14px]">
                  <span className="font-semibold">{h.target_role}{h.company_name ? ` · ${h.company_name}` : ""}</span>
                  <span className="block text-[12px] text-muted">
                    {formatDate(h.created_at)} · {h.total_questions} · {STATUS_SESI[h.status] ?? h.status} · {h.overall_score === null ? t.progress.noScoreYet : `${t.progress.scorePrefix} ${Math.round(h.overall_score)}`}
                  </span>
                </span>
                <Link to={`/laporan/${h.session_id}`} className="shrink-0 text-[13px] font-semibold text-accent-dark hover:underline">{t.progress.reportLink}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
