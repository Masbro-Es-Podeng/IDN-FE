import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ActivityRenderer } from '../src/components/belajar/ActivityRenderer'
import { UmpanBalik } from '../src/components/belajar/UmpanBalik'
import type {
  AttemptResult,
  AttemptView,
  LearningActivity,
} from '../src/lib/learningApi'

function aktivitas<T extends LearningActivity['type']>(
  type: T,
  extra: Record<string, unknown>,
): LearningActivity {
  return {
    key: 'w01-l01-a1',
    type,
    instruction: 'Kerjakan aktivitas ini.',
    required: true,
    is_objective: type !== 'independent_practice' && type !== 'reflection',
    max_score: type === 'independent_practice' || type === 'reflection' ? null : 100,
    ...extra,
  } as unknown as LearningActivity
}

function attemptDari(result: AttemptResult, extra: Partial<AttemptView> = {}): AttemptView {
  return {
    id: 'att-1',
    activity_key: result.activity_key,
    activity_type: result.activity_type,
    attempt_number: 1,
    response: {},
    is_correct: result.is_correct,
    score: result.score,
    max_score: result.max_score,
    created_at: '2026-12-20T08:00:00.000Z',
    result,
    ...extra,
  }
}

describe('ActivityRenderer - form interaktif', () => {
  it('choose_best: memilih satu opsi, mengirim option_id, dan tidak membocorkan kunci sebelum submit', () => {
    const onSubmit = vi.fn()
    const activity = aktivitas('choose_best', {
      question: 'Ceritakan tentang dirimu.',
      options: [
        { id: 'a', text: 'Saya lulusan baru yang sedang mencari kerja.' },
        { id: 'b', text: 'Saya lulusan Akuntansi dengan pengalaman magang audit.' },
      ],
    })
    render(
      <ActivityRenderer
        activity={activity}
        attempt={null}
        showResult={false}
        submitting={false}
        error={null}
        allowRetry
        onSubmit={onSubmit}
        onRetry={vi.fn()}
      />,
    )

    expect(screen.getByText('Pertanyaan wawancara')).toBeTruthy()
    expect(screen.queryByText(/kunci jawaban/i)).toBeNull()
    expect(screen.queryByRole('button', { name: /kirim jawaban/i })).toHaveProperty('disabled', true)

    fireEvent.click(screen.getByRole('radio', { name: /Akuntansi dengan pengalaman magang/i }))
    fireEvent.click(screen.getByRole('button', { name: /kirim jawaban/i }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({ option_id: 'b' })
  })

  it('spot_mistake: memilih beberapa opsi dan mengirim option_ids', () => {
    const onSubmit = vi.fn()
    const activity = aktivitas('spot_mistake', {
      scenario: 'Saya orangnya rajin dan suka bekerja keras.',
      instruction: 'Tandai semua kesalahan.',
      options: [
        { id: 'a', text: 'Tidak menyebut posisi yang dilamar' },
        { id: 'b', text: 'Nada bicara cukup percaya diri' },
        { id: 'c', text: 'Klaim terlalu umum tanpa bukti' },
      ],
    })
    render(
      <ActivityRenderer
        activity={activity}
        attempt={null}
        showResult={false}
        submitting={false}
        error={null}
        allowRetry
        onSubmit={onSubmit}
        onRetry={vi.fn()}
      />,
    )

    const tombol = screen.getByRole('button', { name: /kirim jawaban/i })
    expect(tombol).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByRole('checkbox', { name: /Tidak menyebut posisi/i }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Klaim terlalu umum/i }))
    fireEvent.click(tombol)

    expect(onSubmit).toHaveBeenCalledWith({ option_ids: ['a', 'c'] })
  })

  it('build_answer: mengubah urutan bagian lalu mengirim order sesuai tampilan', () => {
    const onSubmit = vi.fn()
    const activity = aktivitas('build_answer', {
      instruction: 'Susun jawaban STAR.',
      parts: [
        { id: 'p1', text: 'Saat itu saya ditugaskan menangani audit.' },
        { id: 'p2', text: 'Saya membagi tugas dan menyusun jadwal.' },
        { id: 'p3', text: 'Audit selesai tepat waktu tanpa temuan.' },
      ],
    })
    render(
      <ActivityRenderer
        activity={activity}
        attempt={null}
        showResult={false}
        submitting={false}
        error={null}
        allowRetry
        onSubmit={onSubmit}
        onRetry={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Turunkan bagian 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Naikkan bagian 3' }))
    fireEvent.click(screen.getByRole('button', { name: /kirim urutan/i }))

    expect(onSubmit).toHaveBeenCalledWith({ order: ['p2', 'p3', 'p1'] })
  })

  it('compare_answers: menampilkan kriteria dan mengirim option_id jawaban lebih baik', () => {
    const onSubmit = vi.fn()
    const activity = aktivitas('compare_answers', {
      instruction: 'Pilih jawaban yang lebih baik.',
      criteria: ['Spesifik', 'Menyebut dampak'],
      answers: [
        { id: 'ans-1', text: 'Saya mengatur ulang antrean dan menurunkan waktu tunggu 30%.' },
        { id: 'ans-2', text: 'Saya hebat mengatur antrean.' },
      ],
    })
    render(
      <ActivityRenderer
        activity={activity}
        attempt={null}
        showResult={false}
        submitting={false}
        error={null}
        allowRetry
        onSubmit={onSubmit}
        onRetry={vi.fn()}
      />,
    )

    expect(screen.getByText('Spesifik')).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: /menurunkan waktu tunggu 30%/i }))
    fireEvent.click(screen.getByRole('button', { name: /kirim pilihan/i }))

    expect(onSubmit).toHaveBeenCalledWith({ option_id: 'ans-1' })
  })

  it('what_would_you_say dan scenario_challenge memakai pilihan tunggal', () => {
    const onSubmit = vi.fn()
    const activity = aktivitas('scenario_challenge', {
      scenario: 'Wawancara tinggal 5 menit, kamu belum diberi kesempatan bertanya.',
      question: 'Apa yang kamu lakukan?',
      instruction: 'Pilih respons terbaik.',
      options: [
        { id: 's1', text: 'Bertanya singkat: hal terpenting apa yang perlu saya pahami tentang peran ini?' },
        { id: 's2', text: 'Diam saja sampai pewawancara menutup sesi.' },
      ],
    })
    render(
      <ActivityRenderer
        activity={activity}
        attempt={null}
        showResult={false}
        submitting={false}
        error={null}
        allowRetry
        onSubmit={onSubmit}
        onRetry={vi.fn()}
      />,
    )

    expect(screen.getByText('Situasi')).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: /Bertanya singkat/i }))
    fireEvent.click(screen.getByRole('button', { name: /kirim jawaban/i }))
    expect(onSubmit).toHaveBeenCalledWith({ option_id: 's1' })
  })

  it('independent_practice: menonaktifkan kirim di bawah min_chars dan tidak mengirim jawaban otomatis', () => {
    const onSubmit = vi.fn()
    const activity = aktivitas('independent_practice', {
      instruction: 'Tulis jawaban "ceritakan kelebihanmu".',
      guide: ['Gunakan STAR', 'Sebutkan dampak terukur'],
      rubric: [{ criterion: 'Struktur', guidance: 'Runtut dan mudah diikuti' }],
      min_chars: 20,
      is_objective: false,
      max_score: null,
    })
    render(
      <ActivityRenderer
        activity={activity}
        attempt={null}
        showResult={false}
        submitting={false}
        error={null}
        allowRetry
        onSubmit={onSubmit}
        onRetry={vi.fn()}
      />,
    )

    const area = screen.getByRole('textbox')
    const tombol = screen.getByRole('button', { name: /kirim untuk ditinjau/i })
    expect(tombol).toHaveProperty('disabled', true)
    expect(screen.getByText(/tidak dinilai otomatis/i)).toBeTruthy()

    fireEvent.change(area, { target: { value: 'Terlalu pendek' } })
    expect(tombol).toHaveProperty('disabled', true)

    const jawaban = 'Saat menjadi ketua panitia, saya membagi tugas dan acara selesai tepat waktu.'
    fireEvent.change(area, { target: { value: jawaban } })
    expect(tombol).toHaveProperty('disabled', false)
    fireEvent.click(tombol)

    expect(onSubmit).toHaveBeenCalledWith({ text: jawaban })
  })

  it('reflection: mewajibkan semua pertanyaan cukup panjang lalu mengirim answers ter-trim', () => {
    const onSubmit = vi.fn()
    const activity = aktivitas('reflection', {
      instruction: 'Renungkan pengalamanmu.',
      min_chars: 5,
      is_objective: false,
      max_score: null,
      questions: [
        { key: 'q1', text: 'Apa yang sudah kamu kuasai?' },
        { key: 'q2', text: 'Apa yang ingin kamu perbaiki?' },
      ],
    })
    render(
      <ActivityRenderer
        activity={activity}
        attempt={null}
        showResult={false}
        submitting={false}
        error={null}
        allowRetry
        onSubmit={onSubmit}
        onRetry={vi.fn()}
      />,
    )

    const areas = screen.getAllByRole('textbox')
    const tombol = screen.getByRole('button', { name: /kirim refleksi/i })
    expect(tombol).toHaveProperty('disabled', true)

    fireEvent.change(areas[0]!, { target: { value: '  cerita  ' } })
    expect(tombol).toHaveProperty('disabled', true)
    fireEvent.change(areas[1]!, { target: { value: '  latihan rutin  ' } })
    expect(tombol).toHaveProperty('disabled', false)
    fireEvent.click(tombol)

    expect(onSubmit).toHaveBeenCalledWith({
      answers: { q1: 'cerita', q2: 'latihan rutin' },
    })
  })
})

describe('ActivityRenderer - umpan balik setelah submit', () => {
  it('choose_best menampilkan skor, umpan balik per opsi, kunci, penjelasan, dan tombol coba lagi', () => {
    const onRetry = vi.fn()
    const activity = aktivitas('choose_best', {
      options: [
        { id: 'a', text: 'Opsi A' },
        { id: 'b', text: 'Opsi B' },
      ],
    })
    const attempt = attemptDari({
      activity_key: activity.key,
      activity_type: 'choose_best',
      scored: true,
      is_correct: false,
      score: 0,
      max_score: 100,
      selected_option_id: 'a',
      correct_option_id: 'b',
      options: [
        { id: 'a', text: 'Opsi A', selected: true, is_correct: false, feedback: 'Terlalu umum.' },
        { id: 'b', text: 'Opsi B', selected: false, is_correct: true, feedback: 'Spesifik dan relevan.' },
      ],
      explanation: 'Jawaban terbaik menyebut peran dan dampak.',
    })

    render(
      <ActivityRenderer
        activity={activity}
        attempt={attempt}
        showResult
        submitting={false}
        error={null}
        allowRetry
        onSubmit={vi.fn()}
        onRetry={onRetry}
      />,
    )

    expect(screen.getByText('Belum tepat')).toBeTruthy()
    expect(screen.getByText('Skor 0/100')).toBeTruthy()
    expect(screen.getByText('Jawabanmu')).toBeTruthy()
    expect(screen.getByText('Kunci jawaban')).toBeTruthy()
    expect(screen.getByText(/Terlalu umum/)).toBeTruthy()
    expect(screen.getByText(/Spesifik dan relevan/)).toBeTruthy()
    expect(screen.getByText(/Jawaban terbaik menyebut peran/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /kirim jawaban/i })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('independent_practice menampilkan "Tidak dinilai otomatis", rubrik, dan model jawaban tanpa skor', () => {
    const activity = aktivitas('independent_practice', {
      guide: [],
      rubric: [{ criterion: 'Struktur', guidance: 'Runtut' }],
      min_chars: 5,
      is_objective: false,
      max_score: null,
    })
    const attempt = attemptDari({
      activity_key: activity.key,
      activity_type: 'independent_practice',
      scored: false,
      is_correct: null,
      score: null,
      max_score: null,
      grading: 'self_review',
      note: 'Latihan ini tidak dinilai otomatis. Bandingkan jawabanmu dengan rubrik.',
      submitted_text: 'Jawaban latihan saya.',
      rubric: [{ criterion: 'Struktur', guidance: 'Runtut' }],
      model_answer: 'Contoh jawaban pembanding.',
    })

    render(<UmpanBalik attempt={attempt} />)

    expect(screen.getAllByText('Tidak dinilai otomatis').length).toBeGreaterThan(0)
    expect(screen.getByText(/Tanpa skor otomatis dan tanpa penilaian AI/i)).toBeTruthy()
    expect(screen.getByText('Jawaban latihan saya.')).toBeTruthy()
    expect(screen.getByText('Struktur')).toBeTruthy()
    expect(screen.getByText('Contoh jawaban pembanding.')).toBeTruthy()
    expect(screen.queryByText(/^Skor /)).toBeNull()
  })

  it('reflection menampilkan jawaban refleksi tanpa skor dan tanpa klaim penilaian AI', () => {
    const attempt = attemptDari({
      activity_key: 'w01-l01-a3',
      activity_type: 'reflection',
      scored: false,
      is_correct: null,
      score: null,
      max_score: null,
      grading: 'not_scored',
      note: 'Refleksi dicatat untuk dirimu sendiri dan tidak dinilai otomatis.',
      answers: [
        { question_key: 'q1', question: 'Apa yang sudah kamu kuasai?', answer: 'Struktur STAR.' },
      ],
    })

    render(<UmpanBalik attempt={attempt} />)

    expect(screen.getByText('Tidak dinilai otomatis')).toBeTruthy()
    expect(screen.getByText('Apa yang sudah kamu kuasai?')).toBeTruthy()
    expect(screen.getByText('Struktur STAR.')).toBeTruthy()
    expect(screen.queryByText(/Skor /)).toBeNull()
  })

  it('scenario_challenge menampilkan skor opsi, konsekuensi, opsi terbaik, dan penjelasan', () => {
    const attempt = attemptDari({
      activity_key: 'w06-l01-a2',
      activity_type: 'scenario_challenge',
      scored: true,
      is_correct: false,
      score: 60,
      max_score: 100,
      selected_option_id: 'o2',
      options: [
        { id: 'o1', text: 'Bertanya dengan ringkas.', score: 100, feedback: 'Tepat.', consequence: 'Pewawancara menghargai inisiatif.', selected: false, is_best: true },
        { id: 'o2', text: 'Diam saja.', score: 60, feedback: 'Kurang proaktif.', consequence: 'Kesempatan bertanya hilang.', selected: true, is_best: false },
      ],
      explanation: 'Gunakan sisa waktu untuk pertanyaan berdampak.',
    })

    render(<UmpanBalik attempt={attempt} />)

    expect(screen.getByText('Skor 60/100')).toBeTruthy()
    expect(screen.getByText(/Konsekuensi: Kesempatan bertanya hilang/)).toBeTruthy()
    expect(screen.getByText('Kunci jawaban')).toBeTruthy()
    expect(screen.getByText(/Gunakan sisa waktu/)).toBeTruthy()
  })

  it('build_answer dan compare_answers menampilkan kunci serta pembahasan dari BE', () => {
    const build = attemptDari({
      activity_key: 'a1',
      activity_type: 'build_answer',
      scored: true,
      is_correct: false,
      score: 67,
      max_score: 100,
      scoring_rule: 'Skor dihitung dari jumlah posisi yang benar.',
      parts: [
        { id: 'p1', text: 'Situasi', submitted_position: 1, correct_position: 1, position_correct: true },
        { id: 'p2', text: 'Aksi', submitted_position: 3, correct_position: 2, position_correct: false },
        { id: 'p3', text: 'Hasil', submitted_position: 2, correct_position: 3, position_correct: false },
      ],
      explanation: 'Urutan STAR: Situasi, Aksi, Hasil.',
    })
    const { rerender } = render(<UmpanBalik attempt={build} />)
    expect(screen.getByText('Skor 67/100')).toBeTruthy()
    expect(screen.getByText(/Urutan STAR/)).toBeTruthy()
    expect(screen.getByText(/posisi 3/)).toBeTruthy()

    const compare = attemptDari({
      activity_key: 'a2',
      activity_type: 'compare_answers',
      scored: true,
      is_correct: true,
      score: 100,
      max_score: 100,
      selected_option_id: 'ans-1',
      better_option_id: 'ans-1',
      criteria: ['Spesifik'],
      answers: [
        { id: 'ans-1', text: 'Jawaban spesifik.', analysis: 'Menyebut angka.', selected: true, is_better: true },
        { id: 'ans-2', text: 'Jawaban umum.', analysis: 'Tanpa bukti.', selected: false, is_better: false },
      ],
      explanation: 'Angka membuat klaim lebih kuat.',
    })
    rerender(<UmpanBalik attempt={compare} />)
    expect(screen.getByText('Tepat')).toBeTruthy()
    expect(screen.getByText('Menyebut angka.')).toBeTruthy()
    expect(screen.getByText('Angka membuat klaim lebih kuat.')).toBeTruthy()
  })

  it('menampilkan pesan yang jujur saat rincian attempt lama tidak tersedia', () => {
    const attempt = attemptDari({
      activity_key: 'a1',
      activity_type: 'build_answer',
      scored: true,
      is_correct: true,
      score: 100,
      max_score: 100,
      unavailable_details: true,
      note: 'Rincian pembahasan tidak tersedia untuk versi materi ini.',
    })
    render(<UmpanBalik attempt={attempt} />)
    expect(screen.getByText('Hasil tersimpan')).toBeTruthy()
    expect(screen.getByText('Skor: 100/100')).toBeTruthy()
  })
})
