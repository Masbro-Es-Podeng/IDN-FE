import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bicara, hentikanBicara, mulaiRekam } from '../src/lib/suara'

describe('suara.ts — server TTS & STT dengan fallback', () => {
  const originalFetch = globalThis.fetch
  const originalAudio = globalThis.Audio
  const originalCreateObjectURL = URL.createObjectURL
  const originalRevokeObjectURL = URL.revokeObjectURL
  const originalSpeechSynthesis = (window as unknown as { speechSynthesis?: unknown }).speechSynthesis
  const originalUtterance = (window as unknown as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance
  const originalMediaRecorder = (window as unknown as { MediaRecorder?: unknown }).MediaRecorder
  const originalMediaDevices = navigator.mediaDevices

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-audio')
    URL.revokeObjectURL = vi.fn()
  })

  afterEach(() => {
    hentikanBicara()
    globalThis.fetch = originalFetch
    globalThis.Audio = originalAudio
    URL.createObjectURL = originalCreateObjectURL
    URL.revokeObjectURL = originalRevokeObjectURL
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: originalSpeechSynthesis })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: originalUtterance })
    Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: originalMediaRecorder })
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: originalMediaDevices })
    vi.restoreAllMocks()
  })

  it('memutar audio MP3 dari /api/v1/speech/tts dan membersihkan URL setelah selesai', async () => {
    const mockPlay = vi.fn(function (this: { onended?: () => void }) {
      queueMicrotask(() => this.onended?.())
      return Promise.resolve()
    })
    class MockAudio {
      volume = 1
      src = ''
      onended: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor(src: string) {
        this.src = src
      }
      play = mockPlay
      pause = vi.fn()
    }
    globalThis.Audio = MockAudio as unknown as typeof Audio

    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(new Blob(['fake-mp3'], { type: 'audio/mpeg' }), {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      }),
    )
    globalThis.fetch = fetchSpy as unknown as typeof fetch

    await bicara('Halo Rina', { lang: 'id-ID', rate: 1.1, volume: 0.8 })

    expect(fetchSpy).toHaveBeenCalledOnce()
    expect(fetchSpy.mock.calls[0][0]).toBe('/api/v1/speech/tts')
    expect(mockPlay).toHaveBeenCalledOnce()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-audio')
  })

  it('jatuh ke speechSynthesis browser saat server TTS mengembalikan 503', async () => {
    const speakSpy = vi.fn((u: { onend?: () => void }) => {
      queueMicrotask(() => u.onend?.())
    })
    const cancelSpy = vi.fn()
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakSpy,
        cancel: cancelSpy,
        getVoices: () => [],
      },
    })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        text: string
        lang = ''
        rate = 1
        volume = 1
        onend: (() => void) | null = null
        onerror: (() => void) | null = null
        constructor(t: string) {
          this.text = t
        }
      },
    })

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 'AI_SERVICE_UNREACHABLE' } }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }),
    ) as unknown as typeof fetch

    await bicara('Fallback suara', { lang: 'en-US' })
    expect(speakSpy).toHaveBeenCalledOnce()
  })

  it('mode server merekam audio via MediaRecorder, mengirim FormData ke /api/v1/speech/stt, dan memanggil onSelesai', async () => {
    const trackStop = vi.fn()
    const mockStream = { getTracks: () => [{ stop: trackStop }] }
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue(mockStream),
      },
    })

    let recorderInstance: MockMediaRecorder | null = null
    class MockMediaRecorder {
      static isTypeSupported = () => true
      state: 'inactive' | 'recording' = 'inactive'
      mimeType = 'audio/webm'
      ondataavailable: ((e: { data: Blob }) => void) | null = null
      onstop: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor() {
        recorderInstance = this
      }
      start() {
        this.state = 'recording'
      }
      stop() {
        this.state = 'inactive'
        this.ondataavailable?.({ data: new Blob(['audio-data'], { type: 'audio/webm' }) })
        this.onstop?.()
      }
    }
    Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: MockMediaRecorder })

    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            transcript: 'Jawaban hasil Whisper',
            locale: 'id-ID',
            provider: 'groq',
            model: 'whisper-large-v3-turbo',
            confidence: 0.91,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    globalThis.fetch = fetchSpy as unknown as typeof fetch

    const processingStates: boolean[] = []
    const hasilPromise = new Promise<{ teks: string; confidence: number | null }>((resolve, reject) => {
      const p = mulaiRekam({
        lang: 'id-ID',
        mode: 'server',
        onTeks: () => {},
        onMemproses: (s) => processingStates.push(s),
        onSelesai: resolve,
        onError: (kode) => reject(new Error(kode)),
      })
      expect(p).not.toBeNull()
      setTimeout(() => {
        expect(recorderInstance).not.toBeNull()
        p?.hentikan()
      }, 10)
    })

    const hasil = await hasilPromise
    expect(hasil).toEqual({ teks: 'Jawaban hasil Whisper', confidence: 0.91 })
    expect(processingStates).toEqual([true, false])
    expect(trackStop).toHaveBeenCalledOnce()
    expect(fetchSpy.mock.calls[0][0]).toBe('/api/v1/speech/stt')
  })
})
