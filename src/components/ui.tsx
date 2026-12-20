import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { sfx } from '../lib/efek'

const VARIAN = {
  primary: 'btn-primary',
  accent: 'btn-accent',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
} as const

type Varian = keyof typeof VARIAN

export function Tombol({
  varian = 'primary',
  besar = false,
  penuh = false,
  className = '',
  onClick,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { varian?: Varian; besar?: boolean; penuh?: boolean }) {
  return (
    <button
      {...rest}
      onClick={(e) => {
        sfx.klik()
        onClick?.(e)
      }}
      className={`btn ${VARIAN[varian]} ${besar ? 'min-h-[52px] px-6 text-[15px]' : 'px-4'} ${penuh ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

export function Ikon({ src, ukuran = 28, className = '', alt = '' }: { src: string; ukuran?: number; className?: string; alt?: string }) {
  return <img src={src} alt={alt} width={ukuran} height={ukuran} className={`inline-block shrink-0 object-contain ${className}`} draggable={false} />
}

export function BarProgres({ nilai, warna = 'bg-accent', tinggi = 'h-2', className = '', label }: { nilai: number; warna?: string; tinggi?: string; className?: string; label?: string }) {
  const p = Math.max(0, Math.min(100, nilai))
  return (
    <div className={`${tinggi} w-full overflow-hidden rounded-full bg-secondary ${className}`} role="progressbar" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`h-full rounded-full ${warna} transition-[width] duration-300 ease-[cubic-bezier(0.2,0,0,1)]`} style={{ width: `${p}%` }} />
    </div>
  )
}

/** Status badge netral, tidak menghakimi. */
export function Status({ jenis = 'netral', children }: { jenis?: 'sukses' | 'peringatan' | 'netral' | 'error'; children: ReactNode }) {
  const c = {
    sukses: 'bg-sukses-bg text-sukses',
    peringatan: 'bg-peringatan-bg text-peringatan',
    netral: 'bg-netral-bg text-netral',
    error: 'bg-error-bg text-error',
  }[jenis]
  return <span className={`pill ${c}`}>{children}</span>
}

export function IkonKunci({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

export function IkonCentang({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
