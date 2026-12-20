import type { ReactNode } from 'react'

/**
 * Renderer markdown minimal & aman (tanpa innerHTML) untuk `content_markdown` lesson:
 * heading (#..###), list (-, *, 1.), blockquote (>), paragraf, **tebal**, *miring*, `kode`.
 */
function inline(teks: string): ReactNode[] {
  const hasil: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  let akhir = 0
  for (const m of teks.matchAll(re)) {
    if (m.index > akhir) hasil.push(teks.slice(akhir, m.index))
    const t = m[0]
    if (t.startsWith('**')) hasil.push(<strong key={m.index}>{t.slice(2, -2)}</strong>)
    else if (t.startsWith('`')) hasil.push(<code key={m.index} className="rounded bg-secondary px-1 font-mono text-[0.9em]">{t.slice(1, -1)}</code>)
    else hasil.push(<em key={m.index}>{t.slice(1, -1)}</em>)
    akhir = m.index + t.length
  }
  if (akhir < teks.length) hasil.push(teks.slice(akhir))
  return hasil
}

export function Markdown({ isi }: { isi: string }) {
  const blok: ReactNode[] = []
  const baris = isi.replace(/\r\n/g, '\n').split('\n')
  let i = 0
  while (i < baris.length) {
    const b = baris[i]
    if (!b.trim()) { i++; continue }
    const h = /^(#{1,3})\s+(.*)$/.exec(b)
    if (h) {
      const kelas = ['font-display text-[22px] font-bold', 'font-display text-[19px] font-bold', 'text-[16px] font-bold'][h[1].length - 1]
      const Tag = (['h2', 'h3', 'h4'] as const)[h[1].length - 1]
      blok.push(<Tag key={i} className={`${kelas} mt-4 first:mt-0`}>{inline(h[2])}</Tag>)
      i++
      continue
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(b)) {
      const berurut = /^\s*\d+\./.test(b)
      const item: string[] = []
      while (i < baris.length && /^\s*([-*]|\d+\.)\s+/.test(baris[i])) item.push(baris[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''))
      const L = berurut ? 'ol' : 'ul'
      blok.push(<L key={i} className={`${berurut ? 'list-decimal' : 'list-disc'} space-y-1 pl-5`}>{item.map((t, k) => <li key={k}>{inline(t)}</li>)}</L>)
      continue
    }
    if (b.startsWith('>')) {
      const isiKutip: string[] = []
      while (i < baris.length && baris[i].startsWith('>')) isiKutip.push(baris[i++].replace(/^>\s?/, ''))
      blok.push(<blockquote key={i} className="border-l-4 border-accent pl-3 text-muted">{inline(isiKutip.join(' '))}</blockquote>)
      continue
    }
    const para: string[] = []
    while (i < baris.length && baris[i].trim() && !/^(#{1,3}\s|>|\s*([-*]|\d+\.)\s)/.test(baris[i])) para.push(baris[i++])
    blok.push(<p key={i}>{inline(para.join(' '))}</p>)
  }
  return <div className="space-y-3 text-[16px] leading-relaxed">{blok}</div>
}
