import { useState } from 'react'
import { Tombol } from '../ui'
import type { ChoiceOption } from '../../lib/learningApi'
import type { FormAktivitasProps } from './tipe'

/** Menyusun urutan bagian jawaban (build_answer) dengan tombol naik/turun. */
export function BuildAnswerActivity({
  parts,
  disabled,
  onSubmit,
}: FormAktivitasProps & { parts: ChoiceOption[] }) {
  const [urutan, setUrutan] = useState<ChoiceOption[]>(parts)
  const geser = (index: number, arah: -1 | 1) => {
    const target = index + arah
    if (target < 0 || target >= urutan.length) return
    setUrutan((now) => {
      const next = [...now]
      const sementara = next[index]!
      next[index] = next[target]!
      next[target] = sementara
      return next
    })
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (disabled) return
        onSubmit({ order: urutan.map((part) => part.id) })
      }}
      className="space-y-3"
    >
      <p className="text-[13px] text-muted">Atur urutan dari atas ke bawah hingga menjadi jawaban yang runtut.</p>
      <ol className="space-y-2">
        {urutan.map((part, index) => (
          <li
            key={part.id}
            className="flex items-start gap-3 rounded-xl border border-garis bg-surface p-3 text-[14px] leading-relaxed"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[13px] font-bold" aria-hidden>
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">{part.text}</span>
            <span className="flex shrink-0 flex-col gap-1">
              <button
                type="button"
                onClick={() => geser(index, -1)}
                disabled={index === 0 || disabled}
                aria-label={`Naikkan bagian ${index + 1}`}
                className="min-h-[32px] rounded-lg border border-garis-kuat px-2 text-[12px] font-semibold disabled:opacity-40"
              >
                ↑ Naik
              </button>
              <button
                type="button"
                onClick={() => geser(index, 1)}
                disabled={index === urutan.length - 1 || disabled}
                aria-label={`Turunkan bagian ${index + 1}`}
                className="min-h-[32px] rounded-lg border border-garis-kuat px-2 text-[12px] font-semibold disabled:opacity-40"
              >
                ↓ Turun
              </button>
            </span>
          </li>
        ))}
      </ol>
      <Tombol type="submit" disabled={disabled}>
        {disabled ? 'Mengirim…' : 'Kirim urutan'}
      </Tombol>
    </form>
  )
}

export default BuildAnswerActivity
