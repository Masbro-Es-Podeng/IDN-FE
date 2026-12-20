import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EvaluasiKartu } from '../../components/EvaluasiKartu'
import { Tombol } from '../../components/ui'
import { KotakError, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api, ApiError, pesanError } from '../../lib/api'
import { DIMENSI_STAR, JENIS_INTERVIEW, STATUS_LAPORAN, STATUS_SESI, URUTAN_STAR, tanggalID } from '../../lib/label'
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
  const sudahMinta = useRef(false)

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
        {s.status === 'in_progress' || s.status === 'paused' || s.status === 'created' ? (
          <Link to={`/latihan/sesi/${s.id}`} className="btn btn-accent flex-1">Lanjutkan sesi</Link>
        ) : (
          <Link to="/latihan" className="btn btn-accent flex-1">{lemah.length ? 'Latihan ulang' : 'Latihan lagi'}</Link>
        )}
        <Link to="/progres" className="btn btn-secondary flex-1">Lihat progres</Link>
        <Link to="/beranda" className="btn btn-ghost flex-1">Beranda</Link>
      </div>

      <p className="text-[12px] text-muted">
        {r.data.evaluation_limits} Ini simulasi latihan, bukan penilaian resmi atau prediksi hasil rekrutmen. {sum.evaluation_version ? `Evaluasi ${sum.evaluation_version} · ` : ''}Rubrik {s.rubric_version ?? 'belum ditetapkan'} · model {s.model_manifest_version ?? 'belum ditetapkan'}.
      </p>
    </article>
  )
}
