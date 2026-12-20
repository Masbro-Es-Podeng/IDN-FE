import type { DimensiRiasec, DimensiStar, JenisBukti, StatusBukti, StatusSkill } from './tipeApi'

export const DIMENSI: Record<DimensiRiasec, { nama: string; ket: string }> = {
  R: { nama: 'Realistic', ket: 'Praktis: merakit, memperbaiki, bekerja dengan alat atau sistem nyata' },
  I: { nama: 'Investigative', ket: 'Menyelidik: menganalisis, meneliti, memecahkan masalah' },
  A: { nama: 'Artistic', ket: 'Kreatif: mendesain, menulis, mengekspresikan ide' },
  S: { nama: 'Social', ket: 'Sosial: membantu, mengajar, melayani orang lain' },
  E: { nama: 'Enterprising', ket: 'Wirausaha: memimpin, membujuk, mengambil keputusan bisnis' },
  C: { nama: 'Conventional', ket: 'Teratur: mengelola data, administrasi, prosedur yang rapi' },
}

export const URUTAN_DIMENSI: DimensiRiasec[] = ['R', 'I', 'A', 'S', 'E', 'C']

/** Label skala respons; jatuh ke angka bila skala bukan 1–5. */
export function labelSkala(min: number, max: number): { nilai: number; label: string }[] {
  const lima = ['Sangat tidak sesuai', 'Tidak sesuai', 'Netral', 'Sesuai', 'Sangat sesuai']
  const hasil: { nilai: number; label: string }[] = []
  for (let n = min; n <= max; n++) hasil.push({ nilai: n, label: min === 1 && max === 5 ? lima[n - 1] : String(n) })
  return hasil
}

export const ALASAN: Record<string, string> = {
  EXPLORATORY_RECOMMENDATION: 'Saran eksploratif, bukan keputusan',
  CATALOG_TEAM_CURATED: 'Dari katalog kurasi tim',
  INSUFFICIENT_SIGNALS: 'Data profil masih sedikit',
  RIASEC_STRONG_FIT: 'Sangat dekat dengan pola minatmu',
  RIASEC_MATCH: 'Cocok dengan pola minatmu',
  RIASEC_TOP_INTEREST: 'Terkait minat teratasmu',
  INTEREST_MATCH: 'Sesuai bidang yang kamu pilih',
  TARGET_ROLE_MATCH: 'Sesuai posisi incaranmu',
  SKILLS_PROGRESS: 'Didukung progres skill-mu',
  EDUCATION_MATCH: 'Sesuai latar pendidikan',
  PRACTICE_HISTORY: 'Pernah kamu latih',
  LOCALE_MATCH: 'Tersedia dalam bahasamu',
  SKILLS_UNKNOWN: 'Skill-mu belum diisi',
  PRACTICE_HISTORY_UNKNOWN: 'Belum ada riwayat latihan',
}

/** Alasan yang informatif saja (dua kode pertama selalu ada). */
export function alasanPenting(kode: string[]) {
  return kode.filter((k) => k !== 'EXPLORATORY_RECOMMENDATION' && k !== 'CATALOG_TEAM_CURATED').map((k) => ALASAN[k] ?? k)
}

export const LANGKAH_PERSIAPAN: Record<string, string> = {
  profile_context: 'Membaca profil & hasil minat',
  career_data: 'Memuat data karier',
  recommendation_setup: 'Menyusun rekomendasi karier',
  interview_setup: 'Menyiapkan bank pertanyaan latihan',
  asset_model_readiness: 'Memeriksa kesiapan layanan evaluasi',
  finalize: 'Menyimpan konfigurasi akun',
}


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
export const ALASAN_KECUKUPAN: Record<string, string> = {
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
export const STATUS_SKILL: Record<StatusSkill, string> = { unknown: 'Belum diisi', todo: 'Belum mulai', learning: 'Sedang dipelajari', done: 'Sudah dikuasai' }
export const JENIS_BUKTI: Record<JenisBukti, string> = { project: 'Proyek', pkl: 'PKL / magang', organization: 'Organisasi', task: 'Tugas sekolah/kuliah', portfolio: 'Portofolio', other: 'Lainnya' }
export const FORMAT_MATERI: Record<string, string> = { article: 'Artikel', video: 'Video', course: 'Kursus', documentation: 'Dokumentasi', tutorial: 'Tutorial', book: 'Buku', other: 'Lainnya' }
export const LEVEL_MATERI: Record<string, string> = { beginner: 'Pemula', intermediate: 'Menengah', advanced: 'Lanjut', all: 'Semua level' }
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

export function tanggalID(iso: string | null | undefined) {
  return iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
}
