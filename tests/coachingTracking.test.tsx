import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Laporan from '../src/pages/latihan/Laporan'
import ProgresPage from '../src/pages/akun/Progres'

describe('T-11 — Derived Coaching & Progress Tracking UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders isolated derived coaching on Laporan without altering canonical report score and handles retryable errors', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      const method = init?.method ?? 'GET'
      // Never call AI service directly from browser
      expect(url).not.toMatch(/\/internal\/(ai\/)?v1\//)

      if (url.endsWith('/api/v1/reports/sess-1')) {
        return new Response(
          JSON.stringify({
            data: {
              report_id: 'rep-1',
              session: {
                id: 'sess-1',
                interview_target_id: 'tgt-1',
                target_role: 'Backend Developer',
                company_name: 'PT Contoh',
                interview_type: 'general',
                experience_level: 'beginner',
                locale: 'id-ID',
                modality: 'text',
                total_questions: 1,
                status: 'completed',
                rubric_version: 'star-v1-id',
                model_manifest_version: 'mock-ai-v1',
                started_at: '2026-12-25T10:00:00Z',
                completed_at: '2026-12-25T10:15:00Z',
              },
              summary: {
                evaluation_status: 'completed',
                status: 'SUFFICIENT',
                overall_score: 84,
                sufficient_turns: 1,
                evaluated_turns: 1,
                total_turns: 1,
                dimension_scores: { SITUATION: 85, TASK: 80, ACTION: 90, RESULT: 80, RELEVANCE: 85, COMMUNICATION_CLARITY: 84 },
                strengths: ['Aksi jelas'],
                weaknesses: [],
                improvement_suggestions: [],
                summary_text: 'Laporan resmi tersimpan.',
                star_analysis: null,
                evaluation_version: 'ai-eval-v2',
                weak_turn_ids: [],
              },
              turns: [
                {
                  turn_id: 'turn-1',
                  turn_order: 1,
                  speaker: 'interviewer',
                  is_follow_up: false,
                  parent_turn_id: null,
                  question_version: 'v1',
                  question_text: 'Ceritakan proyek backend Anda.',
                  question_type: 'experience',
                  status: 'answered',
                  retry_count: 0,
                  latest_attempt: {
                    attempt_id: 'att-1',
                    attempt_number: 1,
                    status: 'evaluated',
                    transcript_source: 'text',
                    transcript_edited: false,
                    transcript_version: 1,
                    submitted_at: '2026-12-25T10:05:00Z',
                    evaluation_count: 1,
                    latest_evaluation: null,
                  },
                  attempt_history: [],
                },
              ],
              evaluation_limits: 'Batas evaluasi.',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      if (url.includes('/api/v1/learning/path')) {
        return new Response(
          JSON.stringify({
            data: {
              eligible: false,
              eligibility: {
                eligible: false,
                min_evaluated_answers: 2,
                actual_evaluated_answers: 1,
                completed_sessions: 1,
                reason: 'Perlu minimal 2 jawaban.',
              },
              path: null,
              active_target: null,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      if (url.endsWith('/api/v1/interview/sessions/sess-1/coaching') && method === 'GET') {
        return new Response(
          JSON.stringify({
            data: {
              session_id: 'sess-1',
              canonical_score_authority: false,
              review: null,
              summaries: [],
              instructors: [],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      if (url.endsWith('/api/v1/interview/sessions/sess-1/coaching/review') && method === 'POST') {
        return new Response(
          JSON.stringify({
            data: {
              cached: false,
              canonical_score_unchanged: true,
              artifact: {
                id: 'art-1',
                artifact_type: 'review',
                artifact_role: 'derived_coaching',
                canonical_score_authority: false,
                variant_key: 'default',
                session_id: 'sess-1',
                report_id: 'rep-1',
                turn_id: null,
                attempt_id: null,
                locale: 'id-ID',
                status: 'completed',
                source: 'llm_validated',
                payload: {
                  verdict: 'NEEDS_IMPROVEMENT',
                  dimension_reviews: [],
                  strengths: ['Konteks jelas'],
                  improvement_areas: ['Perkuat metrik Result'],
                  detected_mistakes: [],
                  actionable_checklist: ['Tambahkan angka dampak nyata'],
                  review_narrative: 'Review coaching tambahan berbasis bukti jawaban.',
                  limitations: ['Bukan skor resmi.'],
                },
                provenance: { model: 'm', prompt_version: 'p', rubric_version: 'r', extractor_version: 'e', ai_request_id: 'x' },
                error_code: null,
                created_at: '2026-12-25T10:20:00Z',
                updated_at: '2026-12-25T10:20:00Z',
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      if (url.endsWith('/api/v1/interview/sessions/sess-1/coaching/instructor') && method === 'POST') {
        return new Response(
          JSON.stringify({
            error: { code: 'AI_COACHING_UNAVAILABLE', message: 'Layanan coaching AI sedang tidak tersedia.' },
          }),
          { status: 503, headers: { 'Content-Type': 'application/json' } },
        )
      }

      return new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }), { status: 404 })
    })
    vi.stubGlobal('fetch', fetchMock)

    render(
      <MemoryRouter initialEntries={['/laporan/sess-1']}>
        <Routes>
          <Route path="/laporan/:id" element={<Laporan />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByText('Backend Developer · PT Contoh')).toBeTruthy()
    expect(screen.getByText('84')).toBeTruthy()
    expect(screen.getByText(/Coaching tambahan · bukan skor resmi/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Minta Review AI' }))
    expect(await screen.findByText(/Review coaching tambahan berbasis bukti jawaban/i)).toBeTruthy()

    // Trigger partial failure on instructor -> error shown, canonical score 84 remains intact
    fireEvent.click(screen.getByRole('button', { name: 'Tanya Instruktur AI' }))
    expect(await screen.findByText(/Layanan coaching AI sedang tidak tersedia/i)).toBeTruthy()
    expect(screen.getByText('84')).toBeTruthy()
  })

  it('shows honest insufficient_data state on Progres tracking and never combines learning score into interview trend', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString()
      expect(url).not.toMatch(/\/internal\/(ai\/)?v1\//)

      if (url.endsWith('/api/v1/progress')) {
        return new Response(
          JSON.stringify({
            data: {
              interview_targets: [{ id: 'tgt-1', target_role: 'Backend Developer', company_name: null }],
              interview_stats: {
                total_sessions: 1,
                completed_sessions: 1,
                in_progress_sessions: 0,
                total_evaluations: 1,
                total_reports: 1,
                average_score: 82,
              },
              score_trend: [{ session_id: 's1', date: '2026-12-25T10:00:00Z', overall_score: 82 }],
              interview_history: [
                {
                  session_id: 's1',
                  target_role: 'Backend Developer',
                  company_name: null,
                  total_questions: 2,
                  status: 'completed',
                  overall_score: 82,
                  created_at: '2026-12-25T10:00:00Z',
                },
              ],
              learning_stats: { has_active_path: true, passed_modules: 1, total_modules: 2 },
              private_streak: { current_streak_days: 1, active_days_total: 1, recent_activity_days: [] },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      if (url.includes('/api/v1/progress/tracking')) {
        return new Response(
          JSON.stringify({
            data: {
              status: 'insufficient_data',
              target_id: null,
              learning_progress_separate: true,
              compatibility: {
                comparable: false,
                scored_count: 1,
                target_count: 1,
                rubric_versions: ['star-v1-id'],
                locales: ['id-ID'],
                reasons: ['Minimal 2 sesi wawancara selesai yang kompatibel diperlukan sebelum tren dapat ditampilkan.'],
                reason: 'Minimal 2 sesi wawancara selesai yang kompatibel diperlukan sebelum tren dapat ditampilkan.',
              },
              official_metrics: {
                total_sessions_considered: 1,
                completed_sessions: 1,
                valid_scored_sessions: 1,
                insufficient_or_unscored_completed_sessions: 0,
                average_score: null,
                latest_score: 82,
              },
              ai_tracking: null,
              ai_tracking_error: null,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      return new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }), { status: 404 })
    })
    vi.stubGlobal('fetch', fetchMock)

    render(
      <MemoryRouter>
        <ProgresPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Analisis Progres Wawancara')).toBeTruthy()
    await waitFor(() => {
      expect(screen.getByText(/Minimal 2 sesi wawancara selesai yang kompatibel diperlukan/i)).toBeTruthy()
    })
    expect(screen.getByText(/terpisah dari skor modul belajar/i)).toBeTruthy()
  })
})
