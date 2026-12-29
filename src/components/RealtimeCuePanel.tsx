import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../lib/api'
import { requestRealtimeCue, type RealtimeProvisionalCue } from '../lib/realtimeApi'
import { IconInfo } from './ui/Icons'

type RealtimeUiState = 'idle' | 'connecting' | 'active' | 'paused' | 'unavailable'

export function RealtimeCuePanel({
  sessionId,
  turnId,
  transcript,
  active,
  modality,
  debounceMs = 1200,
}: {
  sessionId: string
  turnId: string | null
  transcript: string
  active: boolean
  modality: 'voice' | 'text'
  debounceMs?: number
}) {
  const [enabled, setEnabled] = useState(true)
  const [asyncState, setAsyncState] = useState<'idle' | 'connecting' | 'active' | 'unavailable'>('idle')
  const [cue, setCue] = useState<RealtimeProvisionalCue | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const seqRef = useRef(0)
  const abortRef = useRef<AbortController | null>(null)

  const trimmed = transcript.trim()
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0
  const state: RealtimeUiState = !enabled || !active || !turnId
    ? 'paused'
    : wordCount < 8
      ? 'idle'
      : asyncState

  useEffect(() => {
    abortRef.current?.abort()
    abortRef.current = null

    if (!enabled || !active || !turnId || wordCount < 8) {
      return
    }

    const timer = setTimeout(() => {
      const seq = seqRef.current + 1
      seqRef.current = seq
      const controller = new AbortController()
      abortRef.current = controller
      setAsyncState('connecting')
      setErrorMsg(null)

      requestRealtimeCue(
        sessionId,
        turnId,
        {
          transcript: trimmed.slice(0, 6000),
          sequence_number: seq,
          telemetry: { source_modality: modality, transcript_edited: false },
        },
        controller.signal,
      )
        .then((res) => {
          // Drop stale out-of-order responses
          if (controller.signal.aborted || seq !== seqRef.current) return
          setCue(res)
          setAsyncState('active')
        })
        .catch((err) => {
          if (controller.signal.aborted || seq !== seqRef.current) return
          setAsyncState('unavailable')
          setErrorMsg(
            err instanceof ApiError
              ? err.message
              : 'Umpan balik sementara belum tersedia. Kamu tetap bisa melanjutkan wawancara.',
          )
        })
    }, debounceMs)

    return () => {
      clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [sessionId, turnId, trimmed, wordCount, active, enabled, modality, debounceMs])

  return (
    <aside
      aria-label="Umpan balik langsung sementara"
      className="rounded-[12px] border border-border bg-surface-sunken px-3.5 py-3 text-[0.8125rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <IconInfo size={16} className="text-info" />
          <span className="font-semibold text-text">Live Feedback</span>
          <span className="text-text-muted">Sementara · bukan skor resmi</span>
        </div>
        <button
          type="button"
          onClick={() => setEnabled((prev) => !prev)}
          className="min-h-[32px] rounded-[8px] px-2 font-semibold text-brand hover:bg-brand-subtle"
        >
          {enabled ? 'Nonaktifkan' : 'Aktifkan'}
        </button>
      </div>

      {!enabled && (
        <p className="mt-1.5 text-text-muted">
          Umpan balik sementara dijeda. Wawancara normal tetap berjalan.
        </p>
      )}

      {enabled && state === 'idle' && (
        <p className="mt-1.5 text-text-muted">
          Tulis minimal 8 kata untuk menerima petunjuk struktur sementara saat berlatih.
        </p>
      )}

      {enabled && state === 'connecting' && (
        <p className="mt-1.5 text-text-muted" role="status">
          Memeriksa struktur jawaban sementara…
        </p>
      )}

      {enabled && state === 'unavailable' && (
        <p className="mt-1.5 text-text-muted" role="status">
          {errorMsg ?? 'Umpan balik sementara tidak tersedia saat ini. Jawabanmu tetap aman dan bisa dikirim seperti biasa.'}
        </p>
      )}

      {enabled && state === 'active' && cue && (
        <div className="mt-2 space-y-2">
          <p className="text-text-muted">
            {cue.delivery_metrics.word_count} kata · Cakupan STAR sementara {Math.round(cue.delivery_metrics.star_coverage_ratio * 100)}%
            {cue.delivery_metrics.filler_word_count > 0
              ? ` · ${cue.delivery_metrics.filler_word_count} kata pengisi`
              : ''}
          </p>
          {cue.suggested_probe && (
            <p className="rounded-[8px] border border-border bg-surface px-3 py-2 text-text">
              <strong>Saran lanjutan ({cue.suggested_probe.dimension}):</strong> {cue.suggested_probe.prompt}
            </p>
          )}
          {cue.live_mistakes.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-4 text-text">
              {cue.live_mistakes.slice(0, 2).map((m) => (
                <li key={`${m.code}-${m.dimension}`}>
                  <strong>{m.title}:</strong> {m.correction_instruction}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[0.75rem] text-text-muted">{cue.disclaimer}</p>
        </div>
      )}
    </aside>
  )
}
