import { useState, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AngkaNaik, BarisSesi, MingguAktif, Segmen, Tampak, useDekatLayar } from '../../components/app/Dasbor'
import { Status, Tombol } from '../../components/ui'
import { IconArrowRight, IconFlame } from '../../components/ui/Icons'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { coachingApi } from '../../lib/coachingApi'
import { useLocale } from '../../lib/i18n'
import { STATUS_SESI } from '../../lib/label'
import type { Progres, RingkasTarget } from '../../lib/tipeApi'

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

  const [sorot, setSorot] = useState<number | null>(null)

  const titik = data.filter((d) => d.overall_score !== null) as {
    session_id?: string
    date?: string
    overall_score: number
  }[]

  if (titik.length < 2) {
    return <p className="type-body text-text-muted">{minNote}</p>
  }

  const h = 230
  const kiri = 34
  const kanan = 22
  const x = (i: number) => kiri + 14 + (i * (w - kiri - kanan - 14)) / (titik.length - 1)
  // Bila titik terlalu rapat, hanya skor terakhir yang diberi angka; tabel tetap memuat semuanya.
  const rapat = (w - 56) / (titik.length - 1) < 26
  const y = (v: number) => h - 30 - (v / 100) * (h - 58)
  const garis = titik.map((t, i) => `${x(i)},${y(t.overall_score)}`).join(' ')
  const pilih = sorot === null ? null : titik[sorot]

  return (
    <div ref={wadahRef} className="space-y-1">
      <p className="type-caption min-h-[20px] text-text-muted" aria-hidden="true">
        {pilih
          ? `${formatDate(pilih.date)}: ${Math.round(pilih.overall_score)} dari 100`
          : `${formatDate(titik[0].date)} sampai ${formatDate(titik[titik.length - 1].date)}`}
      </p>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full touch-pan-y"
        role="img"
        aria-label={`Tren skor AI skala 0–100: ${titik.map((t) => Math.round(t.overall_score)).join(', ')}`}
        onPointerMove={(e) => {
          const k = e.currentTarget.getBoundingClientRect()
          const px = ((e.clientX - k.left) / k.width) * w
          setSorot(Math.max(0, Math.min(titik.length - 1, Math.round((px - x(0)) / (x(1) - x(0))))))
        }}
        onPointerLeave={() => setSorot(null)}
      >
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={kiri} x2={w - 4} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-border" />
            <text x={kiri - 8} y={y(v) + 4} textAnchor="end" className="fill-text-muted text-[12px]">
              {v}
            </text>
          </g>
        ))}
        <polygon className="ap-grafik-luas" points={`${x(0)},${y(0)} ${garis} ${x(titik.length - 1)},${y(0)}`} />
        {sorot !== null && (
          <line x1={x(sorot)} x2={x(sorot)} y1={y(titik[sorot]?.overall_score ?? 0) + 10} y2={y(0)} stroke="currentColor" className="text-text" strokeDasharray="3 4" />
        )}
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength={1}
          className="garis-tumbuh text-text"
          points={garis}
        />
        {titik.map((t, i) => (
          <g
            key={t.session_id ?? i}
            className="titik-tren"
            style={{ animationDelay: `${Math.round((i / (titik.length - 1)) * 800)}ms` }}
          >
            <circle
              cx={x(i)}
              cy={y(t.overall_score)}
              r={sorot === i ? 8 : 6}
              strokeWidth="3"
              className="fill-accent stroke-text"
            />
            {(!rapat || i === titik.length - 1) && (
              <text
                x={x(i)}
                y={y(t.overall_score) - 15}
                textAnchor="middle"
                className="fill-text text-[15px] font-bold"
              >
                {Math.round(t.overall_score)}
              </text>
            )}
          </g>
        ))}
      </svg>

      {/* Accessible data table alternative per P12 A11y spec */}
      <details className="type-caption text-text-muted">
        <summary className="cursor-pointer py-3 font-semibold text-text underline decoration-border-control underline-offset-4">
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

/** Analisis AI terpisah dari data utama: baru diminta saat bagian ini mendekati layar. */
function AnalisisProgres({ targets }: { targets: RingkasTarget[] }) {
  const { t } = useLocale()
  const ref = useRef<HTMLElement>(null)
  const dekat = useDekatLayar(ref)
  const [targetFilter, setTargetFilter] = useState<string>('')
  const tracking = useMuat(
    async () => (dekat ? coachingApi.tracking(targetFilter || null) : null),
    [targetFilter, dekat],
  )

  return (
    <section ref={ref} className="card min-h-[220px] space-y-4 p-5 md:p-7" aria-labelledby="judul-tracking">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="judul-tracking" className="type-h2 text-text">
            {t.progress.trackingTitle}
          </h2>
          <p className="type-caption mt-0.5 text-text-muted">
            {t.progress.trackingSubtitle}
          </p>
        </div>

        {targets.length > 0 && (
          <label className="flex items-center gap-2 text-[0.875rem]">
            <span className="text-text-muted">{t.progress.targetFilterLabel}:</span>
            <select
              value={targetFilter}
              onChange={(e) => setTargetFilter(e.target.value)}
              className="min-h-[44px] rounded-[10px] border border-border-control bg-surface px-3 py-1.5 text-[0.875rem] text-text"
            >
              <option value="">{t.progress.allTargets}</option>
              {targets.map((tg) => (
                <option key={tg.id} value={tg.id}>
                  {tg.target_role}
                  {tg.company_name ? ` · ${tg.company_name}` : ''}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {!dekat || tracking.memuat ? (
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
                      className="border-t border-border pt-3"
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
  )
}

export default function ProgresPage() {
  const { t, formatDate } = useLocale()
  const p = useMuat(() => api.get<Progres>('/api/v1/progress'))
  const [periode, setPeriode] = useState<(typeof PERIODE)[number]['id']>('semua')

  if (p.memuat) return <Memuat bentuk="halaman" />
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

  const st = d.interview_stats
  const metrik: { nama: string; isi: ReactNode }[] = [
    { nama: t.dashboard.statCompleted, isi: `${st.completed_sessions}/${st.total_sessions}` },
    {
      nama: t.dashboard.statAvgScore,
      isi: st.average_score === null ? '–' : <AngkaNaik nilai={Math.round(st.average_score)} />,
    },
    { nama: t.dashboard.statReports, isi: st.total_reports },
    {
      nama: t.dashboard.statModules,
      isi: d.learning_stats.has_active_path
        ? `${d.learning_stats.passed_modules}/${d.learning_stats.total_modules}`
        : '–',
    },
  ]

  return (
    <div className="masuk-berurutan space-y-6 pb-8">
      <JudulHalaman
        judul={t.progress.title}
        sub={t.progress.subtitle}
        rina="celebrating"
        aksi={
          <Link to="/latihan" className="btn btn-primary">
            {t.progress.startPractice}
            <IconArrowRight size={18} />
          </Link>
        }
      />

      <Segmen
        className="w-full max-w-[380px]"
        label={t.progress.periodAria}
        nilai={periode}
        onPilih={setPeriode}
        pilihan={[
          { id: 'semua', label: t.progress.periodAll },
          { id: '30', label: t.progress.period30 },
          { id: '7', label: t.progress.period7 },
        ]}
      />

      {/* Desktop 8/4 layout per P12 spec: Trend + AI Tracking left, Breakdown + Streak right */}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div className="min-w-0 space-y-4">
          {/* Trend Chart */}
          <section className="card space-y-3 p-5 md:p-7">
            <h2 className="type-h2 text-text">{t.progress.trendTitle}</h2>
            <GrafikTren
              data={tren}
              minNote={t.progress.trendMinNote}
              formatDate={formatDate}
            />
          </section>

          <AnalisisProgres targets={d.interview_targets} />
        </div>

        {/* Right Column: Official Metrics Breakdown & Private Streak */}
        <aside className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <section className="ap-streak" aria-label={t.progress.streakTitle}>
            <div className="flex items-start justify-between gap-2">
              <h2 className="type-h3 text-text">{t.progress.streakTitle}</h2>
              <IconFlame size={24} className="api-nyala" />
            </div>
            <div className="flex items-end gap-3">
              <p className="ap-angka text-[4.5rem]">{d.private_streak.current_streak_days}</p>
              <p className="pb-0.5 leading-tight font-semibold">
                hari berturut-turut
                <br />
                <span className="font-normal">{d.private_streak.active_days_total} hari aktif total</span>
              </p>
            </div>
            <MingguAktif hari={d.private_streak.recent_activity_days} />
            <p className="type-caption text-text">{t.progress.streakPrivateNote}</p>
          </section>

          <section className="card p-5" aria-label="Ringkasan metrik nyata">
            <h2 className="type-h3 text-text">Ringkasan metrik</h2>
            <dl className="mt-2 divide-y divide-border">
              {metrik.map((m) => (
                <div key={m.nama} className="flex items-center justify-between gap-3 py-3">
                  <dt className="text-[0.9375rem] text-text-muted">{m.nama}</dt>
                  <dd className="ap-angka text-[2rem] text-text">{m.isi}</dd>
                </div>
              ))}
            </dl>
            {d.interview_stats.average_score === null && (
              <p className="type-caption text-text-muted">{t.dashboard.avgScoreHint}</p>
            )}
          </section>
        </aside>
      </div>

      {/* Full-width Session History List */}
      <Tampak>
      <section aria-labelledby="judul-riwayat" className="space-y-3 pt-4">
        <h2 id="judul-riwayat" className="type-h2 text-text">
          {t.progress.historyTitle}
        </h2>
        {riwayat.length === 0 ? (
          <Kosong>
            {t.progress.noSessionsPeriod}{' '}
            <Link to="/latihan" className="font-semibold text-text underline underline-offset-4">
              {t.progress.startPractice}
            </Link>
          </Kosong>
        ) : (
          <ul className="ap-daftar">
            {riwayat.map((h) => (
              <BarisSesi
                key={h.session_id}
                ke={`/laporan/${h.session_id}`}
                judul={`${h.target_role}${h.company_name ? ` · ${h.company_name}` : ''}`}
                ket={`${formatDate(h.created_at)} · ${h.total_questions} pertanyaan · ${STATUS_SESI[h.status] ?? h.status}${h.overall_score === null ? ` · ${t.progress.noScoreYet}` : ''}`}
                skor={h.overall_score}
                aksi={t.progress.reportLink}
              />
            ))}
          </ul>
        )}
      </section>
      </Tampak>
    </div>
  )
}
