import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { FOLLOW_UP, PERTANYAAN_INTERVIEW, PEWAWANCARA } from '../data/dummy'
import { KARIER, cariNode } from '../data/kurikulum'
import type { KarierId } from '../data/tipe'
import { nilaiJawaban, VERSI_RUBRIK, type DimensiRubrik, type HasilNilai, type LabelStar, type StatusBukti } from '../lib/aiDummy'
import { rayakan, sfx } from '../lib/efek'
import { useGame } from '../store/useGame'
import { BarProgres, Modal, Status, Tombol } from '../components/ui'
import { AvatarRina, Skor } from './Wawancara'

/* ============================================================
   Ruang Wawancara Rina: state machine (spesifikasi 6.5)
   HR_SPEAKING → WAITING_FOR_USER → RECORDING → TRANSCRIPT_REVIEW
                                   ↘ TYPING ↗            ↘ (kirim)
   ERROR: mikrofon/STT gagal → fallback ketik
   ============================================================ */
type Fase = 'HR_SPEAKING' | 'WAITING_FOR_USER' | 'RECORDING' | 'TRANSCRIPT_REVIEW' | 'TYPING' | 'ERROR' | 'REPORT'
type Jawaban = { tanya: string; jawab: string; sumber: 'suara' | 'teks'; nilai: HasilNilai }

type SR = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}
const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
const SpeechRec = W.SpeechRecognition ?? W.webkitSpeechRecognition
const ADA_TTS = typeof window !== 'undefined' && 'speechSynthesis' in window

const BATAS_DETIK = 120
const LULUS_BOSS = 60

const BADGE: Record<Exclude<Fase, 'REPORT'>, { teks: string; jenis: 'sukses' | 'peringatan' | 'netral' }> = {
  HR_SPEAKING: { teks: 'Rina sedang bertanya…', jenis: 'netral' },
  WAITING_FOR_USER: { teks: 'Giliranmu menjawab', jenis: 'peringatan' },
  RECORDING: { teks: 'Merekam', jenis: 'peringatan' },
  TRANSCRIPT_REVIEW: { teks: 'Tinjau transkrip', jenis: 'netral' },
  TYPING: { teks: 'Mode ketik', jenis: 'netral' },
  ERROR: { teks: 'Perlu tindakan', jenis: 'peringatan' },
}

export default function SesiWawancara() {
  const nav = useNavigate()
  const [qs] = useSearchParams()
  const store = useGame()
  const nodeId = qs.get('node')
  const nodeBoss = nodeId ? cariNode(nodeId) : null
  const karier = (qs.get('karier') as KarierId) || store.karier
  const p = PEWAWANCARA[karier]
  const daftar = PERTANYAAN_INTERVIEW[karier]

  const [fase, setFase] = useState<Fase>('HR_SPEAKING')
  const [ke, setKe] = useState(0)
  const [tanya, setTanya] = useState(daftar[0])
  const [sudahFollowUp, setSudahFollowUp] = useState(false)
  const [draf, setDraf] = useState('')
  const [jawaban, setJawaban] = useState<Jawaban[]>([])
  const [pesanError, setPesanError] = useState('')
  const [laju, setLaju] = useState(1)
  const [keluar, setKeluar] = useState(false)
  const [lihatRiwayat, setLihatRiwayat] = useState(false)

  // ---------- HR_SPEAKING: bacakan pertanyaan (TTS asli; tanpa TTS langsung giliran user) ----------
  const bacakan = useCallback(
    (teks: string) => {
      setFase('HR_SPEAKING')
      if (!ADA_TTS || !store.suara) {
        setFase('WAITING_FOR_USER')
        return
      }
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(teks)
      u.lang = 'id-ID'
      u.rate = laju
      u.onend = () => setFase((f) => (f === 'HR_SPEAKING' ? 'WAITING_FOR_USER' : f))
      u.onerror = () => setFase((f) => (f === 'HR_SPEAKING' ? 'WAITING_FOR_USER' : f))
      speechSynthesis.speak(u)
    },
    [laju, store.suara],
  )

  const mulaiRef = useRef(false)
  useEffect(() => {
    if (mulaiRef.current) return
    mulaiRef.current = true
    bacakan(daftar[0])
    return () => {
      if (ADA_TTS) speechSynthesis.cancel()
    }
  }, [bacakan, daftar])

  // ---------- RECORDING: mikrofon + analyser (VU meter nyata) + STT ----------
  const rekam = usePerekam({
    onTranskrip: (t) => setDraf(t),
    onGagal: (m) => {
      setPesanError(m)
      setFase('ERROR')
    },
    onSelesai: () => setFase('TRANSCRIPT_REVIEW'),
  })

  async function mulaiBicara() {
    if (!SpeechRec) {
      setPesanError('Browser ini belum mendukung pengenalan suara. Kamu tetap bisa melanjutkan latihan ini menggunakan mode ketik teks.')
      setFase('ERROR')
      return
    }
    setDraf('')
    const ok = await rekam.mulai()
    if (ok) setFase('RECORDING')
  }

  // ---------- Kirim jawaban ----------
  function kirim(sumber: 'suara' | 'teks') {
    const teks = draf.trim()
    if (!teks) return
    sfx.klik()
    const nilai = nilaiJawaban(teks, ['tim', 'hasil', 'belajar', 'pengalaman', 'proyek', 'target', 'pelanggan', 'data', 'saya'])
    const semua = [...jawaban, { tanya, jawab: teks, sumber, nilai }]
    setJawaban(semua)
    setDraf('')

    const resultKurang = nilai.rubrik.find((r) => r.aspek === 'Result')?.status !== 'ditemukan'
    if (!sudahFollowUp && ke >= 1 && nilai.cukupBukti && resultKurang) {
      setSudahFollowUp(true)
      const f = FOLLOW_UP[ke % FOLLOW_UP.length]
      setTanya(f)
      bacakan(f)
      return
    }
    const lanjutKe = ke + 1
    if (lanjutKe >= daftar.length) return selesai(semua)
    setKe(lanjutKe)
    setTanya(daftar[lanjutKe])
    bacakan(daftar[lanjutKe])
  }

  const [ringkasan, setRingkasan] = useState<Ringkasan | null>(null)
  function selesai(semua: Jawaban[]) {
    const r = ringkas(semua)
    setRingkasan(r)
    setFase('REPORT')
    const lulusBoss = !!nodeBoss && r.skor !== null && r.skor >= LULUS_BOSS
    store.selesaikanNode(lulusBoss ? nodeId! : '', { xp: Math.round((r.skor ?? 20) / 4), bintang: (r.skor ?? 0) >= 80 ? 3 : 2, jenis: 'interview' })
    store.simpanInterview({ id: crypto.randomUUID(), tanggal: new Date().toISOString(), karier, skor: r.skor, rubrik: Object.fromEntries(r.dimensi.map((d) => [d.aspek, d.status])) })
    if (lulusBoss) {
      sfx.menang()
      rayakan()
    }
  }

  if (fase === 'REPORT' && ringkasan)
    return <Laporan r={ringkasan} jawaban={jawaban} boss={nodeBoss ? { lulus: ringkasan.skor !== null && ringkasan.skor >= LULUS_BOSS, unit: nodeBoss.unit.judul } : null} onSelesai={() => nav(nodeBoss ? '/belajar' : '/wawancara', { replace: true })} />

  const k = KARIER.find((x) => x.id === karier)!
  const nomor = Math.min(ke + 1, daftar.length)
  const badge = BADGE[fase as Exclude<Fase, 'REPORT'>]

  return (
    <div className="mx-auto flex min-h-dvh max-w-[760px] flex-col px-4">
      {/* Header */}
      <header className="sticky top-0 z-20 -mx-4 border-b border-garis bg-background/95 px-4 backdrop-blur-sm">
        <div className="flex h-16 items-center gap-3">
          <button onClick={() => setKeluar(true)} aria-label="Akhiri sesi" className="btn btn-ghost h-11 w-11 shrink-0 !px-0">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[16px] font-bold leading-tight">Rina · Simulasi Wawancara</p>
            <p className="truncate text-[13px] text-muted">{nodeBoss ? `Unit ${nodeBoss.unit.nomor}: ${nodeBoss.unit.judul}` : k.nama} · {p.jabatan}</p>
          </div>
          <span className="shrink-0 font-mono text-[13px] text-muted">{nomor}/{daftar.length}</span>
        </div>
        <BarProgres nilai={(jawaban.length / (daftar.length + (sudahFollowUp ? 1 : 0))) * 100} tinggi="h-1" className="mb-[-1px] rounded-none" label="Progres sesi" />
      </header>

      <main className="flex flex-1 flex-col py-6">
        {/* Kartu pertanyaan */}
        <section className="kartu p-5 sm:p-6" aria-live="polite">
          <div className="mb-4 flex items-center gap-3">
            <AvatarRina ukuran={40} />
            <Status jenis={badge.jenis}>
              {fase === 'HR_SPEAKING' && <IkonSpeaker />}
              {fase === 'RECORDING' && <span className="h-2 w-2 rounded-full bg-accent" />}
              {badge.teks}
            </Status>
            {FOLLOW_UP.includes(tanya) && <span className="pill">Pertanyaan lanjutan</span>}
          </div>
          {ke === 0 && jawaban.length === 0 && (
            <p className="mb-2 text-[15px] text-muted">
              Halo {store.nama || 'kamu'}, saya Rina, {p.jabatan} di {p.perusahaan}. Kita mulai, ya.
            </p>
          )}
          <h1 className="font-display text-[20px] font-bold leading-snug sm:text-[24px]">{tanya}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Tombol varian="ghost" className="min-h-[40px] px-3 text-[13px]" disabled={fase === 'HR_SPEAKING' || fase === 'RECORDING' || !ADA_TTS} onClick={() => bacakan(tanya)}>
              <IkonSpeaker /> Ulangi pertanyaan
            </Tombol>
            {ADA_TTS && (
              <label className="flex items-center gap-2 text-[13px] text-muted">
                Kecepatan suara
                <select value={laju} onChange={(e) => setLaju(Number(e.target.value))} className="min-h-[36px] rounded-lg border border-garis bg-surface px-2 text-teks">
                  <option value={0.85}>0,85×</option>
                  <option value={1}>1×</option>
                  <option value={1.15}>1,15×</option>
                </select>
              </label>
            )}
            {fase === 'HR_SPEAKING' && (
              <Tombol
                varian="ghost"
                className="ml-auto min-h-[40px] px-3 text-[13px]"
                onClick={() => {
                  speechSynthesis.cancel()
                  setFase('WAITING_FOR_USER')
                }}
              >
                Lewati suara
              </Tombol>
            )}
          </div>
        </section>

        {/* Area jawaban sesuai fase */}
        <section className="mt-4">
          <AnimatePresence mode="wait">
            <motion.div key={fase === "HR_SPEAKING" ? "WAITING_FOR_USER" : fase} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}>
              {(fase === 'HR_SPEAKING' || fase === 'WAITING_FOR_USER') && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Tombol besar varian="accent" disabled={fase === 'HR_SPEAKING'} onClick={mulaiBicara}>
                    <IkonMic /> Mulai bicara
                  </Tombol>
                  <Tombol besar varian="secondary" disabled={fase === 'HR_SPEAKING'} onClick={() => setFase('TYPING')}>
                    Ketik jawaban
                  </Tombol>
                  <p className="text-[13px] text-muted sm:col-span-2">Tips: ceritakan konteks, apa tugasmu, langkah yang kamu ambil, lalu hasilnya.</p>
                </div>
              )}

              {fase === 'RECORDING' && (
                <div className="kartu p-5">
                  <div className="flex items-center gap-4">
                    <VuMeter level={rekam.level} aktif={!rekam.jeda} />
                    <div className="ml-auto text-right">
                      <p className="font-mono text-[22px] tabular-nums">{fmt(rekam.detik)}</p>
                      <p className="text-[12px] text-muted">batas {fmt(BATAS_DETIK)}</p>
                    </div>
                  </div>
                  {rekam.detik >= BATAS_DETIK - 20 && <p className="mt-3 rounded-lg bg-peringatan-bg px-3 py-2 text-[14px] text-peringatan">Sisa {BATAS_DETIK - rekam.detik} detik. Mulai simpulkan hasilnya.</p>}
                  <p className="mt-4 min-h-[48px] text-[15px] text-muted">{draf || (rekam.jeda ? 'Dijeda.' : 'Mendengarkan… transkrip muncul di sini.')}</p>
                  <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                    <Tombol besar onClick={rekam.selesai}>Selesai menjawab</Tombol>
                    <Tombol besar varian="secondary" onClick={rekam.toggleJeda}>{rekam.jeda ? 'Lanjut' : 'Jeda'}</Tombol>
                  </div>
                </div>
              )}

              {(fase === 'TRANSCRIPT_REVIEW' || fase === 'TYPING') && (
                <div className="kartu p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="jawaban" className="font-semibold">
                      {fase === 'TYPING' ? 'Jawabanmu' : 'Periksa transkrip'}
                    </label>
                    <span className="pill">{fase === 'TYPING' ? 'Ketikan' : 'Transkrip suara'}</span>
                  </div>
                  <textarea
                    id="jawaban"
                    autoFocus
                    value={draf}
                    onChange={(e) => setDraf(e.target.value)}
                    rows={7}
                    placeholder={fase === 'TYPING' ? 'Tulis jawabanmu. Ctrl+Enter untuk mengirim.' : 'Transkrip kosong. Rekam ulang atau ketik jawabanmu.'}
                    onKeyDown={(e) => e.key === 'Enter' && (e.ctrlKey || e.metaKey) && kirim(fase === 'TYPING' ? 'teks' : 'suara')}
                    className="w-full resize-y rounded-xl border border-garis bg-surface p-3 text-[16px] leading-relaxed outline-none transition-colors focus:border-primary"
                  />
                  <p className="mt-1 text-[13px] text-muted">
                    {draf.trim() ? draf.trim().split(/\s+/).length : 0} kata{fase === 'TRANSCRIPT_REVIEW' && ' · perbaiki salah dengar sebelum dikirim'}
                  </p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-[auto_1fr]">
                    {fase === 'TRANSCRIPT_REVIEW' ? (
                      <Tombol besar varian="secondary" onClick={mulaiBicara}>Rekam ulang</Tombol>
                    ) : (
                      <Tombol besar varian="secondary" onClick={() => setFase('WAITING_FOR_USER')}>Kembali</Tombol>
                    )}
                    <Tombol besar disabled={!draf.trim()} onClick={() => kirim(fase === 'TYPING' ? 'teks' : 'suara')}>
                      Kirim untuk evaluasi
                    </Tombol>
                  </div>
                </div>
              )}

              {fase === 'ERROR' && (
                <div className="rounded-2xl bg-peringatan-bg p-5 text-peringatan" role="alert">
                  <p className="font-semibold">Mikrofon tidak bisa dipakai</p>
                  <p className="mt-1 text-[15px]">{pesanError}</p>
                  <Tombol besar varian="primary" className="mt-4" onClick={() => setFase('TYPING')}>
                    Lanjutkan dengan mengetik
                  </Tombol>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Transkrip sesi sejauh ini */}
        {jawaban.length > 0 && (
          <section className="mt-auto pt-8">
            <button onClick={() => setLihatRiwayat(!lihatRiwayat)} className="btn btn-ghost w-full justify-between px-3" aria-expanded={lihatRiwayat}>
              <span>Transkrip sesi ({jawaban.length} jawaban)</span>
              <span aria-hidden>{lihatRiwayat ? '−' : '+'}</span>
            </button>
            {lihatRiwayat && (
              <ol className="mt-2 space-y-3">
                {jawaban.map((j, i) => (
                  <li key={i} className="kartu-2 p-4 text-[15px]">
                    <p className="font-semibold">{j.tanya}</p>
                    <p className="mt-1 text-muted">{j.jawab}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}
      </main>

      <Modal buka={keluar} onTutup={() => setKeluar(false)}>
        <h2 className="font-display text-[22px] font-bold">Akhiri sesi sekarang?</h2>
        <p className="mb-5 mt-1 text-muted">Sesi yang belum selesai tidak dinilai dan tidak memakai kuota.</p>
        <div className="flex flex-col gap-2">
          <Tombol besar penuh onClick={() => setKeluar(false)}>Lanjutkan sesi</Tombol>
          <Tombol
            besar
            penuh
            varian="ghost"
            onClick={() => {
              if (ADA_TTS) speechSynthesis.cancel()
              rekam.batal()
              nav(-1)
            }}
          >
            Akhiri
          </Tombol>
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Hook perekam: getUserMedia + AnalyserNode + SpeechRecognition       */
/* ------------------------------------------------------------------ */
function usePerekam({ onTranskrip, onGagal, onSelesai }: { onTranskrip: (t: string) => void; onGagal: (m: string) => void; onSelesai: () => void }) {
  const [level, setLevel] = useState(0)
  const [detik, setDetik] = useState(0)
  const [jeda, setJeda] = useState(false)
  const r = useRef<{ stream?: MediaStream; ctx?: AudioContext; raf?: number; timer?: number; sr?: SR; teks: string; aktif: boolean; jeda: boolean }>({ teks: '', aktif: false, jeda: false })

  const bersihkan = useCallback(() => {
    const x = r.current
    x.aktif = false
    if (x.raf) cancelAnimationFrame(x.raf)
    if (x.timer) clearInterval(x.timer)
    x.sr?.stop()
    x.stream?.getTracks().forEach((t) => t.stop())
    x.ctx?.close().catch(() => {})
    setLevel(0)
  }, [])

  useEffect(() => bersihkan, [bersihkan])

  const mulaiSR = () => {
    const x = r.current
    const sr = new SpeechRec!()
    sr.lang = 'id-ID'
    sr.continuous = true
    sr.interimResults = true
    sr.onresult = (e) => {
      let final = ''
      let sementara = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' '
        else sementara += e.results[i][0].transcript
      }
      x.teks += final
      onTranskrip((x.teks + sementara).trim())
    }
    sr.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        bersihkan()
        onGagal('Izin mikrofon ditolak. Kamu tetap bisa melanjutkan latihan ini menggunakan mode ketik teks.')
      }
    }
    // Chrome menghentikan STT setelah hening; mulai lagi selama masih merekam
    sr.onend = () => {
      if (x.aktif && !x.jeda) {
        try {
          sr.start()
        } catch {
          /* sudah berjalan */
        }
      }
    }
    sr.start()
    x.sr = sr
  }

  async function mulai(): Promise<boolean> {
    const x = r.current
    x.teks = ''
    setDetik(0)
    setJeda(false)
    x.jeda = false
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const an = ctx.createAnalyser()
      an.fftSize = 512
      ctx.createMediaStreamSource(stream).connect(an)
      const buf = new Uint8Array(an.fftSize)
      x.stream = stream
      x.ctx = ctx
      x.aktif = true
      const loop = () => {
        an.getByteTimeDomainData(buf)
        let s = 0
        for (const v of buf) s += ((v - 128) / 128) ** 2
        setLevel(x.jeda ? 0 : Math.min(1, Math.sqrt(s / buf.length) * 4))
        x.raf = requestAnimationFrame(loop)
      }
      loop()
      x.timer = window.setInterval(() => {
        if (x.jeda) return
        setDetik((d) => {
          if (d + 1 >= BATAS_DETIK) {
            setTimeout(selesai, 0)
          }
          return d + 1
        })
      }, 1000)
      mulaiSR()
      return true
    } catch (err) {
      bersihkan()
      const nama = (err as DOMException)?.name
      onGagal(
        nama === 'NotAllowedError'
          ? 'Izin mikrofon ditolak. Kamu tetap bisa melanjutkan latihan ini menggunakan mode ketik teks.'
          : 'Mikrofon tidak terdeteksi. Kamu tetap bisa melanjutkan latihan ini menggunakan mode ketik teks.',
      )
      return false
    }
  }

  function selesai() {
    if (!r.current.aktif) return
    bersihkan()
    onSelesai()
  }

  function toggleJeda() {
    const x = r.current
    x.jeda = !x.jeda
    setJeda(x.jeda)
    if (x.jeda) x.sr?.stop()
    else mulaiSR()
  }

  return { level, detik, jeda, mulai, selesai, toggleJeda, batal: bersihkan }
}

/** VU meter: tinggi batang = level RMS mikrofon saat ini (bukan animasi acak). */
function VuMeter({ level, aktif }: { level: number; aktif: boolean }) {
  const BATANG = 16
  return (
    <div className="flex h-12 items-center gap-1" role="meter" aria-label="Level suara mikrofon" aria-valuenow={Math.round(level * 100)} aria-valuemin={0} aria-valuemax={100}>
      {Array.from({ length: BATANG }).map((_, i) => {
        const ambang = (i + 1) / BATANG
        const nyala = aktif && level >= ambang * 0.9
        return <span key={i} className={`w-1.5 rounded-full transition-colors duration-75 ${nyala ? 'bg-accent' : 'bg-secondary'}`} style={{ height: `${30 + (i % 4) * 15}%` }} />
      })}
    </div>
  )
}

const fmt = (d: number) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`

function IkonSpeaker() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    </svg>
  )
}
function IkonMic() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Rapor & Evidence Highlighter (spesifikasi 6.6)                      */
/* ------------------------------------------------------------------ */
interface Ringkasan {
  skor: number | null
  dimensi: { aspek: string; status: StatusBukti }[]
  langkah: string
}

function ringkas(semua: Jawaban[]): Ringkasan {
  const valid = semua.filter((j) => j.nilai.cukupBukti)
  const skor = valid.length ? Math.round(valid.reduce((a, j) => a + (j.nilai.skor ?? 0), 0) / valid.length) : null
  const aspek = semua[0]?.nilai.rubrik.map((r) => r.aspek) ?? []
  const dimensi = aspek.map((a) => {
    const st = semua.map((j) => j.nilai.rubrik.find((r) => r.aspek === a)!.status)
    const n = st.filter((s) => s === 'ditemukan').length
    const status: StatusBukti = n >= Math.ceil(semua.length / 2) ? 'ditemukan' : st.some((s) => s !== 'belum-disebutkan') ? 'perlu-diperjelas' : 'belum-disebutkan'
    return { aspek: a, status }
  })
  const lemah = dimensi.find((d) => d.status === 'belum-disebutkan') ?? dimensi.find((d) => d.status === 'perlu-diperjelas')
  const LANGKAH: Record<string, string> = {
    Situation: 'Buka setiap cerita dengan konteks singkat: kapan dan di mana.',
    Task: 'Sebutkan dengan jelas apa tugas atau targetmu sebelum menjelaskan tindakan.',
    Action: 'Gunakan "saya" dan uraikan 2–3 langkah konkret yang kamu ambil.',
    Result: 'Tutup jawaban dengan hasil yang terukur, misalnya angka, waktu, atau dampak.',
    Relevansi: 'Hubungkan cerita langsung ke pertanyaan dan posisi yang dilamar.',
    Kejelasan: 'Kurangi kata pengisi dan ringkas jawaban ke poin utama.',
  }
  return { skor, dimensi, langkah: skor === null ? 'Jawaban masih terlalu singkat untuk dinilai. Coba jawab dengan minimal 3 kalimat per pertanyaan.' : lemah ? LANGKAH[lemah.aspek] : 'Struktur jawabanmu sudah lengkap. Latih penyampaian agar tiap jawaban di bawah 2 menit.' }
}

const LABEL_STATUS: Record<StatusBukti, { teks: string; jenis: 'sukses' | 'peringatan' | 'netral' }> = {
  ditemukan: { teks: 'Bukti ditemukan', jenis: 'sukses' },
  'perlu-diperjelas': { teks: 'Perlu diperjelas', jenis: 'peringatan' },
  'belum-disebutkan': { teks: 'Belum disebutkan', jenis: 'netral' },
}

function Laporan({ r, jawaban, boss, onSelesai }: { r: Ringkasan; jawaban: Jawaban[]; boss: { lulus: boolean; unit: string } | null; onSelesai: () => void }) {
  const [pilih, setPilih] = useState(0)
  const j = jawaban[pilih]
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-8">
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Skor nilai={r.skor} besar />
        <div className="flex-1">
          <p className="label-kecil">Rapor simulasi wawancara</p>
          <h1 className="font-display text-[28px] font-bold sm:text-[36px]">
            {r.skor === null ? 'Belum cukup bukti untuk menilai' : `Skor struktur jawaban: ${r.skor}/100`}
          </h1>
          {boss && (
            <p className="mt-1 text-[15px]">
              {boss.lulus ? `Unit "${boss.unit}" selesai.` : `Unit "${boss.unit}" selesai bila skor mencapai ${LULUS_BOSS}. Kamu bisa mencoba lagi kapan saja.`}
            </p>
          )}
        </div>
      </header>

      <section className="mb-8 rounded-2xl border-l-4 border-accent bg-accent-soft p-5">
        <p className="label-kecil !text-peringatan">Satu langkah prioritas</p>
        <p className="mt-1 text-[17px] font-medium">{r.langkah}</p>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-display text-[22px] font-bold">Ringkasan rubrik</h2>
        <ul className="kartu grid divide-y divide-garis sm:grid-cols-2 sm:divide-y-0">
          {r.dimensi.map((d, i) => (
            <li key={d.aspek} className={`flex items-center justify-between gap-3 p-4 ${i >= 2 ? 'sm:border-t sm:border-garis' : ''} ${i % 2 ? 'sm:border-l sm:border-garis' : ''}`}>
              <span className="font-medium">{d.aspek}</span>
              <Status jenis={LABEL_STATUS[d.status].jenis}>{LABEL_STATUS[d.status].teks}</Status>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 font-display text-[22px] font-bold">Bukti per jawaban</h2>
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" role="tablist">
          {jawaban.map((_, i) => (
            <button key={i} role="tab" aria-selected={pilih === i} onClick={() => setPilih(i)} className={`btn shrink-0 px-4 ${pilih === i ? 'btn-primary' : 'btn-secondary'}`}>
              Jawaban {i + 1}
            </button>
          ))}
        </div>

        {j && (
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <article className="kartu p-5">
              <p className="label-kecil mb-1">Pertanyaan</p>
              <p className="mb-4 font-semibold">{j.tanya}</p>
              <div className="mb-2 flex items-center justify-between">
                <p className="label-kecil">Transkrip jawaban</p>
                <span className="pill">{j.sumber === 'suara' ? 'Transkrip suara' : 'Ketikan'}</span>
              </div>
              <p className="text-[16px] leading-[1.8]">
                {j.nilai.kalimat.map((k, i) => (k.label ? <Sorotan key={i} label={k.label} teks={k.teks} /> : <span key={i}>{k.teks} </span>))}
              </p>
            </article>

            <aside className="kartu p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="label-kecil">Rubrik</p>
                <Skor nilai={j.nilai.skor} />
              </div>
              {!j.nilai.cukupBukti && <p className="mb-3 rounded-lg bg-netral-bg p-3 text-[14px] text-netral">Belum cukup bukti untuk menilai jawaban ini. Skor angka disembunyikan.</p>}
              <ul className="space-y-3">
                {j.nilai.rubrik.map((d: DimensiRubrik) => (
                  <li key={d.aspek}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{d.aspek}</span>
                      <Status jenis={LABEL_STATUS[d.status].jenis}>{LABEL_STATUS[d.status].teks}</Status>
                    </div>
                    <p className="text-[14px] text-muted">{d.catatan}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-garis pt-3 text-[14px]">
                <span className="font-semibold">Langkah berikutnya:</span> {j.nilai.langkahPrioritas}
              </p>
            </aside>
          </div>
        )}
      </section>

      <div className="mt-8 grid gap-2 sm:grid-cols-[auto_1fr] sm:justify-end">
        <Tombol
          besar
          varian="secondary"
          onClick={() => navigator.share?.({ title: 'INKARIER', text: r.skor === null ? 'Saya baru menyelesaikan simulasi wawancara di INKARIER.' : `Skor struktur jawaban saya di simulasi wawancara INKARIER: ${r.skor}/100.` })}
        >
          Bagikan
        </Tombol>
        <Tombol besar varian="accent" onClick={onSelesai}>
          Selesai
        </Tombol>
      </div>

      <footer className="mt-10 border-t border-garis pt-4 text-[13px] text-muted">
        <span className="font-mono">{VERSI_RUBRIK}</span> · Penilaian ini memakai aturan heuristik lokal, bukan model AI. Hasilnya panduan latihan, bukan prediksi kelulusan seleksi kerja.
      </footer>
    </div>
  )
}

function Sorotan({ label, teks }: { label: LabelStar; teks: string }) {
  return (
    <>
      <mark className="rounded bg-accent-soft px-0.5 text-teks underline decoration-accent decoration-2 underline-offset-4">
        <span className="mr-1 align-middle font-mono text-[11px] text-accent-dark">[{label}]</span>
        {teks}
      </mark>{' '}
    </>
  )
}
