import { useState } from 'react'
import { Tombol } from '../ui'
import type { ChoiceOption } from '../../lib/learningApi'
import type { FormAktivitasProps } from './tipe'

/** Memilih jawaban yang lebih baik dari dua alternatif (compare_answers). */
export function CompareAnswersActivity({
  answers,
  criteria,
  disabled,
  onSubmit,
}: FormAktivitasProps & { answers: ChoiceOption[]; criteria: string[] }) {
  const [dipilih, setDipilih] = useState<string>('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!dipilih || disabled) return
        onSubmit({ option_id: dipilih })
      }}
      className="space-y-3"
    >
      {criteria.length > 0 && (
        <div className="rounded-xl border border-garis bg-secondary/60 p-3">
          <p className="text-[13px] font-semibold">Nilai dengan kriteria:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-relaxed">
            {criteria.map((criterion, i) => (
              <li key={i}>{criterion}</li>
            ))}
          </ul>
        </div>
      )}
      <fieldset className="space-y-2">
        <legend className="sr-only">Pilih jawaban yang lebih baik</legend>
        {answers.map((answer) => (
          <label
            key={answer.id}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-[14px] leading-relaxed transition-colors ${
              dipilih === answer.id ? 'border-accent bg-accent-soft' : 'border-garis bg-surface hover:bg-secondary/60'
            }`}
          >
            <input
              type="radio"
              name="pilihan-jawaban"
              value={answer.id}
              checked={dipilih === answer.id}
              onChange={() => setDipilih(answer.id)}
              disabled={disabled}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
            />
            <span className="whitespace-pre-wrap">{answer.text}</span>
          </label>
        ))}
      </fieldset>
      <Tombol type="submit" disabled={!dipilih || disabled}>
        {disabled ? 'Mengirim…' : 'Kirim pilihan'}
      </Tombol>
    </form>
  )
}

export default CompareAnswersActivity
