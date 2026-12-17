import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { FOLLOW_UP, PERTANYAAN_INTERVIEW, PEWAWANCARA } from '../data/dummy'
import { KARIER, cariNode } from '../data/kurikulum'
import type { KarierId } from '../data/tipe'
import { nilaiJawaban, tunggu, type HasilNilai } from '../lib/aiDummy'
import { rayakan, sfx } from '../lib/efek'
import { useGame } from '../store/useGame'
import { BarProgres, Ikon, Modal, Tombol } from '../components/ui'
import { Maskot } from '../components/Maskot'
import { AvatarPewawancara, Skor } from './Wawancara'

type Pesan = { dari: 'ai' | 'saya'; teks: string }
type Jawaban = { tanya: string; jawab: string; nilai: HasilNilai }

// Web Speech API (Chrome/Edge). Tipe minimal agar tidak butuh @types tambahan.
type SR = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null }
const SpeechRec = (window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition ??
  (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition

const LULUS_BOSS = 60

export default function SesiWawancara() {
  const nav = useNavigate()
  const [qs] = useSearchParams()
  const store = useGame()
  const nodeId = qs.get('node')
  const nodeBoss = nodeId ? cariNode(nodeId) : null
  const karier = (qs.get('karier') as KarierId) || store.karier
  const p = PEWAWANCARA[karier]
  const daftar = PERTANYAAN_INTERVIEW[karier]

  const [pesan, setPesan] = useState<Pesan[]>([])
  const [ke, setKe] = useState(0)
  const [sudahFollowUp, setSudahFollowUp] = useState(false)
  const [tanyaAktif, setTanyaAktif] = useState('')
  const [mengetik, setMengetik] = useState(true)
  const [input, setInput] = useState('')
  const [jawaban, setJawaban] = useState<Jawaban[]>([])
  const [laporan, setLaporan] = useState<null | { skor: number; rubrik: { aspek: string; nilai: number }[] }>(null)
  const [rekam, setRekam] = useState(false)
  const [kamera, setKamera] = useState(false)
  const [keluar, setKeluar] = useState(false)
  const srRef = useRef<SR | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const bawahRef = useRef<HTMLDivElement>(null)
  const mulaiRef = useRef(false)

  const aiBicara = async (teks: string, jeda = 900) => {
    setMengetik(true)
    await tunggu(jeda)
    setPesan((m) => [...m, { dari: 'ai', teks }])
    setMengetik(false)
  }

  // pembuka
  useEffect(() => {
    if (mulaiRef.current) return
    mulaiRef.current = true
    ;(async () => {
      await aiBicara(`Halo ${store.nama || 'kamu'}, saya ${p.nama}, ${p.jabatan} di ${p.perusahaan}. Terima kasih sudah datang!`, 700)
      await aiBicara(daftar[0])
      setTanyaAktif(daftar[0])
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    bawahRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [pesan, mengetik])

  // kamera (pratinjau saja, tidak direkam)
  useEffect(() => {
    if (!kamera) return
    let stream: MediaStream | null = null
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'user' } })
      .then((s) => {
        stream = s
        if (videoRef.current) videoRef.current.srcObject = s
      })
      .catch(() => setKamera(false))
    return () => stream?.getTracks().forEach((t) => t.stop())
  }, [kamera])

  function toggleMic() {
    if (!SpeechRec) return alert('Browser ini belum mendukung input suara. Coba Chrome/Edge.')
    if (rekam) {
      srRef.current?.stop()
      return
    }
    const sr = new SpeechRec()
    sr.lang = 'id-ID'
    sr.continuous = true
    sr.interimResults = false
    const awal = input
    let kumpul = ''
    sr.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) kumpul += e.results[i][0].transcript + ' '
      setInput((awal ? awal + ' ' : '') + kumpul.trim())
    }
    sr.onend = () => setRekam(false)
    srRef.current = sr
    sr.start()
    setRekam(true)
  }

  async function kirim() {
    const teks = input.trim()
    if (!teks || mengetik) return
    srRef.current?.stop()
    sfx.klik()
    setInput('')
    setPesan((m) => [...m, { dari: 'saya', teks }])
    const nilai = nilaiJawaban(teks, ['tim', 'hasil', 'belajar', 'pengalaman', 'proyek', 'target', 'pelanggan', 'data'])
    const baru = [...jawaban, { tanya: tanyaAktif, jawab: teks, nilai }]
    setJawaban(baru)

    // follow-up sekali jika jawaban kurang bukti (khas pewawancara sungguhan)
    if (!sudahFollowUp && ke >= 1 && nilai.rubrik[3].nilai <= 3) {
      setSudahFollowUp(true)
      const f = FOLLOW_UP[ke % FOLLOW_UP.length]
      await aiBicara(f, 1100)
      setTanyaAktif(f)
      return
    }

    const lanjutKe = ke + 1
    if (lanjutKe >= daftar.length) {
      await aiBicara('Baik, itu pertanyaan terakhir dari saya. Terima kasih! Hasil penilaian akan segera keluar.', 900)
      setMengetik(true)
      await tunggu(1500)
      selesai(baru)
      return
    }
    setKe(lanjutKe)
    const reaksi = nilai.skor >= 70 ? 'Bagus, terima kasih.' : 'Oke, saya mengerti.'
    await aiBicara(`${reaksi} ${daftar[lanjutKe]}`, 1200)
    setTanyaAktif(daftar[lanjutKe])
  }

  function selesai(semua: Jawaban[]) {
    const skor = Math.round(semua.reduce((a, j) => a + j.nilai.skor, 0) / semua.length)
    const aspek = semua[0].nilai.rubrik.map((r) => r.aspek)
    const rubrik = aspek.map((a, i) => ({ aspek: a, nilai: semua.reduce((t, j) => t + j.nilai.rubrik[i].nilai, 0) / semua.length }))
    setLaporan({ skor, rubrik })
    setMengetik(false)
    const lulusBoss = !!nodeBoss && skor >= LULUS_BOSS
    store.selesaikanNode(lulusBoss ? nodeId! : '', { xp: Math.round(skor / 4), bintang: skor >= 80 ? 3 : 2, jenis: 'interview' })
    store.simpanInterview({ id: crypto.randomUUID(), tanggal: new Date().toISOString(), karier, skor, rubrik: Object.fromEntries(rubrik.map((r) => [r.aspek, r.nilai])) })
    if (skor >= LULUS_BOSS) {
      sfx.menang()
      rayakan()
    }
  }

  if (laporan) return <Laporan skor={laporan.skor} rubrik={laporan.rubrik} jawaban={jawaban} boss={nodeBoss ? { lulus: laporan.skor >= LULUS_BOSS, unit: nodeBoss.unit.judul } : null} onSelesai={() => nav(nodeBoss ? '/belajar' : '/wawancara', { replace: true })} />

  const progres = (Math.min(ke + (mengetik ? 0 : 0), daftar.length) / daftar.length) * 100
  const k = KARIER.find((x) => x.id === karier)!

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col">
      {/* header */}
      <div className="border-b-[3px] border-ink bg-kertas px-4 py-3">
        <div className="flex items-center gap-3">
          <button onClick={() => setKeluar(true)} aria-label="Keluar"><Ikon src="/assets/tutup.svg" ukuran={34} /></button>
          <AvatarPewawancara nama={p.nama} ukuran={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg font-extrabold leading-tight">{p.nama}</p>
            <p className="truncate text-xs font-bold text-ink/60">{nodeBoss ? `Boss Unit ${nodeBoss.unit.nomor}` : k.nama} · {mengetik ? 'sedang mengetik…' : 'online'}</p>
          </div>
          <button onClick={() => setKamera(!kamera)} className={`rounded-xl border-[3px] border-ink p-1 ${kamera ? 'bg-cyan' : 'bg-white'}`} aria-label="Kamera">
            <Ikon src="/assets/kamera.svg" ukuran={30} />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <BarProgres nilai={progres} warna="bg-biru-muda" tinggi="h-4" />
          <span className="shrink-0 font-display text-sm font-extrabold">{Math.min(ke + 1, daftar.length)}/{daftar.length}</span>
        </div>
      </div>

      {/* chat */}
      <div className="relative flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {kamera && (
          <video ref={videoRef} autoPlay muted playsInline className="sticky top-0 z-10 ml-auto block h-32 w-24 -scale-x-100 rounded-2xl border-[3px] border-ink object-cover shadow-[4px_4px_0_#231f20]" />
        )}
        {pesan.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.dari === 'saya' ? 'justify-end' : 'items-end gap-2'}`}>
            {m.dari === 'ai' && <AvatarPewawancara nama={p.nama} ukuran={34} />}
            <div className={`max-w-[80%] rounded-2xl border-[3px] border-ink px-4 py-3 font-bold shadow-[3px_3px_0_#231f20] ${m.dari === 'saya' ? 'rounded-br-sm bg-biru text-white' : 'rounded-bl-sm bg-white'}`}>
              {m.teks}
            </div>
          </motion.div>
        ))}
        {mengetik && (
          <div className="flex items-end gap-2">
            <AvatarPewawancara nama={p.nama} ukuran={34} />
            <div className="flex gap-1.5 rounded-2xl rounded-bl-sm border-[3px] border-ink bg-white px-4 py-4">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-2.5 w-2.5 animate-bounce rounded-full bg-ink" style={{ animationDelay: `${d * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bawahRef} />
      </div>

      {/* input */}
      <div className="border-t-[3px] border-ink bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <AnimatePresence>
          {rekam && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-2 flex items-center gap-2 text-sm font-black uppercase text-merah">
              <span className="h-3 w-3 animate-pulse rounded-full bg-merah" /> Mendengarkan… ketuk tombol merah untuk berhenti
            </motion.p>
          )}
        </AnimatePresence>
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                kirim()
              }
            }}
            rows={2}
            placeholder={mengetik ? 'Tunggu pertanyaan…' : 'Ketik jawabanmu… (Enter untuk kirim)'}
            disabled={mengetik}
            className="min-h-[56px] flex-1 resize-none rounded-2xl border-[3px] border-ink bg-kertas px-3 py-2 font-semibold outline-none focus:bg-white"
          />
          <button onClick={toggleMic} disabled={mengetik} className="shrink-0 transition active:scale-90 disabled:opacity-40" aria-label={rekam ? 'Berhenti merekam' : 'Bicara'}>
            <img src={rekam ? '/assets/mic-stop.svg' : '/assets/mic.svg'} alt="" className="h-[72px] w-auto" draggable={false} />
          </button>
          <Tombol varian="biru" className="h-14 shrink-0" disabled={!input.trim() || mengetik} onClick={kirim}>Kirim</Tombol>
        </div>
      </div>

      <Modal buka={keluar} onTutup={() => setKeluar(false)}>
        <div className="flex flex-col items-center text-center">
          <Maskot ekspresi="sedih" ukuran={110} animasi="diam" />
          <h2 className="mt-2 font-display text-2xl font-extrabold">Akhiri wawancara?</h2>
          <p className="mb-5 font-bold text-ink/70">Sesi ini tidak akan dinilai.</p>
          <Tombol besar penuh onClick={() => setKeluar(false)}>Lanjutkan</Tombol>
          <button className="mt-4 font-display font-extrabold uppercase text-merah" onClick={() => nav(-1)}>Akhiri</button>
        </div>
      </Modal>
    </div>
  )
}

function Laporan({ skor, rubrik, jawaban, boss, onSelesai }: { skor: number; rubrik: { aspek: string; nilai: number }[]; jawaban: Jawaban[]; boss: { lulus: boolean; unit: string } | null; onSelesai: () => void }) {
  const [buka, setBuka] = useState<number | null>(0)
  const label = skor >= 80 ? 'Siap tempur!' : skor >= 60 ? 'Lumayan, terus asah!' : 'Ayo latihan lagi!'
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex flex-col items-center text-center">
        <span className="tag mb-3 bg-kuning">Laporan Wawancara · AI simulasi</span>
        <div className="flex items-center gap-4">
          <Maskot ukuran={120} ekspresi={skor >= 60 ? 'heboh' : 'sedih'} animasi={skor >= 60 ? 'lompat' : 'goyang'} />
          <Skor nilai={skor} besar />
        </div>
        <h1 className="mt-4 font-display text-4xl font-extrabold">{label}</h1>
        {boss && (
          <p className={`brutal-sm mt-3 px-4 py-2 font-bold ${boss.lulus ? 'bg-hijau' : 'bg-[#ffd6d6]'}`}>
            {boss.lulus ? `🏆 Boss dikalahkan! Unit "${boss.unit}" tamat.` : `Butuh skor ${LULUS_BOSS} untuk menamatkan unit. Coba lagi!`}
          </p>
        )}
      </div>

      <div className="brutal mt-8 bg-white p-5">
        <h2 className="mb-4 font-display text-xl font-extrabold">Rapor per aspek</h2>
        <div className="space-y-3">
          {rubrik.map((r, i) => (
            <div key={r.aspek}>
              <div className="mb-1 flex justify-between text-sm font-black">
                <span>{r.aspek}</span>
                <span>{r.nilai.toFixed(1)}/5</span>
              </div>
              <BarProgres nilai={r.nilai * 20} tinggi="h-4" warna={['bg-biru-muda', 'bg-pink', 'bg-cyan', 'bg-kuning', 'bg-hijau'][i]} />
            </div>
          ))}
        </div>
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-extrabold">Feedback per jawaban</h2>
      <div className="space-y-3">
        {jawaban.map((j, i) => (
          <div key={i} className="brutal overflow-hidden bg-white">
            <button className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setBuka(buka === i ? null : i)}>
              <Skor nilai={j.nilai.skor} />
              <p className="flex-1 font-display font-extrabold leading-tight">{j.tanya}</p>
              <span className="font-display text-xl font-extrabold">{buka === i ? '−' : '+'}</span>
            </button>
            {buka === i && (
              <div className="space-y-3 border-t-[3px] border-ink bg-kertas p-4 text-sm font-bold">
                <p className="rounded-xl border-[2.5px] border-ink bg-white p-3 italic">"{j.jawab}"</p>
                <div>
                  <p className="mb-1 font-black uppercase text-hijau-tua">Kelebihan</p>
                  {j.nilai.kelebihan.map((k) => <p key={k}>✅ {k}</p>)}
                </div>
                {j.nilai.saran.length > 0 && (
                  <div>
                    <p className="mb-1 font-black uppercase text-oranye">Saran</p>
                    {j.nilai.saran.map((k) => <p key={k}>💡 {k}</p>)}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <Tombol besar penuh varian="putih" onClick={() => navigator.share?.({ title: 'INKARIER', text: `Skor wawancara AI saya: ${skor}/100 di INKARIER!` })}>
          <Ikon src="/assets/bagikan.svg" ukuran={26} /> Bagikan
        </Tombol>
        <Tombol besar penuh varian="hijau" onClick={onSelesai}>Selesai</Tombol>
      </div>
    </div>
  )
}
