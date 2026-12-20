import { api, buatIdempotencyKey } from './api'

/* ------------------------------------------------------------------ */
/* Tipe data dari BE (content package milik BE, tanpa kurikulum di FE) */
/* ------------------------------------------------------------------ */

export type ActivityType =
  | 'choose_best'
  | 'spot_mistake'
  | 'build_answer'
  | 'compare_answers'
  | 'what_would_you_say'
  | 'scenario_challenge'
  | 'independent_practice'
  | 'reflection'

export type ContentBlock =
  | { type: 'paragraph' | 'heading'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'callout'; tone: 'info' | 'tip' | 'warning'; title: string; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'quote'; text: string; source?: string }

export type WorkedExample = {
  situation: string
  answer: string
  verdict: 'kuat' | 'lemah' | 'bisa-diperbaiki'
  analysis: string
}

export type CommonMistake = { mistake: string; impact: string; fix: string }
export type Concept = { title: string; body: string }
export type RubricCriterion = { criterion: string; guidance: string }

type ActivityBase = {
  key: string
  instruction: string
  scenario?: string
  question?: string
  required: boolean
  is_objective: boolean
  max_score: number | null
}

export type ChoiceOption = { id: string; text: string }

export type LearningActivity = ActivityBase &
  (
    | {
        type: 'choose_best' | 'spot_mistake' | 'what_would_you_say' | 'scenario_challenge'
        options: ChoiceOption[]
      }
    | { type: 'build_answer'; parts: ChoiceOption[] }
    | { type: 'compare_answers'; criteria: string[]; answers: ChoiceOption[] }
    | {
        type: 'independent_practice'
        guide: string[]
        rubric: RubricCriterion[]
        min_chars: number
      }
    | {
        type: 'reflection'
        min_chars: number
        questions: { key: string; text: string }[]
      }
  )

export type LessonContent = {
  key: string
  world_key: string
  order: number
  version: number
  title: string
  summary: string
  estimated_minutes: number
  objectives: string[]
  materi: ContentBlock[]
  concepts: Concept[]
  examples: WorkedExample[]
  common_mistakes: CommonMistake[]
  activities: LearningActivity[]
  activity_count: number
  objective_activity_count: number
  summary_points: string[]
  application: { challenge: string; reflection: string }
}

export type WorldMeta = {
  key: string
  order: number
  title: string
  subtitle: string
  description: string
  objective: string
  estimated_minutes: number
  accent: string
  icon: string
  stage: string
}

export type LessonStatus = 'locked' | 'available' | 'in_progress' | 'completed'
export type WorldStatus = 'locked' | 'available' | 'in_progress' | 'completed'

export type LessonState = {
  key: string
  world_key: string
  order: number
  title: string
  summary: string
  estimated_minutes: number
  activity_count: number
  unlocked: boolean
  completed: boolean
  in_progress: boolean
  status: LessonStatus
  active_run_id: string | null
  active_run_number: number | null
  latest_completed_run_id: string | null
  completed_at: string | null
  last_activity_at: string | null
  runs_count: number
  content_updated: boolean
  requires_lesson_key: string | null
}

export type WorldSummary = WorldMeta & {
  total_lessons: number
  completed_lessons: number
  progress_percent: number
  unlocked: boolean
  status: WorldStatus
  lessons?: LessonState[]
}

export type ContinueInfo = {
  mode: 'resume' | 'start'
  run_id: string | null
  lesson_key: string
  world_key: string
  lesson_title: string
  world_title: string
  completed_activities: number
  total_activities: number
  next_activity_key: string | null
  ready_to_complete: boolean
  updated_at: string | null
}

export type LearningPath = {
  content_version: string
  summary: {
    total_worlds: number
    total_lessons: number
    total_activities: number
    completed_lessons: number
    in_progress_lessons: number
    not_started_lessons: number
    completed_worlds: number
    progress_percent: number
    next_lesson_key: string | null
  }
  continue: ContinueInfo | null
  worlds: WorldSummary[]
}

export type WorldDetail = {
  content_version: string
  world: Omit<WorldSummary, 'lessons'>
  lessons: LessonState[]
}

export type LessonDetail = {
  content_version: string
  world: WorldMeta | null
  lesson: LessonContent
  state: LessonState
}

export type RunStatus = 'in_progress' | 'completed'

export type LessonRun = {
  id: string
  lesson_key: string
  world_key: string
  status: RunStatus
  run_number: number
  content_version: string
  lesson_version: number
  current_content_version: string
  current_lesson_version: number
  content_updated: boolean
  last_activity_key: string | null
  is_repeat: boolean
  started_at: string
  completed_at: string | null
  created_at: string
  updated_at: string
}

export type ScoreSummary = {
  earned: number
  max: number
  percent: number | null
  scored_activities: number
  unscored_activities: number
}

export type ResultOption = {
  id: string
  text: string
  selected: boolean
  is_correct?: boolean
  is_best?: boolean
  score?: number
  feedback?: string
  consequence?: string
}

export type CompareResultAnswer = {
  id: string
  text: string
  analysis?: string
  selected: boolean
  is_better?: boolean
}

export type ReflectionResultAnswer = {
  question_key: string
  question: string
  answer: string
}

export type BuildResultPart = {
  id: string
  text: string
  submitted_position: number
  correct_position: number
  position_correct: boolean
}

export type AttemptResult = {
  activity_key: string
  activity_type: ActivityType
  scored: boolean
  is_correct: boolean | null
  score: number | null
  max_score: number | null
  grading?: string
  note?: string
  explanation?: string
  scoring_rule?: string
  selected_option_id?: string
  correct_option_id?: string
  selected_option_ids?: string[]
  correct_option_ids?: string[]
  submitted_order?: string[]
  correct_order?: string[]
  better_option_id?: string
  criteria?: string[]
  options?: ResultOption[]
  answers?: CompareResultAnswer[] | ReflectionResultAnswer[]
  parts?: BuildResultPart[]
  submitted_text?: string
  rubric?: RubricCriterion[]
  model_answer?: string
  unavailable_details?: boolean
}

export type AttemptView = {
  id: string
  activity_key: string
  activity_type: ActivityType
  attempt_number: number
  response: Record<string, unknown>
  is_correct: boolean | null
  score: number | null
  max_score: number | null
  created_at: string
  result: AttemptResult
}

export type ActivityState = {
  activity_key: string
  activity_type: ActivityType
  attempt_count: number
  latest_attempt: AttemptView | null
}

export type RunProgress = {
  completed_activities: number
  total_activities: number
  ready_to_complete: boolean
  next_activity_key: string | null
}

export type RunDetail = {
  run: LessonRun
  world: WorldMeta | null
  lesson: LessonContent
  activity_states: ActivityState[]
  legacy_activity_states: ActivityState[]
  progress: RunProgress
  score: ScoreSummary
}

export type SubmitOutcome = {
  replay: boolean
  attempt: AttemptView
  run: LessonRun
  progress: RunProgress
  score: ScoreSummary
}

export type RunResult = {
  lesson_key: string
  world_key: string
  lesson_title: string
  world_title: string
  run: LessonRun
  run_id: string
  run_number: number
  status: RunStatus
  completed_at: string | null
  content_version: string
  lesson_version: number
  current_content_version: string
  current_lesson_version: number
  content_updated: boolean
  next_lesson_key: string | null
  next_lesson_title: string | null
  next_world_key: string | null
  is_last_lesson: boolean
  score: ScoreSummary
  score_note: string
  activity_summary: {
    total: number
    attempted: number
    objective_total: number
    objective_attempted: number
    subjective_total: number
    subjective_attempted: number
  }
  activities: Array<{
    activity_key: string
    activity_type: ActivityType
    instruction: string | null
    is_objective: boolean
    attempt_count: number
    latest_attempt: AttemptView | null
  }>
}

export type HistoryItem = {
  run_id: string
  lesson_key: string
  world_key: string
  lesson_title: string
  world_title: string
  run_number: number
  status: RunStatus
  content_version: string
  lesson_version: number
  content_updated: boolean
  started_at: string
  completed_at: string | null
  created_at: string
  updated_at: string
  attempt_count: number
  completed_activities: number
  total_activities: number
  score: ScoreSummary
}

export type LearningHistory = {
  content_version: string
  total: number
  runs: HistoryItem[]
}

export type RecentLearningActivity = {
  run_id: string
  lesson_key: string
  lesson_title: string
  world_key: string
  world_title: string
  activity_key: string
  activity_type: ActivityType
  activity_instruction: string | null
  attempt_number: number
  run_number: number
  is_correct: boolean | null
  score: number | null
  max_score: number | null
  created_at: string
}

export type StartRunOutcome = { run: LessonRun; resumed: boolean }

/* ------------------------------------------------------------------ */
/* Label tampilan                                                      */
/* ------------------------------------------------------------------ */

export const LABEL_AKTIVITAS: Record<ActivityType, string> = {
  choose_best: 'Pilih jawaban terbaik',
  spot_mistake: 'Tandai kesalahan',
  build_answer: 'Susun jawaban',
  compare_answers: 'Bandingkan jawaban',
  what_would_you_say: 'Apa yang kamu katakan',
  scenario_challenge: 'Tantangan skenario',
  independent_practice: 'Latihan mandiri',
  reflection: 'Refleksi',
}

export const LABEL_STATUS_LESSON: Record<LessonStatus, string> = {
  locked: 'Terkunci',
  available: 'Belum dimulai',
  in_progress: 'Sedang berjalan',
  completed: 'Selesai',
}

export const LABEL_STATUS_DUNIA: Record<WorldStatus, string> = {
  locked: 'Terkunci',
  available: 'Belum dimulai',
  in_progress: 'Sedang berjalan',
  completed: 'Selesai',
}

/** Kunci ikon yang dikenal aset FE; jatuh ke ikon materi bila tidak dikenal. */
export function ikonDunia(icon: string): string {
  const dikenal = new Set(['materi', 'bendera', 'kamera', 'rapor', 'piala', 'info', 'mic', 'notifikasi', 'bagikan', 'mulai'])
  return `/assets/${dikenal.has(icon) ? icon : 'materi'}.svg`
}

export function urlLesson(worldKey: string, lessonKey: string, runId?: string | null): string {
  const dasar = `/belajar/${encodeURIComponent(worldKey)}/${encodeURIComponent(lessonKey)}`
  return runId ? `${dasar}?run_id=${encodeURIComponent(runId)}` : dasar
}

export function urlHasil(worldKey: string, lessonKey: string, runId?: string | null): string {
  const dasar = `/belajar/${encodeURIComponent(worldKey)}/${encodeURIComponent(lessonKey)}/hasil`
  return runId ? `${dasar}?run_id=${encodeURIComponent(runId)}` : dasar
}

/* ------------------------------------------------------------------ */
/* Pemanggilan API                                                     */
/* ------------------------------------------------------------------ */

export const learningApi = {
  path: () => api.get<LearningPath>('/api/v1/learning/path'),
  world: (worldKey: string) =>
    api.get<WorldDetail>(`/api/v1/learning/worlds/${encodeURIComponent(worldKey)}`),
  lesson: (lessonKey: string) =>
    api.get<LessonDetail>(`/api/v1/learning/lessons/${encodeURIComponent(lessonKey)}`),
  startRun: (lessonKey: string) =>
    api.post<StartRunOutcome>(`/api/v1/learning/lessons/${encodeURIComponent(lessonKey)}/runs`, {}),
  run: (runId: string) => api.get<RunDetail>(`/api/v1/learning/runs/${encodeURIComponent(runId)}`),
  submitActivity: (
    runId: string,
    activityKey: string,
    response: Record<string, unknown>,
    idempotencyKey: string = buatIdempotencyKey('learn'),
  ) =>
    api.post<SubmitOutcome>(
      `/api/v1/learning/runs/${encodeURIComponent(runId)}/activities/${encodeURIComponent(activityKey)}/submit`,
      { response },
      { idempotencyKey },
    ),
  completeRun: (runId: string) =>
    api.post<{ already_completed: boolean; run: LessonRun; result: RunResult }>(
      `/api/v1/learning/runs/${encodeURIComponent(runId)}/complete`,
      {},
    ),
  runResult: (runId: string) =>
    api.get<RunResult>(`/api/v1/learning/runs/${encodeURIComponent(runId)}/result`),
  lessonResult: (lessonKey: string, runId?: string | null) =>
    api.get<RunResult>(`/api/v1/learning/lessons/${encodeURIComponent(lessonKey)}/result`, {
      query: runId ? { run_id: runId } : undefined,
    }),
  history: () => api.get<LearningHistory>('/api/v1/learning/history'),
  continue: () =>
    api.get<{ content_version: string; continue: ContinueInfo | null }>('/api/v1/learning/continue'),
}
