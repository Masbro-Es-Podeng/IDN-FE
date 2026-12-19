import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EvaluasiKartu } from '../../components/EvaluasiKartu'
import { Gelembung, Maskot } from '../../components/Maskot'
import { BarProgres, Tombol } from '../../components/ui'
import { KotakError, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, ApiError, buatIdempotencyKey, pesanError } from '../../lib/api'
import { bicara, dukungan, hentikanBicara, mulaiRekam, PESAN_ERROR_MIC, type Perekam } from '../../lib/suara'
import type { AttemptWawancara, DetailSesi, Evaluasi, GiliranWawancara, Pengaturan } from '../../lib/tipeApi'

/**
 * State machine suara (FE_INTEGRATION_CONTRACT §3):
 * HR_SPEAKING (TTS on, mic off) → WAITING_FOR_USER → RECORDING → TRANSCRIPT_REVIEW → EVALUATING → FEEDBACK.
 * Error/pause/selesai selalu mematikan mic.
 */
type Fase = 'HR_SPEAKING' | 'WAITING_FOR_USER' | 'RECORDING' | 'TRANSCRIPT_REVIEW' | 'EVALUATING' | 'FEEDBACK' | 'EVAL_GAGAL' | 'PAUSED'

const LABEL_FASE: Record<Fase, string> = {
  HR_SPEAKING: 'Rina sedang bertanya',
  WAITING_FOR_USER: 'Giliranmu menjawab',
  RECORDING: 'Merekam jawaban',
  TRANSCRIPT_REVIEW: 'Periksa transkrip',
  EVALUATING: 'Mencocokkan bukti dengan rubrik',
  FEEDBACK: 'Umpan balik',
  EVAL_GAGAL: 'Evaluasi gagal',
  PAUSED: 'Sesi dijeda',
}

function giliranAktif(turns: GiliranWawancara[]) {
  return turns.find((t) => t.status !== 'evaluated') ?? null
}

function attemptTerakhir(t: GiliranWawancara | null): AttemptWawancara | null {
  const a = t?.attempts ?? []
  return a.length ? a.reduce((x, y) => (y.attempt_number > x.attempt_number ? y : x)) : null
}

export default function SesiLatihan() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const setelan = useMuat(() => api.get<Pengaturan>('/api/v1/settings'))
  const [sesi, setSesi] = useState<DetailSesi | null>(null)
  const [errorMuat, setErrorMuat] = useState<string | null>(null)
  const [fase, setFase] = useState<Fase>('WAITING_FOR_USER')
  const [indeks, setIndeks] = useState(0)
  const [teks, setTeks] = useState('')
  const [teksStt, setTeksStt] = useState<string | null>(null)
  const [conf, setConf] = useState<number | null>(null)
  const [sumber, setSumber] = useState<'voice' | 'text'>('text')
  const [attempt, setAttempt] = useState<AttemptWawancara | null>(null)
  const [evaluasi, setEvaluasi] = useState<Evaluasi | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [paksaTeks, setPaksaTeks] = useState(false)
  const [selesaiSaatDibuka, setSelesaiSaatDibuka] = useState(false)
  const perekam = useRef<Perekam | null>(null)
  const kunciSubmit = useRef<Record<string, string>>({})

  const voice = sesi?.session.modality === 'voice' && dukungan.stt && !paksaTeks
  const subtitle = setelan.data?.subtitle_enabled ?? true
  const turns = sesi?.turns ?? []
  const turn = turns[indeks] ?? null

  const matikanMic = useCallback(() => {
    perekam.current?.batal()
    perekam.current = null
  }, [])

  // Pastikan mic & TTS mati saat keluar halaman
  useEffect(() => () => {
    matikanMic()
    hentikanBicara()
  }, [matikanMic])

  const tanya = useCallback(
    async (t: GiliranWawancara) => {
      if (!dukungan.tts) return setFase('WAITING_FOR_USER')
      matikanMic()
      setFase('HR_SPEAKING')
      await bicara(t.question_text, { rate: (setelan.data?.voice_rate ?? 100) / 100, volume: (setelan.data?.voice_volume ?? 100) / 100 })
      // Handoff: jeda singkat agar ekor suara TTS tidak tertangkap mic
      await new Promise((r) => setTimeout(r, 300))
      setFase((f) => (f === 'HR_SPEAKING' ? 'WAITING_FOR_USER' : f))
    },
    [matikanMic, setelan.data],
  )

  const siapkanGiliran = useCallback(
    (d: DetailSesi, i: number, ucapkan: boolean) => {
      const t = d.turns[i]
      setIndeks(i)
      setError(null)
      setEvaluasi(null)
      const a = attemptTerakhir(t)
      // Pulihkan draf yang belum dikirim
      if (a && a.status === 'draft') {
        setAttempt(a)
        setTeks(a.transcript_text)
        setTeksStt(a.transcript_source === 'voice' ? a.transcript_text : null)
        setSumber(a.transcript_source)
        return setFase('TRANSCRIPT_REVIEW')
      }
      if (a && a.status === 'evaluation_failed') {
        setAttempt(a)
        setTeks(a.transcript_text)
        return setFase('EVAL_GAGAL')
      }
      setAttempt(null)
      setTeks('')
      setTeksStt(null)
      setConf(null)
      if (ucapkan && d.session.modality === 'voice') void tanya(t)
      else setFase('WAITING_FOR_USER')
    },
    [tanya],
  )

  const muat = useCallback(async () => {
    setErrorMuat(null)
    try {
      const d = await api.get<DetailSesi>(`/api/v1/interview/sessions/${id}`)
      setSesi(d)
      if (d.session.status === 'completed') return setSelesaiSaatDibuka(true)
      const aktif = giliranAktif(d.turns)
      const i = aktif ? d.turns.indexOf(aktif) : d.turns.length - 1
      if (d.session.status === 'paused') {
        setIndeks(i)
        return setFase('PAUSED')
      }
      // Setelah reload: jangan otomatis membuka mic; pertanyaan tidak diucapkan otomatis
      siapkanGiliran(d, i, false)
    } catch (e) {
      setErrorMuat(pesanError(e))
    }
  }, [id, siapkanGiliran])

  useEffect(() => {
    void muat()
  }, [muat])

  function mulaiMenjawab() {
    setError(null)
    hentikanBicara()
    setTeks('')
    const p = mulaiRekam({
      onTeks: setTeks,
      onSelesai: ({ teks: hasil, confidence }) => {
        perekam.current = null
        setTeksStt(hasil)
        setTeks(hasil)
        setConf(confidence)
        setSumber('voice')
        setFase('TRANSCRIPT_REVIEW')
      },
      onError: (kode) => {
        perekam.current = null
        setError(PESAN_ERROR_MIC[kode] ?? 'Mikrofon bermasalah. Kamu bisa menjawab dengan mengetik.')
        setPaksaTeks(true)
        setFase('WAITING_FOR_USER')
      },
    })
    if (!p) {
      setError('Pengenalan suara tidak bisa dimulai. Gunakan mode ketik.')
      setPaksaTeks(true)
      return
    }
    perekam.current = p
    setFase('RECORDING')
  }

  function selesaiMenjawab() {
    perekam.current?.hentikan()
  }

  function lanjutKeReview() {
    if (!teks.trim()) return setError('Tulis jawabanmu dulu.')
    setSumber('text')
    setTeksStt(null)
    setFase('TRANSCRIPT_REVIEW')
  }

  async function kirim() {
    if (!sesi || !turn) return
    const final = teks.trim()
    if (final.length < 1) return setError('Transkrip kosong.')
    setError(null)
    setFase('EVALUATING')
    try {
      let a = attempt
      if (!a) {
        // Simpan transkrip asli dulu, lalu catat suntingan agar transcript_edited jujur
        a = await api.post<AttemptWawancara>(`/api/v1/interview/sessions/${sesi.session.id}/turns/${turn.id}/attempts`, {
          transcript_text: sumber === 'voice' && teksStt ? teksStt : final,
          transcript_source: sumber,
          stt_confidence: sumber === 'voice' ? conf : null,
        })
        setAttempt(a)
      }
      if (a.transcript_text !== final) {
        a = { ...a, ...(await api.patch<AttemptWawancara>(`/api/v1/interview/attempts/${a.id}/transcript`, { transcript_text: final })) }
        setAttempt(a)
      }
      const kunciKey = `${a.id}:${a.transcript_version}`
      kunciSubmit.current[kunciKey] ??= buatIdempotencyKey('submit')
      const r = await api.post<{ evaluation: Evaluasi }>(`/api/v1/interview/attempts/${a.id}/submit`, {}, { idempotencyKey: kunciSubmit.current[kunciKey] })
      setEvaluasi(r.evaluation)
      setFase('FEEDBACK')
      void segarkan()
    } catch (e) {
      setError(pesanError(e))
      setFase(e instanceof ApiError && (e.status >= 500 || e.status === 0) ? 'EVAL_GAGAL' : 'TRANSCRIPT_REVIEW')
    }
  }

  async function ulangEvaluasi() {
    if (!attempt) return kirim()
    setError(null)
    setFase('EVALUATING')
    try {
      const r = await api.post<{ evaluation: Evaluasi }>(`/api/v1/interview/attempts/${attempt.id}/retry`)
      setEvaluasi(r.evaluation)
      setFase('FEEDBACK')
      void segarkan()
    } catch (e) {
      setError(pesanError(e))
      setFase('EVAL_GAGAL')
    }
  }

  async function segarkan() {
    try {
      setSesi(await api.get<DetailSesi>(`/api/v1/interview/sessions/${id}`))
    } catch {
      /* data lama tetap dipakai */
    }
  }

  function jawabUlang() {
    if (!sesi) return
    setAttempt(null)
    setEvaluasi(null)
    setTeks('')
    setTeksStt(null)
    setFase('WAITING_FOR_USER')
  }

  function berikutnya() {
    if (!sesi) return
    if (indeks + 1 < sesi.turns.length) siapkanGiliran(sesi, indeks + 1, true)
    else nav(`/laporan/${sesi.session.id}`)
  }

  async function jeda() {
    matikanMic()
    hentikanBicara()
    try {
      await api.post(`/api/v1/interview/sessions/${id}/pause`)
      setFase('PAUSED')
    } catch (e) {
      setError(pesanError(e))
    }
  }

  async function lanjutkan() {
    try {
      await api.post(`/api/v1/interview/sessions/${id}/resume`)
      const d = await api.get<DetailSesi>(`/api/v1/interview/sessions/${id}`)
      setSesi(d)
      const aktif = giliranAktif(d.turns)
      siapkanGiliran(d, aktif ? d.turns.indexOf(aktif) : indeks, false) // mic tidak dibuka otomatis
    } catch (e) {
      setError(pesanError(e))
    }
  }

  if (errorMuat) return <div className="mx-auto max-w-[680px] p-5"><KotakError pesan={errorMuat} onUlang={() => void muat()} /></div>
  if (!sesi) return <Memuat pesan="Memuat sesi latihan…" />

  if (selesaiSaatDibuka) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-[640px] flex-col items-center justify-center gap-4 px-5 text-center">
        <Maskot ekspresi="senang" ukuran={96} />
        <h1 className="font-display text-[24px] font-bold">Sesi ini sudah selesai</h1>
        <div className="flex gap-2">
          <Link to={`/laporan/${sesi.session.id}`} className="btn btn-primary px-4">Lihat rapor</Link>
          <Link to="/latihan" className="btn btn-secondary px-4">Sesi baru</Link>
        </div>
      </div>
    )
  }

  const selesaiCount = turns.filter((t) => t.status === 'evaluated').length
  const terakhir = indeks === turns.length - 1

  return (
    <div className="mx-auto flex min-h-dvh max-w-[760px] flex-col px-5">
      <header className="flex h-16 items-center gap-3">
        <Link to="/latihan" onClick={() => { matikanMic(); hentikanBicara() }} className="btn btn-ghost h-11 !px-3 text-[14px]">Keluar</Link>
        <BarProgres nilai={(selesaiCount / turns.length) * 100} label={`${selesaiCount} dari ${turns.length} pertanyaan dinilai`} />
        <span className="shrink-0 font-mono text-[13px] text-muted">{indeks + 1}/{turns.length}</span>
        {fase !== 'PAUSED' && <Tombol varian="ghost" onClick={() => void jeda()}>Jeda</Tombol>}
      </header>

      <p className="text-[12px] text-muted" aria-live="polite">
        {sesi.session.target_role} · {LABEL_FASE[fase]}
        {fase === 'RECORDING' && ' · mic aktif'}
      </p>

      {fase === 'PAUSED' ? (
        <section className="my-auto py-10 text-center">
          <Maskot ekspresi="normal" ukuran={96} className="mx-auto" />
          <h1 className="mt-3 font-display text-[22px] font-bold">Sesi dijeda</h1>
          <p className="mt-1 text-[15px] text-muted">Mikrofon mati. Jawaban yang sudah dinilai tetap tersimpan.</p>
          <div className="mx-auto mt-5 flex max-w-xs flex-col gap-2">
            <Tombol besar penuh onClick={() => void lanjutkan()}>Lanjutkan sesi</Tombol>
            <Link to="/latihan" className="btn btn-secondary">Mulai sesi baru</Link>
          </div>
          {error && <div className="mt-3"><PesanError>{error}</PesanError></div>}
        </section>
      ) : (
        turn && (
          <>
            <div className="mt-4 flex items-end gap-3">
              <Maskot ekspresi={fase === 'FEEDBACK' ? 'senang' : fase === 'EVAL_GAGAL' ? 'mikir' : 'normal'} ukuran={84} animasi={fase === 'HR_SPEAKING' ? 'melayang' : 'diam'} />
              <div className="mb-3 flex-1">
                <span className="text-[12px] font-semibold text-muted">Rina · Simulasi wawancara · Pertanyaan {turn.turn_order}</span>
                {(subtitle || !voice || fase !== 'HR_SPEAKING') && <Gelembung className="mt-1 text-[16px] sm:text-[18px]">{turn.question_text}</Gelembung>}
              </div>
            </div>
            {dukungan.tts && fase === 'WAITING_FOR_USER' && (
              <button type="button" className="mt-2 self-start text-[13px] font-semibold text-accent-dark hover:underline" onClick={() => void tanya(turn)}>
                Dengarkan pertanyaan
              </button>
            )}

            <div className="mt-6 flex-1 pb-6">
              {fase === 'HR_SPEAKING' && (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[14px] text-muted">Mikrofon mati selama Rina berbicara.</p>
                  <Tombol varian="ghost" onClick={() => { hentikanBicara(); setFase('WAITING_FOR_USER') }}>Lewati suara</Tombol>
                </div>
              )}

              {fase === 'WAITING_FOR_USER' && (
                <div className="space-y-3">
                  {voice && (
                    <Tombol besar penuh varian="accent" onClick={mulaiMenjawab} aria-label="Mulai menjawab dengan suara, mikrofon akan aktif">
                      Mulai menjawab (suara)
                    </Tombol>
                  )}
                  <label className="block">
                    <span className="label-kecil">{voice ? 'Atau ketik jawabanmu' : 'Ketik jawabanmu'}</span>
                    <textarea className={`${kelasInput} mt-2 min-h-[160px] resize-y`} value={teks} maxLength={10000} onChange={(e) => setTeks(e.target.value)} placeholder="Ceritakan situasinya, tugasmu, apa yang kamu lakukan, dan hasilnya." />
                  </label>
                  <Tombol besar penuh disabled={!teks.trim()} onClick={lanjutKeReview}>Periksa jawaban</Tombol>
                  {turn.probes.length > 0 && <p className="text-[13px] text-muted">Petunjuk: {turn.probes.join(' ')}</p>}
                </div>
              )}

              {fase === 'RECORDING' && (
                <div className="space-y-3">
                  <div className="kartu min-h-[120px] p-4 text-[15px]" aria-live="polite">{teks || <span className="text-muted">Silakan mulai berbicara…</span>}</div>
                  <Tombol besar penuh onClick={selesaiMenjawab} aria-label="Selesai menjawab, matikan mikrofon">Selesai menjawab</Tombol>
                </div>
              )}

              {fase === 'TRANSCRIPT_REVIEW' && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="label-kecil">Transkrip jawaban · {sumber === 'voice' ? 'dari suara' : 'diketik'}{teksStt !== null && teks !== teksStt ? ' · diedit' : ''}</span>
                    <textarea className={`${kelasInput} mt-2 min-h-[180px] resize-y`} value={teks} maxLength={10000} onChange={(e) => setTeks(e.target.value)} />
                  </label>
                  <p className="text-[13px] text-muted">Periksa dan perbaiki bila ada kata yang salah tangkap. Hanya teks ini yang dikirim untuk dinilai.</p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    {voice && !attempt && <Tombol varian="secondary" onClick={mulaiMenjawab}>Rekam ulang</Tombol>}
                    <Tombol besar penuh varian="accent" disabled={!teks.trim()} onClick={() => void kirim()}>Kirim untuk dinilai</Tombol>
                  </div>
                </div>
              )}

              {fase === 'EVALUATING' && (
                <p className="flex items-center gap-3 text-[15px] text-muted" role="status">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
                  Mencocokkan bukti dari jawabanmu dengan rubrik STAR…
                </p>
              )}

              {fase === 'EVAL_GAGAL' && (
                <div className="space-y-3">
                  <p className="text-[15px]">Jawabanmu sudah tersimpan, tetapi evaluasi belum berhasil.</p>
                  <Tombol besar penuh onClick={() => void ulangEvaluasi()}>Coba evaluasi lagi</Tombol>
                </div>
              )}

              {fase === 'FEEDBACK' && evaluasi && (
                <div className="space-y-4">
                  <EvaluasiKartu ev={evaluasi} />
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Tombol varian="secondary" onClick={jawabUlang}>Coba jawab ulang</Tombol>
                    <Tombol besar penuh varian="accent" onClick={berikutnya}>{terakhir ? 'Lihat rapor sesi' : 'Pertanyaan berikutnya'}</Tombol>
                  </div>
                </div>
              )}

              {error && <div className="mt-3"><PesanError>{error}</PesanError></div>}
            </div>
          </>
        )
      )}
    </div>
  )
}
