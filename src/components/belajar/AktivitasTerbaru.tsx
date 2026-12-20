import { LABEL_AKTIVITAS, type RecentLearningActivity } from '../../lib/learningApi'
import { tanggalID } from '../../lib/label'

function statusAktivitas(item: RecentLearningActivity): string {
  if (item.is_correct === null || item.score === null) return 'Tanpa skor otomatis'
  const skor = item.max_score ? `${item.score}/${item.max_score}` : String(item.score)
  return `${item.is_correct ? 'Tepat' : 'Belum tepat'} · ${skor}`
}

/** Daftar aktivitas belajar terbaru untuk ringkasan Beranda. */
export function AktivitasTerbaru({ items }: { items: RecentLearningActivity[] }) {
  if (items.length === 0) return null
  return (
    <section aria-labelledby="judul-aktivitas-belajar">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="judul-aktivitas-belajar" className="font-display text-[18px] font-bold">
          Aktivitas belajar terbaru
        </h2>
        <span className="text-[12px] text-muted">Hanya kamu yang melihat ini</span>
      </div>
      <ul className="kartu mt-2 divide-y divide-garis">
        {items.map((item) => (
          <li key={`${item.run_id}-${item.activity_key}-${item.created_at}`} className="px-4 py-3">
            <p className="text-[14px] font-semibold">{item.lesson_title}</p>
            <p className="text-[12px] text-muted">
              {LABEL_AKTIVITAS[item.activity_type] ?? item.activity_type} · percobaan ke-{item.attempt_number} ·{' '}
              {tanggalID(item.created_at)}
            </p>
            <p className="mt-0.5 text-[13px]">
              {statusAktivitas(item)}
              {item.attempt_number > 1 ? ' (mencoba lagi)' : ''}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default AktivitasTerbaru
