// Tipe response BE (Incarrier-Be-IDNFEST). Sumber: src/modules/identity/service.ts & services/routing-state.ts

export type LangkahRouting = 'onboarding' | 'dashboard'

export type Routing = {
  onboarding_done: boolean
  has_interview_target: boolean
  has_interview_session: boolean
  next_step: LangkahRouting
}

export type Profil = {
  user_id: string
  user_category: KategoriPengguna | null
  experience_level: TingkatPengalaman | null
  education_context: string | null
  major: string | null
  work_experience: string | null
  organization_experience: string | null
  project_experience: string | null
  highlighted_skills: string[]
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

// =====================================================================
// LEGACY: route BE berikut sudah di-unmount (404) sejak restrukturisasi v2:
// /assessments/riasec/*, /personalization/*, /careers*, /skill-profile, /roadmap*.
// Tipe dipertahankan hanya agar halaman lama (dinonaktifkan) tetap bisa di-compile.
// =====================================================================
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
  license_note: string | null; terms_url: string | null; is_free: boolean; skill_id?: string | null; career_id?: string | null
  last_checked_at: string; source: string; source_version: string | null
  user_state: { is_bookmarked: boolean; is_completed: boolean; progress_percent: number; completed_at: string | null }
}

// =====================================================================
// AKTIF (BE v2: AI-Powered Interview Preparation)
// =====================================================================

// ---------- Interview targets (modules/interview-targets) ----------
export type JenisInterview = 'general' | 'hr' | 'behavioral' | 'technical' | 'case_study' | 'mixed'
export type TargetWawancara = {
  id: string; user_id: string; target_role: string; company_name: string | null; job_description: string | null
  experience_level: TingkatPengalaman; interview_language: string; interview_type: JenisInterview
  additional_context: string | null; is_default: boolean; created_at: string; updated_at: string
}
export type InputTarget = {
  target_role: string; company_name?: string | null; job_description?: string | null; experience_level: TingkatPengalaman
  interview_language: string; interview_type: JenisInterview; additional_context?: string | null; is_default?: boolean
}
export type RingkasTarget = Pick<TargetWawancara, 'id' | 'target_role' | 'company_name' | 'experience_level' | 'interview_language' | 'interview_type' | 'is_default'>

// ---------- Interview ----------
export type DimensiStar = 'SITUATION' | 'TASK' | 'ACTION' | 'RESULT' | 'RELEVANCE' | 'COMMUNICATION_CLARITY'
export type StatusBukti = 'EVIDENCE_FOUND' | 'NOT_MENTIONED' | 'AMBIGUOUS' | 'NOT_APPLICABLE'
export type HasilDimensi = { level: number | null; weight: number; max_score: number; evidence_count: number; evidence_status: StatusBukti }
export type KutipanBukti = { quote: string; dimension: DimensiStar; rationale: string | null; confidence: number | null; start_offset: number; end_offset: number }
export type Evaluasi = {
  id: string; attempt_id?: string; turn_id?: string; evaluation_number: number
  status: 'SUFFICIENT' | 'INSUFFICIENT_EVIDENCE'; overall_score: number | null
  dimension_results: Partial<Record<DimensiStar, HasilDimensi>>; evidence_quotes: KutipanBukti[]; rejected_evidence_count?: number
  missing_aspects: string[]; strengths?: string[]; weaknesses?: string[]; improvement_tips: string[]; improved_example: string | null
  feedback?: { summary: string | null; evaluation_limits?: string | null; fallback_used?: boolean; error_code?: string } | null
  star_analysis?: Record<string, unknown> | null
  sufficiency_reasons: string[]; evaluator_source: string; extraction_status?: string; evaluation_version?: string | null
  rubric_version: string | null; model_manifest_version: string | null; prompt_version?: string | null; transcript_version?: number; created_at: string
}
export type StatusAttempt = 'draft' | 'evaluating' | 'evaluated' | 'evaluation_failed'
export type AttemptWawancara = {
  id: string; turn_id?: string; session_id?: string; attempt_number: number; status: StatusAttempt
  transcript_text: string; transcript_version: number; transcript_source: 'voice' | 'text'; transcript_edited: boolean
  stt_confidence: number | null; last_error_code?: string | null; submitted_at?: string | null; evaluated_at?: string | null; created_at?: string; evaluations?: Evaluasi[]
}
export type JenisPertanyaan = 'introduction' | 'motivation' | 'experience' | 'problem_solving' | 'collaboration' | 'communication' | 'ethics_safety' | 'situational'
export type LevelPertanyaan = 'entry' | 'junior' | 'intermediate' | 'senior'
export type StatusGiliran = 'pending' | 'evaluating' | 'evaluated' | 'failed'
export type GiliranWawancara = {
  id: string; turn_order: number; speaker?: 'interviewer' | 'candidate' | 'system'; is_follow_up?: boolean; parent_turn_id?: string | null
  question_id: string | null; question_version: string | null; question_text: string; probes: string[]
  competency_tags: string[]; question_type: JenisPertanyaan | string; level: LevelPertanyaan | string; integration_metadata?: Record<string, unknown>
  error_code?: string | null; status: StatusGiliran; created_at?: string; completed_at?: string | null; attempts?: AttemptWawancara[]
}
export type ModeWawancara = 'adaptive' | 'legacy_batch'
export type StatusSesi = 'created' | 'in_progress' | 'paused' | 'completed' | 'cancelled' | 'failed'
export type SesiWawancara = {
  id: string; interview_target_id: string | null; target_role: string; company_name: string | null; job_description: string | null
  experience_level: TingkatPengalaman | string; locale: string; interview_language: string; interview_type: JenisInterview; additional_context: string | null
  modality: 'voice' | 'text'; total_questions: number; interview_mode?: ModeWawancara; rubric_version: string | null; model_manifest_version: string | null; status: StatusSesi
  started_at: string | null; paused_at: string | null; completed_at: string | null; cancelled_at: string | null
  failed_at: string | null; failure_reason: string | null; created_at: string; updated_at: string
}
/** Status generasi pertanyaan pada response POST /interview/sessions (201). */
export type StatusGenerasiPertanyaanBuat = 'populated' | 'pending' | 'pending_adaptive'
/** Status generasi pertanyaan pada response POST /interview/sessions/:id/start. */
export type StatusGenerasiPertanyaanMulai = 'populated' | 'pending_ai' | 'pending_adaptive'
export type DetailSesi = {
  session: SesiWawancara
  turns: GiliranWawancara[]
  voice_contract?: { auto_open_mic: boolean; store_raw_audio: boolean }
}
export type SesiBaru = {
  session: SesiWawancara
  turns: GiliranWawancara[]
  interview_mode?: ModeWawancara
  question_generation_status?: StatusGenerasiPertanyaanBuat
  idempotent_replay?: boolean
  voice_contract?: { auto_open_mic: boolean; store_raw_audio: boolean; text_fallback_supported: boolean }
}
export type MulaiSesi = {
  session: SesiWawancara
  turns: GiliranWawancara[]
  interview_mode?: ModeWawancara
  question_generation_status: StatusGenerasiPertanyaanMulai
  auto_open_mic: boolean
}
export type HasilPertanyaanBerikutnya = {
  completed: boolean
  reason: 'MAX_QUESTIONS_REACHED' | null
  turn: GiliranWawancara | null
  question_count: number
  max_questions: number
  remaining_questions: number
  idempotent_replay?: boolean
}
export type SesiAktif = { session: SesiWawancara | null; turns: GiliranWawancara[] }
export type HasilSubmit = { evaluation: Evaluasi; idempotent_replay?: boolean }
export type HasilRetry = { evaluation: Evaluasi; retried: boolean; idempotent_replay?: boolean }
export type StatusEvaluasiAttempt = { attempt_id: string; attempt_status: StatusAttempt; last_error_code: string | null; evaluation_count: number; latest_evaluation: Evaluasi | null; evaluations: Evaluasi[] }

// ---------- Reports ----------
export type StatusLaporan = 'pending' | 'processing' | 'completed' | 'failed'
export type RingkasAttemptRapor = {
  attempt_id: string; attempt_number: number; status: string; transcript_source: string; transcript_edited: boolean; transcript_version: number
  submitted_at: string | null; evaluation_count: number; latest_evaluation: Evaluasi | null
}
export type Rapor = {
  report_id: string | null
  session: Pick<SesiWawancara, 'id' | 'interview_target_id' | 'target_role' | 'company_name' | 'interview_type' | 'experience_level' | 'locale' | 'modality' | 'total_questions' | 'status' | 'rubric_version' | 'model_manifest_version' | 'started_at' | 'completed_at'>
  summary: {
    evaluation_status: StatusLaporan; status: 'SUFFICIENT' | 'INSUFFICIENT_EVIDENCE' | string; overall_score: number | null
    sufficient_turns: number; evaluated_turns: number; total_turns: number
    dimension_scores: Partial<Record<DimensiStar, number | null>>
    strengths: string[]; weaknesses: string[]; improvement_suggestions: string[]; summary_text: string | null
    star_analysis: Record<string, unknown> | null; evaluation_version: string | null; weak_turn_ids: string[]
  }
  turns: { turn_id: string; turn_order: number; speaker?: string; is_follow_up?: boolean; parent_turn_id?: string | null; question_version: string | null; question_text: string; question_type: string; status: string; retry_count: number; latest_attempt: RingkasAttemptRapor | null; attempt_history: RingkasAttemptRapor[] }[]
  evaluation_limits: string
}
export type RingkasLaporan = {
  report_id: string | null; session_id: string; target_role: string; company_name: string | null; interview_type: JenisInterview; modality: string
  session_status: StatusSesi; evaluation_status: StatusLaporan; overall_score: number | null; evaluation_version: string | null
  generated_at: string | null; created_at: string; completed_at: string | null
}
export type HasilEvaluasiSesi = { report_id: string | null; session_id: string; status: StatusLaporan; overall_score: number | null; generated_at: string | null }

// ---------- Learning (units, lessons, resources) ----------
export type ProgresPengguna = { is_completed: boolean; progress_percent: number; completed_at: string | null }
export type UnitBelajar = {
  id: string; slug: string; title: string; description: string | null; category: string; level: string; locale: string
  order_index: number; estimated_minutes: number | null; total_lessons?: number; completed_lessons?: number; progress_percent?: number
}
export type RingkasLesson = { id: string; unit_id: string; slug: string; title: string; summary: string | null; order_index: number; estimated_minutes: number | null; user_progress: ProgresPengguna }
export type DetailUnit = { unit: UnitBelajar; lessons: RingkasLesson[]; total_lessons: number }
export type DetailLesson = { lesson: Omit<RingkasLesson, 'user_progress'> & { content_markdown: string }; user_progress: ProgresPengguna }
export type ProgresBelajar = { lessons: { total_available: number; completed: number; in_progress: number }; resources: { total_available: number; bookmarked: number; completed: number } }

// ---------- Dashboard & progress (modules/progress) ----------
export type RiwayatSesi = {
  session_id: string; interview_target_id: string | null; target_role: string; company_name: string | null; interview_type: JenisInterview
  modality: string; total_questions: number; status: StatusSesi; overall_score: number | null; rubric_version: string | null; created_at: string; completed_at: string | null
}
export type StreakPribadi = { current_streak_days: number; active_days_total: number; recent_activity_days: { date: string; activity_count: number }[] }
export type Dashboard = {
  routing: Routing
  profile_summary: { user_category: KategoriPengguna | null; experience_level: TingkatPengalaman | null; target_role: string | null; preferred_locale: string }
  interview_targets: RingkasTarget[]
  interview_stats: { total_sessions: number; completed_sessions: number; in_progress_sessions: number; total_evaluations: number; total_reports: number; average_score: number | null }
  score_trend: { session_id: string; date: string; overall_score: number | null; target_role: string }[]
  interview_history: RiwayatSesi[]
  recent_sessions: RiwayatSesi[]
  learning_stats: { available_units: number; available_lessons: number; lessons_completed: number; lessons_in_progress: number; resources_bookmarked: number; resources_completed: number }
  private_streak: StreakPribadi
  is_empty_state: boolean
}
export type Progres = Dashboard

// ---------- Settings & privacy ----------
export type Pengaturan = {
  locale: string; subtitle_enabled: boolean; voice_rate: number; voice_volume: number; input_method: 'voice' | 'text'
  font_size: 'small' | 'medium' | 'large' | 'xlarge'; contrast_mode: 'normal' | 'high'; reduced_motion: boolean; updated_at: string | null
}
export type InfoPrivasi = {
  product: string
  data_storage_policy: { raw_audio_stored: boolean; raw_video_stored: boolean; transcripts_redacted_in_logs: boolean; cross_account_access: boolean }
  controls: Record<string, string>
  backup_retention_note: string
}
