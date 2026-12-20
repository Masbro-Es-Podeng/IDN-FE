import { useState } from 'react'
import { Tombol } from '../ui'
import type { FormAktivitasProps } from './tipe'

/** Refleksi terpandu: setiap pertanyaan dijawab, disimpan tanpa skor otomatis. */
export function ReflectionActivity({
  questions,
  minChars,
  disabled,
  onSubmit,
}: FormAktivitasProps & { questions: { key: string; text: string }[]; minChars: number }) {
  const [jawaban, setJawaban] = useState<Record<string, string>>({})
  const semuaCukup = questions.every((question) => (jawaban[question.key] ?? '').trim().length >= minChars)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!semuaCukup || disabled) return
        const bersih: Record<string, string> = {}
        for (const question of questions) bersih[question.key] = (jawaban[question.key] ?? '').trim()
        onSubmit({ answers: bersih })
      }}
      className="space-y-4"
    >
      {questions.map((question, index) => {
        const isi = jawaban[question.key] ?? ''
        const panjang = isi.trim().length
        return (
          <label key={question.key} className="block">
            <span className="mb-1 block text-[14px] font-semibold">
              {index + 1}. {question.text}
            </span>
            <textarea
              value={isi}
              onChange={(e) => setJawaban((now) => ({ ...now, [question.key]: e.target.value }))}
              disabled={disabled}
              rows={4}
              className="w-full rounded-xl border border-garis-kuat bg-surface p-3 text-[15px] leading-relaxed outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40"
              placeholder="Tulis refleksimu…"
            />
            <span className={`mt-1 block text-[12px] ${panjang >= minChars ? 'text-muted' : 'text-peringatan'}`}>
              {panjang} / minimal {minChars} karakter
            </span>
          </label>
        )
      })}
      <p className="text-[12px] text-muted">Refleksi dicatat untuk dirimu sendiri dan tidak dinilai otomatis.</p>
      <Tombol type="submit" disabled={!semuaCukup || disabled}>
        {disabled ? 'Mengirim…' : 'Kirim refleksi'}
      </Tombol>
    </form>
  )
}

export default ReflectionActivity
