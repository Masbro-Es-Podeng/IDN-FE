import { useState } from 'react'
import { Tombol } from '../ui'
import type { ChoiceOption } from '../../lib/learningApi'
import type { FormAktivitasProps } from './tipe'

/** Satu pilihan untuk choose_best, what_would_you_say, dan scenario_challenge. */
export function PilihanActivity({
  options,
  disabled,
  onSubmit,
}: FormAktivitasProps & { options: ChoiceOption[] }) {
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
      <fieldset className="space-y-2">
        <legend className="sr-only">Pilih satu jawaban</legend>
        {options.map((option) => (
          <label
            key={option.id}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-[14px] leading-relaxed transition-colors ${
              dipilih === option.id ? 'border-accent bg-accent-soft' : 'border-garis bg-surface hover:bg-secondary/60'
            }`}
          >
            <input
              type="radio"
              name="pilihan-jawaban"
              value={option.id}
              checked={dipilih === option.id}
              onChange={() => setDipilih(option.id)}
              disabled={disabled}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
            />
            <span>{option.text}</span>
          </label>
        ))}
      </fieldset>
      <Tombol type="submit" disabled={!dipilih || disabled}>
        {disabled ? 'Mengirim…' : 'Kirim jawaban'}
      </Tombol>
    </form>
  )
}

export default PilihanActivity
