import type { ContentBlock, LessonContent, WorkedExample } from '../../lib/learningApi'

const VERDICT: Record<WorkedExample['verdict'], { label: string; className: string }> = {
  kuat: { label: 'Jawaban kuat', className: 'bg-sukses-bg text-sukses' },
  lemah: { label: 'Jawaban lemah', className: 'bg-error-bg text-error' },
  'bisa-diperbaiki': { label: 'Bisa diperbaiki', className: 'bg-peringatan-bg text-peringatan' },
}

const CALLOUT_TONE: Record<Extract<ContentBlock, { type: 'callout' }>['tone'], string> = {
  info: 'border-garis-kuat bg-secondary',
  tip: 'border-sukses/30 bg-sukses-bg',
  warning: 'border-peringatan/40 bg-accent-soft',
}

function Blok({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case 'heading':
      return <h3 className="mt-5 font-display text-[17px] font-bold">{block.text}</h3>
    case 'paragraph':
      return <p className="text-[15px] leading-relaxed">{block.text}</p>
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag className={`${block.ordered ? 'list-decimal' : 'list-disc'} space-y-1.5 pl-5 text-[15px] leading-relaxed`}>
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </Tag>
      )
    }
    case 'callout':
      return (
        <aside className={`rounded-xl border px-4 py-3 text-[14px] leading-relaxed ${CALLOUT_TONE[block.tone]}`}>
          <p className="font-semibold">{block.title}</p>
          <p className="mt-1">{block.text}</p>
        </aside>
      )
    case 'quote':
      return (
        <blockquote className="border-l-4 border-garis-kuat pl-4 text-[15px] italic leading-relaxed">
          <p>{block.text}</p>
          {block.source && <footer className="mt-1 text-[13px] not-italic text-muted">— {block.source}</footer>}
        </blockquote>
      )
    case 'table':
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr>
                {block.headers.map((header, i) => (
                  <th key={i} scope="col" className="border-b border-garis-kuat px-2 py-2 font-semibold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-b border-garis last:border-0">
                  {row.map((cell, c) => (
                    <td key={c} className="px-2 py-2 align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

/** Menampilkan seluruh materi terstruktur sebuah lesson (dari paket konten BE). */
export function MateriLesson({ lesson }: { lesson: LessonContent }) {
  return (
    <article className="space-y-6" aria-label={`Materi ${lesson.title}`}>
      <section className="kartu p-5">
        <h2 className="font-display text-[19px] font-bold">Tujuan pembelajaran</h2>
        <p className="mt-1 text-[14px] text-muted">{lesson.summary}</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed">
          {lesson.objectives.map((objective, i) => (
            <li key={i}>{objective}</li>
          ))}
        </ul>
        <p className="mt-3 text-[12px] text-muted">
          Perkiraan waktu ±{lesson.estimated_minutes} menit · {lesson.activity_count} aktivitas
        </p>
      </section>

      <section className="kartu space-y-4 p-5" aria-label="Materi inti">
        <h2 className="font-display text-[19px] font-bold">Materi</h2>
        {lesson.materi.map((block, i) => (
          <Blok key={i} block={block} />
        ))}
      </section>

      {lesson.concepts.length > 0 && (
        <section className="kartu p-5" aria-label="Konsep kunci">
          <h2 className="font-display text-[19px] font-bold">Konsep kunci</h2>
          <dl className="mt-3 space-y-4">
            {lesson.concepts.map((concept, i) => (
              <div key={i}>
                <dt className="font-semibold">{concept.title}</dt>
                <dd className="mt-0.5 text-[15px] leading-relaxed text-muted">{concept.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {lesson.examples.length > 0 && (
        <section className="kartu space-y-4 p-5" aria-label="Contoh dan analisis">
          <h2 className="font-display text-[19px] font-bold">Contoh dan analisis</h2>
          {lesson.examples.map((example, i) => {
            const verdict = VERDICT[example.verdict] ?? VERDICT['bisa-diperbaiki']
            return (
              <div key={i} className="rounded-xl border border-garis bg-secondary/60 p-4">
                <p className="text-[13px] font-semibold text-muted">Situasi / pertanyaan</p>
                <p className="mt-0.5 text-[15px] font-semibold">{example.situation}</p>
                <p className="mt-3 text-[13px] font-semibold text-muted">Contoh jawaban</p>
                <blockquote className="mt-1 border-l-4 border-garis-kuat bg-surface px-3 py-2 text-[15px] leading-relaxed">
                  {example.answer}
                </blockquote>
                <p className="mt-3">
                  <span className={`pill text-[12px] ${verdict.className}`}>{verdict.label}</span>
                </p>
                <p className="mt-2 text-[14px] leading-relaxed">{example.analysis}</p>
              </div>
            )
          })}
        </section>
      )}

      {lesson.common_mistakes.length > 0 && (
        <section className="kartu p-5" aria-label="Kesalahan umum">
          <h2 className="font-display text-[19px] font-bold">Kesalahan umum</h2>
          <ul className="mt-3 space-y-3">
            {lesson.common_mistakes.map((item, i) => (
              <li key={i} className="rounded-xl border border-garis p-3.5">
                <p className="text-[15px] font-semibold">{item.mistake}</p>
                <p className="mt-1 text-[14px]">
                  <span className="font-semibold">Dampak:</span> {item.impact}
                </p>
                <p className="mt-1 text-[14px]">
                  <span className="font-semibold">Perbaikan:</span> {item.fix}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="kartu p-5" aria-label="Ringkasan dan penerapan">
        <h2 className="font-display text-[19px] font-bold">Ringkasan</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed">
          {lesson.summary_points.map((point, i) => (
            <li key={i}>{point}</li>
          ))}
        </ul>
        <div className="mt-4 rounded-xl border border-garis bg-secondary/60 p-4">
          <h3 className="font-semibold">Terapkan di wawancara nyata</h3>
          <p className="mt-1 text-[14px] leading-relaxed">
            <span className="font-semibold">Tantangan:</span> {lesson.application.challenge}
          </p>
          <p className="mt-1 text-[14px] leading-relaxed">
            <span className="font-semibold">Refleksi:</span> {lesson.application.reflection}
          </p>
        </div>
      </section>
    </article>
  )
}

export default MateriLesson
