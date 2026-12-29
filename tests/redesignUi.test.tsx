import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../src/auth/AuthProvider'
import { LocaleProvider } from '../src/lib/i18n'
import { RinaAvatar, RinaScene, RinaStage } from '../src/components/rina/Rina'
import Sambut from '../src/pages/Sambut'
import SesiLatihan from '../src/pages/latihan/SesiLatihan'

function jsonRes(data: unknown, status = 200) {
  return new Response(JSON.stringify({ data }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('InCarrier Redesign UI & No-AI-Slop Invariants', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders Rina illustrations (stage, avatar, scenes) without placeholders or legacy mascot Inko', () => {
    const { container } = render(
      <div>
        <RinaStage state="idle" />
        <RinaStage state="thinking" />
        <RinaStage state="connection_error" />
        <RinaAvatar size={48} />
        <RinaScene id="S-01" />
        <RinaScene id="S-05" />
      </div>,
    )

    for (const id of ['R-01', 'R-03', 'R-06']) {
      expect(container.querySelector(`[data-asset-id="${id}"] img[src*="rina-"]`)).toBeTruthy()
    }
    expect(screen.getByAltText('Rina, AI Interviewer InCarrier')).toBeTruthy()
    expect(container.querySelector('img[data-asset-id="S-01"]')).toBeTruthy()
    expect(container.querySelector('img[data-asset-id="S-05"]')).toBeTruthy()
    expect(container.textContent).not.toContain('PLACEHOLDER')
    expect(container.textContent).not.toContain('Inko')
  })

  it('renders redesigned Welcome & Landing page with S-01/S-05, honest Contoh report toggle, and zero neo-brutalist classes', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Guest' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const { container } = render(
      <LocaleProvider initialLocale="id-ID">
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            <Sambut />
          </MemoryRouter>
        </AuthProvider>
      </LocaleProvider>,
    )

    expect(container.querySelector('img[data-asset-id="S-01"]')).toBeTruthy()
    expect(container.querySelector('img[data-asset-id="S-05"]')).toBeTruthy()
    expect(container.textContent).not.toContain('PLACEHOLDER')
    expect(screen.getByText(/Contoh transkrip jawaban/i)).toBeTruthy()
    expect(container.querySelector('.nb-card, .nb-btn, .nb-pill')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Bukti kurang' }))
    expect(screen.getByText(/Bukti belum cukup untuk menilai/i)).toBeTruthy()
  })

  it('renders Interview Room with Rina stage placeholder, honest text label, History Drawer, and Exit Dialog', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString()
        if (url.endsWith('/api/v1/settings')) {
          return jsonRes({
            locale: 'id-ID',
            subtitle_enabled: true,
            voice_rate: 100,
            voice_volume: 100,
            input_method: 'text',
            font_size: 'medium',
            contrast_mode: 'normal',
            reduced_motion: false,
          })
        }
        if (url.endsWith('/api/v1/interview/sessions/sess-1')) {
          return jsonRes({
            session: {
              id: 'sess-1',
              interview_target_id: 'tgt-1',
              target_role: 'Data Analyst',
              company_name: 'PT Contoh',
              interview_type: 'behavioral',
              experience_level: 'beginner',
              locale: 'id-ID',
              interview_language: 'id-ID',
              modality: 'text',
              total_questions: 5,
              status: 'in_progress',
              rubric_version: 'star-v1-id',
              model_manifest_version: 'v1',
              created_at: '2026-12-26T10:00:00Z',
            },
            turns: [
              {
                id: 'turn-1',
                turn_order: 1,
                question_text: 'Ceritakan pengalamanmu membersihkan data yang tidak konsisten.',
                question_type: 'behavioral',
                is_follow_up: false,
                probes: ['Sebutkan langkah konkretmu.'],
                status: 'presented',
                attempts: [],
              },
            ],
          })
        }
        return jsonRes({})
      }),
    )

    const { container } = render(
      <MemoryRouter initialEntries={['/latihan/sesi/sess-1']}>
        <Routes>
          <Route path="/latihan/sesi/:id" element={<SesiLatihan />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByText(/Ceritakan pengalamanmu membersihkan data/i)).toBeTruthy()
    expect(screen.getAllByText(/Interview berbasis teks/i).length).toBeGreaterThan(0)
    expect(container.querySelector('[data-rina-video="idle"]')).toBeTruthy()
    expect(container.textContent).not.toContain('Inko')

    // Open History Drawer
    fireEvent.click(screen.getByRole('button', { name: /Buka riwayat tanya-jawab/i }))
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByText('Riwayat tanya-jawab')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Tutup panel' }))

    // Open Exit Confirmation Dialog
    fireEvent.click(screen.getByRole('button', { name: /Keluar/i }))
    expect(screen.getByText('Keluar atau akhiri sesi?')).toBeTruthy()
    expect(screen.getByRole('button', { name: /Jeda & simpan untuk dilanjutkan nanti/i })).toBeTruthy()
  })
})
