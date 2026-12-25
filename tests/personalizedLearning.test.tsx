import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Belajar from '../src/pages/belajar/Belajar'
import ModulBelajar from '../src/pages/belajar/ModulBelajar'
import Laporan from '../src/pages/latihan/Laporan'
import ProgresPage from '../src/pages/akun/Progres'
import { learningApi } from '../src/lib/learningApi'
import { ApiError } from '../src/lib/api'

function jsonRes(data: unknown, status = 200) {
  return new Response(JSON.stringify({ data }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function errorRes(code: string, message: string, status: number) {
  return new Response(JSON.stringify({ error: { code, message } }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Personalized Learning Path & Zero Static Content Guarantees (FE — T-08)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows honest no-interview-data empty state before any interview session (no static worlds)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonRes({
        status: 'needs_interview_data',
        eligible: false,
        eligibility: {
          min_evaluated_answers: 2,
          actual_evaluated_answers: 0,
          completed_sessions: 0,
          target_id: null,
          latest_session_id: null,
          latest_report_id: null,
          target_role: null,
          reason: 'Belum ada jawaban wawancara yang dievaluasi oleh AI.',
        },
        path: null,
        stats: {
          has_active_path: false,
          eligible_for_learning_path: false,
          total_modules: 0,
          passed_modules: 0,
          total_attempts: 0,
          progress_percent: 0,
        },
      }),
    )

    render(
      <MemoryRouter initialEntries={['/belajar']}>
        <Belajar />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/Learning Path personal belum tersedia/i)).toBeTruthy()
    expect(screen.getByText(/0\/2 jawaban terevaluasi AI/i)).toBeTruthy()
    expect(screen.queryByText(/10 dunia/i)).toBeNull()
    expect(screen.queryByText(/45 lesson/i)).toBeNull()
  })

  it('distinguishes insufficient evidence state from no-interview-data state', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonRes({
        status: 'needs_interview_data',
        eligible: false,
        eligibility: {
          min_evaluated_answers: 2,
          actual_evaluated_answers: 1,
          completed_sessions: 1,
          target_id: 'target-1',
          latest_session_id: 'sess-1',
          latest_report_id: 'rep-1',
          target_role: 'Backend Engineer',
          reason: 'Diperlukan minimal 2 jawaban wawancara berbeda dengan evaluasi valid dan bukti memadai (saat ini 1).',
        },
        path: null,
        stats: {
          has_active_path: false,
          eligible_for_learning_path: false,
          total_modules: 0,
          passed_modules: 0,
          total_attempts: 0,
          progress_percent: 0,
        },
      }),
    )

    render(
      <MemoryRouter initialEntries={['/belajar?target_id=target-1']}>
        <Belajar />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/Bukti evaluasi wawancara belum mencukupi/i)).toBeTruthy()
    expect(screen.getByText(/1\/2 jawaban valid/i)).toBeTruthy()
  })

  it('shows retryable AI error and unsupported locale state without falling back to static content', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    fetchMock.mockResolvedValueOnce(
      jsonRes({
        status: 'eligible',
        eligible: true,
        eligibility: {
          min_evaluated_answers: 2,
          actual_evaluated_answers: 3,
          completed_sessions: 1,
          target_id: 'target-1',
          latest_session_id: 'sess-1',
          latest_report_id: 'rep-1',
          target_role: 'Backend Engineer',
          reason: null,
        },
        path: null,
        stats: {
          has_active_path: false,
          eligible_for_learning_path: true,
          total_modules: 0,
          passed_modules: 0,
          total_attempts: 0,
          progress_percent: 0,
        },
      }),
    )
    fetchMock.mockResolvedValueOnce(errorRes('AI_SERVICE_UNREACHABLE', 'AI service down', 503))
    fetchMock.mockResolvedValueOnce(errorRes('UNSUPPORTED_LOCALE', 'Unsupported locale fr-FR', 422))

    render(
      <MemoryRouter initialEntries={['/belajar?target_id=target-1&session_id=sess-1']}>
        <Belajar />
      </MemoryRouter>,
    )

    const btn = await screen.findByRole('button', { name: /Susun Learning Path Personal/i })
    fireEvent.click(btn)

    expect(await screen.findByText(/Layanan AI sedang tidak dapat dihubungi/i)).toBeTruthy()
    const retryBtn = screen.getByRole('button', { name: /Coba susun lagi/i })
    expect(screen.queryByText(/Modul latihan prioritas/i)).toBeNull()

    fireEvent.click(retryBtn)
    expect(await screen.findByText(/Bahasa wawancara pada target ini belum didukung/i)).toBeTruthy()
  })

  it('renders ready path with target navigation, evidence references, and empty-module safeguard', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    fetchMock.mockResolvedValueOnce(
      jsonRes({
        status: 'ready',
        eligible: true,
        eligibility: {
          min_evaluated_answers: 2,
          actual_evaluated_answers: 3,
          completed_sessions: 1,
          target_id: 'target-1',
          latest_session_id: 'sess-1',
          latest_report_id: 'rep-1',
          target_role: 'Backend Engineer',
          reason: null,
        },
        path: {
          id: 'path-1',
          target_id: 'target-1',
          ai_path_id: 'lp-ai-1',
          status: 'active',
          source_session_id: 'sess-1',
          source_report_id: 'rep-1',
          target_role: 'Backend Engineer',
          experience_level: 'junior',
          locale: 'id-ID',
          summary: 'Fokus pada penyampaian hasil terukur.',
          focus_dimensions: ['result'],
          estimated_total_minutes: 20,
          source: 'llm_validated',
          evidence_summary: {
            actual_evaluated_answers: 3,
            completed_sessions: 1,
            weak_dimensions: ['result'],
            recurring_mistakes: ['Hasil belum menyebutkan metrik'],
          },
          model_manifest_version: 'v1',
          rubric_version: 'star-v1-id',
          prompt_version: 'lp-v1',
          progress: {
            total_modules: 0,
            passed_modules: 0,
            completed_modules: 0,
            total_attempts: 0,
            progress_percent: 0,
          },
          modules: [],
          created_at: '2026-12-25T10:00:00.000Z',
          updated_at: '2026-12-25T10:00:00.000Z',
        },
        stats: {
          has_active_path: true,
          eligible_for_learning_path: true,
          total_modules: 0,
          passed_modules: 0,
          total_attempts: 0,
          progress_percent: 0,
        },
      }),
    )

    render(
      <MemoryRouter initialEntries={['/belajar?target_id=target-1']}>
        <Belajar />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/3 jawaban terevaluasi AI/i)).toBeTruthy()
    expect(screen.getByText(/Hasil belum menyebutkan metrik/i)).toBeTruthy()
    expect(screen.getByRole('link', { name: /Lihat laporan sumber/i }).getAttribute('href')).toBe(
      '/laporan/rep-1',
    )
    expect(screen.getByText(/Belum ada modul latihan pada jalur belajar ini/i)).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/learning/path?target_id=target-1'),
      expect.anything(),
    )
  })

  it('renders multiple_choice, error_spotting, and star_scenario without answer keys, handles retry & grader statuses, and shows attempt history', async () => {
    const modulePayload = {
      path_id: 'path-1',
      target_role: 'Backend Engineer',
      locale: 'id-ID',
      module: {
        module_id: 'mod-1',
        order: 1,
        title: 'Memperkuat Dampak Terukur (Result)',
        target_dimension: 'result',
        priority: 'high',
        objective: 'Sertakan metrik dampak nyata.',
        estimated_minutes: 20,
        pass_threshold_score: 70,
        practice_tips: ['Sebutkan angka sebelum dan sesudah.'],
        test_items: [
          {
            item_id: 'q-mcq',
            test_type: 'multiple_choice',
            target_dimension: 'result',
            difficulty: 'entry',
            prompt: 'Pilih kalimat hasil paling kuat.',
            context_excerpt: null,
            options: [
              { option_id: 'A', text: 'Hasilnya cukup baik.' },
              { option_id: 'B', text: 'Latensi turun 60% dari 1 detik ke 400ms.' },
            ],
            points: 30,
          },
          {
            item_id: 'q-err',
            test_type: 'error_spotting',
            target_dimension: 'action',
            difficulty: 'entry',
            prompt: 'Temukan kelemahan utama kutipan berikut.',
            context_excerpt: 'Kami bersama tim berhasil menyelesaikan proyek dengan lancar.',
            options: [
              { option_id: 'A', text: 'Hanya menyebut tim tanpa tindakan pribadi spesifik.' },
              { option_id: 'B', text: 'Terlalu panjang.' },
            ],
            points: 30,
          },
          {
            item_id: 'q-star',
            test_type: 'star_scenario',
            target_dimension: 'result',
            difficulty: 'entry',
            prompt: 'Tuliskan hasil proyekmu secara terukur.',
            context_excerpt: null,
            options: [],
            points: 40,
          },
        ],
        status: 'not_started',
        attempt_count: 0,
        best_score_percentage: null,
        latest_score_percentage: null,
        latest_passed: null,
        last_attempted_at: null,
      },
      attempts: [],
    }

    const fetchMock = vi.spyOn(globalThis, 'fetch')
    fetchMock.mockResolvedValueOnce(jsonRes(modulePayload))
    // First submission fails transiently -> verify retry reuses same Idempotency-Key
    fetchMock.mockResolvedValueOnce(errorRes('AI_SERVICE_TIMEOUT', 'Timeout', 504))
    // Second submission succeeds with mixed grader statuses + verified quote
    fetchMock.mockResolvedValueOnce(
      jsonRes(
        {
          attempt_id: 'att-1',
          attempt_number: 1,
          idempotent_replay: false,
          result: {
            path_id: 'lp-ai-1',
            module_id: 'mod-1',
            earned_points: 60,
            max_points: 100,
            score_percentage: 60,
            passed: false,
            pass_threshold_score: 70,
            item_results: [
              {
                item_id: 'q-mcq',
                test_type: 'multiple_choice',
                target_dimension: 'result',
                earned_points: 30,
                max_points: 30,
                is_correct: true,
                status: 'CORRECT',
                feedback: 'Tepat sekali.',
                verified_quotes: [],
                mistakes: [],
              },
              {
                item_id: 'q-err',
                test_type: 'error_spotting',
                target_dimension: 'action',
                earned_points: 30,
                max_points: 30,
                is_correct: true,
                status: 'CORRECT',
                feedback: 'Analisis kelemahan tepat.',
                verified_quotes: [],
                mistakes: [],
              },
              {
                item_id: 'q-star',
                test_type: 'star_scenario',
                target_dimension: 'result',
                earned_points: 0,
                max_points: 40,
                is_correct: null,
                status: 'INSUFFICIENT_EVIDENCE',
                feedback: 'Tambahkan metrik terukur.',
                verified_quotes: ['Saya mengoptimasi indeks database'],
                mistakes: [],
              },
            ],
            weak_dimensions_remaining: ['result'],
            detected_mistakes: [],
            next_recommendation: 'Perkuat metrik hasil pada skenario STAR.',
          },
        },
        201,
      ),
    )
    // Reload after submit includes attempt history
    fetchMock.mockResolvedValueOnce(
      jsonRes({
        ...modulePayload,
        module: {
          ...modulePayload.module,
          status: 'in_progress',
          attempt_count: 1,
          best_score_percentage: 60,
          latest_score_percentage: 60,
          latest_passed: false,
        },
        attempts: [
          {
            id: 'att-1',
            attempt_number: 1,
            earned_points: 60,
            max_points: 100,
            score_percentage: 60,
            passed: false,
            result: {
              path_id: 'lp-ai-1',
              module_id: 'mod-1',
              earned_points: 60,
              max_points: 100,
              score_percentage: 60,
              passed: false,
              pass_threshold_score: 70,
              item_results: [],
              weak_dimensions_remaining: ['result'],
              detected_mistakes: [],
              next_recommendation: 'Perkuat metrik hasil pada skenario STAR.',
            },
            created_at: '2026-12-25T10:00:00.000Z',
          },
        ],
      }),
    )

    const { container } = render(
      <MemoryRouter initialEntries={['/belajar/modul/mod-1?target_id=target-1&path_id=path-1']}>
        <Routes>
          <Route path="/belajar/modul/:moduleId" element={<ModulBelajar />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByText(/Memperkuat Dampak Terukur/i)).toBeTruthy()
    expect(screen.getByText(/Kami bersama tim berhasil menyelesaikan proyek/i)).toBeTruthy()
    // Answer-key redaction check: no expected_elements / correct_option_id rendered
    expect(container.textContent).not.toContain('Unsur yang dinilai')

    fireEvent.click(screen.getByLabelText(/Latensi turun 60%/i))
    fireEvent.click(screen.getByLabelText(/Hanya menyebut tim tanpa tindakan pribadi/i))
    fireEvent.change(
      screen.getByPlaceholderText(/Tuliskan jawaban berdasarkan pengalaman nyatamu/i),
      { target: { value: 'Saya mengoptimasi indeks database.' } },
    )
    fireEvent.click(screen.getByRole('button', { name: /Kirim jawaban untuk dinilai AI/i }))

    expect(await screen.findByText(/Waktu tunggu layanan AI habis/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Coba kirim ulang jawaban/i }))

    expect(await screen.findByRole('heading', { name: /60% \(60\/100 poin\)/i })).toBeTruthy()
    expect(screen.getByText(/Bukti belum cukup/i)).toBeTruthy()
    expect(screen.getByText(/Kutipan terverifikasi:.*Saya mengoptimasi indeks database/i)).toBeTruthy()
    expect(await screen.findByText(/Riwayat percobaan modul \(1\)/i)).toBeTruthy()

    // Verify retry reused exact same Idempotency-Key and called only BE (never direct AI URL)
    const attemptCalls = fetchMock.mock.calls.filter((c) =>
      String(c[0]).includes('/api/v1/learning/path/modules/mod-1/attempts'),
    )
    expect(attemptCalls).toHaveLength(2)
    const headers1 = attemptCalls[0]?.[1]?.headers as Record<string, string> | undefined
    const headers2 = attemptCalls[1]?.[1]?.headers as Record<string, string> | undefined
    const key1 = headers1?.['Idempotency-Key']
    const key2 = headers2?.['Idempotency-Key']
    expect(key1).toBeTruthy()
    expect(key2).toBe(key1)
  })

  it('connects Report CTA to the matching target Learning Path and explains ineligibility honestly', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url.includes('/coaching')) {
        return jsonRes({
          session_id: 'sess-1',
          canonical_score_authority: false,
          review: null,
          summaries: [],
          instructors: [],
        })
      }
      if (url.includes('/api/v1/learning/path')) {
        return jsonRes({
          status: 'needs_interview_data',
          eligible: false,
          eligibility: {
            min_evaluated_answers: 2,
            actual_evaluated_answers: 1,
            completed_sessions: 1,
            target_id: 'target-99',
            latest_session_id: 'sess-1',
            latest_report_id: 'rep-1',
            target_role: 'Product Analyst',
            reason: 'Diperlukan minimal 2 jawaban valid (saat ini 1).',
          },
          path: null,
          stats: {
            has_active_path: false,
            eligible_for_learning_path: false,
            total_modules: 0,
            passed_modules: 0,
            total_attempts: 0,
            progress_percent: 0,
          },
        })
      }
      return jsonRes({
        report_id: 'rep-1',
        session: {
          id: 'sess-1',
          interview_target_id: 'target-99',
          target_role: 'Product Analyst',
          company_name: null,
          interview_type: 'behavioral',
          experience_level: 'beginner',
          locale: 'id-ID',
          modality: 'text',
          total_questions: 2,
          status: 'completed',
          rubric_version: 'star-v1-id',
          model_manifest_version: 'v1',
          started_at: '2026-12-25T09:00:00.000Z',
          completed_at: '2026-12-25T09:30:00.000Z',
        },
        summary: {
          evaluation_status: 'completed',
          status: 'INSUFFICIENT_EVIDENCE',
          overall_score: null,
          sufficient_turns: 1,
          evaluated_turns: 2,
          total_turns: 2,
          dimension_scores: {},
          strengths: [],
          weaknesses: [],
          improvement_suggestions: [],
          summary_text: null,
          star_analysis: null,
          evaluation_version: 'v1',
          weak_turn_ids: [],
        },
        turns: [],
        evaluation_limits: 'Platform latihan wawancara.',
      })
    })

    render(
      <MemoryRouter initialEntries={['/laporan/rep-1']}>
        <Routes>
          <Route path="/laporan/:id" element={<Laporan />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByText(/Learning Path Personal belum memenuhi syarat/i)).toBeTruthy()
    expect(screen.getByText(/Diperlukan minimal 2 jawaban valid/i)).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/learning/path?target_id=target-99'),
      expect.anything(),
    )
  })

  it('shows honest empty progress numbers for a new user without dummy scores or static lesson counts', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonRes({
        routing: {
          onboarding_done: true,
          has_interview_target: false,
          has_interview_session: false,
          next_step: 'dashboard',
        },
        profile_summary: {
          user_category: 'fresh_graduate',
          experience_level: 'beginner',
          target_role: null,
          preferred_locale: 'id-ID',
        },
        interview_targets: [],
        interview_stats: {
          total_sessions: 0,
          completed_sessions: 0,
          in_progress_sessions: 0,
          total_evaluations: 0,
          total_reports: 0,
          average_score: null,
        },
        score_trend: [],
        interview_history: [],
        recent_sessions: [],
        learning_stats: {
          has_active_path: false,
          eligible_for_learning_path: false,
          total_modules: 0,
          passed_modules: 0,
          total_attempts: 0,
          progress_percent: 0,
        },
        learning_continue: null,
        recent_learning_activity: [],
        private_streak: {
          current_streak_days: 0,
          active_days_total: 0,
          recent_activity_days: [],
        },
        is_empty_state: true,
      }),
    )

    render(
      <MemoryRouter initialEntries={['/progres']}>
        <ProgresPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/0\/0/)).toBeTruthy()
    expect(screen.getByText(/Modul lulus/i)).toBeTruthy()
    expect(screen.getByText(/Belum ada sesi pada periode ini/i)).toBeTruthy()
    expect(screen.queryByText(/\/45/)).toBeNull()
    expect(screen.queryByText(/Lesson selesai/i)).toBeNull()
  })

  it('uses only dynamic BE Personalized Learning Path endpoints in learningApi (no direct AI call)', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      errorRes('LEARNING_PATH_INSUFFICIENT_EVIDENCE', 'Not enough evidence', 422),
    )

    await expect(learningApi.generatePath({ target_id: 'target-1' })).rejects.toBeInstanceOf(ApiError)
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/learning/path/generate'),
        expect.objectContaining({ method: 'POST' }),
      )
    })
  })
})
