import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../lib/api'
import { requestRealtimeCue, type RealtimeProvisionalCue } from '../lib/realtimeApi'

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
      className="rounded-xl border border-garis bg-secondary/50 p-3 text-[13px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold">Live Feedback</span>
          <span className="pill text-[11px]">Sementara · bukan skor resmi</span>
        </div>
        <button
          type="button"
          onClick={() => setEnabled((prev) => !prev)}
          className="text-[12px] font-semibold text-muted hover:underline"
        >
          {enabled ? 'Nonaktifkan' : 'Aktifkan'}
        </button>
      </div>

      {!enabled && (
        <p className="mt-1.5 text-[12px] text-muted">
          Umpan balik sementara dijeda. Wawancara normal tetap berjalan.
        </p>
      )}

      {enabled && state === 'idle' && (
        <p className="mt-1.5 text-[12px] text-muted">
          Tulis minimal 8 kata untuk menerima petunjuk struktur sementara saat berlatih.
        </p>
      )}

      {enabled && state === 'connecting' && (
        <p className="mt-1.5 text-[12px] text-muted" role="status">
          Memeriksa struktur jawaban sementara…
        </p>
      )}

      {enabled && state === 'unavailable' && (
        <p className="mt-1.5 text-[12px] text-muted" role="status">
          {errorMsg ?? 'Umpan balik sementara tidak tersedia saat ini. Jawabanmu tetap aman dan bisa dikirim seperti biasa.'}
        </p>
      )}

      {enabled && state === 'active' && cue && (
        <div className="mt-2 space-y-1.5">
          <p className="text-[12px] text-muted">
            {cue.delivery_metrics.word_count} kata · Cakupan STAR sementara {Math.round(cue.delivery_metrics.star_coverage_ratio * 100)}%
            {cue.delivery_metrics.filler_word_count > 0
              ? ` · ${cue.delivery_metrics.filler_word_count} kata pengisi`
              : ''}
          </p>
          {cue.suggested_probe && (
            <p className="rounded-lg bg-surface px-2.5 py-1.5 text-[12px]">
              <strong>Saran lanjutan ({cue.suggested_probe.dimension}):</strong> {cue.suggested_probe.prompt}
            </p>
          )}
          {cue.live_mistakes.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-4 text-[12px]">
              {cue.live_mistakes.slice(0, 2).map((m) => (
                <li key={`${m.code}-${m.dimension}`}>
                  <strong>{m.title}:</strong> {m.correction_instruction}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[11px] text-muted">{cue.disclaimer}</p>
        </div>
      )}
    </aside>
  )
}
