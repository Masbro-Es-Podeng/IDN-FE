import { api } from './api'

export interface RealtimeProvisionalCue {
  provisional: true
  official_score_authority: false
  label: 'provisional_live_feedback'
  session_id: string
  turn_id: string
  sequence_number: number | null
  locale: string
  assessment_status: 'SCORED' | 'INSUFFICIENT_EVIDENCE' | 'INVALID' | 'STREAMING_PARTIAL'
  delivery_metrics: {
    word_count: number
    pacing_status: 'too_slow' | 'optimal' | 'too_fast' | 'not_measured'
    filler_word_count: number
    filler_ratio_percent: number
    star_coverage_ratio: number
  }
  live_mistakes: Array<{
    code: string
    dimension: string
    severity: 'high' | 'medium' | 'low'
    title: string
    correction_instruction: string
  }>
  suggested_probe: {
    dimension: string
    prompt: string
  } | null
  disclaimer: string
}

/**
 * Sends a bounded provisional cue request strictly through BE (never direct to AI).
 * Supports AbortSignal so stale/cancelled requests abort immediately.
 */
export function requestRealtimeCue(
  sessionId: string,
  turnId: string,
  body: {
    transcript: string
    sequence_number: number
    telemetry?: {
      source_modality: 'voice' | 'text'
      transcript_edited?: boolean
    }
  },
  signal?: AbortSignal,
) {
  return api.post<RealtimeProvisionalCue>(
    `/api/v1/interview/sessions/${sessionId}/turns/${turnId}/realtime-assessment`,
    body,
    { signal },
  )
}
