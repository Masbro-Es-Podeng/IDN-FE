import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EvaluasiKartu } from '../../components/EvaluasiKartu'
import { Maskot } from '../../components/Maskot'
import { RealtimeCuePanel } from '../../components/RealtimeCuePanel'
import { BarProgres, Tombol } from '../../components/ui'
import { KotakError, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, ApiError, buatIdempotencyKey, pesanError } from '../../lib/api'
import { bicara, dukungan, hentikanBicara, mulaiRekam, PESAN_ERROR_MIC, type Perekam } from '../../lib/suara'
import type {
  AttemptWawancara,
  DetailSesi,
  Evaluasi,
  GiliranWawancara,
  HasilPertanyaanBerikutnya,
  HasilRetry,
  HasilSubmit,
  MulaiSesi,
  Pengaturan,
  StatusEvaluasiAttempt,
} from '../../lib/tipeApi'

/**
 * State machine ruang wawancara:
 * LOADING_NEXT -> HR_SPEAKING (TTS on, mic off) -> WAITING_FOR_USER -> RECORDING
 * -> TRANSCRIPT_REVIEW -> EVALUATING -> FEEDBACK -> LOADING_NEXT ... -> selesai/laporan.
 * Mic dan kamera selalu mati saat pause, keluar, error fatal, atau sesi selesai.
 */
type Fase =
  | 'LOADING_NEXT'
  | 'NEXT_FAILED'
  | 'HR_SPEAKING'
  | 'WAITING_FOR_USER'
  | 'RECORDING'
  | 'TRANSCRIPT_REVIEW'
  | 'EVALUATING'
  | 'FEEDBACK'
  | 'EVAL_GAGAL'
  | 'PAUSED'

type StatusRina = { label: string; nada: 'bicara' | 'dengar' | 'proses' | 'diam' | 'peringatan' }

function statusRinaDariFase(fase: Fase): StatusRina {
  switch (fase) {
    case 'HR_SPEAKING':
      return { label: 'Rina sedang berbicara', nada: 'bicara' }
    case 'RECORDING':
      return { label: 'Rina sedang mendengarkan', nada: 'dengar' }
    case 'WAITING_FOR_USER':
    case 'TRANSCRIPT_REVIEW':
      return { label: 'Menunggu jawabanmu', nada: 'dengar' }
    case 'EVALUATING':
      return { label: 'Rina sedang memproses jawaban', nada: 'proses' }
    case 'LOADING_NEXT':
      return { label: 'Rina sedang menyiapkan pertanyaan', nada: 'proses' }
    case 'FEEDBACK':
      return { label: 'Umpan balik tersedia', nada: 'diam' }
    case 'EVAL_GAGAL':
    case 'NEXT_FAILED':
      return { label: 'Perlu dicoba ulang', nada: 'peringatan' }
    case 'PAUSED':
      return { label: 'Sesi dijeda', nada: 'diam' }
  }
}

function giliranBelumDinilai(turns: GiliranWawancara[]) {
  return turns.find((t) => t.status !== 'evaluated') ?? null
}

function attemptTerakhir(t: GiliranWawancara | null): AttemptWawancara | null {
  const a = t?.attempts ?? []
  return a.length ? a.reduce((x, y) => (y.attempt_number > x.attempt_number ? y : x)) : null
}

function evaluasiTerakhir(t: GiliranWawancara | null): Evaluasi | null {
  const a = attemptTerakhir(t)
  if (!a) {
    const semua = (t?.attempts ?? []).flatMap((x) => x.evaluations ?? [])
    return semua.length ? semua[semua.length - 1] : null
  }
  const evs = a.evaluations ?? []
  return evs.length ? evs[evs.length - 1] : null
}

function IkonMic({ aktif }: { aktif: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
      {!aktif && <path d="M4 4l16 16" />}
    </svg>
  )
}

function IkonKamera({ aktif }: { aktif: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="6" width="13" height="12" rx="2" />
      <path d="M16 10l5-3v10l-5-3" />
      {!aktif && <path d="M3 3l18 18" />}
    </svg>
  )
}

function IkonJeda() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  )
}

function IkonAkhiri() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 14c4-4 12-4 16 0" />
      <path d="M4 14l-1 4 4 1 1-3M20 14l1 4-4 1-1-3" />
    </svg>
  )
}

export default function SesiLatihan() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const setelan = useMuat(() => api.get<Pengaturan>('/api/v1/settings'))

  const [sesi, setSesi] = useState<DetailSesi | null>(null)
  const [errorMuat, setErrorMuat] = useState<string | null>(null)
  const [fase, setFase] = useState<Fase>('LOADING_NEXT')
  const [indeks, setIndeks] = useState(0)
  const [teks, setTeks] = useState('')
  const [teksStt, setTeksStt] = useState<string | null>(null)
  const [conf, setConf] = useState<number | null>(null)
  const [sumber, setSumber] = useState<'voice' | 'text'>('text')
  const [attempt, setAttempt] = useState<AttemptWawancara | null>(null)
  const [evaluasi, setEvaluasi] = useState<Evaluasi | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorNext, setErrorNext] = useState<string | null>(null)
  const [aiBelumSiap, setAiBelumSiap] = useState(false)
  const [paksaTeks, setPaksaTeks] = useState(false)
  const [selesaiSaatDibuka, setSelesaiSaatDibuka] = useState<'completed' | 'cancelled' | 'failed' | null>(null)
  const [konfirm, setKonfirm] = useState(false)
  const [sibuk, setSibuk] = useState(false)
  const [ccManual, setCcManual] = useState<boolean | null>(null)

  // Kamera pengguna: OFF secara default, hanya preview lokal getUserMedia (tidak pernah dikirim/direkam).
  const [kameraAktif, setKameraAktif] = useState(false)
  const [errorKamera, setErrorKamera] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const cameraStreamRef = useRef<MediaStream | null>(null)

  const perekamRef = useRef<Perekam | null>(null)
  const transkripAkhirRef = useRef<HTMLDivElement | null>(null)
  const kunciSubmitRef = useRef<Record<string, string>>({})
  const kunciNextRef = useRef<Record<number, string>>({})
  const sedangMemintaNextRef = useRef(false)
  const sudahInitRef = useRef<string | null>(null)

  const isAdaptive = true
  const maxQuestions = sesi?.session.total_questions ?? 0
  const turns = sesi?.turns ?? []
  const turn = turns[indeks] ?? null
  const bahasa = sesi?.session.interview_language || sesi?.session.locale || 'id-ID'
  const voice = sesi?.session.modality === 'voice' && dukungan.stt && !paksaTeks
  const tampilCC = ccManual ?? setelan.data?.subtitle_enabled ?? true

  const matikanMic = useCallback(() => {
    perekamRef.current?.batal()
    perekamRef.current = null
  }, [])

  const matikanKamera = useCallback(() => {
    cameraStreamRef.current?.getTracks().forEach((t) => t.stop())
    cameraStreamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setKameraAktif(false)
  }, [])

  // Hubungkan stream kamera saat elemen <video> sudah aktif terpasang
  useEffect(() => {
    if (kameraAktif && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current
    }
  }, [kameraAktif])

  // Pastikan mic, kamera, & TTS selalu mati saat keluar halaman
  useEffect(() => () => {
    matikanMic()
    matikanKamera()
    hentikanBicara()
  }, [matikanMic, matikanKamera])

  // Scroll area transkrip saat giliran baru masuk
  useEffect(() => {
    if (tampilCC && transkripAkhirRef.current) {
      transkripAkhirRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [turns.length, tampilCC])

  async function toggleKamera() {
    if (kameraAktif) {
      matikanKamera()
      setErrorKamera(null)
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorKamera('Browser ini belum mendukung akses kamera lokal.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      cameraStreamRef.current = stream
      setKameraAktif(true)
      setErrorKamera(null)
      void api.post('/api/v1/consents', { consent_type: 'camera', granted: true, policy_version: 'v1' }).catch(() => {})
    } catch (e) {
      const nama = (e as DOMException)?.name
      setErrorKamera(
        nama === 'NotAllowedError'
          ? 'Izin kamera ditolak. Kamu tetap bisa melanjutkan wawancara tanpa kamera.'
          : nama === 'NotFoundError'
            ? 'Kamera tidak ditemukan pada perangkat ini.'
            : 'Kamera tidak dapat diaktifkan. Wawancara tetap bisa dilanjutkan.',
      )
    }
  }

  const tanya = useCallback(
    async (t: GiliranWawancara, lang: string) => {
      if (!dukungan.tts) {
        setFase('WAITING_FOR_USER')
        return
      }
      matikanMic()
      setFase('HR_SPEAKING')
      await bicara(t.question_text, {
        lang,
        rate: (setelan.data?.voice_rate ?? 100) / 100,
        volume: (setelan.data?.voice_volume ?? 100) / 100,
      })
      // Jeda singkat agar ekor suara TTS tidak tertangkap mic
      await new Promise((r) => setTimeout(r, 300))
      setFase((f) => (f === 'HR_SPEAKING' ? 'WAITING_FOR_USER' : f))
    },
    [matikanMic, setelan.data],
  )

  const cekEvaluasi = useCallback(async (attemptId: string) => {
    try {
      const r = await api.get<StatusEvaluasiAttempt>(`/api/v1/interview/attempts/${attemptId}/evaluation`)
      if (r.latest_evaluation && r.attempt_status === 'evaluated') {
        setEvaluasi(r.latest_evaluation)
        setFase('FEEDBACK')
      } else if (r.attempt_status === 'evaluation_failed') {
        setFase('EVAL_GAGAL')
      } else {
        setFase('EVAL_GAGAL')
        setError('Evaluasi masih diproses. Coba cek lagi sebentar lagi.')
      }
    } catch (e) {
      setError(pesanError(e))
      setFase('EVAL_GAGAL')
    }
  }, [])

  const siapkanGiliran = useCallback(
    (d: DetailSesi, i: number, ucapkan: boolean) => {
      const t = d.turns[i]
      if (!t) return
      setIndeks(i)
      setError(null)
      setErrorNext(null)
      const a = attemptTerakhir(t)

      // Pulihkan evaluasi terakhir bila turn sudah selesai dinilai (mencegah duplikasi next-question saat reload)
      if (t.status === 'evaluated') {
        const ev = evaluasiTerakhir(t)
        setAttempt(a)
        setTeks(a?.transcript_text ?? '')
        setTeksStt(a?.transcript_source === 'voice' ? a.transcript_text : null)
        setEvaluasi(ev)
        setFase(ev ? 'FEEDBACK' : 'WAITING_FOR_USER')
        return
      }

      setEvaluasi(null)
      if (a && a.status === 'draft') {
        setAttempt(a)
        setTeks(a.transcript_text)
        setTeksStt(a.transcript_source === 'voice' ? a.transcript_text : null)
        setSumber(a.transcript_source)
        setFase('TRANSCRIPT_REVIEW')
        return
      }
      if (a && a.status === 'evaluation_failed') {
        setAttempt(a)
        setTeks(a.transcript_text)
        setFase('EVAL_GAGAL')
        return
      }
      if (a && a.status === 'evaluating') {
        setAttempt(a)
        setTeks(a.transcript_text)
        setFase('EVALUATING')
        void cekEvaluasi(a.id)
        return
      }

      setAttempt(null)
      setTeks('')
      setTeksStt(null)
      setConf(null)
      if (ucapkan && d.session.modality === 'voice') {
        void tanya(t, d.session.interview_language || d.session.locale || 'id-ID')
      } else {
        setFase('WAITING_FOR_USER')
      }
    },
    [cekEvaluasi, tanya],
  )

  const akhiri = useCallback(
    async (aksi: 'complete' | 'cancel') => {
      matikanMic()
      matikanKamera()
      hentikanBicara()
      setSibuk(true)
      setError(null)
      try {
        await api.post(`/api/v1/interview/sessions/${id}/${aksi}`)
        nav(aksi === 'complete' ? `/laporan/${id}` : '/latihan', { replace: true })
      } catch (e) {
        setError(pesanError(e))
        setSibuk(false)
        setKonfirm(false)
      }
    },
    [id, matikanKamera, matikanMic, nav],
  )

  const mintaPertanyaanBerikutnya = useCallback(
    async (currentDetail: DetailSesi, ucapkan: boolean) => {
      if (sedangMemintaNextRef.current) return
      sedangMemintaNextRef.current = true
      setError(null)
      setErrorNext(null)
      setAiBelumSiap(false)
      setFase('LOADING_NEXT')

      const expectedOrder = currentDetail.turns.length + 1
      kunciNextRef.current[expectedOrder] ??= buatIdempotencyKey(`nq-${id}-${expectedOrder}`)

      try {
        const res = await api.post<HasilPertanyaanBerikutnya>(
          `/api/v1/interview/sessions/${id}/next-question`,
          {},
          { idempotencyKey: kunciNextRef.current[expectedOrder] },
        )

        if (res.completed || !res.turn) {
          await akhiri('complete')
          return
        }

        // Ambil ulang dari BE untuk mencegah duplikasi bila terjadi idempotent replay / reload
        const exists = currentDetail.turns.some((t) => t.id === res.turn!.id)
        const updatedTurns = exists
          ? currentDetail.turns
          : [...currentDetail.turns, { ...res.turn, attempts: res.turn.attempts ?? [] }].sort(
              (a, b) => a.turn_order - b.turn_order,
            )
        const merged: DetailSesi = { ...currentDetail, turns: updatedTurns }
        setSesi(merged)
        const targetIndex = updatedTurns.findIndex((t) => t.id === res.turn!.id)
        siapkanGiliran(merged, targetIndex >= 0 ? targetIndex : updatedTurns.length - 1, ucapkan)
      } catch (e) {
        if (e instanceof ApiError && !e.retryable && e.code !== 'AI_SERVICE_NOT_CONFIGURED') {
          delete kunciNextRef.current[expectedOrder]
        }
        setAiBelumSiap(e instanceof ApiError && e.code === 'AI_SERVICE_NOT_CONFIGURED')
        setErrorNext(pesanError(e))
        setFase('NEXT_FAILED')
      } finally {
        sedangMemintaNextRef.current = false
      }
    },
    [akhiri, id, siapkanGiliran],
  )

  const muat = useCallback(async () => {
    setErrorMuat(null)
    try {
      let d = await api.get<DetailSesi>(`/api/v1/interview/sessions/${id}`)
      const st = d.session.status
      if (st === 'completed' || st === 'cancelled' || st === 'failed') {
        setSesi(d)
        setSelesaiSaatDibuka(st)
        return
      }

      if (st === 'created') {
        const s = await api.post<MulaiSesi>(`/api/v1/interview/sessions/${id}/start`, {})
        d = {
          ...d,
          session: s.session,
          turns: s.turns.length > 0 && d.turns.length === 0 ? s.turns : d.turns,
        }
      }

      setSesi(d)

      if (d.session.status === 'paused') {
        const belum = giliranBelumDinilai(d.turns)
        setIndeks(belum ? d.turns.indexOf(belum) : Math.max(0, d.turns.length - 1))
        setFase('PAUSED')
        return
      }

      // Sesi adaptif tanpa pertanyaan: minta pertanyaan pertama ke BE (tanpa batch generation)
      if (d.turns.length === 0) {
        await mintaPertanyaanBerikutnya(d, false)
        return
      }

      const belum = giliranBelumDinilai(d.turns)
      const i = belum ? d.turns.indexOf(belum) : d.turns.length - 1
      // Setelah reload: jangan otomatis membuka mic atau TTS
      siapkanGiliran(d, i, false)
    } catch (e) {
      setErrorMuat(pesanError(e))
    }
  }, [id, mintaPertanyaanBerikutnya, siapkanGiliran])

  useEffect(() => {
    if (sudahInitRef.current === id) return
    sudahInitRef.current = id
    void muat()
  }, [id, muat])

  function mulaiMenjawab() {
    if (fase === 'HR_SPEAKING' || fase === 'EVALUATING' || fase === 'LOADING_NEXT' || fase === 'PAUSED') return
    setError(null)
    hentikanBicara()
    setTeks('')
    const p = mulaiRekam({
      lang: bahasa,
      onTeks: setTeks,
      onSelesai: ({ teks: hasil, confidence }) => {
        perekamRef.current = null
        setTeksStt(hasil)
        setTeks(hasil)
        setConf(confidence)
        setSumber('voice')
        setFase('TRANSCRIPT_REVIEW')
      },
      onError: (kode) => {
        perekamRef.current = null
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
    perekamRef.current = p
    setFase('RECORDING')
  }

  function selesaiMenjawab() {
    perekamRef.current?.hentikan()
  }

  function toggleMicControl() {
    if (fase === 'RECORDING') {
      selesaiMenjawab()
      return
    }
    if (!voice) {
      setError('Mode suara tidak tersedia di sesi atau browser ini. Gunakan kolom ketik untuk menjawab.')
      return
    }
    if (fase === 'WAITING_FOR_USER' || fase === 'TRANSCRIPT_REVIEW') {
      mulaiMenjawab()
    }
  }

  function lanjutKeReview() {
    if (!teks.trim()) {
      setError('Tulis jawabanmu terlebih dahulu.')
      return
    }
    setSumber('text')
    setTeksStt(null)
    setFase('TRANSCRIPT_REVIEW')
  }

  async function segarkan() {
    try {
      const d = await api.get<DetailSesi>(`/api/v1/interview/sessions/${id}`)
      setSesi(d)
      return d
    } catch {
      return sesi
    }
  }

  async function kirim() {
    if (!sesi || !turn) return
    const final = teks.trim()
    if (final.length < 1) {
      setError('Transkrip jawaban masih kosong.')
      return
    }
    setError(null)
    setFase('EVALUATING')
    try {
      let a = attempt
      if (!a) {
        a = await api.post<AttemptWawancara>(
          `/api/v1/interview/sessions/${sesi.session.id}/turns/${turn.id}/attempts`,
          {
            transcript_text: sumber === 'voice' && teksStt ? teksStt : final,
            transcript_source: sumber,
            stt_confidence: sumber === 'voice' ? conf : null,
          },
        )
        setAttempt(a)
      }
      if (a.transcript_text !== final) {
        const patched = await api.patch<AttemptWawancara>(
          `/api/v1/interview/attempts/${a.id}/transcript`,
          { transcript_text: final },
        )
        a = { ...a, ...patched }
        setAttempt(a)
      }
      const kunciKey = `${a.id}:${a.transcript_version}`
      kunciSubmitRef.current[kunciKey] ??= buatIdempotencyKey('submit')
      const r = await api.post<HasilSubmit>(
        `/api/v1/interview/attempts/${a.id}/submit`,
        {},
        { idempotencyKey: kunciSubmitRef.current[kunciKey] },
      )
      setEvaluasi(r.evaluation)
      setFase('FEEDBACK')
      void segarkan()
    } catch (e) {
      setError(pesanError(e))
      setFase(e instanceof ApiError && (e.status >= 500 || e.status === 0) ? 'EVAL_GAGAL' : 'TRANSCRIPT_REVIEW')
    }
  }

  async function ulangEvaluasi() {
    if (!attempt) {
      void kirim()
      return
    }
    setError(null)
    setFase('EVALUATING')
    const kunciRetry = `retry:${attempt.id}:${attempt.transcript_version}`
    try {
      kunciSubmitRef.current[kunciRetry] ??= buatIdempotencyKey('retry')
      const r = await api.post<HasilRetry>(
        `/api/v1/interview/attempts/${attempt.id}/retry`,
        {},
        { idempotencyKey: kunciSubmitRef.current[kunciRetry] },
      )
      setEvaluasi(r.evaluation)
      setFase('FEEDBACK')
      void segarkan()
    } catch (e) {
      if (e instanceof ApiError && !e.retryable) delete kunciSubmitRef.current[kunciRetry]
      setError(pesanError(e))
      setFase('EVAL_GAGAL')
    }
  }

  function jawabUlang() {
    if (!sesi) return
    setAttempt(null)
    setEvaluasi(null)
    setTeks('')
    setTeksStt(null)
    setError(null)
    setFase('WAITING_FOR_USER')
  }

  async function berikutnya() {
    if (!sesi) return
    if (isAdaptive) {
      const latest = await segarkan()
      const base = latest ?? sesi
      if (base.turns.length >= base.session.total_questions) {
        await akhiri('complete')
        return
      }
      await mintaPertanyaanBerikutnya(base, true)
      return
    }
    await akhiri('complete')
  }

  async function jeda() {
    matikanMic()
    matikanKamera()
    hentikanBicara()
    setError(null)
    try {
      await api.post(`/api/v1/interview/sessions/${id}/pause`)
      setFase('PAUSED')
    } catch (e) {
      setError(pesanError(e))
    }
  }

  async function lanjutkan() {
    setError(null)
    try {
      await api.post(`/api/v1/interview/sessions/${id}/resume`)
      const d = await api.get<DetailSesi>(`/api/v1/interview/sessions/${id}`)
      setSesi(d)
      if (d.turns.length === 0) {
        await mintaPertanyaanBerikutnya(d, false)
        return
      }
      const belum = giliranBelumDinilai(d.turns)
      siapkanGiliran(d, belum ? d.turns.indexOf(belum) : d.turns.length - 1, false)
    } catch (e) {
      setError(pesanError(e))
    }
  }

  if (errorMuat) {
    return (
      <div className="mx-auto max-w-[720px] p-5">
        <KotakError pesan={errorMuat} onUlang={() => { sudahInitRef.current = null; void muat() }} />
      </div>
    )
  }
  if (!sesi) return <Memuat pesan="Menyiapkan ruang wawancara…" />

  if (selesaiSaatDibuka) {
    const judul = {
      completed: 'Sesi ini sudah selesai',
      cancelled: 'Sesi ini dibatalkan',
      failed: 'Sesi ini gagal',
    }[selesaiSaatDibuka]
    return (
      <div className="mx-auto flex min-h-dvh max-w-[640px] flex-col items-center justify-center gap-4 px-5 text-center">
        <Maskot ekspresi={selesaiSaatDibuka === 'completed' ? 'senang' : 'mikir'} ukuran={96} />
        <h1 className="font-display text-[24px] font-bold">{judul}</h1>
        {sesi.session.failure_reason && <p className="text-[14px] text-muted">{sesi.session.failure_reason}</p>}
        <div className="flex flex-wrap justify-center gap-2">
          {selesaiSaatDibuka === 'completed' && (
            <Link to={`/laporan/${sesi.session.id}`} className="btn btn-primary px-5">Lihat laporan</Link>
          )}
          <Link to="/latihan" className="btn btn-secondary px-5">Sesi baru</Link>
        </div>
      </div>
    )
  }

  const evaluatedCount = turns.filter((t) => t.status === 'evaluated').length
  const progressTotal = isAdaptive ? maxQuestions : Math.max(turns.length, 1)
  const progressPercent = progressTotal > 0 ? (evaluatedCount / progressTotal) * 100 : 0
  const nomorTampil = turn ? turn.turn_order : Math.min(turns.length + 1, progressTotal)
  const sudahBatasMaks = isAdaptive ? turns.length >= maxQuestions : indeks >= turns.length - 1
  const statusRina = statusRinaDariFase(fase)
  const micBisaDitekan =
    fase === 'RECORDING' || (voice && (fase === 'WAITING_FOR_USER' || fase === 'TRANSCRIPT_REVIEW'))

  const dotWarna = {
    bicara: 'bg-accent animate-pulse',
    dengar: 'bg-emerald-400',
    proses: 'bg-amber-300 animate-pulse',
    diam: 'bg-zinc-400',
    peringatan: 'bg-red-400',
  }[statusRina.nada]

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header ruang wawancara */}
      <header className="sticky top-0 z-20 border-b border-garis bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-4 py-2.5 sm:px-6">
          <Link
            to="/latihan"
            onClick={() => { matikanMic(); matikanKamera(); hentikanBicara() }}
            className="btn btn-ghost min-h-[40px] !px-3 text-[13px]"
          >
            ← Keluar
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-display text-[15px] font-bold sm:text-[16px]">
                {sesi.session.target_role}
                {sesi.session.company_name ? ` · ${sesi.session.company_name}` : ''}
              </p>
              <span className="pill text-[11px]">
                {isAdaptive ? 'AI Adaptif' : 'Sesi lama'}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2.5">
              <BarProgres
                nilai={progressPercent}
                tinggi="h-1.5"
                className="max-w-[220px]"
                label={`${evaluatedCount} dari ${progressTotal} pertanyaan telah dinilai`}
              />
              <span className="shrink-0 font-mono text-[12px] text-muted">
                {nomorTampil}/{progressTotal} · {evaluatedCount} dinilai
              </span>
            </div>
          </div>

          <span className="hidden text-[12px] text-muted sm:inline" aria-live="polite">
            {statusRina.label}
          </span>
        </div>
      </header>

      {/* Konten utama */}
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-4 px-4 py-4 pb-28 sm:px-6">
        {konfirm && (
          <div className="kartu space-y-3 border-primary/30 p-4" role="dialog" aria-label="Akhiri wawancara">
            <p className="text-[14px]">
              <strong>Selesaikan wawancara</strong> menyimpan sesi dan membuka laporan dari jawaban yang sudah dinilai ({evaluatedCount}/{progressTotal}).{' '}
              <strong>Batalkan sesi</strong> menghentikan wawancara tanpa membuat laporan.
            </p>
            <div className="flex flex-wrap gap-2">
              <Tombol disabled={sibuk} onClick={() => void akhiri('complete')}>
                Selesaikan & lihat laporan
              </Tombol>
              <Tombol varian="secondary" disabled={sibuk} onClick={() => void akhiri('cancel')}>
                Batalkan sesi
              </Tombol>
              <Tombol varian="ghost" onClick={() => setKonfirm(false)}>
                Lanjut wawancara
              </Tombol>
            </div>
          </div>
        )}

        {/* Panggung Video Call: Kiri Rina, Kanan Kamera Lokal Pengguna */}
        <section className="grid gap-4 md:grid-cols-2" aria-label="Ruang wawancara">
          {/* Panel Kiri: Rina (Pewawancara AI) */}
          <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-primary/20 bg-primary p-4 text-background sm:min-h-[300px] sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-[15px] font-bold tracking-tight">Rina · Pewawancara AI</p>
                <p className="text-[11px] text-background/65">
                  {sesi.session.modality === 'voice' && dukungan.tts
                    ? 'Suara browser (TTS sementara)'
                    : 'Mode teks'}
                </p>
              </div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full bg-background/10 px-2.5 py-1 text-[11px] font-semibold text-background"
                aria-live="polite"
              >
                <span className={`h-2 w-2 rounded-full ${dotWarna}`} aria-hidden />
                {statusRina.label}
              </span>
            </div>

            <div className="my-3 flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div
                className={`rounded-full p-2 transition-shadow duration-300 ${
                  fase === 'HR_SPEAKING'
                    ? 'bg-accent/20 ring-4 ring-accent/40'
                    : fase === 'RECORDING'
                      ? 'bg-emerald-500/15 ring-2 ring-emerald-400/50'
                      : fase === 'EVALUATING' || fase === 'LOADING_NEXT'
                        ? 'bg-amber-400/15 ring-2 ring-amber-300/40'
                        : 'bg-background/10'
                }`}
              >
                <Maskot
                  ekspresi={
                    fase === 'FEEDBACK'
                      ? 'senang'
                      : fase === 'EVAL_GAGAL' || fase === 'NEXT_FAILED'
                        ? 'mikir'
                        : 'normal'
                  }
                  ukuran={88}
                  animasi={fase === 'HR_SPEAKING' ? 'melayang' : 'diam'}
                />
              </div>

              {turn && (tampilCC || !voice || fase !== 'HR_SPEAKING') && (
                <div className="w-full max-w-[520px] rounded-xl bg-background/10 px-4 py-3 text-left">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] text-background/70">
                    <span>Pertanyaan {turn.turn_order}</span>
                    {turn.is_follow_up && (
                      <span className="rounded-full bg-accent/30 px-2 py-0.5 font-semibold text-amber-200">
                        Lanjutan
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] leading-relaxed text-background sm:text-[15px]">
                    {turn.question_text}
                  </p>
                </div>
              )}

              {fase === 'LOADING_NEXT' && !turn && (
                <p className="text-[14px] text-background/80">
                  Menghubungi layanan AI untuk pertanyaan pertama…
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-background/70">
              <span>{sesi.session.modality === 'voice' ? 'Bukan streaming suara AI real-time' : 'Pertanyaan berbasis teks'}</span>
              {turn && dukungan.tts && fase === 'WAITING_FOR_USER' && (
                <button
                  type="button"
                  className="rounded-lg bg-background/10 px-2.5 py-1 text-[12px] font-semibold text-background hover:bg-background/20"
                  onClick={() => void tanya(turn, bahasa)}
                >
                  Dengarkan ulang
                </button>
              )}
              {fase === 'HR_SPEAKING' && (
                <button
                  type="button"
                  className="rounded-lg bg-background/10 px-2.5 py-1 text-[12px] font-semibold text-background hover:bg-background/20"
                  onClick={() => { hentikanBicara(); setFase('WAITING_FOR_USER') }}
                >
                  Lewati suara
                </button>
              )}
            </div>
          </div>

          {/* Panel Kanan: Kamera Pengguna (Lokal Saja, OFF Default) */}
          <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-garis bg-[#1a1d24] text-background sm:min-h-[300px]">
            {kameraAktif ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full flex-1 object-cover [transform:scaleX(-1)]"
                aria-label="Pratinjau kamera lokal kamu"
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-background/10 text-background/75">
                  <IkonKamera aktif={false} />
                </div>
                <p className="font-display text-[16px] font-bold">Kamera mati</p>
                <p className="max-w-[260px] text-[12px] text-background/70">
                  Aktifkan tombol Kamera di bawah bila ingin melihat tampilan dirimu secara lokal selama latihan.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 bg-black/55 px-4 py-2.5 text-[12px] backdrop-blur-sm">
              <span className="font-semibold">Kamu</span>
              <span className="text-background/75">
                {kameraAktif ? 'Preview lokal · tidak direkam/dikirim' : 'Tidak direkam · tidak ada analisis wajah'}
              </span>
            </div>
          </div>
        </section>

        {errorKamera && <PesanError>{errorKamera}</PesanError>}

        {/* Grid Workspace: Interaksi jawaban + Area Transkrip (CC) */}
        <div className={`grid gap-4 ${tampilCC ? 'lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]' : ''}`}>
          {/* Panel Interaksi Jawaban / Status */}
          <section className="kartu space-y-4 p-5" aria-label="Area jawaban">
            {fase === 'LOADING_NEXT' && (
              <div className="flex items-center gap-3 py-6 text-[15px] text-muted" role="status">
                <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
                <span>Meminta pertanyaan adaptif dari layanan AI…</span>
              </div>
            )}

            {fase === 'NEXT_FAILED' && (
              <div className="space-y-3 py-2">
                <h1 className="font-display text-[20px] font-bold">
                  {aiBelumSiap ? 'Layanan AI belum dikonfigurasi' : 'Gagal memuat pertanyaan berikutnya'}
                </h1>
                <p className="text-[14px] text-muted">
                  {aiBelumSiap
                    ? 'Backend belum terhubung ke layanan AI/ML sehingga pertanyaan adaptif belum bisa dibuat. Tidak ada pertanyaan statis pengganti yang ditampilkan.'
                    : 'Jawaban yang sudah tersimpan tetap aman. Kamu bisa mencoba meminta pertanyaan lagi saat layanan AI siap.'}
                </p>
                {errorNext && <PesanError>{errorNext}</PesanError>}
                <div className="flex flex-wrap gap-2">
                  <Tombol
                    disabled={sibuk}
                    onClick={() => void mintaPertanyaanBerikutnya(sesi, true)}
                  >
                    Coba minta pertanyaan lagi
                  </Tombol>
                  {turns.some((t) => t.status === 'evaluated') && (
                    <Tombol varian="secondary" disabled={sibuk} onClick={() => setKonfirm(true)}>
                      Akhiri & lihat laporan
                    </Tombol>
                  )}
                  <Link to="/latihan" className="btn btn-ghost">Kembali ke pengaturan</Link>
                </div>
              </div>
            )}

            {fase === 'PAUSED' && (
              <div className="space-y-3 py-4 text-center">
                <h1 className="font-display text-[21px] font-bold">Sesi dijeda</h1>
                <p className="text-[14px] text-muted">
                  Mikrofon dan kamera dimatikan. Seluruh jawaban yang sudah dinilai tetap tersimpan.
                </p>
                <div className="mx-auto flex max-w-xs flex-col gap-2 pt-1">
                  <Tombol besar penuh onClick={() => void lanjutkan()}>Lanjutkan sesi</Tombol>
                  <Link to="/latihan" className="btn btn-secondary">Kembali ke latihan</Link>
                </div>
              </div>
            )}

            {fase === 'HR_SPEAKING' && (
              <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                <p className="text-[14px] text-muted">
                  Mikrofon nonaktif selama Rina berbicara agar suara tidak bertabrakan.
                </p>
                <Tombol varian="secondary" onClick={() => { hentikanBicara(); setFase('WAITING_FOR_USER') }}>
                  Lewati suara & jawab
                </Tombol>
              </div>
            )}

            {fase === 'WAITING_FOR_USER' && turn && (
              <div className="space-y-3">
                {voice && (
                  <Tombol
                    besar
                    penuh
                    varian="accent"
                    onClick={mulaiMenjawab}
                    aria-label="Mulai menjawab dengan suara, mikrofon akan aktif"
                  >
                    <IkonMic aktif />
                    Mulai menjawab (suara)
                  </Tombol>
                )}
                <label className="block">
                  <span className="label-kecil">{voice ? 'Atau ketik jawabanmu' : 'Ketik jawabanmu'}</span>
                  <textarea
                    className={`${kelasInput} mt-2 min-h-[150px] resize-y`}
                    value={teks}
                    maxLength={15000}
                    onChange={(e) => setTeks(e.target.value)}
                    placeholder="Jelaskan situasi, peran/tugasmu, tindakan spesifik yang kamu ambil, dan hasil yang dicapai."
                  />
                </label>
                <RealtimeCuePanel
                  sessionId={sesi.session.id}
                  turnId={turn.id}
                  transcript={teks}
                  active={fase === 'WAITING_FOR_USER'}
                  modality={voice ? 'voice' : 'text'}
                />
                <Tombol besar penuh disabled={!teks.trim()} onClick={lanjutKeReview}>
                  Periksa jawaban
                </Tombol>
                {turn.probes.length > 0 && (
                  <p className="text-[13px] text-muted">
                    Petunjuk: {turn.probes.join(' ')}
                  </p>
                )}
              </div>
            )}

            {fase === 'RECORDING' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-accent-dark">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent" aria-hidden />
                  Mikrofon aktif · sedang menangkap jawabanmu
                </div>
                <div className="min-h-[120px] rounded-xl border border-garis bg-secondary/40 p-4 text-[15px]" aria-live="polite">
                  {teks || <span className="text-muted">Silakan mulai berbicara…</span>}
                </div>
                <Tombol besar penuh onClick={selesaiMenjawab} aria-label="Selesai menjawab, matikan mikrofon">
                  Selesai menjawab
                </Tombol>
              </div>
            )}

            {fase === 'TRANSCRIPT_REVIEW' && (
              <div className="space-y-3">
                <label className="block">
                  <span className="label-kecil">
                    Periksa transkrip · {sumber === 'voice' ? 'dari suara' : 'diketik'}
                    {teksStt !== null && teks !== teksStt ? ' · diedit' : ''}
                  </span>
                  <textarea
                    className={`${kelasInput} mt-2 min-h-[170px] resize-y`}
                    value={teks}
                    maxLength={15000}
                    onChange={(e) => setTeks(e.target.value)}
                  />
                </label>
                <p className="text-[13px] text-muted">
                  Perbaiki bila ada kata yang salah tangkap. Server hanya menerima teks ini untuk dievaluasi.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  {voice && !attempt && (
                    <Tombol varian="secondary" onClick={mulaiMenjawab}>Rekam ulang</Tombol>
                  )}
                  <Tombol besar penuh varian="accent" disabled={!teks.trim()} onClick={() => void kirim()}>
                    Kirim untuk dinilai
                  </Tombol>
                </div>
              </div>
            )}

            {fase === 'EVALUATING' && (
              <div className="flex items-center gap-3 py-6 text-[15px] text-muted" role="status">
                <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
                AI sedang menilai jawabanmu dan backend memverifikasi kutipan bukti…
              </div>
            )}

            {fase === 'EVAL_GAGAL' && (
              <div className="space-y-3">
                <p className="text-[15px] font-medium">
                  Jawabanmu sudah tersimpan dengan aman, tetapi evaluasi belum berhasil.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Tombol besar onClick={() => void ulangEvaluasi()}>Coba evaluasi lagi</Tombol>
                  {attempt && (
                    <Tombol varian="secondary" onClick={() => void cekEvaluasi(attempt.id)}>
                      Cek status evaluasi
                    </Tombol>
                  )}
                </div>
              </div>
            )}

            {fase === 'FEEDBACK' && evaluasi && (
              <div className="space-y-4">
                <EvaluasiKartu ev={evaluasi} />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Tombol varian="secondary" onClick={jawabUlang}>Coba jawab ulang</Tombol>
                  <Tombol besar penuh varian="accent" disabled={sibuk} onClick={() => void berikutnya()}>
                    {sudahBatasMaks ? 'Selesai & lihat laporan' : 'Pertanyaan berikutnya'}
                  </Tombol>
                </div>
              </div>
            )}

            {error && <PesanError>{error}</PesanError>}
          </section>

          {/* Area Transkrip Percakapan (CC) */}
          {tampilCC && (
            <aside className="kartu flex max-h-[540px] flex-col p-4" aria-label="Transkrip percakapan">
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-garis pb-2.5">
                <h2 className="font-display text-[15px] font-bold">Transkrip percakapan</h2>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">CC Aktif</span>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                {turns.length === 0 ? (
                  <p className="text-[13px] text-muted">Percakapan akan muncul setelah pertanyaan pertama dimuat.</p>
                ) : (
                  turns.map((t, i) => {
                    const att = attemptTerakhir(t)
                    const aktif = i === indeks
                    return (
                      <div
                        key={t.id}
                        className={`space-y-2 rounded-xl border p-3 text-[13px] ${
                          aktif ? 'border-accent/50 bg-accent-soft/35' : 'border-garis bg-secondary/35'
                        }`}
                      >
                        <div>
                          <div className="mb-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-muted">
                            <span>Rina · Q{t.turn_order}</span>
                            {t.is_follow_up && (
                              <span className="rounded bg-accent-soft px-1.5 py-0.5 text-peringatan">Lanjutan</span>
                            )}
                            <span className="ml-auto">
                              {t.status === 'evaluated' ? 'Dinilai' : aktif ? 'Aktif' : 'Menunggu'}
                            </span>
                          </div>
                          <p className="leading-relaxed text-teks">{t.question_text}</p>
                        </div>

                        {att && (
                          <div className="rounded-lg bg-surface px-2.5 py-2 text-muted">
                            <span className="block text-[10px] font-semibold uppercase tracking-wide">
                              Kamu · {att.transcript_source === 'voice' ? 'suara' : 'teks'}
                            </span>
                            <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-teks">
                              {att.transcript_text}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
                <div ref={transkripAkhirRef} />
              </div>
            </aside>
          )}
        </div>
      </main>

      {/* Bar Kontrol Video Call (bawah layar) */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-2 px-4 py-3 sm:gap-3">
          <button
            type="button"
            aria-pressed={tampilCC}
            onClick={() => setCcManual(!tampilCC)}
            className={`btn min-h-[44px] px-3.5 text-[13px] ${
              tampilCC ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <span className="font-mono text-[12px] font-bold">CC</span>
            <span className="hidden sm:inline">{tampilCC ? 'Sembunyikan' : 'Tampilkan'}</span>
          </button>

          <button
            type="button"
            aria-pressed={fase === 'RECORDING'}
            disabled={!micBisaDitekan}
            onClick={toggleMicControl}
            aria-label={fase === 'RECORDING' ? 'Matikan mikrofon dan selesai menjawab' : 'Aktifkan mikrofon untuk menjawab'}
            className={`btn min-h-[44px] px-3.5 text-[13px] ${
              fase === 'RECORDING' ? 'btn-accent' : 'btn-secondary'
            }`}
          >
            <IkonMic aktif={fase === 'RECORDING'} />
            <span>{fase === 'RECORDING' ? 'Matikan mic' : 'Mikrofon'}</span>
          </button>

          <button
            type="button"
            aria-pressed={kameraAktif}
            onClick={() => void toggleKamera()}
            aria-label={kameraAktif ? 'Matikan kamera lokal' : 'Aktifkan kamera lokal'}
            className={`btn min-h-[44px] px-3.5 text-[13px] ${
              kameraAktif ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <IkonKamera aktif={kameraAktif} />
            <span>{kameraAktif ? 'Kamera on' : 'Kamera'}</span>
          </button>

          <button
            type="button"
            disabled={fase === 'PAUSED' || fase === 'LOADING_NEXT' || fase === 'EVALUATING' || sibuk}
            onClick={() => void jeda()}
            className="btn btn-secondary min-h-[44px] px-3.5 text-[13px]"
          >
            <IkonJeda />
            <span>Jeda</span>
          </button>

          <button
            type="button"
            onClick={() => setKonfirm((v) => !v)}
            aria-expanded={konfirm}
            className="btn min-h-[44px] border border-error/40 bg-error-bg px-3.5 text-[13px] text-error hover:bg-red-200"
          >
            <IkonAkhiri />
            <span>Akhiri</span>
          </button>
        </div>
      </footer>
    </div>
  )
}
