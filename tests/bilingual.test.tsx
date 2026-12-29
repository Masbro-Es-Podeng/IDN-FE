import { describe, expect, it, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  formatLocalizedPlural,
  LocaleProvider,
  parseUiLocale,
  type UiLocale,
} from '../src/lib/i18n'
import { FormAuth } from '../src/pages/auth/FormAuth'
import PengaturanPage from '../src/pages/akun/PengaturanPage'
import { AuthProvider } from '../src/auth/AuthProvider'
import { PenerapPengaturan } from '../src/auth/PenerapPengaturan'

describe('T-12 — Bilingual UI (id-ID / en-US) & Locale Independence', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('validates UI locale allowlist strictly without silent fallback and formats dates/numbers/plurals', () => {
    expect(parseUiLocale(undefined)).toBe('id-ID')
    expect(parseUiLocale(null)).toBe('id-ID')
    expect(parseUiLocale('id-ID')).toBe('id-ID')
    expect(parseUiLocale('en-US')).toBe('en-US')
    expect(() => parseUiLocale('fr-FR')).toThrow(/Unsupported UI locale/i)
    expect(() => parseUiLocale('en')).toThrow(/Unsupported UI locale/i)

    expect(formatLocalizedDate('2026-12-25T10:00:00Z', 'id-ID')).toContain('2026')
    expect(formatLocalizedDate('2026-12-25T10:00:00Z', 'en-US')).toContain('2026')
    expect(formatLocalizedNumber(1200, 'en-US')).toBe('1,200')
    expect(
      formatLocalizedPlural(1, { id: { one: 'modul', other: 'modul' }, en: { one: 'module', other: 'modules' } }, 'en-US'),
    ).toBe('1 module')
    expect(
      formatLocalizedPlural(3, { id: { one: 'modul', other: 'modul' }, en: { one: 'module', other: 'modules' } }, 'en-US'),
    ).toBe('3 modules')
  })

  it('supports switching UI locale on FormAuth between id-ID and en-US cleanly', () => {
    render(
      <LocaleProvider initialLocale="id-ID">
        <AuthProvider>
          <MemoryRouter>
            <FormAuth />
          </MemoryRouter>
        </AuthProvider>
      </LocaleProvider>,
    )

    expect(screen.getByText('Masuk ke InCarrier')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Bahasa antarmuka'), { target: { value: 'en-US' } })
    expect(screen.getByText('Sign in to InCarrier')).toBeTruthy()
    expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeTruthy()
  })

  it('persists ui_locale via PATCH /api/v1/settings across all 4 UI x interview locale combinations without mutating target interview_language', async () => {
    const combos: Array<[UiLocale, UiLocale]> = [
      ['id-ID', 'id-ID'],
      ['id-ID', 'en-US'],
      ['en-US', 'id-ID'],
      ['en-US', 'en-US'],
    ]

    for (const [uiLoc, targetInterviewLoc] of combos) {
      let currentTargetLocale = targetInterviewLoc
      const patchCalls: Array<{ url: string; body: unknown }> = []

      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = typeof input === 'string' ? input : input.toString()
          const method = init?.method ?? 'GET'
          if (url.endsWith('/api/v1/me')) {
            return new Response(
              JSON.stringify({
                data: {
                  id: 'u1',
                  name: 'Test User',
                  email: 'u@example.com',
                  roles: ['user'],
                  profile: { user_category: 'fresh_graduate', experience_level: 'beginner' },
                  routing: { onboarding_done: true, next_step: 'dashboard' },
                },
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            )
          }
          if (url.endsWith('/api/v1/settings') && method === 'GET') {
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
          if (url.endsWith('/api/v1/settings') && method === 'PATCH') {
            const parsed = JSON.parse(String(init?.body ?? '{}'))
            patchCalls.push({ url, body: parsed })
            return new Response(
              JSON.stringify({
                data: {
                  locale: parsed.locale ?? 'id-ID',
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
          // Target endpoint must never be mutated by changing UI language
          if (url.includes('/api/v1/interview-targets')) {
            currentTargetLocale = 'MUTATED' as UiLocale
          }
          return new Response(JSON.stringify({ data: {} }), { status: 200 })
        }),
      )

      const { unmount } = render(
        <AuthProvider>
          <PenerapPengaturan>
            <MemoryRouter>
              <PengaturanPage />
            </MemoryRouter>
          </PenerapPengaturan>
        </AuthProvider>,
      )

      const select = await screen.findByLabelText(/Bahasa antarmuka|Interface language/i)
      fireEvent.change(select, { target: { value: uiLoc } })

      await waitFor(() => {
        expect(patchCalls.some((c) => (c.body as { locale?: string }).locale === uiLoc)).toBe(true)
      })
      // Interview locale on targets remains completely unchanged
      expect(currentTargetLocale).toBe(targetInterviewLoc)

      if (uiLoc === 'en-US') {
        expect(await screen.findByText(/English interview rubric parity review/i)).toBeTruthy()
      }
      unmount()
    }
  })
})
