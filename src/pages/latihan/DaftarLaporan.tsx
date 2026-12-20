import { Link } from 'react-router-dom'
import { JudulHalaman, KotakError, Kosong, Memuat, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { JENIS_INTERVIEW, STATUS_LAPORAN, STATUS_SESI, tanggalID } from '../../lib/label'
import type { RingkasLaporan } from '../../lib/tipeApi'

export default function DaftarLaporan() {
  const d = useMuat(() => api.get<{ reports: RingkasLaporan[]; total: number }>('/api/v1/reports'))

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman judul="Laporan" sub="Riwayat laporan latihan wawancara. Skor berasal dari evaluasi AI, bukan penilaian rekrutmen." />
      {d.memuat && <Memuat />}
      {d.error && <KotakError pesan={d.error} onUlang={() => void d.muat()} />}
      {d.data && d.data.reports.length === 0 && (
        <Kosong>
          Belum ada laporan. <Link to="/latihan" className="font-semibold underline">Mulai latihan</Link>
        </Kosong>
      )}
      <ul className="space-y-3">
        {d.data?.reports.map((r) => {
          const berjalan = ['created', 'in_progress', 'paused'].includes(r.session_status)
          return (
            <li key={r.session_id}>
              <Link to={berjalan ? `/latihan/sesi/${r.session_id}` : `/laporan/${r.report_id ?? r.session_id}`} className="kartu flex items-center justify-between gap-3 p-4 transition-colors hover:bg-secondary">
                <span className="min-w-0">
                  <span className="block font-semibold">{r.target_role}{r.company_name ? ` · ${r.company_name}` : ''}</span>
                  <span className="block text-[12px] text-muted">
                    {tanggalID(r.completed_at ?? r.created_at)} · {JENIS_INTERVIEW[r.interview_type]?.nama ?? r.interview_type} · {r.modality === 'voice' ? 'suara' : 'teks'} · {STATUS_SESI[r.session_status] ?? r.session_status}
                    {!berjalan && ` · ${STATUS_LAPORAN[r.evaluation_status] ?? r.evaluation_status}`}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-display text-[20px] font-bold tabular-nums">{r.overall_score === null ? '–' : Math.round(r.overall_score)}</span>
                  <span className="block text-[11px] text-muted">{berjalan ? 'Lanjutkan' : r.overall_score === null ? 'belum ada skor' : 'skor AI'}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
