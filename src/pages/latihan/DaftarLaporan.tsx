import { Link } from 'react-router-dom'
import { RinaAvatar } from '../../components/rina/Rina'
import { Status } from '../../components/ui'
import { IconArrowRight } from '../../components/ui/Icons'
import { JudulHalaman, KotakError, Memuat, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { JENIS_INTERVIEW, STATUS_LAPORAN, STATUS_SESI, tanggalID } from '../../lib/label'
import type { RingkasLaporan } from '../../lib/tipeApi'

export default function DaftarLaporan() {
  const d = useMuat(() => api.get<{ reports: RingkasLaporan[]; total: number }>('/api/v1/reports'))

  return (
    <div className="masuk-berurutan space-y-6 pb-8">
      <JudulHalaman
        judul="Laporan"
        sub="Riwayat evaluasi sesi wawancara. Skor berasal dari evaluasi AI berbasis bukti transkrip, bukan keputusan rekrutmen."
        aksi={
          <Link to="/latihan" className="btn btn-primary">
            Latihan baru
            <IconArrowRight size={18} />
          </Link>
        }
      />

      {d.memuat && <Memuat pesan="Memuat daftar laporan…" />}
      {d.error && <KotakError pesan={d.error} onUlang={() => void d.muat()} />}

      {/* Empty state E-01: reuse R-09 + concise explanation + single CTA */}
      {d.data && d.data.reports.length === 0 && (
        <section className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
          <RinaAvatar size={56} />
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="type-h3 text-text">Belum ada laporan wawancara</h2>
            <p className="type-body text-text-muted">
              Selesaikan satu sesi latihan bersama Rina untuk mendapatkan laporan berbasis bukti STAR.
            </p>
          </div>
          <Link to="/latihan" className="btn btn-primary shrink-0">
            Mulai latihan
          </Link>
        </section>
      )}

      {d.data && d.data.reports.length > 0 && (
        <section className="card overflow-hidden" aria-label="Daftar laporan wawancara">
          <ul className="divide-y divide-border">
            {d.data.reports.map((r) => {
              const berjalan = ['created', 'in_progress', 'paused'].includes(r.session_status)
              const href = berjalan
                ? `/latihan/sesi/${r.session_id}`
                : `/laporan/${r.report_id ?? r.session_id}`
              return (
                <li key={r.session_id}>
                  <Link
                    to={href}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-surface-sunken sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="type-h3 truncate text-text">
                        {r.target_role}
                        {r.company_name ? ` · ${r.company_name}` : ''}
                      </p>
                      <p className="type-caption text-text-muted">
                        {tanggalID(r.completed_at ?? r.created_at)} ·{' '}
                        {JENIS_INTERVIEW[r.interview_type]?.nama ?? r.interview_type} ·{' '}
                        {r.modality === 'voice' ? 'Suara & teks' : 'Teks'} ·{' '}
                        {STATUS_SESI[r.session_status] ?? r.session_status}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                      {!berjalan && r.evaluation_status !== 'completed' && (
                        <Status jenis={r.evaluation_status === 'failed' ? 'error' : 'peringatan'}>
                          {STATUS_LAPORAN[r.evaluation_status] ?? r.evaluation_status}
                        </Status>
                      )}
                      {berjalan ? (
                        <span className="type-label text-brand">Lanjutkan sesi →</span>
                      ) : r.overall_score !== null ? (
                        <div className="text-right">
                          <span className="block font-display text-[1.375rem] font-extrabold leading-none tabular-nums text-text">
                            {Math.round(r.overall_score)}
                            <span className="text-[0.8125rem] font-normal text-text-muted">/100</span>
                          </span>
                          <span className="type-caption text-text-muted">Skor AI</span>
                        </div>
                      ) : (
                        <span className="type-caption font-semibold text-warning">Belum ada skor</span>
                      )}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
