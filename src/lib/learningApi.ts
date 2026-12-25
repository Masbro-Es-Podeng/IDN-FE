import { api, buatIdempotencyKey } from './api'

export type TestItemType = 'multiple_choice' | 'error_spotting' | 'star_scenario'
export type ModulePriority = 'high' | 'medium' | 'low'
export type ModuleStatus = 'not_started' | 'in_progress' | 'passed'

export type LearningPathTestOption = {
  option_id: string
  text: string
}

export type LearningPathTestItem = {
  item_id: string
  test_type: TestItemType
  target_dimension: string
  difficulty: 'entry' | 'junior' | 'intermediate' | 'senior'
  prompt: string
  context_excerpt: string | null
  options: LearningPathTestOption[]
  points: number
}

export type LearningPathModule = {
  module_id: string
  order: number
  title: string
  target_dimension: string
  priority: ModulePriority
  objective: string
  estimated_minutes: number
  pass_threshold_score: number
  practice_tips: string[]
  test_items: LearningPathTestItem[]
  status: ModuleStatus
  attempt_count: number
  best_score_percentage: number | null
  latest_score_percentage: number | null
  latest_passed: boolean | null
  last_attempted_at: string | null
}

export type LearningPathProgress = {
  total_modules: number
  passed_modules: number
  completed_modules: number
  total_attempts: number
  progress_percent: number
}

export type LearningPathEvidenceSummary = {
  actual_evaluated_answers: number | null
  completed_sessions: number | null
  weak_dimensions: string[]
  recurring_mistakes: string[]
}

export type PersonalizedLearningPath = {
  id: string
  target_id?: string
  ai_path_id: string
  status: 'active' | 'superseded'
  source_session_id: string | null
  source_report_id: string | null
  target_role: string
  experience_level: string
  locale: string
  summary: string
  focus_dimensions: string[]
  estimated_total_minutes: number
  source: string
  evidence_summary?: LearningPathEvidenceSummary
  model_manifest_version: string | null
  rubric_version: string | null
  prompt_version: string | null
  progress: LearningPathProgress
  modules: LearningPathModule[]
  created_at: string
  updated_at: string
}

export type LearningPathEligibility = {
  min_evaluated_answers: number
  actual_evaluated_answers: number
  completed_sessions: number
  target_id?: string | null
  latest_session_id: string | null
  latest_report_id: string | null
  target_role: string | null
  reason: string | null
}

export type LearningPathStats = {
  has_active_path: boolean
  eligible_for_learning_path: boolean
  total_modules: number
  passed_modules: number
  total_attempts: number
  progress_percent: number
}

export type LearningContinueInfo = {
  path_id: string
  module_id: string
  module_title: string
  target_dimension: string
  priority: ModulePriority
  status: ModuleStatus
}

export type RecentLearningActivity = {
  attempt_id: string
  path_id: string
  module_id: string
  module_title: string
  score_percentage: number
  passed: boolean
  created_at: string
}

export type LearningPathOverview = {
  status?: 'needs_interview_data' | 'eligible' | 'ready'
  eligible: boolean
  eligibility: LearningPathEligibility
  path: PersonalizedLearningPath | null
  stats: LearningPathStats
}

export type GradedTestItemResult = {
  item_id: string
  test_type: TestItemType
  target_dimension: string
  earned_points: number
  max_points: number
  is_correct: boolean | null
  status: 'CORRECT' | 'INCORRECT' | 'SCORED' | 'INSUFFICIENT_EVIDENCE' | 'UNANSWERED'
  feedback: string
  verified_quotes: string[]
  mistakes: Array<Record<string, unknown>>
}

export type LearningPathGradeResult = {
  request_id?: string | null
  path_id: string
  module_id: string
  earned_points: number
  max_points: number
  score_percentage: number
  passed: boolean
  pass_threshold_score: number
  item_results: GradedTestItemResult[]
  weak_dimensions_remaining: string[]
  detected_mistakes: Array<Record<string, unknown>>
  next_recommendation: string
}

export type LearningModuleAttemptHistory = {
  id: string
  attempt_number: number
  earned_points: number
  max_points: number
  score_percentage: number
  passed: boolean
  result: LearningPathGradeResult
  created_at: string
}

export type LearningModuleDetail = {
  path_id: string
  target_role: string
  locale: string
  module: LearningPathModule
  attempts: LearningModuleAttemptHistory[]
}

export type ModuleTestSubmissionItem = {
  item_id: string
  selected_option_id?: string | null
  answer_text?: string | null
  time_spent_seconds?: number | null
}

export type SubmitModuleAttemptResponse = {
  attempt_id: string
  attempt_number: number
  result: LearningPathGradeResult
  idempotent_replay: boolean
}

export type LearningHistory = {
  paths: Array<{
    id: string
    status: string
    target_role: string
    experience_level: string
    locale: string
    summary: string
    focus_dimensions: string[]
    module_count: number
    created_at: string
  }>
  recent_attempts: Array<{
    attempt_id: string
    path_id: string
    module_id: string
    module_title: string
    attempt_number: number
    score_percentage: number
    passed: boolean
    created_at: string
  }>
}

export const LABEL_PRIORITAS_MODUL: Record<ModulePriority, string> = {
  high: 'Prioritas tinggi',
  medium: 'Prioritas sedang',
  low: 'Penguatan',
}

export const LABEL_STATUS_MODUL: Record<ModuleStatus, string> = {
  not_started: 'Belum mulai',
  in_progress: 'Sedang dipelajari',
  passed: 'Lulus',
}

export const LABEL_TIPE_SOAL: Record<TestItemType, string> = {
  multiple_choice: 'Pilihan ganda',
  error_spotting: 'Temukan kelemahan',
  star_scenario: 'Skenario STAR',
}

export const LABEL_STATUS_ITEM_HASIL: Record<GradedTestItemResult['status'], string> = {
  CORRECT: 'Benar',
  INCORRECT: 'Kurang tepat',
  SCORED: 'Dinilai',
  INSUFFICIENT_EVIDENCE: 'Bukti belum cukup',
  UNANSWERED: 'Belum dijawab',
}

export function urlLearningPath(opts: { targetId?: string | null; sessionId?: string | null } = {}): string {
  const params = new URLSearchParams()
  if (opts.targetId) params.set('target_id', opts.targetId)
  if (opts.sessionId) params.set('session_id', opts.sessionId)
  const qs = params.toString()
  return qs ? `/belajar?${qs}` : '/belajar'
}

export function urlModulBelajar(
  moduleId: string,
  opts: { targetId?: string | null; pathId?: string | null } = {},
): string {
  const params = new URLSearchParams()
  if (opts.targetId) params.set('target_id', opts.targetId)
  if (opts.pathId) params.set('path_id', opts.pathId)
  const qs = params.toString()
  const base = `/belajar/modul/${encodeURIComponent(moduleId)}`
  return qs ? `${base}?${qs}` : base
}

export const learningApi = {
  path: (targetId?: string | null) =>
    api.get<LearningPathOverview>('/api/v1/learning/path', {
      query: targetId ? { target_id: targetId } : undefined,
    }),

  generatePath: (
    input: {
      target_id?: string
      session_id?: string
      max_modules?: number
      questions_per_module?: number
    } = {},
  ) =>
    api.post<{ path: PersonalizedLearningPath; idempotent_replay: boolean }>(
      '/api/v1/learning/path/generate',
      input,
      { idempotencyKey: buatIdempotencyKey('lp-gen') },
    ),

  moduleDetail: (
    moduleId: string,
    opts: { targetId?: string | null; pathId?: string | null } = {},
  ) =>
    api.get<LearningModuleDetail>(`/api/v1/learning/path/modules/${encodeURIComponent(moduleId)}`, {
      query: {
        target_id: opts.targetId ?? undefined,
        path_id: opts.pathId ?? undefined,
      },
    }),

  submitModuleAttempt: (
    moduleId: string,
    submissions: ModuleTestSubmissionItem[],
    opts: { targetId?: string | null; pathId?: string | null; idempotencyKey?: string } = {},
  ) =>
    api.post<SubmitModuleAttemptResponse>(
      `/api/v1/learning/path/modules/${encodeURIComponent(moduleId)}/attempts`,
      { submissions },
      {
        idempotencyKey: opts.idempotencyKey ?? buatIdempotencyKey('lp-att'),
        query: {
          target_id: opts.targetId ?? undefined,
          path_id: opts.pathId ?? undefined,
        },
      },
    ),

  history: () => api.get<LearningHistory>('/api/v1/learning/history'),
}
