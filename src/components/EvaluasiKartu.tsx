import { alasanKecukupan, DIMENSI_STAR, STATUS_BUKTI, URUTAN_STAR } from '../lib/label'
import type { Evaluasi } from '../lib/tipeApi'

/** Hasil evaluasi AI satu jawaban. Angka skor hanya tampil bila overall_score !== null (null ≠ 0). */
export function EvaluasiKartu({ ev, ringkas = false }: { ev: Evaluasi; ringkas?: boolean }) {
  const cukup = ev.overall_score !== null
  return (
    <div className="space-y-4">
      <div className={`rounded-xl p-4 ${cukup ? 'bg-secondary' : 'border border-dashed border-garis-kuat'}`}>
        {cukup ? (
          <>
            <span className="label-kecil">Skor dari evaluasi AI</span>
            <p className="font-display text-[32px] font-bold tabular-nums">
              {Math.round(ev.overall_score!)}
              <span className="text-[16px] font-normal text-muted"> / 100</span>
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-[18px] font-bold">Skor belum tersedia dari AI</p>
            <ul className="mt-1 list-disc pl-5 text-[14px] text-muted">
              {(ev.sufficiency_reasons.length ? ev.sufficiency_reasons : ['INSUFFICIENT_VERIFIED_DIMENSIONS']).map((r) => (
                <li key={r}>{alasanKecukupan(r)}</li>
              ))}
            </ul>
          </>
        )}
        {ev.feedback?.summary && <p className="mt-2 text-[15px]">{ev.feedback.summary}</p>}
      </div>

      <div>
        <h3 className="mb-2 text-[14px] font-semibold">Dimensi STAR</h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {URUTAN_STAR.map((d) => {
            const h = ev.dimension_results[d]
            if (!h) return null
            const ada = h.evidence_status === 'EVIDENCE_FOUND'
            return (
              <li key={d} className="rounded-lg border border-garis px-3 py-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] font-semibold">{DIMENSI_STAR[d].nama}</span>
                  <span className="text-[12px] tabular-nums text-muted">{ada && h.level !== null ? `level ${h.level}/${h.max_score}` : STATUS_BUKTI[h.evidence_status]}</span>
                </div>
                {!ringkas && <p className="text-[12px] text-muted">{DIMENSI_STAR[d].ket}</p>}
              </li>
            )
          })}
        </ul>
        <p className="mt-1 text-[12px] text-muted">“Tidak disebutkan” berarti bagian itu belum ada di jawabanmu, bukan dilakukan dengan buruk.</p>
      </div>

      {ev.evidence_quotes.length > 0 && (
        <div>
          <h3 className="mb-2 text-[14px] font-semibold">Kutipan bukti dari jawabanmu</h3>
          <ul className="space-y-2">
            {ev.evidence_quotes.map((q, i) => (
              <li key={i} className="border-l-4 border-accent pl-3">
                <p className="text-[14px]">“{q.quote}”</p>
                <p className="text-[12px] text-muted">
                  {DIMENSI_STAR[q.dimension]?.nama ?? q.dimension}
                  {q.rationale ? ` · ${q.rationale}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!!ev.rejected_evidence_count && (
        <p className="text-[12px] text-muted">{ev.rejected_evidence_count} kutipan ditolak karena tidak cocok persis dengan jawabanmu.</p>
      )}

      {((ev.strengths?.length ?? 0) > 0 || (ev.weaknesses?.length ?? 0) > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {(ev.strengths?.length ?? 0) > 0 && (
            <div>
              <h3 className="mb-1 text-[14px] font-semibold">Kekuatan</h3>
              <ul className="list-disc space-y-1 pl-5 text-[14px]">{ev.strengths!.slice(0, ringkas ? 2 : 6).map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          )}
          {(ev.weaknesses?.length ?? 0) > 0 && (
            <div>
              <h3 className="mb-1 text-[14px] font-semibold">Yang perlu diperbaiki</h3>
              <ul className="list-disc space-y-1 pl-5 text-[14px]">{ev.weaknesses!.slice(0, ringkas ? 2 : 6).map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          )}
        </div>
      )}

      {(ev.missing_aspects.length > 0 || ev.improvement_tips.length > 0) && (
        <div>
          <h3 className="mb-2 text-[14px] font-semibold">Saran perbaikan</h3>
          <ul className="list-disc space-y-1 pl-5 text-[14px]">
            {[...ev.missing_aspects, ...ev.improvement_tips].slice(0, ringkas ? 2 : 6).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}
      {ev.improved_example && !ringkas && (
        <details className="text-[14px]">
          <summary className="cursor-pointer font-semibold">Contoh jawaban yang lebih kuat</summary>
          <p className="mt-2 text-muted">{ev.improved_example}</p>
        </details>
      )}

      <p className="text-[11px] text-muted">
        {ev.evaluation_version ? `Evaluasi ${ev.evaluation_version} · ` : ''}Rubrik {ev.rubric_version ?? 'belum ditetapkan'} · model {ev.model_manifest_version ?? 'belum ditetapkan'}
        {ev.feedback?.evaluation_limits ? ` · ${ev.feedback.evaluation_limits}` : ''}
      </p>
    </div>
  )
}
