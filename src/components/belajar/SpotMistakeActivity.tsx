import { useState } from 'react'
import { Tombol } from '../ui'
import type { ChoiceOption } from '../../lib/learningApi'
import type { FormAktivitasProps } from './tipe'

/** Multi-select untuk menandai semua kesalahan pada spot_mistake. */
export function SpotMistakeActivity({
  options,
  disabled,
  onSubmit,
}: FormAktivitasProps & { options: ChoiceOption[] }) {
  const [dipilih, setDipilih] = useState<string[]>([])
  const toggle = (id: string) =>
    setDipilih((now) => (now.includes(id) ? now.filter((item) => item !== id) : [...now, id]))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (dipilih.length === 0 || disabled) return
        onSubmit({ option_ids: dipilih })
      }}
      className="space-y-3"
    >
      <p className="text-[13px] text-muted">Pilih semua bagian yang menurutmu salah atau lemah.</p>
      <fieldset className="space-y-2">
        <legend className="sr-only">Pilih satu atau lebih kesalahan</legend>
        {options.map((option) => {
          const aktif = dipilih.includes(option.id)
          return (
            <label
              key={option.id}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-[14px] leading-relaxed transition-colors ${
                aktif ? 'border-accent bg-accent-soft' : 'border-garis bg-surface hover:bg-secondary/60'
              }`}
            >
              <input
                type="checkbox"
                value={option.id}
                checked={aktif}
                onChange={() => toggle(option.id)}
                disabled={disabled}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
              />
              <span>{option.text}</span>
            </label>
          )
        })}
      </fieldset>
      <Tombol type="submit" disabled={dipilih.length === 0 || disabled}>
        {disabled ? 'Mengirim…' : 'Kirim jawaban'}
      </Tombol>
    </form>
  )
}

export default SpotMistakeActivity
