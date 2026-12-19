import { Link, useParams } from 'react-router-dom'
import { EvaluasiKartu } from '../../components/EvaluasiKartu'
import { Tombol } from '../../components/ui'
import { KotakError, Memuat, useMuat } from '../../components/data/Muat'
import { api } from '../../lib/api'
import { DIMENSI_STAR, STATUS_SESI, URUTAN_STAR, tanggalID } from '../../lib/label'
import type { Rapor } from '../../lib/tipeApi'

export default function Laporan() {
  const { id = '' } = useParams()
  const r = useMuat(() => api.get<Rapor>(`/api/v1/interview/sessions/${id}/report`), [id])

  if (r.memuat) return <Memuat pesan="Memuat rapor…" />
  if (r.error || !r.data) return <KotakError pesan={r.error ?? 'Rapor tidak ditemukan.'} onUlang={() => void r.muat()} />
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
        <Link to="/latihan" className="text-[14px] font-semibold text-muted hover:underline">← Latihan</Link>
        <Tombol varian="secondary" onClick={() => window.print()}>Cetak / simpan PDF</Tombol>
      </div>

      <header>
        <span className="label-kecil">Rapor latihan wawancara · {tanggalID(s.completed_at ?? s.started_at ?? s.created_at)}</span>
        <h1 className="mt-1 font-display text-[26px] font-bold leading-tight">{s.target_role}</h1>
        <p className="text-[14px] text-muted">
          {s.total_questions} pertanyaan · {s.modality === 'voice' ? 'suara' : 'teks'} · {STATUS_SESI[s.status] ?? s.status} · {sum.sufficient_turns}/{sum.total_turns} jawaban cukup bukti
        </p>
      </header>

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
            <p className="font-display text-[20px] font-bold">Belum cukup bukti untuk skor keseluruhan</p>
            <p className="mt-1 text-[14px] text-muted">Skor keseluruhan hanya muncul bila semua pertanyaan dijawab dengan bukti STAR yang cukup. Lihat rincian per pertanyaan di bawah.</p>
          </>
        )}
      </section>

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

      {prioritas.length > 0 && (
        <section className="kartu p-5">
          <h2 className="font-display text-[18px] font-bold">Prioritas perbaikan</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">
            {prioritas.map((d) => (
              <li key={d}><strong>{DIMENSI_STAR[d].nama}</strong>: {DIMENSI_STAR[d].ket.toLowerCase()} perlu dijelaskan lebih spesifik.</li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="judul-per">
        <h2 id="judul-per" className="mb-3 font-display text-[18px] font-bold">Per pertanyaan</h2>
        <ol className="space-y-4">
          {turns.map((t) => {
            const ev = t.latest_attempt?.latest_evaluation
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
              </li>
            )
          })}
        </ol>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row print:hidden">
        {s.status !== 'completed' ? (
          <Link to={`/latihan/sesi/${s.id}`} className="btn btn-accent flex-1">Lanjutkan sesi</Link>
        ) : (
          <Link to="/latihan" className="btn btn-accent flex-1">{lemah.length ? 'Latihan ulang' : 'Latihan lagi'}</Link>
        )}
        <Link to="/progres" className="btn btn-secondary flex-1">Lihat progres</Link>
        <Link to="/beranda" className="btn btn-ghost flex-1">Beranda</Link>
      </div>

      <p className="text-[12px] text-muted">
        {r.data.evaluation_limits} Ini simulasi latihan, bukan penilaian resmi atau prediksi hasil rekrutmen. Rubrik {s.rubric_version} · model {s.model_manifest_version}.
      </p>
    </article>
  )
}
