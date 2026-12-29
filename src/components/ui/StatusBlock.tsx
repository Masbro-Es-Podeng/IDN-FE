import type { ReactNode } from 'react'
import { IconAlertCircle, IconAlertTriangle, IconCheckCircle, IconClock, IconInfo } from './Icons'

export type BannerTone = 'info' | 'success' | 'warning' | 'error'

const TONE_STYLES: Record<BannerTone, string> = {
  info: 'border-info/30 bg-info-bg text-info',
  success: 'border-success/30 bg-success-bg text-success',
  warning: 'border-warning/35 bg-warning-bg text-warning',
  error: 'border-error/35 bg-error-bg text-error',
}

function ToneIcon({ tone }: { tone: BannerTone }) {
  switch (tone) {
    case 'success':
      return <IconCheckCircle size={20} className="mt-0.5 shrink-0" />
    case 'warning':
      return <IconAlertTriangle size={20} className="mt-0.5 shrink-0" />
    case 'error':
      return <IconAlertCircle size={20} className="mt-0.5 shrink-0" />
    default:
      return <IconInfo size={20} className="mt-0.5 shrink-0" />
  }
}

export function StatusBanner({
  tone = 'info',
  title,
  children,
  action,
  role,
  className = '',
}: {
  tone?: BannerTone
  title?: string
  children: ReactNode
  action?: ReactNode
  role?: 'alert' | 'status'
  className?: string
}) {
  return (
    <div
      role={role ?? (tone === 'error' ? 'alert' : 'status')}
      className={`flex items-start gap-3 rounded-[12px] border px-4 py-3.5 text-[0.9375rem] leading-[1.5] ${TONE_STYLES[tone]} ${className}`}
    >
      <ToneIcon tone={tone} />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="text-text">{children}</div>
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  )
}

export function PageSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-4 py-2" role="status" aria-label="Memuat konten">
      <div className="h-8 w-56 rounded-[8px] bg-surface-sunken" />
      <div className="h-4 w-80 max-w-full rounded-[8px] bg-surface-sunken" />
      <div className="card kerangka space-y-3 p-5">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className={`h-4 rounded-[8px] bg-surface-sunken ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
          />
        ))}
      </div>
    </div>
  )
}

export function PendingBlock({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="card flex items-start gap-3 p-5" role="status" aria-live="polite">
      <IconClock size={20} className="mt-0.5 text-brand" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="type-label text-text">{title}</p>
        <p className="type-caption text-text-muted">{description}</p>
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  )
}
