import type {
  AttemptView,
  CompareResultAnswer,
  ReflectionResultAnswer,
} from '../../lib/learningApi'

function BarisOpsi({
  label,
  text,
  detail,
  terpilih,
  kunci,
}: {
  label?: string
  text: string
  detail?: string
  terpilih?: boolean
  kunci?: boolean
}) {
  return (
    <li
      className={`rounded-xl border p-3 text-[14px] ${
        kunci
          ? 'border-sukses bg-sukses-bg'
          : terpilih
            ? 'border-peringatan bg-accent-soft'
            : 'border-garis bg-surface'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 flex-1">
          {label && <span className="mr-2 font-semibold">{label}</span>}
          {text}
        </p>
        <span className="flex shrink-0 flex-wrap gap-1">
          {terpilih && <span className="pill bg-surface text-[11px]">Jawabanmu</span>}
          {kunci && <span className="pill bg-sukses text-[11px] text-white">Kunci jawaban</span>}
        </span>
      </div>
      {detail && <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{detail}</p>}
    </li>
  )
}

/** Menampilkan hasil penilaian satu attempt, termasuk pembahasan yang hanya muncul setelah submit. */
export function UmpanBalik({ attempt }: { attempt: AttemptView }) {
  const r = attempt.result

  if (r.unavailable_details) {
    return (
      <div role="status" className="rounded-xl border border-garis bg-secondary/70 p-4 text-[14px]">
        <p className="font-semibold">Hasil tersimpan</p>
        <p className="mt-1">{r.note ?? 'Rincian pembahasan tidak tersedia untuk versi materi ini.'}</p>
        {r.score !== null && r.max_score !== null && (
          <p className="mt-2 font-semibold">
            Skor: {r.score}/{r.max_score}
          </p>
        )}
      </div>
    )
  }

  const subjektif = !r.scored
  const label = subjektif
    ? 'Tidak dinilai otomatis'
    : r.is_correct
      ? 'Tepat'
      : 'Belum tepat'
  const labelClass = subjektif
    ? 'bg-netral-bg text-netral'
    : r.is_correct
      ? 'bg-sukses-bg text-sukses'
      : 'bg-peringatan-bg text-peringatan'

  return (
    <div role="status" aria-live="polite" className="kartu-2 space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`pill text-[12px] ${labelClass}`}>{label}</span>
          {typeof r.score === 'number' && typeof r.max_score === 'number' && (
            <span className="text-[14px] font-semibold tabular-nums">
              Skor {r.score}/{r.max_score}
            </span>
          )}
        </div>
        {subjektif && (
          <span className="text-[12px] text-muted">Tanpa skor otomatis dan tanpa penilaian AI</span>
        )}
      </div>

      {r.note && <p className="text-[13px] leading-relaxed text-muted">{r.note}</p>}

      {r.activity_type === 'choose_best' && r.options && (
        <ul className="space-y-2">
          {r.options.map((option) => (
            <BarisOpsi
              key={option.id}
              text={option.text}
              detail={option.feedback}
              terpilih={option.selected}
              kunci={option.is_correct === true}
            />
          ))}
        </ul>
      )}

      {r.activity_type === 'spot_mistake' && r.options && (
        <>
          <ul className="space-y-2">
            {r.options.map((option) => (
              <BarisOpsi
                key={option.id}
                text={option.text}
                detail={option.feedback}
                terpilih={option.selected}
                kunci={option.is_correct === true}
              />
            ))}
          </ul>
          {r.scoring_rule && <p className="text-[12px] text-muted">{r.scoring_rule}</p>}
        </>
      )}

      {(r.activity_type === 'what_would_you_say' || r.activity_type === 'scenario_challenge') &&
        r.options && (
          <>
            <ul className="space-y-2">
              {r.options.map((option) => (
                <BarisOpsi
                  key={option.id}
                  label={`${option.score ?? 0}/100`}
                  text={option.text}
                  detail={[option.feedback, option.consequence ? `Konsekuensi: ${option.consequence}` : '']
                    .filter(Boolean)
                    .join(' ')}
                  terpilih={option.selected}
                  kunci={option.is_best === true}
                />
              ))}
            </ul>
            {r.explanation && <p className="text-[14px] leading-relaxed">{r.explanation}</p>}
          </>
        )}

      {r.activity_type === 'build_answer' && r.parts && (
        <>
          <p className="text-[13px] font-semibold text-muted">Urutan yang benar</p>
          <ol className="space-y-2">
            {r.parts.map((part) => (
              <li
                key={part.id}
                className={`rounded-xl border p-3 text-[14px] ${
                  part.position_correct ? 'border-sukses bg-sukses-bg' : 'border-garis bg-surface'
                }`}
              >
                <p>
                  <span className="mr-2 font-semibold">{part.correct_position}.</span>
                  {part.text}
                </p>
                <p className="mt-1 text-[12px] text-muted">
                  {part.position_correct
                    ? 'Posisimu sudah benar.'
                    : `Di jawabanmu, bagian ini berada di posisi ${part.submitted_position || '-'}.`}
                </p>
              </li>
            ))}
          </ol>
          {r.scoring_rule && <p className="text-[12px] text-muted">{r.scoring_rule}</p>}
          {r.explanation && <p className="text-[14px] leading-relaxed">{r.explanation}</p>}
        </>
      )}

      {r.activity_type === 'compare_answers' && (
        <>
          {r.criteria && r.criteria.length > 0 && (
            <div>
              <p className="text-[13px] font-semibold text-muted">Kriteria penilaian</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-[14px]">
                {r.criteria.map((criterion, i) => (
                  <li key={i}>{criterion}</li>
                ))}
              </ul>
            </div>
          )}
          <ul className="space-y-2">
            {((r.answers ?? []) as CompareResultAnswer[]).map((answer) => (
              <BarisOpsi
                key={answer.id}
                text={answer.text}
                detail={answer.analysis}
                terpilih={answer.selected}
                kunci={answer.is_better === true}
              />
            ))}
          </ul>
          {r.explanation && <p className="text-[14px] leading-relaxed">{r.explanation}</p>}
        </>
      )}

      {r.activity_type === 'independent_practice' && (
        <>
          {r.submitted_text && (
            <div>
              <p className="text-[13px] font-semibold text-muted">Jawabanmu</p>
              <p className="mt-1 whitespace-pre-wrap rounded-xl border border-garis bg-surface p-3 text-[14px] leading-relaxed">
                {r.submitted_text}
              </p>
            </div>
          )}
          {r.rubric && r.rubric.length > 0 && (
            <div>
              <p className="text-[13px] font-semibold text-muted">Rubrik penilaian mandiri</p>
              <ul className="mt-1 space-y-2">
                {r.rubric.map((item, i) => (
                  <li key={i} className="rounded-xl border border-garis bg-surface p-3 text-[14px]">
                    <p className="font-semibold">{item.criterion}</p>
                    <p className="mt-0.5 text-[13px] text-muted">{item.guidance}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {r.model_answer && (
            <div>
              <p className="text-[13px] font-semibold text-muted">
                Contoh jawaban pembanding (bukan penilaian otomatis)
              </p>
              <p className="mt-1 whitespace-pre-wrap rounded-xl border border-garis bg-surface p-3 text-[14px] leading-relaxed">
                {r.model_answer}
              </p>
            </div>
          )}
        </>
      )}

      {r.activity_type === 'reflection' && (
        <ul className="space-y-2">
          {((r.answers ?? []) as ReflectionResultAnswer[]).map((item) => (
            <li key={item.question_key} className="rounded-xl border border-garis bg-surface p-3 text-[14px]">
              <p className="font-semibold">{item.question}</p>
              <p className="mt-1 whitespace-pre-wrap leading-relaxed">{item.answer}</p>
            </li>
          ))}
        </ul>
      )}

      {r.explanation && r.activity_type === 'choose_best' && (
        <p className="text-[14px] leading-relaxed">{r.explanation}</p>
      )}
    </div>
  )
}

export default UmpanBalik
