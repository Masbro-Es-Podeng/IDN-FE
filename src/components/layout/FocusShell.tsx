import type { ReactNode } from 'react'

/**
 * Full-focus shell without global navigation, used for Interview Room (P08)
 * and Learning Module / Assessment (P11) per REDESIGN_ARCHITECTURE.md.
 */
export function FocusShell({
  header,
  footer,
  children,
  className = '',
}: {
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`flex min-h-dvh flex-col bg-background text-text ${className}`}>
      <a href="#focus-main" className="skip-link">
        Langsung ke konten utama
      </a>
      {header}
      <main id="focus-main" className="flex min-w-0 flex-1 flex-col">
        {children}
      </main>
      {footer}
    </div>
  )
}
