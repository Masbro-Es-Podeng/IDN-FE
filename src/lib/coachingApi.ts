import { api } from './api'

export type CoachingSummaryStyle = 'brief' | 'detailed' | 'bullet_points'

export interface CoachingMistakeItem {
  code: string
  dimension: string
  severity: 'high' | 'medium' | 'low'
  title: string
  explanation: string
  evidence_excerpt: string | null
  correction_instruction: string
  before_after_template: string
}

export interface CoachingArtifact<TPayload = Record<string, unknown>> {
  id: string
  artifact_type: 'review' | 'summary' | 'instructor'
  artifact_role: 'derived_coaching'
  canonical_score_authority: false
  variant_key: string
  session_id: string
  report_id: string | null
  turn_id: string | null
  attempt_id: string | null
  locale: string
  status: 'completed' | 'failed'
  source: string | null
  payload: TPayload | null
  provenance: {
    model: string | null
    prompt_version: string | null
    rubric_version: string | null
    extractor_version: string | null
    ai_request_id: string | null
  }
  error_code: string | null
  created_at: string
  updated_at: string
}

export interface CoachingReviewPayload {
  verdict: 'READY' | 'NEEDS_IMPROVEMENT' | 'INSUFFICIENT_EVIDENCE'
  dimension_reviews: Array<{
    dimension: string
    score_0_to_4: number | null
    score_0_to_100: number | null
    status: string
    rating_label: string
    verified_quotes: string[]
    comment: string
  }>
  strengths: string[]
  improvement_areas: string[]
  detected_mistakes: CoachingMistakeItem[]
  actionable_checklist: string[]
  review_narrative: string
  limitations: string[]
}

export interface CoachingSummaryPayload {
  style: CoachingSummaryStyle
  executive_summary: string
  key_points: string[]
  verified_highlights: string[]
  top_gaps: string[]
  next_focus: string
}

export interface CoachingInstructorPayload {
  overall_status: string
  mistakes: CoachingMistakeItem[]
  mistake_count_by_severity: Record<string, number>
  instructor_guidance: string
  step_by_step_fix: string[]
  practice_drill: string
  answer_structure_template: string
}

export interface SessionCoachingCollection {
  session_id: string
  canonical_score_authority: false
  review: CoachingArtifact<CoachingReviewPayload> | null
  summaries: Array<CoachingArtifact<CoachingSummaryPayload>>
  instructors: Array<CoachingArtifact<CoachingInstructorPayload>>
}

export interface ProgressTrackingResponse {
  status: 'empty' | 'insufficient_data' | 'incompatible_history' | 'ready' | 'partial'
  target_id: string | null
  learning_progress_separate: true
  compatibility: {
    comparable: boolean
    scored_count: number
    target_count: number
    rubric_versions: string[]
    locales: string[]
    reasons: string[]
    reason: string | null
  }
  official_metrics: {
    total_sessions_considered: number
    completed_sessions: number
    valid_scored_sessions: number
    insufficient_or_unscored_completed_sessions: number
    average_score: number | null
    latest_score: number | null
  }
  ai_tracking: {
    trend: 'improving' | 'stable' | 'declining' | 'insufficient_data'
    readiness_level: string
    strongest_dimensions: string[]
    weakest_dimensions: string[]
    recommended_focus_dimensions: string[]
    dimension_progress: Array<{
      dimension: string
      attempts: number
      average_score: number
      latest_score: number
      delta: number | null
      mastery_level: string
      trend: string
    }>
    recurring_mistakes: Array<{
      code: string
      occurrences: number
      percentage_of_records: number
      status: string
    }>
    insights: string[]
  } | null
  ai_tracking_error: {
    code: string
    message: string
    retryable: boolean
  } | null
}

/** Seluruh panggilan coaching & tracking melalui BE; FE tidak pernah memanggil AI langsung. */
export const coachingApi = {
  listForSession(sessionId: string) {
    return api.get<SessionCoachingCollection>(`/api/v1/interview/sessions/${sessionId}/coaching`)
  },
  requestReview(sessionId: string, forceRefresh = false) {
    return api.post<{
      artifact: CoachingArtifact<CoachingReviewPayload>
      cached: boolean
      canonical_score_unchanged: true
    }>(`/api/v1/interview/sessions/${sessionId}/coaching/review`, {
      force_refresh: forceRefresh,
    })
  },
  requestSummary(sessionId: string, style: CoachingSummaryStyle, forceRefresh = false) {
    return api.post<{
      artifact: CoachingArtifact<CoachingSummaryPayload>
      cached: boolean
      canonical_score_unchanged: true
    }>(`/api/v1/interview/sessions/${sessionId}/coaching/summary`, {
      style,
      force_refresh: forceRefresh,
    })
  },
  requestInstructor(
    sessionId: string,
    body: { turn_id: string; user_question?: string | null; force_refresh?: boolean },
  ) {
    return api.post<{
      artifact: CoachingArtifact<CoachingInstructorPayload>
      cached: boolean
      canonical_score_unchanged: true
    }>(`/api/v1/interview/sessions/${sessionId}/coaching/instructor`, body)
  },
  tracking(targetId?: string | null) {
    const qs = targetId ? `?target_id=${encodeURIComponent(targetId)}` : ''
    return api.get<ProgressTrackingResponse>(`/api/v1/progress/tracking${qs}`)
  },
}
