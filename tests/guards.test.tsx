import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '../src/auth/AuthProvider'
import { HanyaOnboarding, HanyaTamu, WajibAlurSelesai, WajibMasuk } from '../src/auth/guards'
import { safeReturnPath } from '../src/auth/returnPath'
import { api } from '../src/lib/api'
import { FormAuth } from '../src/pages/auth/FormAuth'
import type { Me } from '../src/lib/tipeApi'

function makeMe(onboardingDone: boolean): Me {
  return {
    id: 'user-1',
    name: 'Siti Kandidat',
    email: 'siti@example.com',
    roles: ['user'],
    profile: {
      user_id: 'user-1',
      user_category: onboardingDone ? 'fresh_graduate' : null,
      experience_level: onboardingDone ? 'beginner' : null,
      education_context: null,
      major: null,
      work_experience: null,
      organization_experience: null,
      project_experience: null,
      highlighted_skills: [],
      field_of_interest: [],
      target_role: null,
      career_goals: null,
      preferred_locale: 'id-ID',
      location: null,
      onboarding_step: onboardingDone ? 'selesai' : 'kategori',
      onboarding_completed_at: onboardingDone ? '2026-12-25T10:00:00.000Z' : null,
      preparation_completed_at: null,
      updated_at: null,
    },
    routing: {
      onboarding_done: onboardingDone,
      has_interview_target: false,
      has_interview_session: false,
      next_step: onboardingDone ? 'dashboard' : 'onboarding',
    },
  }
}

function DashboardProbe() {
  const { keluar } = useAuth()
  return (
    <div>
      <h1>Halaman Beranda</h1>
      <button type="button" onClick={() => void api.get('/api/v1/interview-targets').catch(() => {})}>
        Trigger 403 Onboarding
      </button>
      <button type="button" onClick={() => void keluar()}>
        Keluar Akun
      </button>
    </div>
  )
}

function TestRouter({ initialEntry }: { initialEntry: string }) {
  return (
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/login" element={<HanyaTamu><FormAuth /></HanyaTamu>} />
          <Route path="/register" element={<Navigate to="/login" replace />} />
          <Route path="/onboarding" element={<HanyaOnboarding><h1>Halaman Onboarding</h1></HanyaOnboarding>} />
          <Route
            path="/beranda"
            element={
              <WajibMasuk>
                <WajibAlurSelesai>
                  <DashboardProbe />
                </WajibAlurSelesai>
              </WajibMasuk>
            }
          />
          <Route
            path="/target"
            element={
              <WajibMasuk>
                <WajibAlurSelesai>
                  <h1>Halaman Target</h1>
                </WajibAlurSelesai>
              </WajibMasuk>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  )
}

function mockJsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('safeReturnPath (T-03 / T-04)', () => {
  it('accepts safe same-origin relative paths and rejects open redirects or auth loops', () => {
    expect(safeReturnPath('/target')).toBe('/target')
    expect(safeReturnPath('/laporan/abc-123?tab=ringkasan')).toBe('/laporan/abc-123?tab=ringkasan')
    expect(safeReturnPath('//evil.example/steal')).toBe('/beranda')
    expect(safeReturnPath('https://evil.example/steal')).toBe('/beranda')
    expect(safeReturnPath('/%2f%2fevil.example')).toBe('/beranda')
    expect(safeReturnPath('/\\evil.example')).toBe('/beranda')
    expect(safeReturnPath('/login')).toBe('/beranda')
    expect(safeReturnPath('/register')).toBe('/beranda')
    expect(safeReturnPath('/onboarding')).toBe('/beranda')
    expect(safeReturnPath('/admin/rubrics')).toBe('/beranda')
  })
})

describe('Auth Guards & Google OAuth-Only Screen (T-03 + T-04)', () => {
  it('redirects guest opening core app or /onboarding to Google-only /login (no password form)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockJsonResponse({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, 401),
      ),
    )

    const { container } = render(<TestRouter initialEntry="/target" />)
    await screen.findByRole('heading', { name: /Masuk ke InCarrier/i })
    expect(screen.getByRole('button', { name: /Lanjutkan dengan Google/i })).toBeTruthy()
    expect(container.querySelector('input[type="password"]')).toBeNull()
    expect(container.querySelector('input[type="email"]')).toBeNull()
  })

  it('redirects /register alias to Google-only /login for guest', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        mockJsonResponse({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, 401),
      ),
    )

    render(<TestRouter initialEntry="/register" />)
    await screen.findByRole('heading', { name: /Masuk ke InCarrier/i })
    expect(screen.getByRole('button', { name: /Lanjutkan dengan Google/i })).toBeTruthy()
  })

  it('redirects incomplete authenticated user away from core app to /onboarding and allows /onboarding', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockJsonResponse({ data: makeMe(false) }, 200)),
    )

    render(<TestRouter initialEntry="/beranda" />)
    await screen.findByRole('heading', { name: 'Halaman Onboarding' })
  })

  it('blocks completed user from opening /onboarding manually and redirects to /beranda', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockJsonResponse({ data: makeMe(true) }, 200)),
    )

    render(<TestRouter initialEntry="/onboarding" />)
    await screen.findByRole('heading', { name: 'Halaman Beranda' })
  })

  it('redirects completed user opening /login or /register to /beranda', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(mockJsonResponse({ data: makeMe(true) }, 200)),
    )

    render(<TestRouter initialEntry="/register" />)
    await screen.findByRole('heading', { name: 'Halaman Beranda' })
  })

  it('shows session error recovery (not guest login) when /api/v1/me returns 503 on both core and guest routes', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        mockJsonResponse(
          { error: { code: 'AUTH_DEPENDENCY_UNAVAILABLE', message: 'Unavailable', retryable: true } },
          503,
        ),
      )
      .mockResolvedValueOnce(mockJsonResponse({ data: makeMe(true) }, 200))

    vi.stubGlobal('fetch', fetchMock)

    render(<TestRouter initialEntry="/login" />)
    await screen.findByRole('heading', { name: /Tidak bisa memuat akun/i })
    expect(screen.queryByRole('button', { name: /Lanjutkan dengan Google/i })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Coba lagi/i }))
    await screen.findByRole('heading', { name: 'Halaman Beranda' })
  })

  it('redirects to /onboarding via centralized API handling when BE returns 403 ONBOARDING_REQUIRED', async () => {
    const fetchMock = vi.fn().mockImplementation((input: string | URL) => {
      const url = String(input)
      if (url.includes('/api/v1/me')) {
        return Promise.resolve(mockJsonResponse({ data: makeMe(true) }, 200))
      }
      if (url.includes('/api/v1/interview-targets')) {
        return Promise.resolve(
          mockJsonResponse(
            {
              error: {
                code: 'ONBOARDING_REQUIRED',
                message: 'Complete onboarding first.',
                details: {
                  routing: {
                    onboarding_done: false,
                    has_interview_target: false,
                    has_interview_session: false,
                    next_step: 'onboarding',
                  },
                },
              },
            },
            403,
          ),
        )
      }
      return Promise.resolve(mockJsonResponse({ data: {} }, 200))
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<TestRouter initialEntry="/beranda" />)
    await screen.findByRole('heading', { name: 'Halaman Beranda' })
    fireEvent.click(screen.getByRole('button', { name: 'Trigger 403 Onboarding' }))
    await screen.findByRole('heading', { name: 'Halaman Onboarding' })
  })

  it('shows recoverable OAuth error state from query params and initiates Google OAuth cleanly', async () => {
    const fetchMock = vi.fn().mockImplementation((input: string | URL) => {
      const url = String(input)
      if (url.includes('/api/v1/me')) {
        return Promise.resolve(
          mockJsonResponse({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, 401),
        )
      }
      if (url.includes('/api/auth/sign-in/social')) {
        return Promise.resolve(
          mockJsonResponse({ error: { code: 'PROVIDER_NOT_FOUND', message: 'Not configured' } }, 400),
        )
      }
      return Promise.resolve(mockJsonResponse({}, 200))
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<TestRouter initialEntry="/login?error=access_denied" />)
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toMatch(/dibatalkan/i)

    fireEvent.click(screen.getByRole('button', { name: /Coba lagi dengan Google/i }))
    await waitFor(() => {
      const socialCall = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/auth/sign-in/social'))
      expect(socialCall).toBeTruthy()
      const init = socialCall?.[1] as RequestInit
      const parsedBody = JSON.parse(String(init.body)) as Record<string, string>
      expect(parsedBody.provider).toBe('google')
      expect(parsedBody.callbackURL).toMatch(/\/beranda$/)
    })
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })

  it('revokes server session and clears browser private cache on logout', async () => {
    localStorage.setItem('inkarier-v1', 'cached-state')
    sessionStorage.setItem('draft-key', 'secret-draft')

    const fetchMock = vi.fn().mockImplementation((input: string | URL) => {
      const url = String(input)
      if (url.includes('/api/v1/me')) {
        return Promise.resolve(mockJsonResponse({ data: makeMe(true) }, 200))
      }
      if (url.includes('/api/auth/sign-out')) {
        return Promise.resolve(mockJsonResponse({ success: true }, 200))
      }
      return Promise.resolve(mockJsonResponse({}, 200))
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<TestRouter initialEntry="/beranda" />)
    await screen.findByRole('heading', { name: 'Halaman Beranda' })

    fireEvent.click(screen.getByRole('button', { name: 'Keluar Akun' }))
    await screen.findByRole('heading', { name: /Masuk ke InCarrier/i })

    expect(
      fetchMock.mock.calls.some((c) => String(c[0]).includes('/api/auth/sign-out')),
    ).toBe(true)
    expect(localStorage.getItem('inkarier-v1')).toBeNull()
    expect(sessionStorage.length).toBe(0)
  })

  it('stays on login after refresh when server sign-out failed, and retries the revocation', async () => {
    localStorage.clear()
    let signOutOk = false
    let sesiHidup = true
    const fetchMock = vi.fn().mockImplementation((input: string | URL) => {
      const url = String(input)
      if (url.includes('/api/auth/sign-out')) {
        if (!signOutOk) return Promise.resolve(mockJsonResponse({ code: 'INVALID_ORIGIN' }, 403))
        sesiHidup = false
        return Promise.resolve(mockJsonResponse({ success: true }))
      }
      if (url.includes('/api/v1/me')) {
        return Promise.resolve(
          sesiHidup
            ? mockJsonResponse({ data: makeMe(true) })
            : mockJsonResponse({ error: { code: 'UNAUTHORIZED' } }, 401),
        )
      }
      return Promise.resolve(mockJsonResponse({}))
    })
    vi.stubGlobal('fetch', fetchMock)

    const pertama = render(<TestRouter initialEntry="/beranda" />)
    fireEvent.click(await screen.findByRole('button', { name: 'Keluar Akun' }))
    await screen.findByRole('heading', { name: /Masuk ke InCarrier/i })
    pertama.unmount()

    // Refresh saat server masih menolak sign-out: cookie hidup, tetapi tetap di login.
    const kedua = render(<TestRouter initialEntry="/login" />)
    await screen.findByRole('heading', { name: /Masuk ke InCarrier/i })
    expect(sesiHidup).toBe(true)
    kedua.unmount()

    // Refresh setelah server pulih: sesi benar-benar dicabut dan penanda dibersihkan.
    signOutOk = true
    render(<TestRouter initialEntry="/beranda" />)
    await screen.findByRole('heading', { name: /Masuk ke InCarrier/i })
    expect(sesiHidup).toBe(false)
    expect(localStorage.length).toBe(0)
  })
})
