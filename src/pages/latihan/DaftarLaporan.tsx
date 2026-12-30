import { Link } from 'react-router-dom'
import { RinaAvatar } from '../../components/rina/Rina'
import { Status } from '../../components/ui'
import { BarisSesi } from '../../components/app/Dasbor'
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
        rina="speaking"
        sub="Riwayat evaluasi sesi wawancara. Skor berasal dari evaluasi AI berbasis bukti transkrip, bukan keputusan rekrutmen."
        aksi={
          <Link to="/latihan" className="btn btn-primary">
            Latihan baru
            <IconArrowRight size={18} />
          </Link>
        }
      />

      {d.memuat && <Memuat pesan="Memuat daftar laporan…" bentuk="daftar" />}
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
        <section aria-label="Daftar laporan wawancara">
          <ul className="ap-daftar">
            {d.data.reports.map((r) => {
              const berjalan = ['created', 'in_progress', 'paused'].includes(r.session_status)
              return (
                <BarisSesi
                  key={r.session_id}
                  ke={berjalan ? `/latihan/sesi/${r.session_id}` : `/laporan/${r.report_id ?? r.session_id}`}
                  judul={`${r.target_role}${r.company_name ? ` · ${r.company_name}` : ''}`}
                  ket={`${tanggalID(r.completed_at ?? r.created_at)} · ${JENIS_INTERVIEW[r.interview_type]?.nama ?? r.interview_type} · ${r.modality === 'voice' ? 'Suara & teks' : 'Teks'} · ${STATUS_SESI[r.session_status] ?? r.session_status}${!berjalan && r.overall_score === null ? ' · Belum ada skor' : ''}`}
                  skor={berjalan ? null : r.overall_score}
                  aksi={berjalan ? 'Lanjutkan sesi' : 'Buka laporan'}
                  tanda={
                    !berjalan && r.evaluation_status !== 'completed' ? (
                      <Status jenis={r.evaluation_status === 'failed' ? 'error' : 'peringatan'}>
                        {STATUS_LAPORAN[r.evaluation_status] ?? r.evaluation_status}
                      </Status>
                    ) : undefined
                  }
                />
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
