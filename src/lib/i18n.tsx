/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export const SUPPORTED_UI_LOCALES = ['id-ID', 'en-US'] as const
export type UiLocale = (typeof SUPPORTED_UI_LOCALES)[number]

/**
 * Strictly validates a UI locale against the product allowlist.
 * Deterministic first-visit default (`id-ID`) applies ONLY when no stored preference exists.
 * Throws explicitly for any unsupported non-empty locale string (no silent fallback).
 */
export function parseUiLocale(value: string | null | undefined): UiLocale {
  if (value === null || value === undefined) return 'id-ID'
  const trimmed = value.trim()
  if (trimmed === 'id-ID' || trimmed === 'en-US') return trimmed
  throw new Error(`Unsupported UI locale '${value}'. Allowed values: id-ID, en-US.`)
}

export function isSupportedUiLocale(value: string): value is UiLocale {
  return value === 'id-ID' || value === 'en-US'
}

export function formatLocalizedDate(iso: string | null | undefined, locale: UiLocale): string {
  if (!iso) return '-'
  return new Date(iso).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatLocalizedNumber(value: number, locale: UiLocale): string {
  return new Intl.NumberFormat(locale).format(value)
}

export function formatLocalizedPlural(
  count: number,
  forms: { id: { one: string; other: string }; en: { one: string; other: string } },
  locale: UiLocale,
): string {
  const num = formatLocalizedNumber(count, locale)
  const rule = new Intl.PluralRules(locale).select(count)
  const dict = locale === 'en-US' ? forms.en : forms.id
  const word = rule === 'one' ? dict.one : dict.other
  return `${num} ${word}`
}

const MESSAGES = {
  'id-ID': {
    nav: {
      mainAria: 'Navigasi utama',
      home: 'Beranda',
      targets: 'Target',
      practice: 'Latihan',
      learn: 'Belajar',
      progress: 'Progres',
      settings: 'Pengaturan',
      signOut: 'Keluar',
      signOutTitle: 'Keluar dari akun',
      offlineBanner: 'Offline: data tersimpan di akun belum bisa dimuat atau dikirim',
    },
    common: {
      loading: 'Memuat…',
      retry: 'Coba lagi',
      loadFailed: 'Gagal memuat.',
      saving: 'Menyimpan…',
      saved: 'Tersimpan',
      backHome: 'Kembali ke beranda InCarrier',
      open: 'Buka',
      manage: 'Kelola',
    },
    auth: {
      title: 'Masuk ke InCarrier',
      subtitle:
        'Gunakan akun Google untuk menyimpan target karier, simulasi wawancara AI, laporan evaluasi, dan Learning Path personalmu.',
      rinaLine: 'Halo, aku Rina. Masuk dulu, lalu kita latihan wawancara.',
      newAccount: 'Belum punya akun? Akunmu dibuat otomatis saat pertama kali masuk.',
      continueGoogle: 'Lanjutkan dengan Google',
      retryGoogle: 'Coba lagi dengan Google',
      redirectingGoogle: 'Mengalihkan ke Google…',
      disclaimerPrefix: 'Dengan melanjutkan, kamu menyetujui',
      privacyLink: 'kebijakan privasi',
      disclaimerSuffix:
        '. InCarrier adalah platform latihan wawancara kerja, bukan alat seleksi kerja atau psikotes profesional.',
      uiLangLabel: 'Bahasa antarmuka',
    },
    settings: {
      title: 'Pengaturan',
      autoSaveNote: 'Perubahan tersimpan otomatis ke akunmu.',
      voiceAndText: 'Suara & teks',
      uiLanguage: 'Bahasa antarmuka (UI)',
      uiLanguageHelp:
        'Mengubah bahasa menu & tombol saja. Bahasa wawancara diatur terpisah pada setiap Target Karier.',
      englishReadinessNotice:
        'Antarmuka tersedia dalam Bahasa Indonesia & English. Evaluasi wawancara bahasa Inggris masih menunggu tinjauan paritas rubrik HR/Product.',
      rinaSubtitles: 'Subtitle suara Rina',
      voiceRate: 'Kecepatan suara',
      voiceVolume: 'Volume suara',
      defaultInputMethod: 'Cara menjawab default',
      inputText: 'Ketik',
      inputVoice: 'Suara',
      accessibility: 'Aksesibilitas',
      fontSize: 'Ukuran teks',
      fontSmall: 'Kecil',
      fontMedium: 'Sedang',
      fontLarge: 'Besar',
      fontXLarge: 'Sangat besar',
      highContrast: 'Kontras tinggi',
      reducedMotion: 'Kurangi animasi',
      profileSection: 'Profil persiapan interview',
      profileHelp: 'Dipakai AI untuk menyesuaikan pertanyaan dengan latar belakangmu.',
      category: 'Kategori',
      experienceLevel: 'Tingkat pengalaman',
      education: 'Pendidikan',
      major: 'Jurusan',
      workExp: 'Pengalaman kerja / magang / PKL',
      orgExp: 'Pengalaman organisasi',
      projectExp: 'Proyek',
      skills: 'Skill yang ditonjolkan (pisahkan dengan koma)',
      saveProfile: 'Simpan profil',
      profileSaved: 'Profil tersimpan',
      manageTargets: 'Kelola target pekerjaan',
      privacyData: 'Privasi & data',
    },
    dashboard: {
      loading: 'Memuat beranda…',
      greeting: 'Halo',
      emptySub:
        'Ayo mulai persiapan wawancaramu. Semua angka di sini berasal dari latihanmu sendiri.',
      activeSub: 'Ini ringkasan persiapan wawancaramu.',
      resumeSessionTitle: 'Lanjutkan latihan bersama Rina',
      startSessionTitle: 'Latihan wawancara bersama Rina',
      resumeSessionCta: 'Lanjutkan sesi',
      startSessionCta: 'Mulai latihan bersama Rina',
      noTargetYet:
        'Belum ada target pekerjaan. Tentukan posisi yang ingin kamu latih, atau isi langsung saat memulai sesi.',
      lpTitle: 'Learning Path Personal',
      lpNextModule: 'Modul berikutnya',
      lpContinueModule: 'Lanjutkan modul',
      lpEligibleCopy:
        'Bukti evaluasi wawancaramu sudah cukup. Minta AI menyusun modul belajar personal berdasarkan kelemahan terdeteksi.',
      lpBuildCta: 'Susun Learning Path Personal',
      lpNotReadyCopy:
        'Belum tersedia. Selesaikan sesi latihan wawancara terlebih dahulu agar AI dapat menyusun jalur belajar berdasarkan evaluasi jawabanmu.',
      stepsTitle: 'Langkah persiapan',
      stepProfile: 'Lengkapi profil',
      stepTarget: 'Tentukan target pekerjaan',
      stepPractice: 'Latihan wawancara bersama AI',
      stepLearning: 'Susun & kerjakan Learning Path personal',
      targetsTitle: 'Target pekerjaan',
      noTargetsShort: 'Belum ada target.',
      addTarget: 'Tambah target',
      primaryBadge: 'Utama',
      companyUnset: 'Perusahaan belum diisi',
      statCompleted: 'Sesi selesai',
      statAvgScore: 'Rata-rata skor',
      statReports: 'Laporan',
      statModules: 'Modul lulus',
      avgScoreHint: 'Rata-rata skor muncul setelah ada laporan yang dinilai AI.',
    },
    progress: {
      title: 'Progres',
      subtitle: 'Semua angka dihitung dari aktivitas akunmu sendiri.',
      periodAria: 'Periode',
      periodAll: 'Semua',
      period30: '30 hari',
      period7: '7 hari',
      trendTitle: 'Tren skor dari evaluasi AI',
      trendMinNote: 'Tren muncul setelah minimal dua sesi punya skor.',
      trackingTitle: 'Analisis Progres Wawancara',
      trackingSubtitle:
        'Dihitung dari sesi selesai yang kompatibel (terpisah dari skor modul belajar).',
      targetFilterLabel: 'Target',
      allTargets: 'Semua target',
      loadingTracking: 'Memuat analisis progres…',
      retryAiTracking: 'Muat ulang analisis AI',
      streakTitle: 'Streak pribadi',
      streakPrivateNote:
        'Hanya kamu yang bisa melihat streak ini. Tidak ada peringkat atau hukuman bila terputus.',
      historyTitle: 'Riwayat sesi',
      noSessionsPeriod: 'Belum ada sesi pada periode ini.',
      startPractice: 'Mulai latihan',
      reportLink: 'Laporan',
      noScoreYet: 'belum ada skor',
      scorePrefix: 'skor',
    },
    report: {
      loading: 'Memuat laporan…',
      notFound: 'Laporan tidak ditemukan.',
      allReports: '← Semua laporan',
      printPdf: 'Cetak / simpan PDF',
      headerLabel: 'Laporan latihan wawancara',
      overallScore: 'Skor keseluruhan',
      scoreUnavailableTitle: 'Skor keseluruhan belum tersedia dari AI',
      scoreUnavailableCopy:
        'Skor muncul bila evaluasi AI selesai dan bukti dari jawabanmu cukup. Lihat rincian per pertanyaan di bawah.',
      coachingTitle: 'Coaching & Ringkasan AI',
      coachingSubtitle:
        'Panduan tambahan dari bukti jawabanmu. Tidak mengubah skor resmi laporan.',
      coachingBadge: 'Coaching tambahan · bukan skor resmi',
      deepReview: 'Review Mendalam',
      requestReview: 'Minta Review AI',
      refreshReview: 'Muat ulang',
      building: 'Menyusun…',
      summaryTitle: 'Ringkasan',
      summaryBrief: 'Singkat',
      summaryDetailed: 'Rinci',
      summaryBullets: 'Poin',
      perQuestion: 'Per pertanyaan',
      askInstructor: 'Tanya Instruktur AI',
      refreshInstructor: 'Muat ulang diagnosis',
      analyzing: 'Menganalisis…',
      instructorLabel: 'Diagnosis Instruktur AI (coaching)',
      viewProgress: 'Lihat progres',
    },
  },
  'en-US': {
    nav: {
      mainAria: 'Main navigation',
      home: 'Dashboard',
      targets: 'Targets',
      practice: 'Practice',
      learn: 'Learn',
      progress: 'Progress',
      settings: 'Settings',
      signOut: 'Sign out',
      signOutTitle: 'Sign out of account',
      offlineBanner: 'Offline: saved account data cannot be loaded or sent right now',
    },
    common: {
      loading: 'Loading…',
      retry: 'Try again',
      loadFailed: 'Failed to load.',
      saving: 'Saving…',
      saved: 'Saved',
      backHome: 'Back to InCarrier home',
      open: 'Open',
      manage: 'Manage',
    },
    auth: {
      title: 'Sign in to InCarrier',
      subtitle:
        'Use your Google account to save career targets, AI interview simulations, evaluation reports, and your Personalized Learning Path.',
      rinaLine: 'Hi, I am Rina. Sign in first, then we will practise your interview.',
      newAccount: 'New here? Your account is created the first time you sign in.',
      continueGoogle: 'Continue with Google',
      retryGoogle: 'Try again with Google',
      redirectingGoogle: 'Redirecting to Google…',
      disclaimerPrefix: 'By continuing, you agree to the',
      privacyLink: 'privacy policy',
      disclaimerSuffix:
        '. InCarrier is an interview preparation platform, not a hiring filter or psychological test.',
      uiLangLabel: 'Interface language',
    },
    settings: {
      title: 'Settings',
      autoSaveNote: 'Changes are saved automatically to your account.',
      voiceAndText: 'Voice & text',
      uiLanguage: 'Interface language (UI)',
      uiLanguageHelp:
        'Changes menus and interface labels only. Interview language is configured separately per Career Target.',
      englishReadinessNotice:
        'UI is available in English and Indonesian. English interview rubric parity review by HR/Product is still pending.',
      rinaSubtitles: 'Rina voice subtitles',
      voiceRate: 'Voice speed',
      voiceVolume: 'Voice volume',
      defaultInputMethod: 'Default answer method',
      inputText: 'Type',
      inputVoice: 'Voice',
      accessibility: 'Accessibility',
      fontSize: 'Text size',
      fontSmall: 'Small',
      fontMedium: 'Medium',
      fontLarge: 'Large',
      fontXLarge: 'Extra large',
      highContrast: 'High contrast',
      reducedMotion: 'Reduce motion',
      profileSection: 'Interview preparation profile',
      profileHelp: 'Used by AI to tailor questions to your actual background.',
      category: 'Category',
      experienceLevel: 'Experience level',
      education: 'Education',
      major: 'Major / field of study',
      workExp: 'Work / internship experience',
      orgExp: 'Organization experience',
      projectExp: 'Projects',
      skills: 'Highlighted skills (comma-separated)',
      saveProfile: 'Save profile',
      profileSaved: 'Profile saved',
      manageTargets: 'Manage career targets',
      privacyData: 'Privacy & data',
    },
    dashboard: {
      loading: 'Loading dashboard…',
      greeting: 'Hello',
      emptySub:
        'Start your interview preparation. Every number shown here comes strictly from your own activity.',
      activeSub: 'Here is your interview preparation overview.',
      resumeSessionTitle: 'Resume practice with Rina',
      startSessionTitle: 'Interview practice with Rina',
      resumeSessionCta: 'Resume session',
      startSessionCta: 'Start practice with Rina',
      noTargetYet:
        'No career target yet. Add the role you want to prepare for, or enter it when starting a session.',
      lpTitle: 'Personalized Learning Path',
      lpNextModule: 'Next module',
      lpContinueModule: 'Continue module',
      lpEligibleCopy:
        'You have enough evaluated interview evidence. Ask AI to generate personalized study modules for your detected gaps.',
      lpBuildCta: 'Generate Personalized Learning Path',
      lpNotReadyCopy:
        'Not available yet. Complete an interview practice session first so AI can build a path grounded in your evaluated answers.',
      stepsTitle: 'Preparation steps',
      stepProfile: 'Complete profile',
      stepTarget: 'Set a career target',
      stepPractice: 'Practice interview with AI',
      stepLearning: 'Build & complete Personalized Learning Path',
      targetsTitle: 'Career targets',
      noTargetsShort: 'No targets yet.',
      addTarget: 'Add target',
      primaryBadge: 'Primary',
      companyUnset: 'Company not set',
      statCompleted: 'Completed sessions',
      statAvgScore: 'Average score',
      statReports: 'Reports',
      statModules: 'Modules passed',
      avgScoreHint: 'Average score appears after an AI-evaluated report is saved.',
    },
    progress: {
      title: 'Progress',
      subtitle: 'All metrics are computed strictly from your own account activity.',
      periodAria: 'Time range',
      periodAll: 'All',
      period30: '30 days',
      period7: '7 days',
      trendTitle: 'AI evaluation score trend',
      trendMinNote: 'Trend appears after at least two scored sessions.',
      trackingTitle: 'Interview Progress Analysis',
      trackingSubtitle:
        'Computed from compatible completed sessions only (separate from learning module scores).',
      targetFilterLabel: 'Target',
      allTargets: 'All targets',
      loadingTracking: 'Loading progress analysis…',
      retryAiTracking: 'Retry AI analysis',
      streakTitle: 'Personal streak',
      streakPrivateNote:
        'Only you can see this streak. There are no leaderboards or penalties if broken.',
      historyTitle: 'Session history',
      noSessionsPeriod: 'No sessions in this period.',
      startPractice: 'Start practice',
      reportLink: 'Report',
      noScoreYet: 'no score yet',
      scorePrefix: 'score',
    },
    report: {
      loading: 'Loading report…',
      notFound: 'Report not found.',
      allReports: '← All reports',
      printPdf: 'Print / save PDF',
      headerLabel: 'Interview practice report',
      overallScore: 'Overall score',
      scoreUnavailableTitle: 'Overall score is not available from AI yet',
      scoreUnavailableCopy:
        'Score appears when AI evaluation completes with sufficient evidence from your answers. See per-question details below.',
      coachingTitle: 'AI Coaching & Summary',
      coachingSubtitle:
        'Derived coaching guidance grounded in your answers. Does not change the official report score.',
      coachingBadge: 'Derived coaching · not official score',
      deepReview: 'In-depth Review',
      requestReview: 'Request AI Review',
      refreshReview: 'Refresh',
      building: 'Generating…',
      summaryTitle: 'Summary',
      summaryBrief: 'Brief',
      summaryDetailed: 'Detailed',
      summaryBullets: 'Bullets',
      perQuestion: 'By question',
      askInstructor: 'Ask AI Instructor',
      refreshInstructor: 'Refresh diagnosis',
      analyzing: 'Analyzing…',
      instructorLabel: 'AI Instructor Diagnosis (coaching)',
      viewProgress: 'View progress',
    },
  },
} as const

export type Messages = (typeof MESSAGES)[UiLocale]

interface LocaleContextValue {
  locale: UiLocale
  setLocale: (next: UiLocale) => void
  t: Messages
  formatDate: (iso: string | null | undefined) => string
  formatNumber: (n: number) => string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({
  initialLocale = 'id-ID',
  children,
}: {
  initialLocale?: UiLocale
  children: ReactNode
}) {
  const [locale, setLocaleState] = useState<UiLocale>(initialLocale)

  const setLocale = (next: UiLocale) => {
    const validated = parseUiLocale(next)
    setLocaleState(validated)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = validated.slice(0, 2)
    }
  }

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: MESSAGES[locale],
      formatDate: (iso) => formatLocalizedDate(iso, locale),
      formatNumber: (n) => formatLocalizedNumber(n, locale),
    }),
    [locale],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    return {
      locale: 'id-ID',
      setLocale: () => {},
      t: MESSAGES['id-ID'],
      formatDate: (iso) => formatLocalizedDate(iso, 'id-ID'),
      formatNumber: (n) => formatLocalizedNumber(n, 'id-ID'),
    }
  }
  return ctx
}
