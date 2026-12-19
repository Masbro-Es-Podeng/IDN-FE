/**
 * Suara Rina (TTS) & pengenalan ucapan (STT) memakai Web Speech API browser.
 * Catatan privasi (OD-12 belum final): pada Chrome/Edge, STT browser mengirim audio
 * ke layanan pengenalan suara milik vendor browser. Backend INKARIER tidak menerima audio.
 */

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
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export const dukungan = {
  get tts() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window
  },
  get stt() {
    return kelasSR() !== null
  },
  get mic() {
    return !!navigator.mediaDevices?.getUserMedia
  },
}

/** Bicara; resolve saat selesai/dibatalkan. Mic harus OFF selama ini. */
export function bicara(teks: string, opsi: { lang?: string; rate?: number; volume?: number } = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!dukungan.tts) return resolve()
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(teks)
    u.lang = opsi.lang ?? 'id-ID'
    u.rate = opsi.rate ?? 1
    u.volume = opsi.volume ?? 1
    const suara = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith((opsi.lang ?? 'id-ID').slice(0, 2)))
    if (suara) u.voice = suara
    u.onend = () => resolve()
    u.onerror = () => resolve()
    speechSynthesis.speak(u)
  })
}

export function hentikanBicara() {
  if (dukungan.tts) speechSynthesis.cancel()
}

export type Perekam = {
  hentikan: () => void
  batal: () => void
}

/**
 * Mulai merekam & transkripsi. Hanya dipanggil dari aksi pengguna.
 * onTeks menerima transkrip berjalan (final + interim).
 */
export function mulaiRekam(opsi: {
  lang?: string
  onTeks: (teks: string) => void
  onSelesai: (hasil: { teks: string; confidence: number | null }) => void
  onError: (kode: string) => void
}): Perekam | null {
  const K = kelasSR()
  if (!K) return null
  hentikanBicara()
  const sr = new K()
  sr.lang = opsi.lang ?? 'id-ID'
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
    opsi.onError(e.error)
  }
  sr.onend = () => {
    // Chrome menghentikan sesi setelah jeda; lanjutkan selama pengguna belum menekan "selesai"
    if (!dihentikan && !dibatalkan) {
      try {
        sr.start()
        return
      } catch {
        /* jatuh ke selesai */
      }
    }
    if (dibatalkan) return
    opsi.onSelesai({ teks: final.trim(), confidence: conf.length ? conf.reduce((a, b) => a + b, 0) / conf.length : null })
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

export const PESAN_ERROR_MIC: Record<string, string> = {
  'not-allowed': 'Izin mikrofon ditolak. Kamu tetap bisa menjawab dengan mengetik.',
  'service-not-allowed': 'Pengenalan suara tidak diizinkan di browser ini. Gunakan mode ketik.',
  'audio-capture': 'Mikrofon tidak terdeteksi. Kamu tetap bisa menjawab dengan mengetik.',
  network: 'Pengenalan suara butuh koneksi internet. Gunakan mode ketik saat offline.',
}
