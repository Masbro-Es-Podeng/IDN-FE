import { alasanKecukupan, DIMENSI_STAR, STATUS_BUKTI, URUTAN_STAR } from '../lib/label'
import type { Evaluasi } from '../lib/tipeApi'
import { StatusBanner } from './ui/StatusBlock'

/** Hasil evaluasi AI satu jawaban. Angka skor hanya tampil bila overall_score !== null (null ≠ 0). */
export function EvaluasiKartu({ ev, ringkas = false }: { ev: Evaluasi; ringkas?: boolean }) {
  const cukup = ev.overall_score !== null

  return (
    <div className="space-y-5">
      {cukup ? (
        <div className="rounded-[12px] border border-border bg-surface-sunken p-4">
          <p className="type-caption font-semibold text-text-muted">Skor dari evaluasi AI (skala 0–100)</p>
          <p className="mt-1 font-display text-[2rem] font-extrabold leading-none tabular-nums text-text">
            {Math.round(ev.overall_score!)}
            <span className="text-[1rem] font-semibold text-text-muted"> / 100</span>
          </p>
          {ev.feedback?.summary && (
            <p className="type-body mt-2.5 text-text">{ev.feedback.summary}</p>
          )}
        </div>
      ) : (
        <StatusBanner tone="warning" title="Skor belum tersedia dari AI">
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[0.875rem]">
            {(ev.sufficiency_reasons.length ? ev.sufficiency_reasons : ['INSUFFICIENT_VERIFIED_DIMENSIONS']).map((r) => (
              <li key={r}>{alasanKecukupan(r)}</li>
            ))}
          </ul>
          {ev.feedback?.summary && <p className="mt-2 text-[0.9375rem]">{ev.feedback.summary}</p>}
        </StatusBanner>
      )}

      <div>
        <h3 className="type-label mb-2 text-text">Dimensi STAR</h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {URUTAN_STAR.map((d) => {
            const h = ev.dimension_results[d]
            if (!h) return null
            const ada = h.evidence_status === 'EVIDENCE_FOUND'
            return (
              <li key={d} className="rounded-[8px] border border-border bg-surface px-3.5 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="type-label text-text">{DIMENSI_STAR[d].nama}</span>
                  <span
                    className={`type-caption font-semibold tabular-nums ${
                      ada && h.level !== null ? 'text-brand' : 'text-text-muted'
                    }`}
                  >
                    {ada && h.level !== null ? `level ${h.level}/${h.max_score}` : STATUS_BUKTI[h.evidence_status]}
                  </span>
                </div>
                {!ringkas && <p className="type-caption mt-0.5 text-text-muted">{DIMENSI_STAR[d].ket}</p>}
              </li>
            )
          })}
        </ul>
        <p className="type-caption mt-2 text-text-muted">
          “Tidak disebutkan” berarti bagian itu belum ada di jawabanmu, bukan dilakukan dengan buruk.
        </p>
      </div>

      {ev.evidence_quotes.length > 0 && (
        <div>
          <h3 className="type-label mb-2 text-text">Kutipan bukti dari jawabanmu</h3>
          <ul className="space-y-2">
            {ev.evidence_quotes.map((q, i) => (
              <li key={i} className="rounded-r-[8px] border-l-[3px] border-brand bg-surface-sunken/70 py-2 pr-3 pl-3.5">
                <p className="text-[0.9375rem] leading-[1.5] text-text">“{q.quote}”</p>
                <p className="type-caption mt-1 text-text-muted">
                  {DIMENSI_STAR[q.dimension]?.nama ?? q.dimension}
                  {q.rationale ? ` · ${q.rationale}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!!ev.rejected_evidence_count && (
        <p className="type-caption text-text-muted">
          {ev.rejected_evidence_count} kutipan ditolak karena tidak cocok persis dengan jawabanmu.
        </p>
      )}

      {((ev.strengths?.length ?? 0) > 0 || (ev.weaknesses?.length ?? 0) > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {(ev.strengths?.length ?? 0) > 0 && (
            <div>
              <h3 className="type-label mb-1.5 text-success">Kekuatan</h3>
              <ul className="list-disc space-y-1 pl-5 text-[0.9375rem] text-text">
                {ev.strengths!.slice(0, ringkas ? 2 : 6).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          {(ev.weaknesses?.length ?? 0) > 0 && (
            <div>
              <h3 className="type-label mb-1.5 text-warning">Yang perlu diperbaiki</h3>
              <ul className="list-disc space-y-1 pl-5 text-[0.9375rem] text-text">
                {ev.weaknesses!.slice(0, ringkas ? 2 : 6).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {(ev.missing_aspects.length > 0 || ev.improvement_tips.length > 0) && (
        <div>
          <h3 className="type-label mb-1.5 text-text">Saran perbaikan</h3>
          <ul className="list-disc space-y-1 pl-5 text-[0.9375rem] text-text">
            {[...ev.missing_aspects, ...ev.improvement_tips].slice(0, ringkas ? 2 : 6).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      {ev.improved_example && !ringkas && (
        <details className="rounded-[8px] border border-border bg-surface-sunken/50 px-3.5 py-2.5 text-[0.9375rem]">
          <summary className="cursor-pointer font-semibold text-brand">Contoh jawaban yang lebih kuat</summary>
          <p className="mt-2 text-text-muted">{ev.improved_example}</p>
        </details>
      )}

      <p className="type-caption text-text-muted">
        {ev.evaluation_version ? `Evaluasi ${ev.evaluation_version} · ` : ''}Rubrik {ev.rubric_version ?? 'belum ditetapkan'} · model {ev.model_manifest_version ?? 'belum ditetapkan'}
        {ev.feedback?.evaluation_limits ? ` · ${ev.feedback.evaluation_limits}` : ''}
      </p>
    </div>
  )
}
