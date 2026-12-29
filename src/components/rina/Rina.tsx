/**
 * Rina character & scene components.
 * Per docs/design/ASSET_MANIFEST.md and docs/design/CHARACTER_BIBLE_RINA.md:
 * - Rina is the sole character of INKARIER (AI Interviewer & coach).
 * - Until team-produced original artwork is added to the repo, render honest
 *   labeled placeholders (`PLACEHOLDER R-01`, `PLACEHOLDER S-01`, etc.) with exact
 *   final aspect ratios. Never substitute AI-generated or generic stock art.
 * - RinaStage receives state as a prop derived from real session/request state;
 *   it never calls APIs or invents fake timers.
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

export type SceneAssetId = 'S-01' | 'S-02' | 'S-03' | 'S-04' | 'S-05'

interface RinaStateMeta {
  assetId: RinaAssetId
  defaultStatus: string
  poseNote: string
}

const RINA_STATE_META: Record<RinaState, RinaStateMeta> = {
  idle: {
    assetId: 'R-01',
    defaultStatus: 'Siap saat kamu siap',
    poseNote: 'Netral, tangan rileks',
  },
  listening: {
    assetId: 'R-02',
    defaultStatus: 'Aku membaca jawabanmu setelah kamu kirim',
    poseNote: 'Fokus, sedikit condong',
  },
  thinking: {
    assetId: 'R-03',
    defaultStatus: 'Rina sedang menyiapkan respons',
    poseNote: 'Mata ke catatan',
  },
  speaking: {
    assetId: 'R-04',
    defaultStatus: 'Rina menyampaikan pertanyaan',
    poseNote: 'Satu tangan menjelaskan',
  },
  encouraging: {
    assetId: 'R-05',
    defaultStatus: 'Umpan balik berbasis bukti siap dibaca',
    poseNote: 'Senyum hangat suportif',
  },
  connection_error: {
    assetId: 'R-06',
    defaultStatus: 'Koneksi bermasalah',
    poseNote: 'Menunjuk ke pesan status',
  },
  greeting: {
    assetId: 'R-07',
    defaultStatus: 'Halo, aku Rina',
    poseNote: 'Sapaan awal',
  },
  celebrating: {
    assetId: 'R-08',
    defaultStatus: 'Milestone tercapai',
    poseNote: 'Dua tangan terbuka',
  },
}

const SCENE_META: Record<SceneAssetId, { label: string; ratioClass: string }> = {
  'S-01': {
    label: 'Adegan Hero Rina di meja latihan',
    ratioClass: 'aspect-[4/5] md:aspect-[4/3]',
  },
  'S-02': {
    label: 'Rina menunjuk peta tujuan karier',
    ratioClass: 'aspect-square',
  },
  'S-03': {
    label: 'Rina menyiapkan catatan simulasi',
    ratioClass: 'aspect-[4/3]',
  },
  'S-04': {
    label: 'Rina meninjau catatan laporan',
    ratioClass: 'aspect-square',
  },
  'S-05': {
    label: 'Rina di awal jalur belajar personal',
    ratioClass: 'aspect-square md:aspect-[16/9]',
  },
}

/**
 * Compact Rina Avatar placeholder (R-09, 40–64px) for headers, auth card, onboarding mobile.
 */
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
    <div
      role="img"
      aria-label="Rina, AI Interviewer INKARIER (placeholder R-09)"
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 flex-col items-center justify-center rounded-full border font-mono text-[10px] font-bold leading-none select-none ${
        inverse
          ? 'border-white/25 bg-white/10 text-text-inverse'
          : 'border-border-control/40 bg-surface-sunken text-text'
      } ${className}`}
    >
      {/* Signature coral hairclip indicator per Character Bible */}
      <span
        aria-hidden="true"
        className="absolute top-1.5 right-1.5 h-1.5 w-3 rounded-full bg-accent"
      />
      <span>R-09</span>
    </div>
  )
}

/**
 * Rina Stage / Companion frame — renders labeled placeholder `PLACEHOLDER R-01..R-08`
 * with consistent framing so artwork drop-in requires changing only this component.
 */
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
      className={`relative flex flex-col justify-between overflow-hidden transition-opacity duration-[var(--motion-base)] ease-out ${
        isStage
          ? 'rounded-[16px] border border-white/15 bg-white/[0.06] text-text-inverse'
          : 'rounded-[12px] border border-border bg-surface-sunken text-text'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5">
        <span className="inline-flex items-center gap-2 text-[0.8125rem] font-semibold">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full bg-accent"
          />
          <span>Rina · AI</span>
        </span>
        <span
          className={`font-mono text-[0.75rem] ${
            isStage ? 'text-text-inverse-muted' : 'text-text-muted'
          }`}
        >
          {meta.assetId} · {state}
        </span>
      </div>

      {/* Artwork slot: focal point locked to upper-middle so head/eyes never crop */}
      <div
        role="img"
        aria-label={`Rina (${state}) — ${text}`}
        className="flex flex-1 flex-col items-center justify-center px-4 py-6 text-center"
      >
        <div
          className={`flex flex-col items-center justify-center rounded-[12px] border border-dashed px-5 py-4 ${
            isStage
              ? 'border-white/25 bg-white/[0.04]'
              : 'border-border-control/50 bg-surface'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.8125rem] font-bold tracking-wide">
            <span className="h-2 w-4 rounded-full bg-accent" aria-hidden="true" />
            PLACEHOLDER {meta.assetId}
          </span>
          <span
            className={`mt-1 text-[0.75rem] ${
              isStage ? 'text-text-inverse-muted' : 'text-text-muted'
            }`}
          >
            {meta.poseNote}
          </span>
        </div>

        {state === 'thinking' && (
          <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
            <span className="rina-thinking-bar h-1.5 w-16 rounded-full bg-accent" />
          </div>
        )}
      </div>

      <div
        className={`border-t px-4 py-2.5 text-[0.8125rem] ${
          isStage
            ? 'border-white/10 bg-black/20 text-text-inverse-muted'
            : 'border-border bg-surface/75 text-text-muted'
        }`}
      >
        <p className="truncate font-medium" aria-live="polite">
          {text}
        </p>
        {caption && <p className="mt-0.5 text-[0.75rem] opacity-80">{caption}</p>}
      </div>
    </div>
  )
}

/**
 * Editorial scene placeholder (S-01 .. S-05) matching ASSET_MANIFEST.md ratios.
 */
export function ScenePlaceholder({
  id,
  note,
  className = '',
}: {
  id: SceneAssetId
  note?: string
  className?: string
}) {
  const meta = SCENE_META[id]
  return (
    <div
      role="img"
      aria-label={`${meta.label} (placeholder ${id})`}
      data-asset-id={id}
      className={`flex w-full flex-col items-center justify-center rounded-[24px] border border-border bg-surface-sunken p-6 text-center ${meta.ratioClass} ${className}`}
    >
      <div className="flex flex-col items-center gap-2 rounded-[12px] border border-dashed border-border-control/50 bg-surface px-5 py-4">
        <span className="inline-flex items-center gap-2 font-mono text-[0.8125rem] font-bold text-text">
          <span className="h-2 w-4 rounded-full bg-accent" aria-hidden="true" />
          PLACEHOLDER {id}
        </span>
        <span className="type-caption max-w-[28ch] text-text-muted">
          {note ?? meta.label}
        </span>
      </div>
    </div>
  )
}
