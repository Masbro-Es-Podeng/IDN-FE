import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Soal } from '../data/tipe'
import { Gelembung, Maskot } from './Maskot'
import { nilaiJawaban } from '../lib/aiDummy'
import { sfx } from '../lib/efek'

export type HasilCek = { benar: boolean; catatan?: ReactNode }
/** Komponen soal memanggil onSiap(fn) saat jawaban siap diperiksa, onSiap(null) jika belum. */
export type PropsSoal<T extends Soal['tipe']> = {
  soal: Extract<Soal, { tipe: T }>
  terkunci: boolean
  onSiap: (cek: (() => HasilCek) | null) => void
}

export function acak<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ---------------- Pilihan ganda ----------------
export function SoalPilihan({ soal, terkunci, onSiap }: PropsSoal<'pilihan'>) {
  const [pilih, setPilih] = useState<number | null>(null)
  useEffect(() => {
    onSiap(pilih === null ? null : () => ({ benar: pilih === soal.benar }))
  }, [pilih, soal, onSiap])

  return (
    <div className="grid gap-3">
      {soal.opsi.map((o, i) => (
        <button
          key={i}
          disabled={terkunci}
          className="opsi flex items-center gap-3 px-4 py-3.5 text-left font-medium"
          data-dipilih={pilih === i}
          data-status={terkunci ? (i === soal.benar ? 'benar' : pilih === i ? 'salah' : undefined) : undefined}
          onClick={() => {
            sfx.klik()
            setPilih(i)
          }}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-garis bg-secondary font-display text-[15px] font-medium">
            {String.fromCharCode(65 + i)}
          </span>
          {o}
        </button>
      ))}
    </div>
  )
}

// ---------------- Mana yang lebih baik (A/B gelembung chat) ----------------
export function SoalLebihBaik({ soal, terkunci, onSiap }: PropsSoal<'lebihBaik'>) {
  const [pilih, setPilih] = useState<number | null>(null)
  useEffect(() => {
    onSiap(pilih === null ? null : () => ({ benar: pilih === soal.benar }))
  }, [pilih, soal, onSiap])

  return (
    <div>
      <div className="mb-5 inline-block rounded-xl border-l-4 border-accent bg-secondary px-4 py-2.5 font-medium">{soal.konteks}</div>
      <div className="grid gap-4">
        {soal.opsi.map((o, i) => (
          <button
            key={i}
            disabled={terkunci}
            className="opsi relative px-5 py-4 text-left font-medium"
            data-dipilih={pilih === i}
            data-status={terkunci ? (i === soal.benar ? 'benar' : pilih === i ? 'salah' : undefined) : undefined}
            onClick={() => {
              sfx.klik()
              setPilih(i)
            }}
          >
            <span className="label-kecil mb-1 block">Jawaban {i === 0 ? 'A' : 'B'}</span>
            <p>"{o}"</p>
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------------- Urutkan potongan ----------------
export function SoalUrutkan({ soal, terkunci, onSiap }: PropsSoal<'urutkan'>) {
  const bank = useMemo(() => {
    let a = acak(soal.potongan.map((t, i) => ({ t, i })))
    while (a.length > 1 && a.every((x, k) => x.i === k)) a = acak(a)
    return a
  }, [soal])
  const [jawab, setJawab] = useState<number[]>([]) // indeks pada bank

  useEffect(() => {
    onSiap(jawab.length === bank.length ? () => ({ benar: jawab.every((b, k) => bank[b].i === k) }) : null)
  }, [jawab, bank, onSiap])

  return (
    <div>
      <div className="mb-5 min-h-[120px] space-y-2 rounded-2xl border border-dashed border-garis-kuat bg-secondary p-3">
        {jawab.length === 0 && <p className="py-8 text-center text-[14px] text-muted">Ketuk potongan di bawah sesuai urutan</p>}
        {jawab.map((b, k) => (
          <button
            key={b}
            disabled={terkunci}
            onClick={() => setJawab(jawab.filter((x) => x !== b))}
            className={`opsi flex w-full items-center gap-3 px-3 py-2.5 text-left text-[15px] font-medium ${terkunci ? (bank[b].i === k ? 'bg-sukses-bg' : 'bg-netral-bg') : ''}`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-xs text-background">{k + 1}</span>
            {bank[b].t}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {bank.map((p, b) => {
          const dipakai = jawab.includes(b)
          return (
            <button
              key={b}
              disabled={dipakai || terkunci}
              onClick={() => {
                sfx.klik()
                setJawab([...jawab, b])
              }}
              className={`opsi w-full px-3 py-2.5 text-left text-[15px] font-medium ${dipakai ? 'invisible' : ''}`}
            >
              {p.t}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ---------------- Jodohkan ----------------
export function SoalJodohkan({ soal, terkunci, onSiap }: PropsSoal<'jodohkan'>) {
  const kiri = useMemo(() => acak(soal.pasangan.map((p, i) => ({ t: p[0], i }))), [soal])
  const kanan = useMemo(() => acak(soal.pasangan.map((p, i) => ({ t: p[1], i }))), [soal])
  const [selK, setSelK] = useState<number | null>(null)
  const [selR, setSelR] = useState<number | null>(null)
  const [cocok, setCocok] = useState<number[]>([])
  const [salah, setSalah] = useState<[number, number] | null>(null)
  const [kesalahan, setKesalahan] = useState(0)

  useEffect(() => {
    if (selK === null || selR === null) return
    if (selK === selR) {
      sfx.benar()
      setCocok((c) => [...c, selK])
    } else {
      sfx.salah()
      setKesalahan((k) => k + 1)
      setSalah([selK, selR])
      setTimeout(() => setSalah(null), 500)
    }
    setSelK(null)
    setSelR(null)
  }, [selK, selR])

  useEffect(() => {
    onSiap(cocok.length === soal.pasangan.length ? () => ({ benar: kesalahan <= 1, catatan: kesalahan > 1 ? `${kesalahan}x salah pasang` : undefined }) : null)
  }, [cocok, soal, kesalahan, onSiap])

  const kelas = (sisi: 'k' | 'r', i: number) => {
    if (cocok.includes(i)) return 'opacity-40 bg-sukses-bg !shadow-none'
    if (salah && (sisi === 'k' ? salah[0] : salah[1]) === i) return 'bg-netral-bg animate-goyang'
    return ''
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-3">
        {kiri.map((x) => (
          <button key={x.i} disabled={terkunci || cocok.includes(x.i)} data-dipilih={selK === x.i} onClick={() => setSelK(x.i)} className={`opsi min-h-[64px] w-full px-3 py-2 text-[15px] font-medium ${kelas('k', x.i)}`}>
            {x.t}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {kanan.map((x) => (
          <button key={x.i} disabled={terkunci || cocok.includes(x.i)} data-dipilih={selR === x.i} onClick={() => setSelR(x.i)} className={`opsi min-h-[64px] w-full px-3 py-2 text-[15px] font-medium ${kelas('r', x.i)}`}>
            {x.t}
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------------- Jawab bebas + penilaian "AI" ----------------
export function SoalJawabBebas({ soal, terkunci, onSiap }: PropsSoal<'jawabBebas'>) {
  const [teks, setTeks] = useState('')
  useEffect(() => {
    onSiap(
      teks.trim().split(/\s+/).length >= 5
        ? () => {
            const h = nilaiJawaban(teks, soal.kataKunci)
            const ditemukan = h.rubrik.filter((r) => r.status === 'ditemukan').length
            return {
              benar: h.cukupBukti && ditemukan >= 3,
              catatan: (
                <div className="mt-2 space-y-1">
                  <p className="text-[14px]">
                    {h.cukupBukti ? `Bukti yang terdeteksi: ${ditemukan} dari ${h.rubrik.length} dimensi rubrik.` : 'Belum cukup bukti untuk menilai.'}
                  </p>
                  <p className="text-[14px]"><span className="font-semibold">Langkah berikutnya:</span> {h.langkahPrioritas}</p>
                </div>
              ),
            }
          }
        : null,
    )
  }, [teks, soal, onSiap])

  return (
    <div>
      <div className="mb-4 flex items-start gap-2">
        <Maskot ukuran={56} ekspresi="mikir" />
        <Gelembung className="flex-1 text-sm">{soal.petunjuk}</Gelembung>
      </div>
      <textarea
        disabled={terkunci}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        rows={6}
        placeholder="Tulis jawabanmu di sini…"
        className="w-full resize-none rounded-xl border border-garis bg-surface p-4 outline-none transition-colors focus:border-primary"
      />
      <div className="mt-2 flex justify-between text-[13px] text-muted">
        <span>Dinilai penilai lokal (simulasi)</span>
        <span>{teks.trim() ? teks.trim().split(/\s+/).length : 0} kata</span>
      </div>
    </div>
  )
}

export function JudulSoal({ soal }: { soal: Soal }) {
  const label = { pilihan: 'Pilih jawaban', lebihBaik: 'Mana yang lebih baik?', urutkan: 'Susun urutan', jodohkan: 'Jodohkan', jawabBebas: 'Jawab dengan kata-katamu' }[soal.tipe]
  return (
    <div className="mb-6">
      <p className="label-kecil mb-2">{label}</p>
      <h2 className="font-display text-[22px] font-bold leading-tight sm:text-[28px]">{soal.tanya}</h2>
    </div>
  )
}
