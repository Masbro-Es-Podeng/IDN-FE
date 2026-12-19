// Tipe response BE (Incarrier-Be-IDNFEST). Sumber: src/modules/identity/service.ts & services/routing-state.ts

export type LangkahRouting = 'onboarding' | 'riasec' | 'preparation' | 'dashboard'

export type Routing = {
  onboarding_done: boolean
  riasec_done: boolean
  preparation_done: boolean
  next_step: LangkahRouting
}

export type Profil = {
  user_id: string
  user_category: string | null
  experience_level: string | null
  education_context: string | null
  field_of_interest: string[]
  target_role: string | null
  career_goals: string | null
  preferred_locale: string
  location: string | null
  onboarding_step: string | null
  onboarding_completed_at: string | null
  preparation_completed_at: string | null
  updated_at: string | null
}

export type Me = {
  id: string
  name: string
  email: string
  roles: string[]
  profile: Profil
  routing: Routing
}

export type KategoriPengguna = 'fresh_graduate' | 'job_seeker' | 'beginner_no_experience' | 'other'
export type TingkatPengalaman = 'none' | 'beginner' | 'intermediate' | 'advanced'

export type JenisConsent = 'microphone' | 'camera' | 'analytics' | 'research' | 'audio_storage'

export type Consent = {
  id: string
  consent_type: JenisConsent
  granted: boolean
  policy_version: string
  source: string
  active: boolean
  granted_at: string
  revoked_at: string | null
  created_at: string
}

export type DaftarConsent = {
  active: Consent[]
  history: Consent[]
  revocable_types: JenisConsent[]
}

// ---------- RIASEC (modules/riasec) ----------
export type DimensiRiasec = 'R' | 'I' | 'A' | 'S' | 'E' | 'C'

export type SkorDimensi = { raw: number; max_raw: number; normalized: number; item_count: number }

export type IndikatorSeri = {
  top_dimensions: DimensiRiasec[]
  tied_top: DimensiRiasec[]
  near_ties: { dimensions: [DimensiRiasec, DimensiRiasec]; difference: number }[]
  proximity_threshold: number
}

export type InstrumenRiasec = {
  version: string
  title: string
  description: string | null
  status: string
  scale: { min: number; max: number }
  expected_item_count: number
  items_per_dimension: number
  source: string | null
  license_note: string | null
  exploratory: true
  disclaimer: string
}

export type ItemRiasec = { id: string; item_order: number; dimension: DimensiRiasec; text: string }

export type HasilRiasec = {
  id: string
  instrument_version: string
  attempt_number: number
  status: string
  exploratory: true
  disclaimer: string
  top_code: string | null
  scores: Record<DimensiRiasec, SkorDimensi> | null
  tie_indicators: IndikatorSeri | null
  started_at: string
  updated_at: string
  submitted_at: string | null
}

export type AttemptRiasec = {
  id: string
  instrument_version: string
  attempt_number: number
  status: 'in_progress' | 'submitted' | string
  answered_count: number
  top_code: string | null
  answers: Record<string, number>
  started_at: string
  updated_at: string
  submitted_at: string | null
}

export type RiasecView = {
  instrument: InstrumenRiasec
  items: ItemRiasec[]
  draft: AttemptRiasec | null
  latest_result: HasilRiasec | null
}

export type DraftRiasec = {
  attempt: AttemptRiasec
  answers: Record<string, number>
  answered_count: number
  total_items: number
  instrument_version: string
  scale: { min: number; max: number }
}

// ---------- Karier (modules/career) ----------
export type RingkasanKarier = {
  id: string
  slug: string
  title: string
  field: string
  description: string | null
  locale: string
  experience_levels: string[]
  salary_note: string | null
  provenance: {
    source: string
    source_url: string | null
    source_version: string | null
    license_note: string | null
    is_official: boolean
    fetched_at: string
    expires_at: string
    freshness: 'fresh' | 'stale'
  }
}

export type RekomendasiKarier = {
  id: string
  rank: number
  relevance_score: number
  reason_codes: string[]
  factors: Record<string, unknown>
  unknowns: string[]
  career: RingkasanKarier
}

export type DaftarRekomendasi = {
  run: { id: string; algorithm_version: string; generated_at: string }
  exploratory: true
  disclaimer: string
  recommendations: RekomendasiKarier[]
}

// ---------- Personalization & Dashboard (modules/personalization) ----------
export type LangkahPersiapan = {
  id: string
  step_key: string
  step_order: number
  status: 'pending' | 'processing' | 'completed' | 'failed' | string
  progress_metadata: Record<string, unknown> | null
  retry_count: number
  error_code: string | null
  started_at: string | null
  completed_at: string | null
}

export type RunPersiapan = {
  id: string
  status: 'pending' | 'processing' | 'completed' | 'failed' | string
  cached: boolean
  error_code: string | null
  started_at: string
  completed_at: string | null
  completed_steps: number
  total_steps: number
  steps: LangkahPersiapan[]
  retried?: boolean
}

export type Dashboard = {
  routing: Routing
  profile_summary: { user_category: string | null; experience_level: string | null; target_role: string | null; preferred_locale: string }
  riasec_summary: { attempt_id: string; instrument_version: string; top_code: string | null; submitted_at: string | null; exploratory: true } | null
  target_careers: { career_id: string; slug: string; title: string; field: string; is_primary: boolean }[]
  recommendations: { id: string; career_slug: string; career_title: string; field: string; rank: number; relevance_score: number; reason_codes: string[]; unknowns: string[] }[]
  skill_summary: { total_tracked: number; todo: number; learning: number; done: number }
  interview_summary: {
    total_sessions: number
    completed_sessions: number
    recent_sessions: { id: string; career_slug: string | null; target_role: string | null; modality: string; total_questions: number; status: string; created_at: string; completed_at: string | null }[]
  }
  private_activity: { active_days_count: number; current_streak_days: number }
  is_empty_state: boolean
}

// ---------- Career detail / compare ----------
export type SkillKarier = {
  id: string; slug: string; name: string; category: string; description: string | null
  is_core: boolean; importance_level: number; expected_level: number; source: string; source_version: string | null
}
export type DetailKarier = RingkasanKarier & {
  tasks: string[]; education_paths: string[]; riasec_tags: Partial<Record<DimensiRiasec, number>>; field_tags: string[]; skills: SkillKarier[]
}
export type DaftarKarier = {
  careers: RingkasanKarier[]; total: number
  providers: { name: string; configured: boolean; status: string; reason: string | null; license_note: string | null }[]
}
export type HasilBanding = {
  compared_careers: (RingkasanKarier & { tasks: string[]; education_paths: string[]; riasec_tags: Partial<Record<DimensiRiasec, number>>; skills: { skill_id: string; slug: string; name: string; category: string; is_core: boolean; importance_level: number }[] })[]
}
export type TargetKarier = { career_id: string; slug: string; title: string; field?: string; is_primary: boolean }

// ---------- Skills & roadmap ----------
export type StatusSkill = 'unknown' | 'todo' | 'learning' | 'done'
export type JenisBukti = 'project' | 'pkl' | 'organization' | 'task' | 'portfolio' | 'other'
export type BuktiSkill = { id: string; skill_id: string; evidence_type: JenisBukti; title: string; description: string; occurred_on: string | null; is_user_declared: boolean; created_at: string }
export type SkillPengguna = {
  skill_id: string; slug: string; name: string; category: string; description: string | null; career_slug: string
  is_core: boolean; importance_level: number; expected_level: number
  status: StatusSkill; self_rating: number | null; is_self_reported: boolean; evidence_note: string | null; evidence_items: BuktiSkill[]
  source: string; source_version: string | null
}
export type ProfilSkill = { target_careers: TargetKarier[]; skills: SkillPengguna[]; note: string }
export type ItemRoadmap = {
  id: string; skill_id: string | null; resource_id: string | null; title: string; description: string | null; item_type: string
  status: 'todo' | 'learning' | 'done'; order_index: number; prerequisite_skill_id: string | null; rationale: string | null; time_estimate_minutes: number | null; updated_at: string
}
export type Roadmap = {
  plan: { id: string; career_id: string; career_slug: string; career_title: string; title: string; status: string; snapshot: Record<string, unknown>; created_at: string; updated_at: string }
  items: ItemRoadmap[]
}

// ---------- Learning hub ----------
export type MateriBelajar = {
  id: string; title: string; provider: string; url: string; external_domain: string; requires_internet: boolean
  format: string; level: string; locale: string; duration_minutes: number | null; description: string | null
  license_note: string | null; terms_url: string | null; is_free: boolean; skill_id: string | null; career_id: string | null
  last_checked_at: string; source: string; source_version: string | null
  user_state: { is_bookmarked: boolean; is_completed: boolean; progress_percent: number; completed_at: string | null }
}

// ---------- Interview ----------
export type DimensiStar = 'SITUATION' | 'TASK' | 'ACTION' | 'RESULT' | 'RELEVANCE' | 'COMMUNICATION_CLARITY'
export type StatusBukti = 'EVIDENCE_FOUND' | 'NOT_MENTIONED' | 'AMBIGUOUS' | 'NOT_APPLICABLE'
export type HasilDimensi = { level: number | null; weight: number; max_score: number; evidence_count: number; evidence_status: StatusBukti }
export type KutipanBukti = { quote: string; dimension: DimensiStar; rationale: string | null; confidence: number | null; start_offset: number; end_offset: number }
export type Evaluasi = {
  id: string; attempt_id: string; turn_id: string; evaluation_number: number
  status: 'SUFFICIENT' | 'INSUFFICIENT_EVIDENCE'; overall_score: number | null
  dimension_results: Partial<Record<DimensiStar, HasilDimensi>>; evidence_quotes: KutipanBukti[]; rejected_evidence_count?: number
  missing_aspects: string[]; improvement_tips: string[]; improved_example: string | null
  feedback?: { summary: string | null; evaluation_limits: string | null }
  sufficiency_reasons: string[]; evaluator_source: string; rubric_version: string; model_manifest_version: string; prompt_version?: string; created_at: string
}
export type AttemptWawancara = {
  id: string; attempt_number: number; status: 'draft' | 'evaluating' | 'evaluated' | 'evaluation_failed'
  transcript_text: string; transcript_version: number; transcript_source: 'voice' | 'text'; transcript_edited: boolean
  stt_confidence: number | null; submitted_at?: string | null; evaluated_at?: string | null; evaluations?: Evaluasi[]
}
export type GiliranWawancara = {
  id: string; turn_order: number; question_id: string; question_version: string; question_text: string; probes: string[]
  competency_tags: string[]; question_type: string; level: string; status: 'pending' | 'evaluating' | 'evaluated'; attempts?: AttemptWawancara[]
}
export type SesiWawancara = {
  id: string; career_slug: string | null; target_role: string; experience_level: string; locale: string; modality: 'voice' | 'text'
  total_questions: number; rubric_version: string; model_manifest_version: string; status: 'created' | 'in_progress' | 'paused' | 'completed'
  started_at?: string | null; paused_at?: string | null; completed_at?: string | null; created_at: string
}
export type DetailSesi = { session: SesiWawancara; turns: GiliranWawancara[]; voice_contract: { auto_open_mic: boolean; store_raw_audio: boolean; text_fallback_supported?: boolean } }

export type RingkasAttemptRapor = {
  attempt_id: string; attempt_number: number; status: string; transcript_source: string; transcript_edited: boolean; transcript_version: number
  submitted_at: string | null; evaluation_count: number; latest_evaluation: Evaluasi | null
}
export type Rapor = {
  session: SesiWawancara
  summary: { status: 'SUFFICIENT' | 'INSUFFICIENT_EVIDENCE' | string; overall_score: number | null; sufficient_turns: number; total_turns: number; dimension_scores: Partial<Record<DimensiStar, number | null>>; weak_turn_ids: string[] }
  turns: { turn_id: string; turn_order: number; question_version: string; question_text: string; question_type: string; status: string; retry_count: number; latest_attempt: RingkasAttemptRapor | null; attempt_history: RingkasAttemptRapor[] }[]
  evaluation_limits: string
}

// ---------- Progress, settings ----------
export type Progres = {
  interview_stats: { total_sessions: number; completed_sessions: number; total_evaluations: number; average_score: number | null }
  score_trend: { session_id?: string; date?: string; created_at?: string; overall_score: number | null }[]
  interview_history: { session_id: string; career_slug: string | null; target_role: string; modality: string; total_questions: number; status: string; overall_score: number | null; rubric_version: string; created_at: string; completed_at: string | null }[]
  private_streak: { current_streak_days: number; active_days_total: number; recent_activity_days: { date: string; activity_count: number }[] }
  skill_stats: { tracked: number; todo: number; learning: number; done: number }
  learning_stats: { bookmarked: number; completed: number }
}
export type Pengaturan = {
  locale: string; subtitle_enabled: boolean; voice_rate: number; voice_volume: number; input_method: 'voice' | 'text'
  font_size: 'small' | 'medium' | 'large' | 'xlarge'; contrast_mode: 'normal' | 'high'; reduced_motion: boolean; updated_at: string | null
}
