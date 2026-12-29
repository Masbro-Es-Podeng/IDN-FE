import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { bicara, mulaiRekam, get, post } = vi.hoisted(() => ({
  bicara: vi.fn(async () => {}),
  mulaiRekam: vi.fn(),
  get: vi.fn(),
  post: vi.fn(),
}))

vi.mock('../src/lib/suara', async (asli) => ({
  ...(await asli<typeof import('../src/lib/suara')>()),
  bicara,
  mulaiRekam,
  hentikanBicara: vi.fn(),
  dukungan: { tts: true, browserTts: true, stt: true, serverStt: true, browserStt: true, mic: true },
}))
vi.mock('../src/lib/api', async (asli) => {
  const m = await asli<typeof import('../src/lib/api')>()
  return { ...m, api: { ...m.api, get, post } }
})

import SesiLatihan from '../src/pages/latihan/SesiLatihan'

const session = (status: string) => ({
  id: 's1', status, modality: 'voice', total_questions: 3, locale: 'id-ID',
  interview_language: 'id-ID', target_role: 'Developer', company_name: null,
})
const turn = { id: 't1', turn_order: 1, status: 'asked', question_text: 'Ceritakan proyekmu.', probes: [], attempts: [] }

async function bukaSesi() {
  render(
    <MemoryRouter initialEntries={['/latihan/sesi/s1']}>
      <Routes><Route path="/latihan/sesi/:id" element={<SesiLatihan />} /></Routes>
    </MemoryRouter>,
  )
  return screen.findByRole('button', { name: /Mulai menjawab dengan suara/ })
}

describe('Sesi latihan mode suara', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    get.mockImplementation(async (url: string) =>
      url.endsWith('/settings') ? { voice_rate: 100, voice_volume: 100 } : { session: session('created'), turns: [] })
    post.mockImplementation(async (url: string) =>
      url.endsWith('/start') ? { session: session('in_progress'), turns: [] } : { completed: false, turn })
  })
  afterEach(cleanup)

  it('membacakan pertanyaan pertama', async () => {
    await bukaSesi()
    expect(bicara).toHaveBeenCalledTimes(1)
    expect(bicara).toHaveBeenCalledWith('Ceritakan proyekmu.', expect.objectContaining({ lang: 'id-ID' }))
  })

  it('memakai video bicara hanya selama suara Rina terdengar', async () => {
    let mulai = () => {}
    let selesai = () => {}
    bicara.mockImplementationOnce(((_t: string, o: { onMulai: () => void }) => {
      mulai = o.onMulai
      return new Promise<void>((r) => { selesai = r })
    }) as never)
    const tombol = bukaSesi()
    await waitFor(() => expect(bicara).toHaveBeenCalled())
    const video = () => document.querySelector('[data-rina-video]')?.getAttribute('data-rina-video')
    expect(video()).toBe('idle')
    act(() => mulai())
    expect(video()).toBe('bicara')
    await act(async () => selesai())
    expect(video()).toBe('idle')
    await tombol
  })

  it.each(['stt-failed', 'empty-audio', 'network'])('tombol suara tetap ada setelah %s', async (kode) => {
    mulaiRekam.mockImplementation((o: { onError: (k: string) => void }) => {
      setTimeout(() => o.onError(kode), 0)
      return { hentikan: vi.fn(), batal: vi.fn() }
    })
    fireEvent.click(await bukaSesi())
    await screen.findByText('Kendala saat memproses')
    expect(screen.getByRole('button', { name: /Mulai menjawab dengan suara/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Live Browser' })).toBeTruthy()
  })

  it('beralih ke mode ketik bila izin mikrofon ditolak', async () => {
    mulaiRekam.mockImplementation((o: { onError: (k: string) => void }) => {
      setTimeout(() => o.onError('not-allowed'), 0)
      return { hentikan: vi.fn(), batal: vi.fn() }
    })
    fireEvent.click(await bukaSesi())
    await screen.findByText('Kendala saat memproses')
    await waitFor(() => expect(screen.queryByRole('button', { name: /Mulai menjawab dengan suara/ })).toBeNull())
  })
})
