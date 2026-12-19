import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../auth/AuthProvider'
import { LayarMemuat } from '../auth/guards'
import { Maskot } from '../components/Maskot'
import { BarProgres, Tombol } from '../components/ui'
import { api, ApiError, pesanError } from '../lib/api'
import { labelSkala } from '../lib/label'
import type { AttemptRiasec, DraftRiasec, HasilRiasec, RiasecView } from '../lib/tipeApi'

/** Cadangan lokal bila autosave gagal (offline). Dihapus saat logout & submit. */
export const KUNCI_DRAF_LOKAL = 'inkarier-riasec-draft'

type DrafLokal = { userId: string; version: string; answers: Record<string, number> }

function bacaDrafLokal(userId: string, version: string): Record<string, number> {
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI_DRAF_LOKAL) ?? 'null') as DrafLokal | null
    return d && d.userId === userId && d.version === version ? d.answers : {}
  } catch {
    return {}
  }
}

type Fase = 'memuat' | 'error' | 'sudah-selesai' | 'instruksi' | 'mengisi' | 'kirim'

export default function Asesmen() {
  const nav = useNavigate()
  const { me, muatUlang } = useAuth()
  const [fase, setFase] = useState<Fase>('memuat')
  const [view, setView] = useState<RiasecView | null>(null)
  const [jawaban, setJawaban] = useState<Record<string, number>>({})
  const [indeks, setIndeks] = useState(0)
  const [sinkron, setSinkron] = useState<'tersimpan' | 'menyimpan' | 'tertunda' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hasilLama, setHasilLama] = useState<HasilRiasec | null>(null)
  const antreanSimpan = useRef<Promise<unknown>>(Promise.resolve())

  const items = view?.items ?? []
  const versi = view?.instrument.version ?? ''

  const mulaiDariDraf = useCallback(
    (v: RiasecView, draf: AttemptRiasec | { answers: Record<string, number> }) => {
      const lokal = me ? bacaDrafLokal(me.id, v.instrument.version) : {}
      const gabung = { ...draf.answers, ...lokal }
      setJawaban(gabung)
      const belum = v.items.findIndex((it) => gabung[it.id] === undefined)
      setIndeks(belum === -1 ? v.items.length - 1 : belum)
      return gabung
    },
    [me],
  )

  const muat = useCallback(async () => {
    setFase('memuat')
    setError(null)
    try {
      const v = await api.get<RiasecView>('/api/v1/assessments/riasec')
      setView(v)
      if (v.draft) {
        const gabung = mulaiDariDraf(v, v.draft)
        setFase(Object.keys(gabung).length > 0 ? 'mengisi' : 'instruksi')
      } else if (v.latest_result) {
        setHasilLama(v.latest_result)
        setFase('sudah-selesai')
      } else {
        setFase('instruksi')
      }
    } catch (e) {
      setError(pesanError(e))
      setFase('error')
    }
  }, [mulaiDariDraf])

  useEffect(() => {
    void muat()
  }, [muat])

  // Sinkronkan ulang draf tertunda saat kembali online
  useEffect(() => {
    const online = () => sinkron === 'tertunda' && void simpan(jawaban)
    addEventListener('online', online)
    return () => removeEventListener('online', online)
  })

  async function mulaiMengisi() {
    if (!view) return
    setError(null)
    try {
      const d = await api.get<DraftRiasec>('/api/v1/assessments/riasec/draft')
      mulaiDariDraf(view, d)
      setFase('mengisi')
    } catch (e) {
      setError(pesanError(e))
    }
  }

  async function ulangi() {
    if (!view) return
    setError(null)
    try {
      await api.post('/api/v1/assessments/riasec/retake')
      setJawaban({})
      setIndeks(0)
      setFase('instruksi')
    } catch (e) {
      setError(pesanError(e))
    }
  }

  function simpan(semua: Record<string, number>) {
    if (!me) return
    localStorage.setItem(KUNCI_DRAF_LOKAL, JSON.stringify({ userId: me.id, version: versi, answers: semua } satisfies DrafLokal))
    setSinkron('menyimpan')
    // Simpan berurutan agar jawaban terbaru yang menang
    antreanSimpan.current = antreanSimpan.current.then(() =>
      api
        .put('/api/v1/assessments/riasec/draft', { instrument_version: versi, answers: semua })
        .then(() => setSinkron('tersimpan'))
        .catch(() => setSinkron('tertunda')),
    )
  }

  function pilih(itemId: string, nilai: number) {
    const baru = { ...jawaban, [itemId]: nilai }
    setJawaban(baru)
    simpan(baru)
    if (indeks < items.length - 1) setTimeout(() => setIndeks((i) => Math.min(i + 1, items.length - 1)), 180)
  }

  const terjawab = items.filter((it) => jawaban[it.id] !== undefined).length
  const lengkap = items.length > 0 && terjawab === items.length

  async function kirim() {
    if (!lengkap || fase === 'kirim') return
    setFase('kirim')
    setError(null)
    try {
      await antreanSimpan.current
      const hasil = await api.post<HasilRiasec>('/api/v1/assessments/riasec/submit', { instrument_version: versi, answers: jawaban })
      localStorage.removeItem(KUNCI_DRAF_LOKAL)
      await muatUlang()
      nav(`/hasil?attempt=${hasil.id}`, { replace: true })
    } catch (e) {
      setFase('mengisi')
      if (e instanceof ApiError && e.code === 'INSTRUMENT_VERSION_MISMATCH') {
        setError('Daftar pertanyaan baru saja diperbarui. Muat ulang halaman untuk melanjutkan.')
      } else {
        setError(pesanError(e))
      }
    }
  }

  if (fase === 'memuat') return <LayarMemuat pesan="Memuat asesmen minat…" />

  if (fase === 'error' || !view) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <Maskot ekspresi="mikir" ukuran={96} />
        <h1 className="font-display text-[22px] font-bold">Asesmen belum bisa dimuat</h1>
        <p className="max-w-sm text-[15px] text-muted">{error}</p>
        <Tombol onClick={() => void muat()}>Coba lagi</Tombol>
      </div>
    )
  }

  const skala = labelSkala(view.instrument.scale.min, view.instrument.scale.max)
  const item = items[indeks]

  return (
    <div className="mx-auto flex min-h-dvh max-w-[760px] flex-col px-5">
      {fase === 'sudah-selesai' && (
        <section className="my-auto py-10 text-center">
          <Maskot ekspresi="senang" ukuran={96} className="mx-auto" />
          <h1 className="mt-4 font-display text-[26px] font-bold">Kamu sudah mengisi asesmen minat</h1>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">Hasil sebelumnya tetap tersimpan. Mengulang asesmen akan membuat hasil baru tanpa menghapus yang lama.</p>
          <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2">
            <Tombol besar penuh onClick={() => nav(`/hasil?attempt=${hasilLama?.id ?? ''}`)}>Lihat hasil terakhir</Tombol>
            <Tombol besar penuh varian="secondary" onClick={() => void ulangi()}>Ulangi asesmen</Tombol>
          </div>
          {error && <p role="alert" className="mt-4 text-[14px]">{error}</p>}
        </section>
      )}

      {fase === 'instruksi' && (
        <section className="my-auto py-10">
          <span className="label-kecil">Asesmen minat · {view.instrument.expected_item_count} pernyataan</span>
          <h1 className="mt-2 font-display text-[28px] font-bold leading-tight">{view.instrument.title}</h1>
          {view.instrument.description && <p className="mt-3 text-[16px] text-muted">{view.instrument.description}</p>}
          <ul className="kartu mt-6 space-y-3 p-5 text-[15px]">
            <li>Tidak ada jawaban benar atau salah. Pilih seberapa sesuai setiap pernyataan dengan dirimu.</li>
            <li>Jawaban tersimpan otomatis. Kamu bisa berhenti dan melanjutkan kapan saja.</li>
            <li>Hasilnya bersifat <strong>eksploratif</strong>: gambaran pola minat, bukan psikotes tervalidasi atau label permanen.</li>
          </ul>
          <p className="mt-4 text-[13px] text-muted">{view.instrument.disclaimer}</p>
          {view.instrument.status !== 'approved' && (
            <p className="mt-2 text-[13px] text-muted">Versi instrumen: {view.instrument.version} ({view.instrument.status}) — konten uji, belum final.</p>
          )}
          {error && <p role="alert" className="mt-4 rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-2.5 text-[14px]">{error}</p>}
          <Tombol besar penuh className="mt-6" onClick={() => void mulaiMengisi()}>Mulai asesmen</Tombol>
        </section>
      )}

      {(fase === 'mengisi' || fase === 'kirim') && item && (
        <>
          <div className="flex h-16 items-center gap-4">
            <button type="button" onClick={() => setIndeks((i) => Math.max(0, i - 1))} disabled={indeks === 0} className="btn btn-ghost h-11 w-11 !px-0 disabled:opacity-40" aria-label="Pernyataan sebelumnya">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <BarProgres nilai={(terjawab / items.length) * 100} label={`${terjawab} dari ${items.length} pernyataan terjawab`} />
            <span className="shrink-0 font-mono text-[13px] text-muted">{terjawab}/{items.length}</span>
          </div>

          <div className="mt-8 flex-1 pb-6">
            <AnimatePresence mode="wait">
              <motion.div key={item.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}>
                <span className="label-kecil">Pernyataan {indeks + 1}</span>
                <h2 className="mt-2 font-display text-[22px] font-bold leading-snug sm:text-[26px]" id="pernyataan">{item.text}</h2>
                <div className="mt-6 grid gap-2" role="radiogroup" aria-labelledby="pernyataan">
                  {skala.map((s) => {
                    const aktif = jawaban[item.id] === s.nilai
                    return (
                      <button key={s.nilai} type="button" role="radio" aria-checked={aktif} data-dipilih={aktif} className="opsi flex w-full items-center gap-4 px-4 py-3.5 text-left" onClick={() => pilih(item.id, s.nilai)}>
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${aktif ? 'border-primary' : 'border-garis-kuat'}`} aria-hidden>
                          {aktif && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                        </span>
                        <span className="font-semibold">{s.label}</span>
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
            {error && <p role="alert" className="mt-4 rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-2.5 text-[14px]">{error}</p>}
          </div>

          <div className="sticky bottom-0 -mx-5 border-t border-garis bg-background px-5 py-4">
            <p className="mb-2 h-4 text-center text-[12px] text-muted" aria-live="polite">
              {sinkron === 'menyimpan' && 'Menyimpan…'}
              {sinkron === 'tersimpan' && 'Jawaban tersimpan di akunmu'}
              {sinkron === 'tertunda' && 'Belum tersinkron — tersimpan di perangkat, akan dikirim saat online'}
            </p>
            {lengkap ? (
              <Tombol besar penuh varian="accent" disabled={fase === 'kirim'} onClick={() => void kirim()}>
                {fase === 'kirim' ? 'Menghitung hasil…' : 'Lihat hasil minatku'}
              </Tombol>
            ) : (
              <Tombol
                besar
                penuh
                disabled={jawaban[item.id] === undefined}
                onClick={() => setIndeks((i) => (i < items.length - 1 ? i + 1 : Math.max(0, items.findIndex((it) => jawaban[it.id] === undefined))))}
              >
                {indeks < items.length - 1 ? 'Lanjut' : 'Ke pernyataan yang belum dijawab'}
              </Tombol>
            )}
          </div>
        </>
      )}
    </div>
  )
}
