/**
 * Suara Rina (TTS) & pengenalan ucapan (STT) InCarrier.
 * - TTS: memanggil proxy BE (`POST /api/v1/speech/tts`, edge-tts gratis di AI service)
 *   dengan fallback otomatis ke Web Speech API (`speechSynthesis`) bila gagal/offline.
 * - STT: mode `server` merekam audio singkat via MediaRecorder lalu mengirim ke proxy BE
 *   (`POST /api/v1/speech/stt`, Groq Whisper gratis di AI service). Audio tidak disimpan
 *   di server (raw_audio_stored = false). Mode `browser` memakai Web Speech API live.
 */

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''

type SR = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string; confidence: number } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

function kelasSR(): (new () => SR) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

function buatUrlSpeech(path: string): string {
  if (!BASE) return path
  return `${BASE}${path}`
}

export function normalisasiLocaleSuara(lang?: string): 'id-ID' | 'en-US' {
  const cleaned = (lang ?? '').trim().toLowerCase()
  if (cleaned.startsWith('en')) return 'en-US'
  return 'id-ID'
}

export const dukungan = {
  get tts() {
    return typeof window !== 'undefined'
  },
  get browserTts() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window
  },
  get browserStt() {
    return kelasSR() !== null
  },
  get serverStt() {
    return (
      typeof window !== 'undefined' &&
      typeof MediaRecorder !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      !!navigator.mediaDevices?.getUserMedia
    )
  },
  get stt() {
    return this.browserStt || this.serverStt
  },
  get mic() {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
  },
}

let activeTtsSeq = 0
let activeTtsAbort: AbortController | null = null
let activeAudio: HTMLAudioElement | null = null
let activeAudioUrl: string | null = null
let activeResolve: (() => void) | null = null

function bersihkanAudioAktif() {
  if (activeTtsAbort) {
    activeTtsAbort.abort()
    activeTtsAbort = null
  }
  if (activeAudio) {
    activeAudio.onended = null
    activeAudio.onerror = null
    try {
      activeAudio.pause()
      activeAudio.src = ''
    } catch {
      /* abaikan error pause */
    }
    activeAudio = null
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl)
    activeAudioUrl = null
  }
  if (activeResolve) {
    const done = activeResolve
    activeResolve = null
    done()
  }
}

function bicaraBrowser(
  teks: string,
  opsi: { locale: 'id-ID' | 'en-US'; rate: number; volume: number; onMulai?: () => void },
  seq: number,
): Promise<void> {
  return new Promise((resolve) => {
    if (!dukungan.browserTts || seq !== activeTtsSeq) return resolve()
    try {
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(teks)
      u.lang = opsi.locale
      u.rate = opsi.rate
      u.volume = opsi.volume
      const suara = speechSynthesis
        .getVoices()
        .find((v) => v.lang.toLowerCase().startsWith(opsi.locale.slice(0, 2)))
      if (suara) u.voice = suara
      u.onstart = () => {
        if (seq === activeTtsSeq) opsi.onMulai?.()
      }
      u.onend = () => resolve()
      u.onerror = () => resolve()
      speechSynthesis.speak(u)
    } catch {
      resolve()
    }
  })
}

/**
 * Bicara menggunakan TTS neural server (`POST /api/v1/speech/tts`) dengan fallback
 * otomatis ke Web Speech API browser. Resolve saat selesai/dibatalkan.
 * `onMulai` dipanggil ketika suara benar-benar mulai terdengar (setelah audio selesai dimuat).
 */
export async function bicara(
  teks: string,
  opsi: { lang?: string; rate?: number; volume?: number; onMulai?: () => void } = {},
): Promise<void> {
  const cleaned = teks.trim()
  if (!cleaned || !dukungan.tts) return

  hentikanBicara()
  const seq = ++activeTtsSeq
  const locale = normalisasiLocaleSuara(opsi.lang)
  const rate = Math.min(2, Math.max(0.5, opsi.rate ?? 1))
  const volume = Math.min(1, Math.max(0, opsi.volume ?? 1))

  const controller = new AbortController()
  activeTtsAbort = controller

  try {
    const res = await fetch(buatUrlSpeech('/api/v1/speech/tts'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      credentials: 'include',
      body: JSON.stringify({
        text: cleaned.slice(0, 1500),
        locale,
        rate,
      }),
      signal: controller.signal,
    })

    if (seq !== activeTtsSeq) return
    const contentType = res.headers.get('content-type') ?? ''
    if (!res.ok || !contentType.toLowerCase().startsWith('audio/')) {
      throw new Error(`TTS HTTP ${res.status}`)
    }

    const blob = await res.blob()
    if (seq !== activeTtsSeq) return
    if (blob.size === 0) throw new Error('Empty audio')

    activeTtsAbort = null
    const objectUrl = URL.createObjectURL(blob)
    activeAudioUrl = objectUrl

    const played = await new Promise<boolean>((resolve) => {
      if (seq !== activeTtsSeq) {
        resolve(true)
        return
      }
      const audio = new Audio(objectUrl)
      audio.volume = volume
      activeAudio = audio
      activeResolve = () => resolve(true)

      audio.onended = () => {
        if (seq === activeTtsSeq) bersihkanAudioAktif()
        else resolve(true)
      }
      audio.onerror = () => {
        if (seq === activeTtsSeq) {
          activeResolve = null
          bersihkanAudioAktif()
        }
        resolve(false)
      }
      audio.play().then(() => {
        if (seq === activeTtsSeq) opsi.onMulai?.()
      }).catch(() => {
        if (seq === activeTtsSeq) {
          activeResolve = null
          bersihkanAudioAktif()
        }
        resolve(false)
      })
    })

    if (!played && seq === activeTtsSeq) {
      await bicaraBrowser(cleaned, { locale, rate, volume, onMulai: opsi.onMulai }, seq)
    }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError' || seq !== activeTtsSeq) return
    activeTtsAbort = null
    await bicaraBrowser(cleaned, { locale, rate, volume, onMulai: opsi.onMulai }, seq)
  }
}

export function hentikanBicara() {
  activeTtsSeq += 1
  bersihkanAudioAktif()
  if (dukungan.browserTts) {
    try {
      speechSynthesis.cancel()
    } catch {
      /* abaikan error browser */
    }
  }
}

export type Perekam = {
  hentikan: () => void
  batal: () => void
}

export type ModeStt = 'server' | 'browser' | 'auto'

function pilihMimeRecorder(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return ''
  }
  const kandidat = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
  return kandidat.find((m) => MediaRecorder.isTypeSupported(m)) ?? ''
}

function mulaiRekamServer(opsi: {
  lang?: string
  onTeks: (teks: string) => void
  onSelesai: (hasil: { teks: string; confidence: number | null }) => void
  onError: (kode: string) => void
  onMemproses?: (sedang: boolean) => void
}): Perekam | null {
  if (!dukungan.serverStt) return null

  const locale = normalisasiLocaleSuara(opsi.lang)
  let dibatalkan = false
  let dihentikan = false
  let recorder: MediaRecorder | null = null
  let stream: MediaStream | null = null
  let uploadAbort: AbortController | null = null
  const chunks: BlobPart[] = []

  const tutupStream = () => {
    stream?.getTracks().forEach((t) => t.stop())
    stream = null
  }

  const kirimAudio = async (mime: string) => {
    const blob = new Blob(chunks, { type: mime || 'audio/webm' })
    if (dibatalkan) return
    if (blob.size === 0) {
      opsi.onError('empty-audio')
      return
    }

    const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm'
    const form = new FormData()
    form.append('file', blob, `jawaban.${ext}`)
    form.append('locale', locale)

    uploadAbort = new AbortController()
    opsi.onMemproses?.(true)
    try {
      const res = await fetch(buatUrlSpeech('/api/v1/speech/stt'), {
        method: 'POST',
        credentials: 'include',
        body: form,
        signal: uploadAbort.signal,
      })

      const json = (await res.json().catch(() => null)) as
        | { data?: { transcript?: string; confidence?: number | null }; error?: { code?: string } }
        | null

      if (dibatalkan) return
      if (!res.ok || !json?.data) {
        const code = json?.error?.code
        opsi.onError(
          res.status === 503 || code === 'AI_SERVICE_NOT_CONFIGURED' || code === 'AI_SERVICE_UNREACHABLE'
            ? 'stt-unavailable'
            : 'stt-failed',
        )
        return
      }

      const transcript = (json.data.transcript ?? '').trim()
      if (!transcript) {
        opsi.onError('empty-audio')
        return
      }

      opsi.onTeks(transcript)
      opsi.onSelesai({
        teks: transcript,
        confidence: typeof json.data.confidence === 'number' ? json.data.confidence : null,
      })
    } catch (e) {
      if ((e as Error)?.name === 'AbortError' || dibatalkan) return
      opsi.onError('network')
    } finally {
      uploadAbort = null
      opsi.onMemproses?.(false)
    }
  }

  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((mediaStream) => {
      if (dibatalkan) {
        mediaStream.getTracks().forEach((t) => t.stop())
        return
      }
      stream = mediaStream
      const mimeType = pilihMimeRecorder()
      try {
        recorder = mimeType
          ? new MediaRecorder(mediaStream, { mimeType })
          : new MediaRecorder(mediaStream)
      } catch {
        tutupStream()
        opsi.onError('service-not-allowed')
        return
      }

      const finalMime = recorder.mimeType || mimeType || 'audio/webm'
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data)
      }
      recorder.onerror = () => {
        tutupStream()
        if (!dibatalkan) opsi.onError('audio-capture')
      }
      recorder.onstop = () => {
        tutupStream()
        if (dibatalkan) return
        void kirimAudio(finalMime)
      }
      recorder.start()
      if (dihentikan && recorder.state !== 'inactive') {
        recorder.stop()
      }
    })
    .catch((e) => {
      if (dibatalkan) return
      const nama = (e as DOMException)?.name
      if (nama === 'NotAllowedError' || nama === 'PermissionDeniedError') opsi.onError('not-allowed')
      else if (nama === 'NotFoundError' || nama === 'DevicesNotFoundError') opsi.onError('audio-capture')
      else opsi.onError('audio-capture')
    })

  return {
    hentikan: () => {
      dihentikan = true
      if (recorder && recorder.state !== 'inactive') {
        recorder.stop()
      } else if (!recorder) {
        // getUserMedia belum selesai — tandai berhenti, akan diproses saat ready atau batal bila belum ada stream
      }
    },
    batal: () => {
      dibatalkan = true
      uploadAbort?.abort()
      uploadAbort = null
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop()
        } catch {
          /* abaikan */
        }
      }
      tutupStream()
      opsi.onMemproses?.(false)
    },
  }
}

function mulaiRekamBrowser(opsi: {
  lang?: string
  onTeks: (teks: string) => void
  onSelesai: (hasil: { teks: string; confidence: number | null }) => void
  onError: (kode: string) => void
}): Perekam | null {
  const K = kelasSR()
  if (!K) return null
  const sr = new K()
  sr.lang = normalisasiLocaleSuara(opsi.lang)
  sr.continuous = true
  sr.interimResults = true
  let final = ''
  const conf: number[] = []
  let dihentikan = false
  let dibatalkan = false

  sr.onresult = (e) => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i]
      if (r.isFinal) {
        final += r[0].transcript + ' '
        if (r[0].confidence > 0) conf.push(r[0].confidence)
      } else interim += r[0].transcript
    }
    opsi.onTeks((final + interim).trim())
  }
  sr.onerror = (e) => {
    if (e.error === 'no-speech' || e.error === 'aborted') return
    // Cegah onend memulai ulang pengenalan setelah error dilaporkan.
    dibatalkan = true
    opsi.onError(e.error)
  }
  sr.onend = () => {
    if (!dihentikan && !dibatalkan) {
      try {
        sr.start()
        return
      } catch {
        /* jatuh ke selesai */
      }
    }
    if (dibatalkan) return
    opsi.onSelesai({
      teks: final.trim(),
      confidence: conf.length ? conf.reduce((a, b) => a + b, 0) / conf.length : null,
    })
  }
  try {
    sr.start()
  } catch {
    return null
  }
  return {
    hentikan: () => {
      dihentikan = true
      sr.stop()
    },
    batal: () => {
      dibatalkan = true
      sr.abort()
    },
  }
}

/**
 * Mulai merekam & transkripsi. Hanya dipanggil dari aksi pengguna.
 * Default `mode: 'auto'` memakai STT AI server (Groq Whisper) bila MediaRecorder tersedia,
 * agar bekerja di semua browser (Chrome, Edge, Firefox, Safari).
 */
export function mulaiRekam(opsi: {
  lang?: string
  mode?: ModeStt
  onTeks: (teks: string) => void
  onSelesai: (hasil: { teks: string; confidence: number | null }) => void
  onError: (kode: string) => void
  onMemproses?: (sedang: boolean) => void
}): Perekam | null {
  hentikanBicara()
  const modeDipilih: 'server' | 'browser' | null =
    opsi.mode === 'browser'
      ? dukungan.browserStt
        ? 'browser'
        : null
      : opsi.mode === 'server'
        ? dukungan.serverStt
          ? 'server'
          : null
        : dukungan.serverStt
          ? 'server'
          : dukungan.browserStt
            ? 'browser'
            : null

  if (modeDipilih === 'server') {
    return mulaiRekamServer(opsi)
  }
  if (modeDipilih === 'browser') {
    return mulaiRekamBrowser(opsi)
  }
  return null
}

export const PESAN_ERROR_MIC: Record<string, string> = {
  'not-allowed': 'Izin mikrofon ditolak. Kamu tetap bisa menjawab dengan mengetik.',
  'service-not-allowed': 'Pengenalan suara tidak diizinkan di browser ini. Coba mesin transkrip lain atau gunakan mode ketik.',
  'audio-capture': 'Mikrofon tidak terdeteksi. Kamu tetap bisa menjawab dengan mengetik.',
  network: 'Pengenalan suara butuh koneksi internet. Gunakan mode ketik saat offline.',
  'empty-audio': 'Tidak ada suara yang terdengar. Coba rekam ulang atau gunakan mode ketik.',
  'stt-unavailable': 'Layanan transkrip AI sedang belum tersedia. Gunakan mode ketik atau beralih ke Live Browser.',
  'stt-failed': 'Gagal mentranskrip audio. Silakan rekam ulang, ganti mesin transkrip, atau gunakan mode ketik.',
}
