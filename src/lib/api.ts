/**
 * API client INKARIER.
 * - Sukses BE: { data, meta: { request_id } }
 * - Error BE:  { error: { code, message, retryable, details? }, request_id }
 * - Error Better Auth (/api/auth/*): { code?, message? }
 * Auth memakai cookie sesi Better Auth (credentials: 'include').
 */

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly retryable: boolean
  readonly details?: unknown
  readonly requestId?: string

  constructor(opts: { status: number; code: string; message: string; retryable?: boolean; details?: unknown; requestId?: string }) {
    super(opts.message)
    this.name = 'ApiError'
    this.status = opts.status
    this.code = opts.code
    this.retryable = opts.retryable ?? false
    this.details = opts.details
    this.requestId = opts.requestId
  }
}

type Metode = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type OpsiRequest = {
  body?: unknown
  query?: Record<string, string | number | boolean | null | undefined>
  /** Wajib untuk POST /interview/attempts/:id/submit */
  idempotencyKey?: string
  signal?: AbortSignal
}

function buatUrl(path: string, query?: OpsiRequest['query']) {
  const url = new URL(BASE + path, location.origin)
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v))
  }
  return BASE ? url.toString() : url.pathname + url.search
}

/** Request mentah; mengembalikan JSON utuh (tanpa membuka `data`). */
export async function requestRaw<T = unknown>(metode: Metode, path: string, opsi: OpsiRequest = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (opsi.body !== undefined) headers['Content-Type'] = 'application/json'
  if (opsi.idempotencyKey) headers['Idempotency-Key'] = opsi.idempotencyKey

  let res: Response
  try {
    res = await fetch(buatUrl(path, opsi.query), {
      method: metode,
      headers,
      credentials: 'include',
      body: opsi.body !== undefined ? JSON.stringify(opsi.body) : undefined,
      signal: opsi.signal,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: navigator.onLine ? 'Server tidak dapat dihubungi. Coba lagi sebentar lagi.' : 'Kamu sedang offline. Periksa koneksi internet.',
      retryable: true,
    })
  }

  const teks = await res.text()
  let json: unknown = null
  if (teks) {
    try {
      json = JSON.parse(teks)
    } catch {
      json = null
    }
  }

  if (!res.ok) {
    const j = (json ?? {}) as { error?: { code?: string; message?: string; retryable?: boolean; details?: unknown }; code?: string; message?: string; request_id?: string }
    throw new ApiError({
      status: res.status,
      code: j.error?.code ?? j.code ?? `HTTP_${res.status}`,
      message: j.error?.message ?? j.message ?? res.statusText ?? 'Terjadi kesalahan.',
      retryable: j.error?.retryable ?? (res.status >= 500 || res.status === 429),
      details: j.error?.details,
      requestId: j.request_id ?? res.headers.get('X-Request-Id') ?? undefined,
    })
  }
  return json as T
}

/** Request ke /api/v1/* dan membuka amplop `{ data }`. */
async function request<T>(metode: Metode, path: string, opsi?: OpsiRequest): Promise<T> {
  const json = await requestRaw<{ data: T }>(metode, path, opsi)
  return json?.data as T
}

export const api = {
  get: <T>(path: string, opsi?: Omit<OpsiRequest, 'body'>) => request<T>('GET', path, opsi),
  post: <T>(path: string, body?: unknown, opsi?: Omit<OpsiRequest, 'body'>) => request<T>('POST', path, { ...opsi, body: body ?? {} }),
  put: <T>(path: string, body?: unknown, opsi?: Omit<OpsiRequest, 'body'>) => request<T>('PUT', path, { ...opsi, body }),
  patch: <T>(path: string, body?: unknown, opsi?: Omit<OpsiRequest, 'body'>) => request<T>('PATCH', path, { ...opsi, body }),
  del: <T>(path: string, opsi?: Omit<OpsiRequest, 'body'>) => request<T>('DELETE', path, opsi),
}

/** Kunci idempotensi unik untuk satu aksi submit. */
export function buatIdempotencyKey(prefix = 'fe') {
  return `${prefix}-${crypto.randomUUID()}`
}

const PESAN_KODE: Record<string, string> = {
  UNAUTHORIZED: 'Sesi kamu sudah berakhir. Silakan masuk lagi.',
  FORBIDDEN: 'Kamu tidak punya akses ke halaman ini.',
  RATE_LIMITED: 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
  USER_ALREADY_EXISTS: 'Email ini sudah terdaftar. Silakan masuk.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Email ini sudah terdaftar. Silakan masuk.',
  INVALID_EMAIL_OR_PASSWORD: 'Email atau password salah.',
  PROVIDER_NOT_FOUND: 'Login Google belum diaktifkan pada server. Silakan masuk dengan email dan password.',
  INVALID_EMAIL: 'Format email tidak valid.',
  PASSWORD_TOO_SHORT: 'Password minimal 8 karakter.',
  PASSWORD_TOO_LONG: 'Password terlalu panjang.',
  EMAIL_NOT_VERIFIED: 'Email belum diverifikasi. Cek kotak masuk email kamu.',
  AI_SERVICE_NOT_CONFIGURED: 'Layanan AI belum dikonfigurasi pada server sehingga pertanyaan dan evaluasi otomatis belum tersedia saat ini.',
  AI_SERVICE_UNREACHABLE: 'Layanan AI sedang tidak dapat dihubungi. Jawabanmu tetap tersimpan; coba lagi nanti.',
  AI_SERVICE_TIMEOUT: 'Waktu tunggu layanan AI habis. Jawabanmu tetap tersimpan; silakan coba lagi.',
  AI_SERVICE_INVALID_RESPONSE: 'Layanan AI mengembalikan respons yang tidak sesuai kontrak. Coba lagi beberapa saat lagi.',
  AI_SERVICE_HTTP_ERROR: 'Layanan AI sedang mengalami gangguan. Jawabanmu tetap tersimpan; coba lagi nanti.',
  INSUFFICIENT_QUESTION_BANK: 'Bank soal belum mencukupi untuk jumlah pertanyaan dan bahasa yang dipilih.',
  ONBOARDING_INCOMPLETE: 'Masih ada data onboarding wajib yang belum lengkap.',
  TARGET_NOT_FOUND: 'Target pekerjaan tidak ditemukan.',
  SESSION_NOT_FOUND: 'Sesi wawancara tidak ditemukan.',
  SESSION_ALREADY_COMPLETED: 'Sesi yang sudah selesai tidak dapat dibatalkan.',
  INVALID_SESSION_TRANSITION: 'Status sesi tidak memungkinkan aksi ini.',
  INVALID_SESSION_STATE: 'Status sesi tidak memungkinkan perubahan ini.',
  DUPLICATE_TURN_ORDER: 'Urutan pertanyaan sudah ada di sesi ini.',
  PREVIOUS_TURN_NOT_EVALUATED: 'Jawaban sebelumnya harus disimpan dan dievaluasi terlebih dahulu sebelum meminta pertanyaan berikutnya.',
  QUESTION_GENERATION_IN_PROGRESS: 'Pertanyaan berikutnya sedang dibuat. Tunggu sebentar lalu coba lagi.',
  TURN_NOT_FOUND: 'Pertanyaan wawancara tidak ditemukan.',
  ATTEMPT_NOT_FOUND: 'Jawaban wawancara tidak ditemukan.',
  ATTEMPT_ALREADY_EVALUATED: 'Jawaban ini sudah dievaluasi. Buat percobaan baru untuk mengulang.',
  ATTEMPT_EVALUATING: 'Jawaban sedang dievaluasi dan belum dapat diubah.',
  EVALUATION_IN_PROGRESS: 'Evaluasi untuk jawaban ini sedang diproses.',
  LEARNING_UNIT_NOT_FOUND: 'Unit materi belajar tidak ditemukan.',
  WORLD_NOT_FOUND: 'Dunia belajar tidak ditemukan.',
  LESSON_NOT_FOUND: 'Pelajaran tidak ditemukan.',
  LESSON_LOCKED: 'Lesson ini masih terkunci. Selesaikan lesson sebelumnya terlebih dahulu.',
  LESSON_RESULT_NOT_FOUND: 'Lesson ini belum memiliki hasil. Selesaikan lesson terlebih dahulu.',
  ACTIVITY_NOT_FOUND: 'Aktivitas tidak ditemukan pada lesson ini.',
  ACTIVITIES_INCOMPLETE: 'Selesaikan semua aktivitas lesson sebelum menandai selesai.',
  RUN_NOT_FOUND: 'Sesi belajar tidak ditemukan.',
  RUN_COMPLETED: 'Sesi belajar ini sudah selesai. Ulangi lesson untuk mencoba lagi.',
  RUN_NOT_COMPLETED: 'Selesaikan lesson terlebih dahulu untuk melihat hasilnya.',
  RESOURCE_NOT_FOUND: 'Sumber belajar tidak ditemukan.',
  CONSENT_NOT_FOUND: 'Catatan izin tidak ditemukan.',
  IDEMPOTENCY_CONFLICT: 'Jawaban berubah sejak pengiriman sebelumnya. Kirim ulang untuk dinilai.',
  VALIDATION_ERROR: 'Data yang dikirim tidak valid. Periksa kembali isianmu.',
  NOT_FOUND: 'Data atau halaman yang diminta tidak ditemukan.',
  PAYLOAD_TOO_LARGE: 'Ukuran data yang dikirim melebihi batas.',
  INTERNAL_SERVER_ERROR: 'Terjadi kesalahan pada server. Coba lagi sebentar lagi.',
}

/** Pesan yang bisa dipahami pengguna untuk error apa pun. */
export function pesanError(e: unknown): string {
  if (e instanceof ApiError) {
    if (PESAN_KODE[e.code]) return PESAN_KODE[e.code]
    if (e.status === 0) return e.message
    if (e.status >= 500) return 'Server sedang bermasalah. Coba lagi sebentar lagi.'
    return e.message
  }
  return 'Terjadi kesalahan yang tidak terduga.'
}
