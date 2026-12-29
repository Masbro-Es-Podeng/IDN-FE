import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EvaluasiKartu } from '../../components/EvaluasiKartu'
import { FocusShell } from '../../components/layout/FocusShell'
import { RealtimeCuePanel } from '../../components/RealtimeCuePanel'
import { RinaAvatar, RinaStage, type RinaState } from '../../components/rina/Rina'
import { RinaVideo } from '../../components/rina/RinaVideo'
import { BarProgres, Tombol } from '../../components/ui'
import {
  IconArrowLeft,
  IconArrowRight,
  IconHistory,
  IconMic,
  IconMicOff,
  IconPause,
  IconPhoneOff,
  IconPlay,
  IconSend,
  IconVideo,
  IconVideoOff,
  IconVolume2,
} from '../../components/ui/Icons'
import { Dialog, Drawer } from '../../components/ui/Overlay'
import { StatusBanner } from '../../components/ui/StatusBlock'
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
 *
 * Catatan K-02: Atas keputusan eksplisit pengguna, fitur suara (Web Speech TTS/STT)
 * dan pratinjau kamera lokal opsional (OFF default, tidak direkam/dikirim) dipertahankan
 * dengan pelabelan jujur dan tanpa waveform/timer palsu.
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

function mapFaseToRina(
  fase: Fase,
  composerActive: boolean,
): { rinaState: RinaState; label: string } {
  switch (fase) {
    case 'HR_SPEAKING':
      return { rinaState: 'speaking', label: 'Rina membacakan pertanyaan' }
    case 'RECORDING':
      return { rinaState: 'listening', label: 'Rina mendengarkan jawabanmu' }
    case 'WAITING_FOR_USER':
      return composerActive
        ? { rinaState: 'listening', label: 'Aku membaca jawabanmu setelah kamu kirim' }
        : { rinaState: 'speaking', label: 'Giliranmu menjawab pertanyaan' }
    case 'TRANSCRIPT_REVIEW':
      return { rinaState: 'listening', label: 'Periksa jawabanmu sebelum dikirim' }
    case 'EVALUATING':
      return { rinaState: 'thinking', label: 'Rina sedang menyiapkan respons' }
    case 'LOADING_NEXT':
      return { rinaState: 'thinking', label: 'Rina sedang menyiapkan pertanyaan' }
    case 'FEEDBACK':
      return { rinaState: 'encouraging', label: 'Umpan balik berbasis bukti tersedia' }
    case 'EVAL_GAGAL':
    case 'NEXT_FAILED':
      return { rinaState: 'connection_error', label: 'Koneksi atau proses bermasalah' }
    case 'PAUSED':
      return { rinaState: 'idle', label: 'Sesi dijeda — siap saat kamu siap' }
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
  const [modeStt, setModeStt] = useState<'server' | 'browser'>(() => (dukungan.serverStt ? 'server' : 'browser'))
  const [sedangTranskrip, setSedangTranskrip] = useState(false)
  const [bicaraFeedback, setBicaraFeedback] = useState(false)
  const [rinaBicara, setRinaBicara] = useState(false)
  const [selesaiSaatDibuka, setSelesaiSaatDibuka] = useState<'completed' | 'cancelled' | 'failed' | null>(null)
  const [dialogKeluar, setDialogKeluar] = useState(false)
  const [drawerRiwayat, setDrawerRiwayat] = useState(false)
  const [sibuk, setSibuk] = useState(false)
  const [composerFocused, setComposerFocused] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(false)

  // Kamera pengguna: OFF secara default, hanya preview lokal getUserMedia (tidak pernah dikirim/direkam).
  const [kameraAktif, setKameraAktif] = useState(false)
  const [errorKamera, setErrorKamera] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const cameraStreamRef = useRef<MediaStream | null>(null)

  const perekamRef = useRef<Perekam | null>(null)
  const terpasangRef = useRef(true)
  // Ref agar pertanyaan pertama (diminta sebelum setelan selesai dimuat) tetap memakai setelan suara terbaru.
  const setelanRef = useRef<Pengaturan | null>(null)
  useEffect(() => {
    setelanRef.current = setelan.data ?? null
  }, [setelan.data])
  const kunciSubmitRef = useRef<Record<string, string>>({})
  const kunciNextRef = useRef<Record<number, string>>({})
  const sedangMemintaNextRef = useRef(false)
  const sudahInitRef = useRef<string | null>(null)

  const maxQuestions = sesi?.session.total_questions ?? 0
  const turns = sesi?.turns ?? []
  const turn = turns[indeks] ?? null
  const bahasa = sesi?.session.interview_language || sesi?.session.locale || 'id-ID'
  const voice = sesi?.session.modality === 'voice' && dukungan.stt && !paksaTeks

  // Detect mobile virtual keyboard so stage collapses to 40px avatar and composer is never covered (C7)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const check = () => {
      setKeyboardOpen(window.innerHeight - vv.height > 150)
    }
    vv.addEventListener('resize', check)
    return () => vv.removeEventListener('resize', check)
  }, [])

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

  useEffect(() => {
    if (kameraAktif && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current
    }
  }, [kameraAktif])

  useEffect(() => {
    terpasangRef.current = true
    return () => {
      terpasangRef.current = false
      matikanMic()
      matikanKamera()
      hentikanBicara()
    }
  }, [matikanMic, matikanKamera])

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
      if (!terpasangRef.current) return
      if (!dukungan.tts) {
        setFase('WAITING_FOR_USER')
        return
      }
      matikanMic()
      setFase('HR_SPEAKING')
      await bicara(t.question_text, {
        lang,
        rate: (setelanRef.current?.voice_rate ?? 100) / 100,
        volume: (setelanRef.current?.voice_volume ?? 100) / 100,
        onMulai: () => setRinaBicara(true),
      })
      setRinaBicara(false)
      await new Promise((r) => setTimeout(r, 300))
      setFase((f) => (f === 'HR_SPEAKING' ? 'WAITING_FOR_USER' : f))
    },
    [matikanMic],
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
        setDialogKeluar(false)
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

      if (d.turns.length === 0) {
        await mintaPertanyaanBerikutnya(d, true)
        return
      }

      const belum = giliranBelumDinilai(d.turns)
      const i = belum ? d.turns.indexOf(belum) : d.turns.length - 1
      // Sesi baru: bacakan pertanyaan pertama. Saat halaman dibuka ulang, pengguna memakai "Dengarkan ulang".
      siapkanGiliran(d, i, st === 'created')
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
    if (
      fase === 'HR_SPEAKING' ||
      fase === 'EVALUATING' ||
      fase === 'LOADING_NEXT' ||
      fase === 'PAUSED' ||
      sedangTranskrip
    ) {
      return
    }
    setError(null)
    hentikanBicara()
    setBicaraFeedback(false)
    setTeks('')
    const p = mulaiRekam({
      lang: bahasa,
      mode: modeStt,
      onTeks: setTeks,
      onMemproses: setSedangTranskrip,
      onSelesai: ({ teks: hasil, confidence }) => {
        perekamRef.current = null
        setSedangTranskrip(false)
        setTeksStt(hasil)
        setTeks(hasil)
        setConf(confidence)
        setSumber('voice')
        setFase('TRANSCRIPT_REVIEW')
      },
      onError: (kode) => {
        perekamRef.current = null
        setSedangTranskrip(false)
        setError(PESAN_ERROR_MIC[kode] ?? 'Mikrofon bermasalah. Kamu bisa menjawab dengan mengetik.')
        if (kode === 'stt-unavailable' && dukungan.browserStt && modeStt === 'server') {
          setModeStt('browser')
        } else if (kode === 'not-allowed' || kode === 'audio-capture') {
          // Hanya masalah mikrofon yang memaksa mode ketik; kegagalan transkrip boleh dicoba lagi.
          setPaksaTeks(true)
        }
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
    if (!sesi || !turn || fase === 'EVALUATING') return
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

  function toggleBicaraFeedback() {
    if (bicaraFeedback) {
      hentikanBicara()
      setBicaraFeedback(false)
      return
    }
    if (!evaluasi) return
    const bagian = [
      evaluasi.feedback?.summary?.trim() ?? '',
      evaluasi.improvement_tips[0] ? `Saran utama: ${evaluasi.improvement_tips[0]}` : '',
    ].filter(Boolean)
    const teksFeedback = bagian.join(' ')
    if (!teksFeedback) return
    setBicaraFeedback(true)
    void bicara(teksFeedback, {
      lang: bahasa,
      rate: (setelan.data?.voice_rate ?? 100) / 100,
      volume: (setelan.data?.voice_volume ?? 100) / 100,
      onMulai: () => setRinaBicara(true),
    }).finally(() => {
      setRinaBicara(false)
      setBicaraFeedback(false)
    })
  }

  function jawabUlang() {
    if (!sesi) return
    hentikanBicara()
    setBicaraFeedback(false)
    setAttempt(null)
    setEvaluasi(null)
    setTeks('')
    setTeksStt(null)
    setError(null)
    setFase('WAITING_FOR_USER')
  }

  async function berikutnya() {
    if (!sesi) return
    hentikanBicara()
    setBicaraFeedback(false)
    const latest = await segarkan()
    const base = latest ?? sesi
    if (base.turns.length >= base.session.total_questions) {
      await akhiri('complete')
      return
    }
    await mintaPertanyaanBerikutnya(base, true)
  }

  async function jedaDanKeluar(keluarSetelah: boolean) {
    matikanMic()
    matikanKamera()
    hentikanBicara()
    setError(null)
    setSibuk(true)
    try {
      await api.post(`/api/v1/interview/sessions/${id}/pause`)
      setFase('PAUSED')
      setDialogKeluar(false)
      if (keluarSetelah) nav('/latihan')
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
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
      <FocusShell>
        <div className="mx-auto w-full max-w-[720px] px-4 py-10">
          <KotakError
            pesan={errorMuat}
            onUlang={() => {
              sudahInitRef.current = null
              void muat()
            }}
          />
        </div>
      </FocusShell>
    )
  }

  if (!sesi) {
    return (
      <FocusShell>
        <div className="mx-auto w-full max-w-[720px] px-4 py-10">
          <Memuat pesan="Menyiapkan ruang wawancara…" />
        </div>
      </FocusShell>
    )
  }

  if (selesaiSaatDibuka) {
    const judul = {
      completed: 'Sesi ini sudah selesai',
      cancelled: 'Sesi ini dibatalkan',
      failed: 'Sesi ini gagal',
    }[selesaiSaatDibuka]
    return (
      <FocusShell>
        <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col items-center justify-center gap-5 px-4 text-center">
          <RinaStage
            state={selesaiSaatDibuka === 'completed' ? 'encouraging' : 'idle'}
            variant="companion"
            statusText={judul}
            className="w-full max-w-[320px]"
          />
          <h1 className="type-h1 text-text">{judul}</h1>
          {sesi.session.failure_reason && (
            <p className="type-body text-text-muted">{sesi.session.failure_reason}</p>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            {selesaiSaatDibuka === 'completed' && (
              <Link to={`/laporan/${sesi.session.id}`} className="btn btn-primary btn-lg">
                Lihat laporan
              </Link>
            )}
            <Link to="/latihan" className="btn btn-secondary btn-lg">
              Sesi baru
            </Link>
          </div>
        </div>
      </FocusShell>
    )
  }

  const evaluatedCount = turns.filter((t) => t.status === 'evaluated').length
  const progressTotal = maxQuestions > 0 ? maxQuestions : Math.max(turns.length, 1)
  const progressPercent = progressTotal > 0 ? (evaluatedCount / progressTotal) * 100 : 0
  const nomorTampil = turn ? turn.turn_order : Math.min(turns.length + 1, progressTotal)
  const sudahBatasMaks = turns.length >= progressTotal
  const hasDraft = teks.trim().length > 0
  const { rinaState, label: statusLabel } = mapFaseToRina(fase, composerFocused || hasDraft)
  const statusRina = rinaBicara
    ? 'Rina sedang berbicara'
    : fase === 'HR_SPEAKING'
      ? 'Rina bersiap membacakan pertanyaan'
      : statusLabel
  const micBisaDitekan =
    fase === 'RECORDING' || (voice && (fase === 'WAITING_FOR_USER' || fase === 'TRANSCRIPT_REVIEW'))
  const modeLabel =
    sesi.session.modality === 'voice'
      ? 'Suara browser & teks'
      : 'Interview berbasis teks'

  const header = (
    <header className="sticky top-0 z-20 bg-background">
      <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between gap-3 px-4 md:px-6">
        <button
          type="button"
          onClick={() => setDialogKeluar(true)}
          className="btn btn-tertiary -ml-2 px-2.5 text-text"
        >
          <IconArrowLeft size={18} />
          <span>Keluar</span>
        </button>

        <div className="min-w-0 flex-1 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 md:justify-start">
            <h1 className="truncate text-[0.9375rem] font-bold text-text">
              {sesi.session.target_role}
              {sesi.session.company_name ? ` · ${sesi.session.company_name}` : ''}
            </h1>
            <span className="hidden text-[0.8125rem] text-text-muted sm:inline">
              · {modeLabel}
            </span>
          </div>
          {maxQuestions > 0 && (
            <div className="mt-1 hidden items-center gap-2.5 md:flex">
              <BarProgres
                nilai={progressPercent}
                tinggi="h-1.5"
                className="max-w-[180px]"
                label={`Pertanyaan ${nomorTampil} dari ${progressTotal}, ${evaluatedCount} dinilai`}
              />
              <span className="type-caption tabular-nums text-text-muted">
                Pertanyaan {nomorTampil} dari {progressTotal}
              </span>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="type-caption hidden font-medium text-text-muted xl:inline" aria-live="polite">
            {statusLabel}
          </span>
          <button
            type="button"
            onClick={() => setDrawerRiwayat(true)}
            aria-label={`Buka riwayat tanya-jawab (${turns.length})`}
            className="btn btn-secondary min-h-[40px] px-3"
          >
            <IconHistory size={18} />
            <span className="hidden sm:inline">Riwayat ({turns.length})</span>
            <span className="sm:hidden">{turns.length}</span>
          </button>
        </div>
      </div>
    </header>
  )

  return (
    <FocusShell header={header}>
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-4 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:px-6 xl:h-[max(calc(100dvh-61px),540px)] xl:flex-none xl:grid xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-6 xl:overflow-hidden xl:py-5">
        {/* LEFT / TOP: STAGE RINA (surface.inverse, collapses to compact avatar when mobile keyboard opens) */}
        <section
          aria-label="Panggung Rina"
          className={`surface-inverse stage-surface flex min-w-0 shrink-0 flex-col overflow-hidden xl:h-full xl:min-h-0 ${
            keyboardOpen
              ? 'hidden md:flex'
              : ''
          }`}
        >
          <div className="flex min-h-0 flex-col p-3 md:p-4 xl:flex-1">
            {/* Kamera pengguna melayang di kanan atas video Rina; ukurannya proporsional agar wajah Rina tetap terlihat. */}
            <div className="relative grid h-[clamp(150px,32dvh,340px)] grid-cols-1 grid-rows-[minmax(0,1fr)] xl:h-auto xl:min-h-0 xl:flex-1">
              <RinaVideo bicara={rinaBicara} statusText={statusRina} berpikir={rinaState === 'thinking'} />

              {kameraAktif && (
                <div className="absolute top-2 right-2 aspect-[3/4] max-h-[65%] w-[24%] max-w-[200px] min-w-[72px] overflow-hidden rounded-[12px] border-2 border-white/80 bg-surface-inverse shadow-lg sm:top-3 sm:right-3 sm:aspect-[4/3]">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover [transform:scaleX(-1)]"
                    aria-label="Pratinjau kamera lokal kamu"
                  />
                  <div className="absolute inset-x-0 bottom-0 truncate bg-black/65 px-2 py-1 text-[0.6875rem] text-text-inverse">
                    <span className="font-semibold">Kamu</span>
                    <span className="hidden text-text-inverse-muted md:inline"> · tidak direkam</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Stage utility bar: honest voice/camera/pause/end controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-black/25 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              {voice && (
                <button
                  type="button"
                  aria-pressed={fase === 'RECORDING'}
                  disabled={!micBisaDitekan}
                  onClick={toggleMicControl}
                  aria-label={fase === 'RECORDING' ? 'Matikan mikrofon dan selesai menjawab' : 'Aktifkan mikrofon'}
                  className={`btn min-h-[44px] px-3 text-[0.8125rem] ${
                    fase === 'RECORDING' ? 'btn-inverse-primary' : 'btn-inverse-secondary'
                  }`}
                >
                  {fase === 'RECORDING' ? <IconMic size={18} /> : <IconMicOff size={18} />}
                  <span>{fase === 'RECORDING' ? 'Selesai bicara' : 'Mikrofon'}</span>
                </button>
              )}

              <button
                type="button"
                aria-pressed={kameraAktif}
                onClick={() => void toggleKamera()}
                aria-label={kameraAktif ? 'Matikan kamera lokal' : 'Aktifkan kamera lokal'}
                className={`btn min-h-[44px] px-3 text-[0.8125rem] ${
                  kameraAktif ? 'btn-inverse-primary' : 'btn-inverse-secondary'
                }`}
              >
                {kameraAktif ? <IconVideo size={18} /> : <IconVideoOff size={18} />}
                <span className="hidden sm:inline">{kameraAktif ? 'Kamera aktif' : 'Kamera lokal'}</span>
              </button>

              {turn && dukungan.tts && fase === 'WAITING_FOR_USER' && (
                <button
                  type="button"
                  onClick={() => void tanya(turn, bahasa)}
                  className="btn btn-inverse-secondary min-h-[44px] px-3 text-[0.8125rem]"
                >
                  <IconVolume2 size={18} />
                  <span className="hidden sm:inline">Dengarkan ulang</span>
                </button>
              )}

              {fase === 'HR_SPEAKING' && (
                <button
                  type="button"
                  onClick={() => {
                    hentikanBicara()
                    setFase('WAITING_FOR_USER')
                  }}
                  className="btn btn-inverse-primary min-h-[44px] px-3 text-[0.8125rem]"
                >
                  Lewati suara
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={fase === 'PAUSED' || fase === 'LOADING_NEXT' || fase === 'EVALUATING' || sibuk}
                onClick={() => void jedaDanKeluar(false)}
                className="btn btn-inverse-secondary min-h-[44px] px-3 text-[0.8125rem]"
              >
                <IconPause size={18} />
                <span className="hidden sm:inline">Jeda</span>
              </button>

              <button
                type="button"
                onClick={() => setDialogKeluar(true)}
                className="btn btn-destructive min-h-[44px] px-3 text-[0.8125rem]"
              >
                <IconPhoneOff size={18} />
                <span>Akhiri</span>
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT / BOTTOM: QUESTION + COMPOSER WORKSPACE */}
        <section
          aria-label="Pertanyaan dan jawaban"
          className="card flex min-w-0 flex-1 shrink-0 flex-col overflow-hidden xl:h-full xl:min-h-0"
        >
          {/* Compact Rina strip shown ONLY on mobile when virtual keyboard is open */}
          {keyboardOpen && (
            <div className="flex items-center gap-3 border-b border-border bg-surface-sunken px-4 py-2.5 md:hidden">
              <RinaAvatar size={40} />
              <div className="min-w-0 flex-1">
                <p className="text-[0.8125rem] font-semibold text-text">Rina · Pertanyaan {nomorTampil}/{progressTotal}</p>
                <p className="truncate text-[0.75rem] text-text-muted">{statusLabel}</p>
              </div>
            </div>
          )}

          {/* Question region (independently scrollable so long questions never push composer offscreen) */}
          <div
            className={`border-b border-border bg-surface px-5 py-4 ${
              keyboardOpen ? 'max-h-[28dvh] overflow-y-auto' : 'max-h-[38vh] overflow-y-auto xl:max-h-[42%]'
            }`}
          >
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="type-caption font-semibold text-brand">
                Rina · Pertanyaan {nomorTampil}
                {maxQuestions > 0 ? ` dari ${progressTotal}` : ''}
                {turn?.is_follow_up ? ' (Lanjutan)' : ''}
              </span>
              <span className="type-caption text-text-muted">{evaluatedCount} dinilai</span>
            </div>

            {turn ? (
              <p className="type-question text-text" aria-live="polite">
                {turn.question_text}
              </p>
            ) : fase === 'LOADING_NEXT' ? (
              <p className="type-body text-text-muted" role="status">
                Rina sedang menyiapkan pertanyaan adaptif…
              </p>
            ) : (
              <p className="type-body text-text-muted">Pertanyaan belum tersedia.</p>
            )}

            {turn && turn.probes.length > 0 && fase === 'WAITING_FOR_USER' && (
              <p className="type-caption mt-2.5 text-text-muted">
                Petunjuk fokus: {turn.probes.join(' ')}
              </p>
            )}
          </div>

          {/* Interactive Answer / State Region */}
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
            {errorKamera && <PesanError>{errorKamera}</PesanError>}

            {error && (
              <StatusBanner tone="error" title="Kendala saat memproses">
                <p>{error}</p>
                <p className="type-caption mt-1 text-text-muted">
                  Teks yang sudah kamu tulis tetap aman di kolom jawaban.
                </p>
              </StatusBanner>
            )}

            {fase === 'LOADING_NEXT' && (
              <div className="flex items-center gap-3 py-4 text-[0.9375rem] text-text-muted" role="status">
                <span
                  className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-border-control border-t-brand"
                  aria-hidden="true"
                />
                <span>Meminta pertanyaan adaptif dari layanan AI…</span>
              </div>
            )}

            {fase === 'NEXT_FAILED' && (
              <div className="space-y-4">
                <StatusBanner
                  tone="error"
                  title={aiBelumSiap ? 'Layanan AI belum dikonfigurasi' : 'Gagal memuat pertanyaan berikutnya'}
                >
                  <p>
                    {aiBelumSiap
                      ? 'Backend belum terhubung ke layanan AI/ML sehingga pertanyaan adaptif belum bisa dibuat.'
                      : 'Jawaban yang sudah tersimpan tetap aman. Coba minta pertanyaan lagi.'}
                  </p>
                  {errorNext && <p className="mt-1 font-medium">{errorNext}</p>}
                </StatusBanner>
                <div className="flex flex-wrap gap-2">
                  <Tombol disabled={sibuk} onClick={() => void mintaPertanyaanBerikutnya(sesi, true)}>
                    Coba lagi
                  </Tombol>
                  {turns.some((t) => t.status === 'evaluated') && (
                    <Tombol varian="secondary" disabled={sibuk} onClick={() => setDialogKeluar(true)}>
                      Akhiri & lihat laporan
                    </Tombol>
                  )}
                </div>
              </div>
            )}

            {fase === 'PAUSED' && (
              <div className="space-y-4 py-2">
                <StatusBanner tone="info" title="Sesi dijeda">
                  Mikrofon dan kamera dimatikan. Seluruh jawaban yang sudah dinilai tetap tersimpan di akunmu.
                </StatusBanner>
                <div className="flex flex-wrap gap-3">
                  <Tombol besar onClick={() => void lanjutkan()}>
                    <IconPlay size={18} />
                    Lanjutkan sesi
                  </Tombol>
                  <Link to="/latihan" className="btn btn-secondary btn-lg">
                    Kembali ke pengaturan
                  </Link>
                </div>
              </div>
            )}

            {fase === 'HR_SPEAKING' && (
              <div className="space-y-3">
                <p className="type-body text-text-muted">
                  Mikrofon nonaktif selama Rina membacakan pertanyaan agar suara tidak bertabrakan.
                </p>
                <Tombol
                  varian="secondary"
                  onClick={() => {
                    hentikanBicara()
                    setFase('WAITING_FOR_USER')
                  }}
                >
                  Lewati suara & jawab sekarang
                </Tombol>
              </div>
            )}

            {fase === 'WAITING_FOR_USER' && turn && (
              <div className="flex flex-1 flex-col gap-3">
                {voice && (
                  <div className="space-y-2">
                    {dukungan.serverStt && dukungan.browserStt && (
                      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Mesin pengenalan suara">
                        <button
                          type="button"
                          aria-pressed={modeStt === 'server'}
                          onClick={() => setModeStt('server')}
                          className={`min-h-[44px] rounded-[10px] px-3 text-[0.75rem] font-semibold transition-colors ${
                            modeStt === 'server'
                              ? 'bg-action-primary text-on-action'
                              : 'border border-border bg-surface text-text-muted hover:text-text'
                          }`}
                        >
                          Transkrip AI
                        </button>
                        <button
                          type="button"
                          aria-pressed={modeStt === 'browser'}
                          onClick={() => setModeStt('browser')}
                          className={`min-h-[44px] rounded-[10px] px-3 text-[0.75rem] font-semibold transition-colors ${
                            modeStt === 'browser'
                              ? 'bg-action-primary text-on-action'
                              : 'border border-border bg-surface text-text-muted hover:text-text'
                          }`}
                        >
                          Live Browser
                        </button>
                      </div>
                    )}
                    <Tombol
                      besar
                      penuh
                      onClick={mulaiMenjawab}
                      aria-label="Mulai menjawab dengan suara, mikrofon akan aktif"
                    >
                      <IconMic size={18} />
                      Mulai menjawab (suara)
                    </Tombol>
                  </div>
                )}

                <label className="flex flex-1 flex-col">
                  <span className="label-kecil">
                    {voice ? 'Atau tulis jawabanmu' : 'Jawabanmu'}
                  </span>
                  <textarea
                    rows={4}
                    className={`${kelasInput} mt-1.5 max-h-[40dvh] min-h-[120px] flex-1 resize-y`}
                    value={teks}
                    maxLength={15000}
                    onFocus={() => setComposerFocused(true)}
                    onBlur={() => setComposerFocused(false)}
                    onChange={(e) => setTeks(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && teks.trim()) {
                        e.preventDefault()
                        lanjutKeReview()
                      }
                    }}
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

                <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="type-caption hidden text-text-muted xl:inline">
                    Ctrl/Cmd + Enter untuk lanjut
                  </span>
                  <Tombol besar penuh disabled={!teks.trim()} onClick={lanjutKeReview} className="sm:w-auto sm:min-w-[180px]">
                    Periksa jawaban
                    <IconArrowRight size={18} />
                  </Tombol>
                </div>
              </div>
            )}

            {fase === 'RECORDING' && (
              <div className="space-y-3">
                {sedangTranskrip ? (
                  <StatusBanner tone="info" title="Mentranskrip jawaban suaramu dengan AI…">
                    Mohon tunggu sebentar selagi audio diubah menjadi teks. Rekaman audio tidak disimpan di server.
                  </StatusBanner>
                ) : (
                  <StatusBanner
                    tone="info"
                    title={
                      modeStt === 'server'
                        ? 'Mikrofon aktif — merekam jawaban untuk Transkrip AI'
                        : 'Mikrofon aktif — sedang menangkap transkrip browser'
                    }
                  >
                    Berbicara dengan tempo alami. Tekan tombol di bawah saat selesai untuk memeriksa dan mengedit teks sebelum dikirim.
                  </StatusBanner>
                )}
                <div
                  className="min-h-[120px] rounded-[12px] bg-surface-sunken p-4 text-[1rem] leading-[1.6] text-text"
                  aria-live="polite"
                >
                  {sedangTranskrip ? (
                    <span className="flex items-center gap-3 text-text-muted">
                      <span
                        className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-border-control border-t-brand"
                        aria-hidden="true"
                      />
                      Memproses transkrip suara…
                    </span>
                  ) : (
                    teks || (
                      <span className="text-text-muted">
                        {modeStt === 'server'
                          ? 'Merekam suaramu… teks akan muncul setelah kamu menekan “Selesai menjawab”.'
                          : 'Silakan mulai berbicara…'}
                      </span>
                    )
                  )}
                </div>
                <Tombol
                  besar
                  penuh
                  disabled={sedangTranskrip}
                  onClick={selesaiMenjawab}
                  aria-label="Selesai menjawab, matikan mikrofon"
                >
                  {sedangTranskrip ? 'Mentranskrip…' : 'Selesai menjawab'}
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
                    rows={5}
                    className={`${kelasInput} mt-1.5 max-h-[40dvh] min-h-[140px] resize-y`}
                    value={teks}
                    maxLength={15000}
                    onChange={(e) => setTeks(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && teks.trim()) {
                        e.preventDefault()
                        void kirim()
                      }
                    }}
                  />
                </label>
                <p className="type-caption text-text-muted">
                  Perbaiki kata yang kurang tepat. Server hanya menerima teks ini untuk dievaluasi.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  {voice && !attempt && (
                    <Tombol varian="secondary" onClick={mulaiMenjawab}>
                      Rekam ulang
                    </Tombol>
                  )}
                  <Tombol besar penuh disabled={!teks.trim()} onClick={() => void kirim()}>
                    <IconSend size={18} />
                    Kirim jawaban
                  </Tombol>
                </div>
              </div>
            )}

            {fase === 'EVALUATING' && (
              <div className="space-y-3 py-4" role="status" aria-live="polite">
                <div className="flex items-center gap-3 text-[0.9375rem] font-medium text-text">
                  <span
                    className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-border-control border-t-brand"
                    aria-hidden="true"
                  />
                  <span>Mengirim & mengevaluasi jawabanmu…</span>
                </div>
                <p className="type-caption text-text-muted">
                  Layanan AI menilai struktur STAR dan backend memverifikasi kutipan bukti dari transkripmu.
                </p>
              </div>
            )}

            {fase === 'EVAL_GAGAL' && (
              <div className="space-y-4">
                <StatusBanner tone="warning" title="Evaluasi belum berhasil">
                  Jawabanmu sudah tersimpan dengan aman. Periksa status evaluasi atau coba kirim ulang tanpa kehilangan teks.
                </StatusBanner>
                <div className="flex flex-wrap gap-2">
                  <Tombol besar onClick={() => void ulangEvaluasi()}>
                    Coba evaluasi lagi
                  </Tombol>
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
                {dukungan.tts && (evaluasi.feedback?.summary || evaluasi.improvement_tips.length > 0) && (
                  <div className="flex justify-end">
                    <Tombol varian="secondary" onClick={toggleBicaraFeedback}>
                      <IconVolume2 size={18} />
                      {bicaraFeedback ? 'Hentikan suara' : 'Dengarkan feedback AI'}
                    </Tombol>
                  </div>
                )}
                <EvaluasiKartu ev={evaluasi} />
                <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
                  <Tombol varian="secondary" onClick={jawabUlang}>
                    Coba jawab ulang
                  </Tombol>
                  <Tombol besar penuh disabled={sibuk} onClick={() => void berikutnya()}>
                    {sudahBatasMaks ? 'Selesai & lihat laporan' : 'Pertanyaan berikutnya'}
                    <IconArrowRight size={18} />
                  </Tombol>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Transcript History Drawer (instead of cluttering main stage with chat bubbles) */}
      <Drawer
        open={drawerRiwayat}
        onClose={() => setDrawerRiwayat(false)}
        title="Riwayat tanya-jawab"
        subtitle={`${turns.length} pertanyaan · ${evaluatedCount} dinilai`}
      >
        {turns.length === 0 ? (
          <p className="type-body text-text-muted">
            Riwayat akan tampil setelah pertanyaan pertama dimuat.
          </p>
        ) : (
          <ol className="space-y-4">
            {turns.map((t, i) => {
              const att = attemptTerakhir(t)
              const aktif = i === indeks
              return (
                <li
                  key={t.id}
                  className={`rounded-[12px] border p-4 text-[0.875rem] ${
                    aktif ? 'border-brand bg-brand-subtle/40' : 'border-border bg-surface'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-[0.75rem] font-semibold text-text-muted">
                    <span>
                      Rina · Pertanyaan {t.turn_order}
                      {t.is_follow_up ? ' (Lanjutan)' : ''}
                    </span>
                    <span>{t.status === 'evaluated' ? 'Dinilai' : aktif ? 'Aktif' : 'Menunggu'}</span>
                  </div>
                  <p className="font-medium text-text">{t.question_text}</p>
                  {att && (
                    <div className="mt-3 rounded-[8px] bg-surface-sunken px-3 py-2">
                      <span className="block text-[0.75rem] font-semibold text-text-muted">
                        Jawabanmu · {att.transcript_source === 'voice' ? 'suara' : 'teks'}
                      </span>
                      <p className="mt-1 whitespace-pre-wrap text-text">{att.transcript_text}</p>
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </Drawer>

      {/* Exit / Finish Confirmation Dialog (honest about BE pause/resume vs complete/cancel) */}
      <Dialog
        open={dialogKeluar}
        onClose={() => setDialogKeluar(false)}
        title="Keluar atau akhiri sesi?"
        description="Kamu bisa menjeda sesi ini dan melanjutkannya nanti, atau menyelesaikannya untuk membuka laporan dari jawaban yang sudah dinilai."
      >
        <div className="space-y-3">
          <p className="type-caption text-text-muted">
            Progres saat ini: {evaluatedCount} dari {progressTotal} pertanyaan sudah dinilai.
          </p>
          <div className="flex flex-col gap-2">
            <Tombol penuh disabled={sibuk} onClick={() => void jedaDanKeluar(true)}>
              Jeda & simpan untuk dilanjutkan nanti
            </Tombol>
            <Tombol varian="secondary" penuh disabled={sibuk} onClick={() => void akhiri('complete')}>
              Selesaikan & lihat laporan
            </Tombol>
            <Tombol varian="destructive" penuh disabled={sibuk} onClick={() => void akhiri('cancel')}>
              Batalkan sesi tanpa laporan
            </Tombol>
            <Tombol varian="tertiary" penuh onClick={() => setDialogKeluar(false)}>
              Lanjutkan wawancara
            </Tombol>
          </div>
        </div>
      </Dialog>
    </FocusShell>
  )
}
