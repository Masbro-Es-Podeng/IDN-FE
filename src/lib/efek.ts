import confetti from 'canvas-confetti'
import { useGame } from '../store/useGame'

/* SFX sintetis (WebAudio), jadi tidak butuh file suara. Ganti dengan file audio nanti. */
let ctx: AudioContext | null = null

function nada(frek: number[], durasi = 0.09, tipe: OscillatorType = 'square', vol = 0.06) {
  if (!useGame.getState().suara) return
  try {
    ctx ??= new AudioContext()
    const c = ctx
    frek.forEach((f, i) => {
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = tipe
      o.frequency.value = f
      const t = c.currentTime + i * durasi
      g.gain.setValueAtTime(vol, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + durasi * 1.6)
      o.connect(g).connect(c.destination)
      o.start(t)
      o.stop(t + durasi * 1.7)
    })
  } catch {
    /* audio tidak tersedia */
  }
}

export const sfx = {
  klik: () => nada([660], 0.04, 'triangle', 0.04),
  benar: () => nada([660, 880, 1320], 0.08, 'triangle', 0.08),
  salah: () => nada([330, 262], 0.1, 'triangle', 0.05),
  menang: () => nada([523, 659, 784, 1047, 1319], 0.1, 'triangle', 0.08),
  koin: () => nada([988, 1319], 0.07, 'square', 0.05),
}

const WARNA = ['#db7706', '#1F242D', '#efece6', '#fef3c7']

/** Perayaan singkat, hanya untuk momen penting (unit selesai, lulus simulasi). */
export function rayakan() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  confetti({ particleCount: 60, spread: 70, startVelocity: 32, origin: { y: 0.6 }, colors: WARNA, scalar: 0.9, ticks: 140 })
}
