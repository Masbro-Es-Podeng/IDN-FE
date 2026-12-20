/* SFX sintetis (WebAudio), jadi tidak butuh file suara. Ganti dengan file audio nanti. */
let ctx: AudioContext | null = null

function nada(frek: number[], durasi = 0.09, tipe: OscillatorType = 'square', vol = 0.06) {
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
}
