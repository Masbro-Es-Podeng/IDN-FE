import { describe, expect, it, vi } from 'vitest'
import { ApiError, pesanError } from '../src/lib/api'
import { learningApi } from '../src/lib/learningApi'

function responsJson(body: unknown, init: { status?: number; statusText?: string } = {}) {
  const status = init.status ?? 200
  const teks = JSON.stringify(body)
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: init.statusText ?? 'OK',
    headers: { get: () => null },
    text: async () => teks,
  } as unknown as Response
}

function fetchTerakhir(fetchMock: ReturnType<typeof vi.fn>) {
  const call = fetchMock.mock.calls.at(-1)
  if (!call) throw new Error('fetch belum dipanggil')
  const [url, init] = call as [string, RequestInit]
  return { url, init, headers: (init.headers ?? {}) as Record<string, string> }
}

function sukses(data: unknown) {
  return responsJson({ data, meta: { request_id: 'req-1' } })
}

describe('learningApi', () => {
  it('memanggil endpoint jalur belajar dan membuka amplop data', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      sukses({ content_version: '1.0.0', summary: { total_worlds: 10 }, continue: null, worlds: [] }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const hasil = await learningApi.path()
    const { url, init } = fetchTerakhir(fetchMock)

    expect(url).toBe('/api/v1/learning/path')
    expect(init.method).toBe('GET')
    expect(init.credentials).toBe('include')
    expect(hasil.content_version).toBe('1.0.0')
    expect(hasil.summary.total_worlds).toBe(10)
  })

  it('mengirim jawaban aktivitas dengan path ter-encode, body response, dan header idempotency', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      sukses({ replay: false, attempt: { id: 'att-1' }, run: { id: 'run/1' } }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await learningApi.submitActivity('run/1', 'act/1', { option_id: 'opt-b' }, 'idem-123')
    const { url, init, headers } = fetchTerakhir(fetchMock)

    expect(url).toBe('/api/v1/learning/runs/run%2F1/activities/act%2F1/submit')
    expect(init.method).toBe('POST')
    expect(headers['Idempotency-Key']).toBe('idem-123')
    expect(headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(String(init.body))).toEqual({ response: { option_id: 'opt-b' } })
  })

  it('meneruskan run_id sebagai query pada hasil lesson dan tidak mengirimnya bila kosong', async () => {
    const fetchMock = vi.fn().mockResolvedValue(sukses({ run_id: 'run-1' }))
    vi.stubGlobal('fetch', fetchMock)

    await learningApi.lessonResult('w01-l01', 'run-1')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/lessons/w01-l01/result?run_id=run-1')

    await learningApi.lessonResult('w01-l01')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/lessons/w01-l01/result')
  })

  it('memanggil endpoint start, complete, history, continue, dan result run', async () => {
    const fetchMock = vi.fn().mockImplementation(async () => sukses({}))
    vi.stubGlobal('fetch', fetchMock)

    await learningApi.startRun('w01-l01')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/lessons/w01-l01/runs')
    expect(fetchTerakhir(fetchMock).init.method).toBe('POST')

    await learningApi.completeRun('run-9')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/runs/run-9/complete')
    expect(fetchTerakhir(fetchMock).init.method).toBe('POST')

    await learningApi.run('run-9')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/runs/run-9')

    await learningApi.runResult('run-9')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/runs/run-9/result')

    await learningApi.history()
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/history')

    await learningApi.continue()
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/continue')

    await learningApi.world('w01')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/worlds/w01')

    await learningApi.lesson('w01-l01')
    expect(fetchTerakhir(fetchMock).url).toBe('/api/v1/learning/lessons/w01-l01')
  })

  it('melempar ApiError berisi kode dan details saat BE menolak', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      responsJson(
        {
          error: {
            code: 'LESSON_LOCKED',
            message: 'Lesson terkunci',
            retryable: false,
            details: { required_lesson_key: 'w01-l01', required_lesson_title: 'Dasar' },
          },
          request_id: 'req-2',
        },
        { status: 409, statusText: 'Conflict' },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const err = await learningApi.lesson('w01-l02').catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ApiError)
    const apiErr = err as ApiError
    expect(apiErr.status).toBe(409)
    expect(apiErr.code).toBe('LESSON_LOCKED')
    expect(apiErr.details).toEqual({
      required_lesson_key: 'w01-l01',
      required_lesson_title: 'Dasar',
    })
    expect(pesanError(apiErr)).toContain('masih terkunci')
  })

  it('memetakan kode error baru Learning ke pesan Indonesia yang jelas', () => {
    const kode = [
      'LESSON_RESULT_NOT_FOUND',
      'ACTIVITIES_INCOMPLETE',
      'RUN_COMPLETED',
      'RUN_NOT_COMPLETED',
      'WORLD_NOT_FOUND',
      'ACTIVITY_NOT_FOUND',
    ]
    for (const code of kode) {
      const pesan = pesanError(new ApiError({ status: 400, code, message: code }))
      expect(pesan).not.toBe(code)
      expect(pesan.length).toBeGreaterThan(10)
    }
  })
})
