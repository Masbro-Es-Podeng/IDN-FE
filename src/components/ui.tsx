import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { sfx } from '../lib/efek'
import { IconCheck, IconLock } from './ui/Icons'

const VARIAN = {
  primary: 'btn-primary',
  accent: 'btn-primary',
  secondary: 'btn-secondary',
  tertiary: 'btn-tertiary',
  ghost: 'btn-tertiary',
  destructive: 'btn-destructive',
} as const

export type VarianTombol = keyof typeof VARIAN

export function Tombol({
  varian = 'primary',
  besar = false,
  penuh = false,
  className = '',
  onClick,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  varian?: VarianTombol
  besar?: boolean
  penuh?: boolean
}) {
  return (
    <button
      {...rest}
      onClick={(e) => {
        sfx.klik()
        onClick?.(e)
      }}
      className={`btn ${VARIAN[varian]} ${besar ? 'btn-lg' : ''} ${penuh ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

export function Ikon({
  src,
  ukuran = 24,
  className = '',
  alt = '',
}: {
  src: string
  ukuran?: number
  className?: string
  alt?: string
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={ukuran}
      height={ukuran}
      className={`inline-block shrink-0 object-contain ${className}`}
      draggable={false}
    />
  )
}

export function BarProgres({
  nilai,
  warna = 'bg-brand',
  tinggi = 'h-2',
  className = '',
  label,
}: {
  nilai: number
  warna?: string
  tinggi?: string
  className?: string
  label?: string
}) {
  const p = Math.max(0, Math.min(100, nilai))
  return (
    <div
      className={`${tinggi} w-full overflow-hidden rounded-full bg-surface-sunken ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(p)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={`bar-isi h-full rounded-full ${warna} transition-[width] duration-[var(--motion-base)] ease-out`}
        style={{ width: `${p}%` }}
      />
    </div>
  )
}

/** Semantic status tag — always paired with clear text, never for decorative metadata. */
export function Status({
  jenis = 'netral',
  children,
}: {
  jenis?: 'utama' | 'sukses' | 'peringatan' | 'netral' | 'error' | 'info'
  children: ReactNode
}) {
  const c = {
    utama: 'bg-action-primary text-on-action',
    sukses: 'bg-success-bg text-success',
    peringatan: 'bg-warning-bg text-warning',
    netral: 'bg-surface-sunken text-text-muted',
    error: 'bg-error-bg text-error',
    info: 'bg-info-bg text-info',
  }[jenis]
  return <span className={`status-tag ${c}`}>{children}</span>
}

export function IkonKunci({ className = '' }: { className?: string }) {
  return <IconLock size={20} className={className} />
}

export function IkonCentang({ className = '' }: { className?: string }) {
  return <IconCheck size={20} className={className} />
}
