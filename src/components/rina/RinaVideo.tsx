import { useEffect, useRef } from 'react'
import videoBicara from '../../assets/rina/rina-speaking.mp4'
import posterIdle from '../../assets/rina/rina-idle.jpg'
import videoIdle from '../../assets/rina/rina-idle.mp4'

/**
 * Video Rina di ruang wawancara: klip bicara hanya tampil selama suara Rina benar-benar
 * terdengar, selain itu klip idle. Kedua klip ditumpuk agar pergantian tidak berkedip.
 */
export function RinaVideo({
  bicara,
  statusText,
  berpikir = false,
  className = '',
}: {
  bicara: boolean
  statusText: string
  berpikir?: boolean
  className?: string
}) {
  const idleRef = useRef<HTMLVideoElement>(null)
  const bicaraRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const aktif = bicara ? bicaraRef.current : idleRef.current
    const lain = bicara ? idleRef.current : bicaraRef.current
    lain?.pause()
    if (!aktif || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return
    if (bicara) aktif.currentTime = 0
    void aktif.play()?.catch(() => {
      /* autoplay diblokir: poster/frame terakhir tetap tampil */
    })
  }, [bicara])

  const kelasVideo = 'absolute inset-0 h-full w-full object-cover object-[50%_5%]'

  return (
    <div
      data-rina-video={bicara ? 'bicara' : 'idle'}
      className={`relative min-h-0 min-w-0 overflow-hidden rounded-[16px] border border-white/15 bg-black/40 ${className}`}
    >
      <div role="img" aria-label={`Rina, pewawancara AI — ${statusText}`} className="absolute inset-0">
        <video ref={idleRef} src={videoIdle} poster={posterIdle} muted loop playsInline preload="auto" className={kelasVideo} />
        <video
          ref={bicaraRef}
          src={videoBicara}
          muted
          loop
          playsInline
          preload="auto"
          className={`${kelasVideo} transition-opacity duration-150 ${bicara ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/65 px-3 py-1.5 text-[0.75rem] text-text-inverse">
        <span className="shrink-0 font-semibold">Rina · AI</span>
        {berpikir && <span className="rina-thinking-bar h-1.5 w-8 shrink-0 rounded-full bg-accent" aria-hidden="true" />}
        <span className="min-w-0 truncate text-text-inverse-muted" aria-live="polite">
          {statusText}
        </span>
      </div>
    </div>
  )
}
