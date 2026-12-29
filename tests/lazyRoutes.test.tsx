import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../src/auth/AuthProvider'
import { PenerapPengaturan } from '../src/auth/PenerapPengaturan'
import { AppRoutes } from '../src/App'
import { RouteErrorBoundary } from '../src/components/RouteErrorBoundary'

function BrokenChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('ChunkLoadError')
  return <p>Pulih dengan aman</p>
}

describe('T-15 — Route-Level Code Splitting, Deep Links & Error Boundary', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('redirects guest deep-link to Google-only /login cleanly through lazy router without auth flash', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'No session' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    render(
      <AuthProvider>
        <PenerapPengaturan>
          <MemoryRouter initialEntries={['/progres']}>
            <AppRoutes />
          </MemoryRouter>
        </PenerapPengaturan>
      </AuthProvider>,
    )

    expect(await screen.findByRole('heading', { name: /Masuk ke InCarrier/i })).toBeTruthy()
  })

  it('loads lazy protected route on deep link for authenticated complete user', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString()
        if (url.endsWith('/api/v1/me')) {
          return new Response(
            JSON.stringify({
              data: {
                id: 'u1',
                name: 'Budi Santoso',
                email: 'budi@example.com',
                roles: ['user'],
                profile: { user_category: 'fresh_graduate', experience_level: 'beginner' },
                routing: { onboarding_done: true, next_step: 'dashboard' },
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          )
        }
        if (url.endsWith('/api/v1/settings')) {
          return new Response(
            JSON.stringify({
              data: {
                locale: 'id-ID',
                subtitle_enabled: true,
                voice_rate: 100,
                voice_volume: 100,
                input_method: 'text',
                font_size: 'medium',
                contrast_mode: 'normal',
                reduced_motion: false,
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          )
        }
        if (url.endsWith('/api/v1/progress')) {
          return new Response(
            JSON.stringify({
              data: {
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
                learning_stats: { has_active_path: false, passed_modules: 0, total_modules: 0 },
                private_streak: { current_streak_days: 0, active_days_total: 0, recent_activity_days: [] },
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          )
        }
        if (url.includes('/api/v1/progress/tracking')) {
          return new Response(
            JSON.stringify({
              data: {
                status: 'empty',
                target_id: null,
                learning_progress_separate: true,
                compatibility: {
                  comparable: false,
                  scored_count: 0,
                  target_count: 0,
                  rubric_versions: [],
                  locales: [],
                  reasons: ['Belum ada sesi wawancara selesai.'],
                  reason: 'Belum ada sesi wawancara selesai.',
                },
                official_metrics: {
                  total_sessions_considered: 0,
                  completed_sessions: 0,
                  valid_scored_sessions: 0,
                  insufficient_or_unscored_completed_sessions: 0,
                  average_score: null,
                  latest_score: null,
                },
                ai_tracking: null,
                ai_tracking_error: null,
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          )
        }
        return new Response(JSON.stringify({ data: {} }), { status: 200 })
      }),
    )

    render(
      <AuthProvider>
        <PenerapPengaturan>
          <MemoryRouter initialEntries={['/progres']}>
            <AppRoutes />
          </MemoryRouter>
        </PenerapPengaturan>
      </AuthProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Progres' })).toBeTruthy()
  })

  it('catches lazy chunk/render errors in RouteErrorBoundary and recovers on retry', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let broken = true
    const { rerender } = render(
      <RouteErrorBoundary>
        <BrokenChild shouldThrow={broken} />
      </RouteErrorBoundary>,
    )

    expect(screen.getByText('Halaman gagal dimuat')).toBeTruthy()
    broken = false
    rerender(
      <RouteErrorBoundary>
        <BrokenChild shouldThrow={false} />
      </RouteErrorBoundary>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(screen.getByText('Pulih dengan aman')).toBeTruthy()
    spy.mockRestore()
  })
})
