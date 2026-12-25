import { describe, expect, it, vi, beforeEach } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import { RealtimeCuePanel } from '../src/components/RealtimeCuePanel'

describe('T-13 — Provisional Realtime Live Feedback Panel', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('calls BE realtime endpoint with debounce, displays provisional badge without official numeric score, and drops stale responses', async () => {
    let resolveFirst!: (res: Response) => void
    let callCount = 0

    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString()
      expect(url).toContain('/api/v1/interview/sessions/sess-1/turns/turn-1/realtime-assessment')
      expect(url).not.toMatch(/\/internal\/(ai\/)?v1\//)
      callCount += 1

      if (callCount === 1) {
        return new Promise<Response>((resolve) => {
          resolveFirst = resolve
        })
      }

      return Promise.resolve(
        new Response(
          JSON.stringify({
            data: {
              provisional: true,
              official_score_authority: false,
              label: 'provisional_live_feedback',
              session_id: 'sess-1',
              turn_id: 'turn-1',
              sequence_number: 2,
              locale: 'id-ID',
              assessment_status: 'STREAMING_PARTIAL',
              delivery_metrics: {
                word_count: 14,
                pacing_status: 'not_measured',
                filler_word_count: 1,
                filler_ratio_percent: 7.1,
                star_coverage_ratio: 0.75,
              },
              live_mistakes: [
                {
                  code: 'VAGUE_OR_UNMEASURED_RESULT',
                  dimension: 'result',
                  severity: 'medium',
                  title: 'Tambahkan metrik dampak',
                  correction_instruction: 'Sebutkan angka hasil terbaru.',
                },
              ],
              suggested_probe: {
                dimension: 'result',
                prompt: 'Apa dampak terukur setelah perbaikan selesai?',
              },
              disclaimer: 'Umpan balik sementara saat latihan — bukan skor evaluasi resmi.',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
    })
    vi.stubGlobal('fetch', fetchMock)

    const { rerender } = render(
      <RealtimeCuePanel
        sessionId="sess-1"
        turnId="turn-1"
        transcript="Saat proyek kampus kami mengalami error database yang cukup parah pada sistem utama."
        active
        modality="text"
        debounceMs={20}
      />,
    )

    expect(screen.getByText(/Sementara · bukan skor resmi/i)).toBeTruthy()
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

    // Trigger a newer transcript before first response resolves
    rerender(
      <RealtimeCuePanel
        sessionId="sess-1"
        turnId="turn-1"
        transcript="Saat proyek kampus kami mengalami error database, saya mengoptimalkan query dan memangkas latensi."
        active
        modality="text"
        debounceMs={20}
      />,
    )

    expect(await screen.findByText(/Apa dampak terukur setelah perbaikan selesai/i)).toBeTruthy()
    expect(screen.getByText(/bukan skor evaluasi resmi/i)).toBeTruthy()

    // Now resolve the stale first response — it must NOT overwrite newer feedback
    await act(async () => {
      resolveFirst(
        new Response(
          JSON.stringify({
            data: {
              provisional: true,
              official_score_authority: false,
              label: 'provisional_live_feedback',
              session_id: 'sess-1',
              turn_id: 'turn-1',
              sequence_number: 1,
              locale: 'id-ID',
              assessment_status: 'STREAMING_PARTIAL',
              delivery_metrics: {
                word_count: 10,
                pacing_status: 'not_measured',
                filler_word_count: 0,
                filler_ratio_percent: 0,
                star_coverage_ratio: 0.25,
              },
              live_mistakes: [],
              suggested_probe: { dimension: 'situation', prompt: 'STALE PROBE SHOULD BE DROPPED' },
              disclaimer: 'Sementara.',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
    })

    expect(screen.queryByText(/STALE PROBE SHOULD BE DROPPED/i)).toBeNull()
  })

  it('shows honest unavailable state when BE realtime fails without crashing standard text flow', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            error: {
              code: 'REALTIME_ASSESSMENT_UNAVAILABLE',
              message: 'Umpan balik langsung sedang tidak tersedia. Kamu tetap bisa melanjutkan wawancara.',
            },
          }),
          { status: 503, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    )

    render(
      <RealtimeCuePanel
        sessionId="sess-1"
        turnId="turn-1"
        transcript="Saya merancang ulang alur autentikasi dan menambahkan pengujian otomatis untuk setiap rute."
        active
        modality="text"
        debounceMs={10}
      />,
    )

    expect(
      await screen.findByText(/Umpan balik langsung sedang tidak tersedia/i),
    ).toBeTruthy()
  })
})
