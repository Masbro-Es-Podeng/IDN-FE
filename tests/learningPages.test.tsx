import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import Belajar from '../src/pages/belajar/Belajar'
import WorldOverview from '../src/pages/belajar/WorldOverview'
import LessonPlayer from '../src/pages/belajar/LessonPlayer'
import LessonResult from '../src/pages/belajar/LessonResult'
import { ApiError } from '../src/lib/api'
import {
  learningApi,
  type AttemptResult,
  type AttemptView,
  type LessonContent,
  type LessonDetail,
  type LessonRun,
  type LearningActivity,
  type LearningPath,
  type LessonState,
  type RunDetail,
  type RunResult,
  type WorldDetail,
  type WorldMeta,
} from '../src/lib/learningApi'

const duniaW01: WorldMeta = {
  key: 'w01',
  order: 1,
  title: 'Dasar Wawancara',
  subtitle: 'Memahami tujuan wawancara',
  description: 'Fondasi sebelum masuk ke pertanyaan inti.',
  objective: 'Peserta memahami alur wawancara kerja.',
  estimated_minutes: 60,
  accent: '#1F6F5C',
  icon: 'materi',
  stage: 'Fondasi',
}

const duniaW02: WorldMeta = {
  ...duniaW01,
  key: 'w02',
  order: 2,
  title: 'Kesan Pertama',
  subtitle: 'Membangun kesan profesional',
  accent: '#C2410C',
  icon: 'bendera',
}

function lessonState(overrides: Partial<LessonState> = {}): LessonState {
  return {
    key: 'w01-l01',
    world_key: 'w01',
    order: 1,
    title: 'Mengapa Wawancara Ada',
    summary: 'Tujuan wawancara dari sudut pandang pewawancara.',
    estimated_minutes: 8,
    activity_count: 3,
    unlocked: true,
    completed: false,
    in_progress: false,
    status: 'available',
    active_run_id: null,
    active_run_number: null,
    latest_completed_run_id: null,
    completed_at: null,
    last_activity_at: null,
    runs_count: 0,
    content_updated: false,
    requires_lesson_key: null,
    ...overrides,
  }
}

function aktivitasPilihan(): LearningActivity {
  return {
    key: 'w01-l01-a1',
    type: 'choose_best',
    instruction: 'Pilih jawaban yang paling tepat.',
    scenario: 'Pewawancara bertanya tentang motivasi kerjamu.',
    question: 'Apa jawaban terbaik?',
    required: true,
    is_objective: true,
    max_score: 100,
    options: [
      { id: 'a', text: 'Saya butuh pekerjaan.' },
      { id: 'b', text: 'Saya ingin tumbuh di bidang ini dan pernah mengerjakan proyek serupa.' },
    ],
  }
}

function lessonContent(): LessonContent {
  return {
    key: 'w01-l01',
    world_key: 'w01',
    order: 1,
    version: 1,
    title: 'Mengapa Wawancara Ada',
    summary: 'Tujuan wawancara dari sudut pandang pewawancara.',
    estimated_minutes: 8,
    objectives: ['Menjelaskan tujuan wawancara'],
    materi: [{ type: 'paragraph', text: 'Wawancara menguji kecocokan, bukan sekadar hafalan.' }],
    concepts: [{ title: 'Kecocokan', body: 'Pewawancara menilai relevansi pengalaman.' }],
    examples: [],
    common_mistakes: [],
    activities: [aktivitasPilihan()],
    activity_count: 1,
    objective_activity_count: 1,
    summary_points: ['Jawab relevan dengan posisi.'],
    application: { challenge: 'Tulis jawaban motivasi.', reflection: 'Apa bukti yang mendukung?' },
  }
}

function lessonDetail(): LessonDetail {
  return {
    content_version: '1.0.0',
    world: duniaW01,
    lesson: lessonContent(),
    state: lessonState(),
  }
}

function runInProgress(overrides: Partial<LessonRun> = {}): LessonRun {
  return {
    id: 'run-1',
    lesson_key: 'w01-l01',
    world_key: 'w01',
    status: 'in_progress',
    run_number: 1,
    content_version: '1.0.0',
    lesson_version: 1,
    current_content_version: '1.0.0',
    current_lesson_version: 1,
    content_updated: false,
    last_activity_key: null,
    is_repeat: false,
    started_at: '2026-12-20T08:00:00.000Z',
    completed_at: null,
    created_at: '2026-12-20T08:00:00.000Z',
    updated_at: '2026-12-20T08:00:00.000Z',
    ...overrides,
  }
}

function attemptBenar(): AttemptView {
  const result: AttemptResult = {
    activity_key: 'w01-l01-a1',
    activity_type: 'choose_best',
    scored: true,
    is_correct: true,
    score: 100,
    max_score: 100,
    selected_option_id: 'b',
    correct_option_id: 'b',
    options: [
      { id: 'a', text: 'Saya butuh pekerjaan.', feedback: 'Kurang kuat.', selected: false, is_correct: false },
      { id: 'b', text: 'Saya ingin tumbuh di bidang ini dan pernah mengerjakan proyek serupa.', feedback: 'Relevan dan spesifik.', selected: true, is_correct: true },
    ],
    explanation: 'Jawaban yang baik menghubungkan motivasi dengan bukti.',
  }
  return {
    id: 'att-1',
    activity_key: 'w01-l01-a1',
    activity_type: 'choose_best',
    attempt_number: 1,
    response: { option_id: 'b' },
    is_correct: true,
    score: 100,
    max_score: 100,
    created_at: '2026-12-20T08:05:00.000Z',
    result,
  }
}

function runDetail(attempted = false): RunDetail {
  return {
    run: runInProgress({ last_activity_key: attempted ? 'w01-l01-a1' : null }),
    world: duniaW01,
    lesson: lessonContent(),
    activity_states: [
      {
        activity_key: 'w01-l01-a1',
        activity_type: 'choose_best',
        attempt_count: attempted ? 1 : 0,
        latest_attempt: attempted ? attemptBenar() : null,
      },
    ],
    legacy_activity_states: [],
    progress: {
      completed_activities: attempted ? 1 : 0,
      total_activities: 1,
      ready_to_complete: attempted,
      next_activity_key: 'w01-l01-a1',
    },
    score: {
      earned: attempted ? 100 : 0,
      max: attempted ? 100 : 0,
      percent: attempted ? 100 : null,
      scored_activities: attempted ? 1 : 0,
      unscored_activities: 0,
    },
  }
}

function LokasiHasil() {
  const location = useLocation()
  return <p data-testid="lokasi-hasil">{location.pathname + location.search}</p>
}

describe('Belajar (pusat belajar)', () => {
  it('menampilkan jalur 10 dunia dari BE, continue, dan status terkunci tanpa katalog/stats lama', async () => {
    const data: LearningPath = {
      content_version: '1.0.0',
      summary: {
        total_worlds: 10,
        total_lessons: 45,
        total_activities: 135,
        completed_lessons: 1,
        in_progress_lessons: 1,
        not_started_lessons: 43,
        completed_worlds: 0,
        progress_percent: 2,
        next_lesson_key: 'w01-l02',
      },
      continue: {
        mode: 'resume',
        run_id: 'run-7',
        lesson_key: 'w01-l02',
        world_key: 'w01',
        lesson_title: 'Struktur Jawaban',
        world_title: 'Dasar Wawancara',
        completed_activities: 1,
        total_activities: 3,
        next_activity_key: 'w01-l02-a2',
        ready_to_complete: false,
        updated_at: '2026-12-20T08:10:00.000Z',
      },
      worlds: [
        {
          ...duniaW01,
          total_lessons: 4,
          completed_lessons: 1,
          progress_percent: 25,
          unlocked: true,
          status: 'in_progress',
          lessons: [lessonState()],
        },
        {
          ...duniaW02,
          total_lessons: 4,
          completed_lessons: 0,
          progress_percent: 0,
          unlocked: false,
          status: 'locked',
          lessons: [],
        },
      ],
    }
    vi.spyOn(learningApi, 'path').mockResolvedValue(data)

    render(
      <MemoryRouter>
        <Belajar />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Dasar Wawancara' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Kesan Pertama' })).toBeTruthy()
    expect(screen.getByText('Terkunci')).toBeTruthy()
    expect(screen.getByText(/1 dari 45 lesson selesai/)).toBeTruthy()
    expect(screen.getByText(/1 lesson sedang berjalan dan tersimpan otomatis/)).toBeTruthy()

    const linkDunia = screen.getByRole('link', { name: /Dasar Wawancara/ })
    expect(linkDunia.getAttribute('href')).toBe('/belajar/w01')
    expect(screen.queryByRole('link', { name: /Kesan Pertama/ })).toBeNull()

    const linkLanjut = screen.getByRole('link', { name: 'Lanjutkan belajar' })
    expect(linkLanjut.getAttribute('href')).toBe('/belajar/w01/w01-l02?run_id=run-7')

    // Stats lama, tab Unit/Resource, dan daftar datar sudah tidak ada di /belajar.
    expect(screen.queryByText('Resource disimpan')).toBeNull()
    expect(screen.queryByRole('tab')).toBeNull()
    expect(screen.queryByText('Unit')).toBeNull()
  })

  it('menampilkan error dengan tombol coba lagi lalu memuat ulang data', async () => {
    const data: LearningPath = {
      content_version: '1.0.0',
      summary: {
        total_worlds: 0,
        total_lessons: 0,
        total_activities: 0,
        completed_lessons: 0,
        in_progress_lessons: 0,
        not_started_lessons: 0,
        completed_worlds: 0,
        progress_percent: 0,
        next_lesson_key: null,
      },
      continue: null,
      worlds: [],
    }
    const spy = vi
      .spyOn(learningApi, 'path')
      .mockRejectedValueOnce(new ApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Gagal' }))
      .mockResolvedValueOnce(data)

    render(
      <MemoryRouter>
        <Belajar />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(/Belum ada dunia belajar yang tersedia/)).toBeTruthy()
  })
})

describe('WorldOverview', () => {
  it('menampilkan meta dunia dan status tiap lesson; lesson terkunci tidak punya tautan', async () => {
    const data: WorldDetail = {
      content_version: '1.0.0',
      world: {
        ...duniaW01,
        total_lessons: 3,
        completed_lessons: 1,
        progress_percent: 33,
        unlocked: true,
        status: 'in_progress',
      },
      lessons: [
        lessonState({
          key: 'w01-l01',
          title: 'Lesson Satu',
          completed: true,
          status: 'completed',
          latest_completed_run_id: 'run-1',
          runs_count: 2,
        }),
        lessonState({
          key: 'w01-l02',
          order: 2,
          title: 'Lesson Dua',
          in_progress: true,
          status: 'in_progress',
          active_run_id: 'run-2',
          active_run_number: 1,
          content_updated: true,
        }),
        lessonState({
          key: 'w01-l03',
          order: 3,
          title: 'Lesson Tiga',
          unlocked: false,
          status: 'locked',
          requires_lesson_key: 'w01-l02',
        }),
      ],
    }
    vi.spyOn(learningApi, 'world').mockResolvedValue(data)

    render(
      <MemoryRouter initialEntries={['/belajar/w01']}>
        <Routes>
          <Route path="/belajar/:worldKey" element={<WorldOverview />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Dasar Wawancara' })).toBeTruthy()
    expect(screen.getByText('1/3 lesson')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buka lagi' }).getAttribute('href')).toBe(
      '/belajar/w01/w01-l01',
    )
    expect(screen.getByRole('link', { name: 'Lihat hasil' }).getAttribute('href')).toBe(
      '/belajar/w01/w01-l01/hasil?run_id=run-1',
    )
    expect(screen.getByRole('link', { name: 'Lanjutkan' }).getAttribute('href')).toBe(
      '/belajar/w01/w01-l02?run_id=run-2',
    )
    expect(screen.getByText('Materi diperbarui')).toBeTruthy()
    expect(screen.getByText('Sesi berjalan tersimpan')).toBeTruthy()
    expect(screen.getByText(/Terkunci — selesaikan lesson sebelumnya/)).toBeTruthy()

    const hrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href') ?? '')
    expect(hrefs.some((href) => href.includes('w01-l03'))).toBe(false)
  })

  it('menampilkan state terkunci dunia tanpa tautan lesson', async () => {
    const data: WorldDetail = {
      content_version: '1.0.0',
      world: {
        ...duniaW02,
        total_lessons: 4,
        completed_lessons: 0,
        progress_percent: 0,
        unlocked: false,
        status: 'locked',
      },
      lessons: [
        lessonState({
          key: 'w02-l01',
          world_key: 'w02',
          title: 'Lesson Dunia Dua',
          unlocked: false,
          status: 'locked',
          requires_lesson_key: 'w01-l04',
        }),
      ],
    }
    vi.spyOn(learningApi, 'world').mockResolvedValue(data)

    render(
      <MemoryRouter initialEntries={['/belajar/w02']}>
        <Routes>
          <Route path="/belajar/:worldKey" element={<WorldOverview />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Kesan Pertama' })).toBeTruthy()
    expect(screen.getByText(/Dunia ini masih terkunci/)).toBeTruthy()
    expect(screen.queryByRole('link', { name: /Mulai lesson/ })).toBeNull()
  })
})

describe('LessonPlayer', () => {
  it('menampilkan lesson terkunci beserta tautan ke lesson prasyarat', async () => {
    vi.spyOn(learningApi, 'lesson').mockRejectedValue(
      new ApiError({
        status: 409,
        code: 'LESSON_LOCKED',
        message: 'Terkunci',
        details: {
          required_lesson_key: 'w01-l01',
          required_lesson_title: 'Lesson Prasyarat',
          required_world_key: 'w01',
        },
      }),
    )

    render(
      <MemoryRouter initialEntries={['/belajar/w01/w01-l02']}>
        <Routes>
          <Route path="/belajar/:worldKey/:lessonKey" element={<LessonPlayer />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Lesson masih terkunci' })).toBeTruthy()
    expect(screen.getByText(/Lesson Prasyarat/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buka lesson sebelumnya' }).getAttribute('href')).toBe(
      '/belajar/w01/w01-l01',
    )
  })

  it('alur lengkap: mulai sesi, tampilkan materi, kirim jawaban, lihat umpan balik, dan selesaikan lesson', async () => {
    const lessonSpy = vi.spyOn(learningApi, 'lesson').mockResolvedValue(lessonDetail())
    const startSpy = vi
      .spyOn(learningApi, 'startRun')
      .mockResolvedValue({ run: runInProgress(), resumed: false })
    const runSpy = vi
      .spyOn(learningApi, 'run')
      .mockResolvedValueOnce(runDetail(false))
      .mockResolvedValueOnce(runDetail(true))
    const submitSpy = vi
      .spyOn(learningApi, 'submitActivity')
      .mockResolvedValue({
        replay: false,
        attempt: attemptBenar(),
        run: runInProgress(),
        progress: { completed_activities: 1, total_activities: 1, ready_to_complete: true, next_activity_key: null },
        score: { earned: 100, max: 100, percent: 100, scored_activities: 1, unscored_activities: 0 },
      })
    const completeSpy = vi.spyOn(learningApi, 'completeRun').mockResolvedValue({
      already_completed: false,
      run: runInProgress({ status: 'completed', completed_at: '2026-12-20T08:20:00.000Z' }),
      result: {} as RunResult,
    })

    render(
      <MemoryRouter initialEntries={['/belajar/w01/w01-l01']}>
        <Routes>
          <Route path="/belajar/:worldKey/:lessonKey" element={<LessonPlayer />} />
          <Route path="/belajar/:worldKey/:lessonKey/hasil" element={<LokasiHasil />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Mengapa Wawancara Ada' })).toBeTruthy()
    expect(lessonSpy).toHaveBeenCalledWith('w01-l01')
    expect(screen.getByText(/Wawancara menguji kecocokan/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Mulai lesson' }))
    await waitFor(() => expect(startSpy).toHaveBeenCalledWith('w01-l01'))
    await waitFor(() => expect(runSpy).toHaveBeenCalledWith('run-1'))

    expect(await screen.findByText('Pilih jawaban yang paling tepat.')).toBeTruthy()
    expect(screen.getByText('0/1 aktivitas')).toBeTruthy()

    fireEvent.click(screen.getByRole('radio', { name: /ingin tumbuh di bidang ini/i }))
    fireEvent.click(screen.getByRole('button', { name: /kirim jawaban/i }))

    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1))
    expect(submitSpy).toHaveBeenCalledWith(
      'run-1',
      'w01-l01-a1',
      { option_id: 'b' },
      expect.stringMatching(/^learn-/),
    )
    expect(await screen.findByText(/Relevan dan spesifik/)).toBeTruthy()
    expect(screen.getByText('Semua aktivitas sudah dikerjakan')).toBeTruthy()
    expect(runSpy).toHaveBeenCalledTimes(2)

    fireEvent.click(screen.getByRole('button', { name: 'Selesaikan lesson' }))
    await waitFor(() => expect(completeSpy).toHaveBeenCalledWith('run-1'))
    await waitFor(() =>
      expect(screen.getByTestId('lokasi-hasil').textContent).toBe(
        '/belajar/w01/w01-l01/hasil?run_id=run-1',
      ),
    )
  })

  it('menampilkan error pengiriman dan mempertahankan idempotency key saat mencoba lagi', async () => {
    vi.spyOn(learningApi, 'lesson').mockResolvedValue(lessonDetail())
    vi.spyOn(learningApi, 'startRun').mockResolvedValue({ run: runInProgress(), resumed: false })
    vi.spyOn(learningApi, 'run').mockResolvedValue(runDetail(false))
    const submitSpy = vi
      .spyOn(learningApi, 'submitActivity')
      .mockRejectedValueOnce(new ApiError({ status: 503, code: 'INTERNAL_SERVER_ERROR', message: 'Gangguan' }))

    render(
      <MemoryRouter initialEntries={['/belajar/w01/w01-l01']}>
        <Routes>
          <Route path="/belajar/:worldKey/:lessonKey" element={<LessonPlayer />} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Mulai lesson' }))
    expect(await screen.findByText('Pilih jawaban yang paling tepat.')).toBeTruthy()

    fireEvent.click(screen.getByRole('radio', { name: /ingin tumbuh di bidang ini/i }))
    fireEvent.click(screen.getByRole('button', { name: /kirim jawaban/i }))

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByText(/kesalahan pada server/i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /kirim jawaban/i })).toHaveProperty('disabled', false)

    fireEvent.click(screen.getByRole('button', { name: /kirim jawaban/i }))
    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(2))
    const firstKey = submitSpy.mock.calls[0]?.[3]
    const secondKey = submitSpy.mock.calls[1]?.[3]
    expect(typeof firstKey).toBe('string')
    expect(secondKey).toBe(firstKey)
  })

  it('menampilkan state selesai dengan tautan hasil dan opsi mengulang lesson', async () => {
    const selesai = lessonState({
      completed: true,
      status: 'completed',
      completed_at: '2026-12-19T10:00:00.000Z',
      latest_completed_run_id: 'run-0',
      runs_count: 2,
    })
    vi.spyOn(learningApi, 'lesson').mockResolvedValue({
      ...lessonDetail(),
      state: selesai,
    })

    render(
      <MemoryRouter initialEntries={['/belajar/w01/w01-l01']}>
        <Routes>
          <Route path="/belajar/:worldKey/:lessonKey" element={<LessonPlayer />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Lesson selesai' })).toBeTruthy()
    expect(screen.getByText(/Dikerjakan 2 kali/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Lihat hasil terakhir' }).getAttribute('href')).toBe(
      '/belajar/w01/w01-l01/hasil?run_id=run-0',
    )
    expect(screen.getByRole('button', { name: 'Ulangi lesson' })).toBeTruthy()
  })
})

describe('LessonResult', () => {
  function hasilLesson(): RunResult {
    return {
      lesson_key: 'w01-l01',
      world_key: 'w01',
      lesson_title: 'Mengapa Wawancara Ada',
      world_title: 'Dasar Wawancara',
      run: runInProgress({ status: 'completed', completed_at: '2026-12-20T08:20:00.000Z' }),
      run_id: 'run-1',
      run_number: 1,
      status: 'completed',
      completed_at: '2026-12-20T08:20:00.000Z',
      content_version: '1.0.0',
      lesson_version: 1,
      current_content_version: '1.0.0',
      current_lesson_version: 1,
      content_updated: true,
      next_lesson_key: 'w01-l02',
      next_lesson_title: 'Struktur Jawaban',
      next_world_key: 'w01',
      is_last_lesson: false,
      score: { earned: 100, max: 100, percent: 100, scored_activities: 1, unscored_activities: 1 },
      score_note: 'Skor hanya dihitung dari aktivitas objektif. Latihan mandiri dan refleksi tidak diberi skor.',
      activity_summary: {
        total: 2,
        attempted: 2,
        objective_total: 1,
        objective_attempted: 1,
        subjective_total: 1,
        subjective_attempted: 1,
      },
      activities: [
        {
          activity_key: 'w01-l01-a1',
          activity_type: 'choose_best',
          instruction: 'Pilih jawaban yang paling tepat.',
          is_objective: true,
          attempt_count: 2,
          latest_attempt: attemptBenar(),
        },
        {
          activity_key: 'w01-l01-a2',
          activity_type: 'reflection',
          instruction: 'Tulis refleksi singkat.',
          is_objective: false,
          attempt_count: 1,
          latest_attempt: {
            id: 'att-2',
            activity_key: 'w01-l01-a2',
            activity_type: 'reflection',
            attempt_number: 1,
            response: { answers: { q1: 'Saya belajar bahwa bukti penting.' } },
            is_correct: null,
            score: null,
            max_score: null,
            created_at: '2026-12-20T08:15:00.000Z',
            result: {
              activity_key: 'w01-l01-a2',
              activity_type: 'reflection',
              scored: false,
              is_correct: null,
              score: null,
              max_score: null,
              grading: 'not_scored',
              note: 'Refleksi tidak dinilai otomatis.',
              answers: [
                { question_key: 'q1', question: 'Apa pelajaranmu?', answer: 'Saya belajar bahwa bukti penting.' },
              ],
            },
          },
        },
      ],
    }
  }

  it('menampilkan skor objektif, pembahasan, aktivitas tanpa skor, peringatan versi, dan langkah berikutnya', async () => {
    const spy = vi.spyOn(learningApi, 'lessonResult').mockResolvedValue(hasilLesson())

    render(
      <MemoryRouter initialEntries={['/belajar/w01/w01-l01/hasil?run_id=run-1']}>
        <Routes>
          <Route path="/belajar/:worldKey/:lessonKey/hasil" element={<LessonResult />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Mengapa Wawancara Ada' })).toBeTruthy()
    expect(spy).toHaveBeenCalledWith('w01-l01', 'run-1')
    expect(screen.getByText(/100 dari 100 poin \(100%\)/)).toBeTruthy()
    expect(
      screen.getByText(/1 aktivitas dinilai otomatis · 1 aktivitas tanpa skor/),
    ).toBeTruthy()
    expect(screen.getByText(/Skor hanya dihitung dari aktivitas objektif/)).toBeTruthy()
    expect(screen.getByText(/2 dari 2 aktivitas dikerjakan/)).toBeTruthy()
    expect(screen.getByText(/Materi lesson sudah diperbarui/)).toBeTruthy()
    expect(screen.getByText(/Relevan dan spesifik/)).toBeTruthy()
    expect(screen.getByText('Tidak dinilai otomatis')).toBeTruthy()
    expect(screen.getByText('Saya belajar bahwa bukti penting.')).toBeTruthy()
    expect(screen.getByText('Struktur Jawaban')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Lanjut ke lesson berikutnya' }).getAttribute('href')).toBe(
      '/belajar/w01/w01-l02',
    )
    expect(screen.getByRole('button', { name: 'Ulangi lesson ini' })).toBeTruthy()
  })

  it('menampilkan state belum ada hasil untuk lesson yang belum selesai', async () => {
    vi.spyOn(learningApi, 'lessonResult').mockRejectedValue(
      new ApiError({ status: 404, code: 'LESSON_RESULT_NOT_FOUND', message: 'Belum ada hasil' }),
    )

    render(
      <MemoryRouter initialEntries={['/belajar/w01/w01-l02/hasil']}>
        <Routes>
          <Route path="/belajar/:worldKey/:lessonKey/hasil" element={<LessonResult />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Belum ada hasil untuk lesson ini' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Buka lesson' }).getAttribute('href')).toBe(
      '/belajar/w01/w01-l02',
    )
  })

  it('mengulang lesson dari halaman hasil dengan membuat sesi baru', async () => {
    vi.spyOn(learningApi, 'lessonResult').mockResolvedValue(hasilLesson())
    const startSpy = vi
      .spyOn(learningApi, 'startRun')
      .mockResolvedValue({ run: runInProgress({ id: 'run-2', run_number: 2, is_repeat: true }), resumed: false })

    render(
      <MemoryRouter initialEntries={['/belajar/w01/w01-l01/hasil']}>
        <Routes>
          <Route path="/belajar/:worldKey/:lessonKey/hasil" element={<LessonResult />} />
          <Route path="/belajar/:worldKey/:lessonKey" element={<LokasiHasil />} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Ulangi lesson ini' }))
    await waitFor(() => expect(startSpy).toHaveBeenCalledWith('w01-l01'))
    await waitFor(() =>
      expect(screen.getByTestId('lokasi-hasil').textContent).toBe('/belajar/w01/w01-l01?run_id=run-2'),
    )
  })
})
