import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { RinaAvatar, RinaStage, type RinaState } from '../components/rina/Rina'
import { BarProgres, Tombol } from '../components/ui'
import { IconArrowLeft, IconArrowRight } from '../components/ui/Icons'
import { PesanError, kelasInput } from '../components/data/Muat'
import { api, ApiError, pesanError } from '../lib/api'
import { RUTE_LANGKAH } from '../lib/rute'
import type { DaftarConsent, KategoriPengguna, TingkatPengalaman } from '../lib/tipeApi'

/** Versi kebijakan privasi yang disetujui pengguna (dicatat BE di user_consents). */
const POLICY_VERSION = 'v1'

const KATEGORI: { id: KategoriPengguna; label: string; ket: string }[] = [
  { id: 'fresh_graduate', label: 'Baru lulus', ket: 'SMA, SMK, atau kuliah' },
  { id: 'job_seeker', label: 'Sedang mencari kerja', ket: 'Sudah melamar, ingin lebih siap' },
  { id: 'beginner_no_experience', label: 'Belum punya pengalaman kerja formal', ket: 'Mulai dari organisasi, proyek, atau PKL' },
  { id: 'other', label: 'Lainnya', ket: 'Ingin beralih karier atau mengeksplorasi peran baru' },
]

const PENGALAMAN: { id: TingkatPengalaman; label: string; ket: string }[] = [
  { id: 'none', label: 'Belum ada', ket: 'Belum pernah bekerja, magang, atau PKL' },
  { id: 'beginner', label: 'Pemula', ket: 'Pernah PKL, magang, atau proyek kecil' },
  { id: 'intermediate', label: 'Menengah', ket: 'Sekitar 1–3 tahun pengalaman' },
  { id: 'advanced', label: 'Berpengalaman', ket: 'Lebih dari 3 tahun pengalaman' },
]

const SKILL_UMUM = [
  'Komunikasi',
  'Kerja sama tim',
  'Microsoft Office',
  'Desain grafis',
  'Pemrograman',
  'Analisis data',
  'Media sosial',
  'Pelayanan pelanggan',
  'Bahasa Inggris',
]

const LANGKAH = ['kategori', 'pengalaman', 'latar', 'cerita', 'privasi'] as const
type Langkah = (typeof LANGKAH)[number]

const STEP_META: Record<
  Langkah,
  { judul: string; alasan: string; rina: RinaState; sapaanRina: string }
> = {
  kategori: {
    judul: 'Saat ini kamu berada di tahap mana?',
    alasan: 'Halo, aku Rina — AI Interviewer di INKARIER. Informasi ini membantu aku menyesuaikan gaya pertanyaan sejak awal.',
    rina: 'greeting',
    sapaanRina: 'Halo, aku Rina (AI Interviewer).',
  },
  pengalaman: {
    judul: 'Seberapa banyak pengalaman kerjamu saat ini?',
    alasan: 'Digunakan agar tingkat kesulitan pertanyaan sesuai dengan latar belakangmu.',
    rina: 'listening',
    sapaanRina: 'Tidak masalah bila belum ada pengalaman formal.',
  },
  latar: {
    judul: 'Pendidikan dan skill yang ingin ditonjolkan',
    alasan: 'Opsional. Boleh dilewati atau dilengkapi nanti di halaman Pengaturan.',
    rina: 'listening',
    sapaanRina: 'Pilih skill yang ingin sering kamu latih.',
  },
  cerita: {
    judul: 'Pengalaman untuk bahan pertanyaan wawancara',
    alasan: 'Opsional. Konteks ini membantu AI menyusun pertanyaan yang relevan dengan ceritamu.',
    rina: 'listening',
    sapaanRina: 'Organisasi, magang, atau proyek tugas akhir bisa dipakai.',
  },
  privasi: {
    judul: 'Preferensi privasi opsional',
    alasan: 'Semua pilihan di bawah opsional dan bisa diubah kapan saja di halaman Privasi.',
    rina: 'encouraging',
    sapaanRina: 'Satu langkah lagi sebelum mulai berlatih.',
  },
}

function PilihanTunggal<T extends string>({
  opsi,
  nilai,
  onPilih,
  label,
}: {
  opsi: { id: T; label: string; ket: string }[]
  nilai: T | null
  onPilih: (v: T) => void
  label: string
}) {
  return (
    <div className="grid gap-3" role="radiogroup" aria-label={label}>
      {opsi.map((o) => {
        const dipilih = nilai === o.id
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={dipilih}
            data-dipilih={dipilih}
            className="opsi flex w-full items-center gap-4 px-4 py-3.5 text-left"
            onClick={() => onPilih(o.id)}
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                dipilih ? 'border-brand' : 'border-border-control'
              }`}
              aria-hidden="true"
            >
              {dipilih && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}
            </span>
            <span>
              <span className="block text-[1rem] font-semibold text-text">{o.label}</span>
              <span className="type-caption block text-text-muted">{o.ket}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Saklar({
  id,
  judul,
  ket,
  nilai,
  onUbah,
}: {
  id: string
  judul: string
  ket: string
  nilai: boolean
  onUbah: (v: boolean) => void
}) {
  return (
    <label
      htmlFor={id}
      className="card flex cursor-pointer items-start gap-4 p-4 transition-colors hover:bg-surface-sunken/50"
    >
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-brand)]"
        checked={nilai}
        onChange={(e) => onUbah(e.target.checked)}
      />
      <span>
        <span className="block text-[1rem] font-semibold text-text">{judul}</span>
        <span className="type-caption block text-text-muted">{ket}</span>
      </span>
    </label>
  )
}

export default function OnboardingAkun() {
  const nav = useNavigate()
  const { me, muatUlang, keluar } = useAuth()
  const p = me?.profile

  const indeksAwal = Math.max(0, LANGKAH.indexOf((p?.onboarding_step ?? 'kategori') as Langkah))
  const [langkah, setLangkah] = useState(indeksAwal)
  const [kategori, setKategori] = useState<KategoriPengguna | null>(p?.user_category ?? null)
  const [pengalaman, setPengalaman] = useState<TingkatPengalaman | null>(p?.experience_level ?? null)
  const [pendidikan, setPendidikan] = useState(p?.education_context ?? '')
  const [jurusan, setJurusan] = useState(p?.major ?? '')
  const [bidang, setBidang] = useState<string[]>(p?.highlighted_skills ?? [])
  const [bidangLain, setBidangLain] = useState('')
  const [kerja, setKerja] = useState(p?.work_experience ?? '')
  const [organisasi, setOrganisasi] = useState(p?.organization_experience ?? '')
  const [proyek, setProyek] = useState(p?.project_experience ?? '')
  const [analytics, setAnalytics] = useState(false)
  const [research, setResearch] = useState(false)

  const [menyimpan, setMenyimpan] = useState(false)
  const [tersimpan, setTersimpan] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    api
      .get<DaftarConsent>('/api/v1/consents')
      .then((d) => {
        setAnalytics(d.active.some((c) => c.consent_type === 'analytics' && c.granted))
        setResearch(d.active.some((c) => c.consent_type === 'research' && c.granted))
      })
      .catch(() => {})
  }, [])

  // Move focus to step heading when moving between steps (P04 A11y spec)
  useEffect(() => {
    headingRef.current?.focus()
  }, [langkah])

  const kunci = LANGKAH[langkah]
  const meta = STEP_META[kunci]
  const bisaLanjut = {
    kategori: !!kategori,
    pengalaman: !!pengalaman,
    latar: true,
    cerita: true,
    privasi: true,
  }[kunci]

  function dataLangkah(k: Langkah): Record<string, unknown> {
    switch (k) {
      case 'kategori':
        return { user_category: kategori }
      case 'pengalaman':
        return { experience_level: pengalaman }
      case 'latar':
        return {
          education_context: pendidikan.trim() || null,
          major: jurusan.trim() || null,
          highlighted_skills: bidang,
        }
      case 'cerita':
        return {
          work_experience: kerja.trim() || null,
          organization_experience: organisasi.trim() || null,
          project_experience: proyek.trim() || null,
        }
      case 'privasi':
        return {}
    }
  }

  async function lanjut() {
    if (menyimpan || !bisaLanjut) return
    setError(null)
    setMenyimpan(true)
    try {
      const terakhir = langkah === LANGKAH.length - 1
      if (!terakhir) {
        await api.patch('/api/v1/onboarding', {
          ...dataLangkah(kunci),
          onboarding_step: LANGKAH[langkah + 1],
        })
        setTersimpan(true)
        setLangkah(langkah + 1)
        return
      }
      await Promise.all(
        (
          [
            ['analytics', analytics],
            ['research', research],
          ] as const
        ).map(([consent_type, granted]) =>
          api.post('/api/v1/consents', { consent_type, granted, policy_version: POLICY_VERSION }),
        ),
      )
      await api.patch('/api/v1/onboarding', { onboarding_step: 'selesai', complete: true })
      const baru = await muatUlang()
      nav(baru ? RUTE_LANGKAH[baru.routing.next_step] : '/login', { replace: true })
    } catch (e) {
      if (e instanceof ApiError && e.code === 'ONBOARDING_INCOMPLETE') {
        const kurang = ((e.details as { missing_fields?: string[] })?.missing_fields ?? [])[0]
        const ke = { user_category: 0, experience_level: 1 }[kurang ?? ''] ?? 0
        setLangkah(ke)
        setError('Masih ada jawaban wajib yang belum diisi.')
      } else {
        setError(pesanError(e))
      }
    } finally {
      setMenyimpan(false)
    }
  }

  function toggleBidang(b: string) {
    setBidang((s) => (s.includes(b) ? s.filter((x) => x !== b) : s.length >= 30 ? s : [...s, b]))
  }

  function tambahBidangLain() {
    const b = bidangLain.trim().slice(0, 80)
    if (b && !bidang.includes(b)) setBidang((s) => [...s, b])
    setBidangLain('')
  }

  const labelTombolUtama =
    kunci === 'privasi'
      ? 'Simpan & mulai'
      : (kunci === 'latar' && !pendidikan && !jurusan && !bidang.length) ||
          (kunci === 'cerita' && !kerja && !organisasi && !proyek)
        ? 'Lewati langkah ini'
        : 'Lanjut'

  return (
    <div className="flex min-h-dvh flex-col bg-background text-text">
      <a href="#onboarding-main" className="skip-link">
        Langsung ke langkah onboarding
      </a>

      {/* Top progress header */}
      <header className="sticky top-0 z-20 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center gap-4 px-4 md:px-6 xl:px-8">
          <button
            type="button"
            onClick={() =>
              langkah
                ? setLangkah(langkah - 1)
                : void keluar().then(() => nav('/', { replace: true }))
            }
            className="btn btn-tertiary -ml-2 px-2.5 text-text"
            aria-label={langkah ? 'Kembali ke langkah sebelumnya' : 'Keluar dan kembali ke halaman awal'}
          >
            <IconArrowLeft size={20} />
            <span className="hidden sm:inline">{langkah ? 'Kembali' : 'Keluar'}</span>
          </button>

          <div className="flex flex-1 items-center gap-3">
            <BarProgres
              nilai={((langkah + 1) / LANGKAH.length) * 100}
              label={`Langkah ${langkah + 1} dari ${LANGKAH.length}`}
            />
            <span className="type-caption shrink-0 font-semibold tabular-nums text-text-muted">
              {langkah + 1}/{LANGKAH.length}
            </span>
          </div>
        </div>
      </header>

      {/* Responsive body per P04 spec: Desktop 4/8 (Rina left, form right); Tablet/Mobile avatar above form */}
      <main
        id="onboarding-main"
        className="mx-auto grid w-full max-w-[1120px] flex-1 items-start gap-8 px-4 py-6 pb-28 md:px-6 md:py-10 xl:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] xl:px-8"
      >
        {/* Desktop Rina companion (4 cols) */}
        <aside className="hidden xl:sticky xl:top-24 xl:block">
          <RinaStage
            state={meta.rina}
            variant="companion"
            statusText={meta.sapaanRina}
            caption="Rina adalah AI Interviewer & coach di INKARIER."
            className="aspect-[3/4]"
          />
        </aside>

        {/* Form column */}
        <div className="mx-auto w-full max-w-[640px] space-y-6 xl:mx-0">
          {/* Tablet & Mobile compact Rina header */}
          <div className="flex items-center gap-3 xl:hidden">
            <RinaAvatar size={48} />
            <div className="min-w-0">
              <p className="type-caption font-semibold text-brand">Rina · AI Interviewer</p>
              <p className="type-caption text-text-muted">{meta.sapaanRina}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="type-h1 text-text outline-none"
            >
              {langkah === 0 && me?.name ? `Hai ${me.name.split(' ')[0]}, ` : ''}
              {meta.judul}
            </h1>
            <p className="type-body text-text-muted">{meta.alasan}</p>
          </div>

          <div key={kunci} className="animate-fade-enter space-y-5">
            {kunci === 'kategori' && (
              <PilihanTunggal
                label="Kategori pengguna"
                opsi={KATEGORI}
                nilai={kategori}
                onPilih={setKategori}
              />
            )}

            {kunci === 'pengalaman' && (
              <PilihanTunggal
                label="Tingkat pengalaman"
                opsi={PENGALAMAN}
                nilai={pengalaman}
                onPilih={setPengalaman}
              />
            )}

            {kunci === 'latar' && (
              <div className="space-y-5">
                <label className="block">
                  <span className="label-kecil">Pendidikan terakhir / saat ini</span>
                  <input
                    className={`${kelasInput} mt-1.5`}
                    value={pendidikan}
                    maxLength={500}
                    onChange={(e) => setPendidikan(e.target.value)}
                    placeholder="Misalnya: S1, semester akhir"
                  />
                </label>

                <label className="block">
                  <span className="label-kecil">Jurusan</span>
                  <input
                    className={`${kelasInput} mt-1.5`}
                    value={jurusan}
                    maxLength={150}
                    onChange={(e) => setJurusan(e.target.value)}
                    placeholder="Misalnya: Rekayasa Perangkat Lunak"
                  />
                </label>

                <fieldset className="space-y-2.5">
                  <legend className="label-kecil">
                    Skill yang ingin ditonjolkan (boleh lebih dari satu)
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {[...SKILL_UMUM, ...bidang.filter((b) => !SKILL_UMUM.includes(b))].map((b) => {
                      const dipilih = bidang.includes(b)
                      return (
                        <button
                          key={b}
                          type="button"
                          aria-pressed={dipilih}
                          onClick={() => toggleBidang(b)}
                          className={`min-h-[44px] rounded-[8px] border px-3.5 text-[0.875rem] font-semibold transition-colors ${
                            dipilih
                              ? 'border-brand bg-brand text-text-inverse'
                              : 'border-border-control bg-surface text-text hover:bg-surface-sunken'
                          }`}
                        >
                          {b}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <input
                      className={kelasInput}
                      value={bidangLain}
                      maxLength={80}
                      onChange={(e) => setBidangLain(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), tambahBidangLain())}
                      placeholder="Tambah skill lain…"
                      aria-label="Tambah skill lain"
                    />
                    <Tombol
                      type="button"
                      varian="secondary"
                      onClick={tambahBidangLain}
                      disabled={!bidangLain.trim()}
                    >
                      Tambah
                    </Tombol>
                  </div>
                </fieldset>
              </div>
            )}

            {kunci === 'cerita' && (
              <div className="space-y-5">
                {(
                  [
                    [
                      'Pengalaman kerja / magang / PKL',
                      kerja,
                      setKerja,
                      'Misalnya: PKL 3 bulan di bagian IT, membantu input data inventaris.',
                    ],
                    [
                      'Pengalaman organisasi',
                      organisasi,
                      setOrganisasi,
                      'Misalnya: Bendahara OSIS, mengelola kas acara pentas seni.',
                    ],
                    [
                      'Proyek',
                      proyek,
                      setProyek,
                      'Misalnya: Tugas akhir membuat aplikasi absensi berbasis web.',
                    ],
                  ] as const
                ).map(([label, nilai, ubah, contoh]) => (
                  <label key={label} className="block">
                    <span className="label-kecil">{label}</span>
                    <textarea
                      rows={3}
                      className={`${kelasInput} mt-1.5 min-h-[104px] resize-y`}
                      value={nilai}
                      maxLength={4000}
                      onChange={(e) => ubah(e.target.value)}
                      placeholder={contoh}
                    />
                  </label>
                ))}
              </div>
            )}

            {kunci === 'privasi' && (
              <div className="space-y-3">
                <Saklar
                  id="c-analytics"
                  judul="Analitik penggunaan"
                  ket="Data pemakaian anonim untuk memperbaiki aplikasi. Tidak termasuk isi jawabanmu."
                  nilai={analytics}
                  onUbah={setAnalytics}
                />
                <Saklar
                  id="c-research"
                  judul="Riset pengembangan"
                  ket="Jawaban latihan boleh dipakai (tanpa identitas) untuk meneliti kualitas umpan balik."
                  nilai={research}
                  onUbah={setResearch}
                />
                <p className="type-caption text-text-muted">
                  Izin mikrofon dan kamera tidak diminta sekarang; kami baru menanyakannya saat kamu mengaktifkannya di latihan wawancara.
                </p>
              </div>
            )}
          </div>

          {error && <PesanError>{error}</PesanError>}

          {/* Desktop inline action bar */}
          <div className="hidden items-center justify-between gap-4 border-t border-border pt-5 md:flex">
            <p className="type-caption text-text-muted" aria-live="polite">
              {menyimpan ? 'Menyimpan…' : tersimpan ? 'Jawaban tersimpan di akunmu' : ''}
            </p>
            <Tombol
              besar
              disabled={!bisaLanjut || menyimpan}
              onClick={() => void lanjut()}
              className="min-w-[200px]"
            >
              {menyimpan ? 'Menyimpan…' : labelTombolUtama}
              {!menyimpan && <IconArrowRight size={18} />}
            </Tombol>
          </div>
        </div>
      </main>

      {/* Mobile sticky bottom action bar (single bottom layer, safe-area aware) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <p className="type-caption mb-1.5 text-center text-text-muted" aria-live="polite">
          {menyimpan ? 'Menyimpan…' : tersimpan ? 'Tersimpan di akunmu' : ''}
        </p>
        <Tombol besar penuh disabled={!bisaLanjut || menyimpan} onClick={() => void lanjut()}>
          {menyimpan ? 'Menyimpan…' : labelTombolUtama}
          {!menyimpan && <IconArrowRight size={18} />}
        </Tombol>
      </div>
    </div>
  )
}
