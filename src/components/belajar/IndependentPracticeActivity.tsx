import { useState } from 'react'
import { Tombol } from '../ui'
import type { RubricCriterion } from '../../lib/learningApi'
import type { FormAktivitasProps } from './tipe'

/** Latihan mandiri: jawaban ditulis bebas, tidak diberi skor otomatis. */
export function IndependentPracticeActivity({
  guide,
  rubric,
  minChars,
  disabled,
  onSubmit,
}: FormAktivitasProps & { guide: string[]; rubric: RubricCriterion[]; minChars: number }) {
  const [teks, setTeks] = useState('')
  const panjang = teks.trim().length
  const cukup = panjang >= minChars

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!cukup || disabled) return
        onSubmit({ text: teks })
      }}
      className="space-y-3"
    >
      {guide.length > 0 && (
        <div className="rounded-xl border border-garis bg-secondary/60 p-3">
          <p className="text-[13px] font-semibold">Panduan menyusun jawaban</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[14px] leading-relaxed">
            {guide.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {rubric.length > 0 && (
        <div className="rounded-xl border border-garis p-3">
          <p className="text-[13px] font-semibold">Rubrik untuk menilai jawabanmu sendiri</p>
          <ul className="mt-1 space-y-1.5 text-[13px]">
            {rubric.map((item, i) => (
              <li key={i}>
                <span className="font-semibold">{item.criterion}:</span> {item.guidance}
              </li>
            ))}
          </ul>
        </div>
      )}
      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold">Jawabanmu</span>
        <textarea
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          disabled={disabled}
          rows={7}
          className="w-full rounded-xl border border-garis-kuat bg-surface p-3 text-[15px] leading-relaxed outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40"
          placeholder="Tulis jawabanmu di sini…"
        />
      </label>
      <p className={`text-[12px] ${cukup ? 'text-muted' : 'text-peringatan'}`}>
        {panjang} / minimal {minChars} karakter. Latihan ini tidak dinilai otomatis; kamu akan membandingkan jawabanmu dengan rubrik setelah mengirim.
      </p>
      <Tombol type="submit" disabled={!cukup || disabled}>
        {disabled ? 'Mengirim…' : 'Kirim untuk ditinjau'}
      </Tombol>
    </form>
  )
}

export default IndependentPracticeActivity
