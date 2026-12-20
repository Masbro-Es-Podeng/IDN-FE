import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ikon } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { STATUS_SESI, tanggalID } from '../../lib/label'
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
  const p = useMuat(() => api.get<Progres>('/api/v1/progress'))
  const [periode, setPeriode] = useState<(typeof PERIODE)[number]['id']>('semua')

  if (p.memuat) return <Memuat />
  if (p.error || !p.data) return <KotakError pesan={p.error ?? 'Gagal memuat.'} onUlang={() => void p.muat()} />
  const d = p.data
  const batas = PERIODE.find((x) => x.id === periode)!.hari
  // eslint-disable-next-line react-hooks/purity
  const sekarang = Date.now()
  const dalamPeriode = (iso?: string | null) => batas === Infinity || (!!iso && sekarang - new Date(iso).getTime() <= batas * 864e5)
  const riwayat = d.interview_history.filter((h) => dalamPeriode(h.created_at))
  const tren = d.score_trend.filter((t) => dalamPeriode(t.date))

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman judul="Progres" sub="Semua angka dihitung dari aktivitas akunmu sendiri." />

      <div className="flex gap-1 rounded-xl bg-secondary p-1" role="group" aria-label="Periode">
        {PERIODE.map((x) => (
          <button key={x.id} type="button" aria-pressed={periode === x.id} onClick={() => setPeriode(x.id)} className={`min-h-[38px] flex-1 rounded-lg text-[14px] font-semibold ${periode === x.id ? 'bg-surface shadow-sm' : 'text-muted'}`}>
            {x.label}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Sesi selesai', `${d.interview_stats.completed_sessions}/${d.interview_stats.total_sessions}`],
          ['Rata-rata skor', d.interview_stats.average_score === null ? '–' : String(Math.round(d.interview_stats.average_score))],
          ['Laporan', String(d.interview_stats.total_reports)],
          ['Lesson selesai', `${d.learning_stats.lessons_completed}/${d.learning_stats.total_lessons ?? d.learning_stats.available_lessons}`],
        ].map(([k, v]) => (
          <div key={k} className="kartu p-3 text-center">
            <p className="text-[12px] text-muted">{k}</p>
            <p className="font-display text-[22px] font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </section>
      {d.interview_stats.average_score === null && <p className="-mt-3 text-[12px] text-muted">Rata-rata skor muncul setelah ada laporan yang dinilai AI.</p>}

      <section className="kartu p-5">
        <h2 className="mb-2 font-display text-[18px] font-bold">Tren skor dari evaluasi AI</h2>
        <GrafikTren data={tren} />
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
                    {tanggalID(h.created_at)} · {h.total_questions} pertanyaan · {STATUS_SESI[h.status] ?? h.status} · {h.overall_score === null ? 'belum ada skor' : `skor ${Math.round(h.overall_score)}`}
                  </span>
                </span>
                <Link to={`/laporan/${h.session_id}`} className="shrink-0 text-[13px] font-semibold text-accent-dark hover:underline">Laporan</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
