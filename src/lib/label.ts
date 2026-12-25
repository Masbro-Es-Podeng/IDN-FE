import type { DimensiStar, StatusBukti } from './tipeApi'

export const URUTAN_STAR: DimensiStar[] = ['SITUATION', 'TASK', 'ACTION', 'RESULT', 'RELEVANCE', 'COMMUNICATION_CLARITY']
export const DIMENSI_STAR: Record<DimensiStar, { nama: string; ket: string }> = {
  SITUATION: { nama: 'Situation', ket: 'Konteks atau situasi yang kamu hadapi' },
  TASK: { nama: 'Task', ket: 'Tugas atau tanggung jawabmu' },
  ACTION: { nama: 'Action', ket: 'Langkah konkret yang kamu lakukan' },
  RESULT: { nama: 'Result', ket: 'Hasil atau dampaknya' },
  RELEVANCE: { nama: 'Relevance', ket: 'Kesesuaian jawaban dengan pertanyaan' },
  COMMUNICATION_CLARITY: { nama: 'Clarity', ket: 'Kejelasan penyampaian' },
}
export const STATUS_BUKTI: Record<StatusBukti, string> = {
  EVIDENCE_FOUND: 'Ada bukti',
  NOT_MENTIONED: 'Tidak disebutkan',
  AMBIGUOUS: 'Kurang jelas',
  NOT_APPLICABLE: 'Tidak relevan',
}
const ALASAN_KECUKUPAN: Record<string, string> = {
  RUBRIC_SCORING_DISABLED_PENDING_APPROVAL: 'Rubrik penilaian belum disetujui, jadi skor belum diaktifkan.',
  TRANSCRIPT_TOO_SHORT: 'Jawaban terlalu singkat untuk dinilai.',
  AI_EXTRACTION_REPORTED_INSUFFICIENT: 'Bukti STAR yang ditemukan belum cukup.',
  AI_REPORTED_INSUFFICIENT_EVIDENCE: 'Bukti STAR yang ditemukan belum cukup.',
  UNVERIFIED_AI_QUOTES_REJECTED: 'Sebagian kutipan tidak cocok persis dengan jawabanmu sehingga ditolak.',
  INSUFFICIENT_VERIFIED_DIMENSIONS: 'Belum cukup dimensi STAR yang terbukti dari jawabanmu.',
}
export function alasanKecukupan(kode: string) {
  if (ALASAN_KECUKUPAN[kode]) return ALASAN_KECUKUPAN[kode]
  if (kode.startsWith('MISSING_CORE_DIMENSION_')) {
    const d = kode.replace('MISSING_CORE_DIMENSION_', '') as DimensiStar
    return `Bagian ${DIMENSI_STAR[d]?.nama ?? d} (${DIMENSI_STAR[d]?.ket.toLowerCase() ?? 'inti'}) belum terbukti dari jawabanmu.`
  }
  if (kode === 'AI_UNAVAILABLE_AI_SERVICE_NOT_CONFIGURED' || kode === 'FAILED_AI_SERVICE_NOT_CONFIGURED') {
    return 'Layanan AI belum dikonfigurasi pada server sehingga evaluasi belum tersedia.'
  }
  if (kode.startsWith('AI_UNAVAILABLE_') || kode.startsWith('AI_FALLBACK_') || kode.startsWith('FAILED_AI_SERVICE_')) {
    return 'Layanan evaluasi sedang tidak tersedia, jadi penilaian belum bisa dilakukan.'
  }
  return kode
}
export const STATUS_SESI: Record<string, string> = { created: 'Belum dimulai', in_progress: 'Berlangsung', paused: 'Dijeda', completed: 'Selesai', cancelled: 'Dibatalkan', failed: 'Gagal' }
export const JENIS_INTERVIEW: Record<string, { nama: string; ket: string }> = {
  general: { nama: 'Umum', ket: 'Campuran pertanyaan dasar wawancara kerja' },
  hr: { nama: 'HRD', ket: 'Motivasi, kepribadian, ekspektasi' },
  behavioral: { nama: 'Perilaku (STAR)', ket: 'Cerita pengalaman nyata: situasi, tugas, aksi, hasil' },
  technical: { nama: 'Teknis', ket: 'Pengetahuan dan cara kerja sesuai posisi' },
  case_study: { nama: 'Studi kasus', ket: 'Memecahkan masalah dari skenario' },
  mixed: { nama: 'Campuran', ket: 'Gabungan beberapa jenis di atas' },
}
export const TINGKAT_PENGALAMAN: Record<string, string> = { none: 'Belum ada pengalaman', beginner: 'Pemula', intermediate: 'Menengah', advanced: 'Berpengalaman' }
export const BAHASA_INTERVIEW: Record<string, string> = { 'id-ID': 'Bahasa Indonesia', 'en-US': 'English' }
export const STATUS_LAPORAN: Record<string, string> = { pending: 'Belum dievaluasi', processing: 'Sebagian dievaluasi', completed: 'Selesai dievaluasi', failed: 'Evaluasi gagal' }

export function tanggalLokal(iso: string | null | undefined, locale: 'id-ID' | 'en-US' = 'id-ID') {
  return iso ? new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
}

export function tanggalID(iso: string | null | undefined) {
  return tanggalLokal(iso, 'id-ID')
}
