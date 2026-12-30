import { useState } from 'react'
import avatar from '../../assets/rina/ilustrasi/rina-avatar.svg'
import celebrating from '../../assets/rina/ilustrasi/rina-celebrating.svg'
import connectionError from '../../assets/rina/ilustrasi/rina-connection-error.svg'
import encouraging from '../../assets/rina/ilustrasi/rina-encouraging.svg'
import greeting from '../../assets/rina/ilustrasi/rina-greeting.svg'
import idle from '../../assets/rina/ilustrasi/rina-idle.svg'
import listening from '../../assets/rina/ilustrasi/rina-listening.svg'
import speaking from '../../assets/rina/ilustrasi/rina-speaking.svg'
import thinking from '../../assets/rina/ilustrasi/rina-thinking.svg'
import adeganHero from '../../assets/rina/ilustrasi/adegan-hero.svg'
import adeganHeroTangan from '../../assets/rina/ilustrasi/adegan-hero-tangan.svg'
import adeganJalur from '../../assets/rina/ilustrasi/adegan-jalur.svg'
import adeganPersiapan from '../../assets/rina/ilustrasi/adegan-persiapan.svg'
import adeganTarget from '../../assets/rina/ilustrasi/adegan-target.svg'

/**
 * Karakter Rina dan adegan pendukungnya, gaya sketsa tinta dengan warna datar.
 * Ciri Rina mengikuti video ruang wawancara: rambut cokelat panjang, blazer navy, papan nama.
 * RinaStage menerima state dari sesi/request nyata; komponen ini tidak memanggil API.
 */

export type RinaState =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'encouraging'
  | 'celebrating'
  | 'connection_error'

export type RinaAssetId =
  | 'R-01'
  | 'R-02'
  | 'R-03'
  | 'R-04'
  | 'R-05'
  | 'R-06'
  | 'R-07'
  | 'R-08'
  | 'R-09'

export type SceneAssetId = 'S-01' | 'S-02' | 'S-03' | 'S-05'

interface RinaStateMeta {
  assetId: RinaAssetId
  defaultStatus: string
}

const RINA_STATE_META: Record<RinaState, RinaStateMeta> = {
  idle: {
    assetId: 'R-01',
    defaultStatus: 'Siap saat kamu siap',
  },
  listening: {
    assetId: 'R-02',
    defaultStatus: 'Aku membaca jawabanmu setelah kamu kirim',
  },
  thinking: {
    assetId: 'R-03',
    defaultStatus: 'Rina sedang menyiapkan respons',
  },
  speaking: {
    assetId: 'R-04',
    defaultStatus: 'Rina menyampaikan pertanyaan',
  },
  encouraging: {
    assetId: 'R-05',
    defaultStatus: 'Umpan balik berbasis bukti siap dibaca',
  },
  connection_error: {
    assetId: 'R-06',
    defaultStatus: 'Koneksi bermasalah',
  },
  greeting: {
    assetId: 'R-07',
    defaultStatus: 'Halo, aku Rina',
  },
  celebrating: {
    assetId: 'R-08',
    defaultStatus: 'Milestone tercapai',
  },
}

const GAMBAR_STATE: Record<RinaState, string> = {
  idle,
  greeting,
  listening,
  thinking,
  speaking,
  encouraging,
  celebrating,
  connection_error: connectionError,
}

const ADEGAN: Record<SceneAssetId, { src: string; alt: string; lebar: number; tinggi: number }> = {
  'S-01': { src: adeganHero, alt: 'Rina menyapa dari balik meja wawancara', lebar: 1200, tinggi: 900 },
  'S-02': { src: adeganTarget, alt: 'Papan berisi peta menuju target karier', lebar: 800, tinggi: 800 },
  'S-03': { src: adeganPersiapan, alt: 'Rina memegang catatan persiapan wawancara', lebar: 800, tinggi: 600 },
  'S-05': { src: adeganJalur, alt: 'Rina menunjukkan jalur belajar bertahap', lebar: 1200, tinggi: 675 },
}

/** Rina mengintip dari balik tepi panel. Hanya hiasan, jadi disembunyikan dari pembaca layar. */
export function RinaIntip({ state, className = '' }: { state: RinaState; className?: string }) {
  return (
    <span aria-hidden="true" className={className}>
      <img src={GAMBAR_STATE[state]} alt="" width={760} height={600} loading="lazy" decoding="async" draggable={false} />
    </span>
  )
}

export function RinaAvatar({
  size = 48,
  inverse = false,
  className = '',
}: {
  size?: 40 | 48 | 56 | 64
  inverse?: boolean
  className?: string
}) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 overflow-hidden rounded-full bg-tone-mint ring-2 ${
        inverse ? 'ring-white/25' : 'ring-surface'
      } ${className}`}
    >
      <img
        src={avatar}
        alt="Rina, AI Interviewer InCarrier"
        width={size}
        height={size}
        className="h-full w-full object-cover"
        draggable={false}
      />
    </span>
  )
}

/** Panggung Rina: ilustrasi mengikuti state, teks status tetap terbaca di bawahnya. */
export function RinaStage({
  state,
  variant = 'stage',
  statusText,
  caption,
  className = '',
}: {
  state: RinaState
  variant?: 'stage' | 'companion'
  statusText?: string
  caption?: string
  className?: string
}) {
  const meta = RINA_STATE_META[state]
  const isStage = variant === 'stage'
  const text = statusText ?? meta.defaultStatus

  return (
    <div
      data-rina-state={state}
      data-asset-id={meta.assetId}
      className={`relative flex flex-col overflow-hidden rounded-[20px] ${
        isStage ? 'bg-white/[0.08] text-text-inverse' : 'bg-surface-sunken text-text'
      } ${className}`}
    >
      <div className="relative min-h-[200px] flex-1 bg-tone-mint">
        <img
          key={state}
          src={GAMBAR_STATE[state]}
          alt={`Rina (${text})`}
          width={760}
          height={600}
          className="ganti-isi absolute inset-x-0 bottom-0 h-full max-h-full w-full object-contain object-bottom pt-4"
          draggable={false}
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-[0.8125rem] font-semibold text-text">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
          Rina · AI
        </span>
      </div>

      <div
        className={`px-4 py-3 text-[0.8125rem] ${isStage ? 'text-text-inverse' : 'text-text'}`}
      >
        <div className="flex items-center gap-2">
          {state === 'thinking' && (
            <span className="rina-thinking-bar h-1.5 w-8 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          )}
          <p className="min-w-0 font-semibold" aria-live="polite">
            {text}
          </p>
        </div>
        {caption && (
          <p className={`mt-0.5 text-[0.75rem] ${isStage ? 'text-text-inverse-muted' : 'text-text-muted'}`}>
            {caption}
          </p>
        )}
      </div>
    </div>
  )
}

/** Adegan ilustrasi (S-01, S-02, S-03, S-05). Hero (S-01) tidak di-lazy karena kandidat LCP. */
export function RinaScene({ id, className = '' }: { id: SceneAssetId; className?: string }) {
  const { src, alt, lebar, tinggi } = ADEGAN[id]
  const [siap, setSiap] = useState(false)

  if (id === 'S-01') {
    return (
      <div className={`relative ${className}`}>
        <img
          src={src}
          alt={alt}
          width={lebar}
          height={tinggi}
          data-asset-id={id}
          fetchPriority="high"
          className="h-auto w-full"
          draggable={false}
        />
        {/* Tangan dipisah dari gambar utama agar bisa melambai satu kali. */}
        <img
          src={adeganHeroTangan}
          alt=""
          width={lebar}
          height={tinggi}
          className="tangan-rina pointer-events-none absolute inset-0 h-full w-full"
          draggable={false}
        />
      </div>
    )
  }

  // Lazy: ruang gambar sudah dipesan (rasio tetap), lalu gambar memudar masuk setelah termuat.
  return (
    <div className={`rounded-[24px] ${siap ? '' : 'kerangka bg-surface-sunken'} ${className}`}>
      <img
        src={src}
        alt={alt}
        width={lebar}
        height={tinggi}
        data-asset-id={id}
        loading="lazy"
        decoding="async"
        onLoad={() => setSiap(true)}
        onError={() => setSiap(true)}
        className={`h-auto w-full transition-opacity duration-[var(--motion-slow)] ${siap ? 'opacity-100' : 'opacity-0'}`}
        draggable={false}
      />
    </div>
  )
}
