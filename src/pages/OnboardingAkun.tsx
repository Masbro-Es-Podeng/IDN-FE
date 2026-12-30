import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { useGerakGsap } from '../components/masuk/gerak'
import { RinaIntip, type RinaState } from '../components/rina/Rina'
import { Tombol } from '../components/ui'
import { IconArrowLeft, IconArrowRight } from '../components/ui/Icons'
import { JudulNaik, PesanError, kelasInput } from '../components/data/Muat'
import { api, ApiError, pesanError } from '../lib/api'
import { RUTE_LANGKAH } from '../lib/rute'
import type { DaftarConsent, KategoriPengguna, TingkatPengalaman } from '../lib/tipeApi'
import '../components/app/aplikasi.css'
import '../components/masuk/masuk.css'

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
    alasan: 'Jawabanmu dipakai untuk menyesuaikan gaya pertanyaan wawancara sejak awal.',
    rina: 'greeting',
    sapaanRina: 'Halo, aku Rina, AI Interviewer yang menemanimu latihan.',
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
    <div className="ms-pilihan" role="radiogroup" aria-label={label}>
      {opsi.map((o) => {
        const dipilih = nilai === o.id
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={dipilih}
            data-masuk
            className="ms-opsi"
            onClick={() => onPilih(o.id)}
          >
            <span className="ms-tanda" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8.5 6.5 12 13 4.5" />
              </svg>
            </span>
            <span className="ms-opsi-teks">
              <span className="block text-[1.0625rem] font-semibold text-text">{o.label}</span>
              <span className="mt-0.5 block text-[0.875rem] text-text-muted">{o.ket}</span>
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
    <label htmlFor={id} className="ms-saklar" data-masuk>
      <span className="min-w-0 flex-1">
        <span className="block text-[1rem] font-semibold text-text">{judul}</span>
        <span className="mt-0.5 block text-[0.875rem] text-text-muted">{ket}</span>
      </span>
      <input id={id} type="checkbox" role="switch" checked={nilai} onChange={(e) => onUbah(e.target.checked)} />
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
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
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

  // Isi langkah masuk dari arah tujuannya: maju dari kanan, kembali dari kiri.
  const akarRef = useRef<HTMLDivElement>(null)
  const sebelum = useRef(langkah)
  useGerakGsap(
    akarRef,
    (g) => {
      const arah = langkah < sebelum.current ? -1 : 1
      sebelum.current = langkah
      g.from('[data-masuk]', { x: 44 * arah, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', delay: 0.08, clearProps: 'transform,opacity' })
      g.from('.ms-rina img', { yPercent: 60, rotation: 4 * arah, duration: 0.7, ease: 'back.out(1.3)' })
      g.from('.ms-ucapan', { y: 14, opacity: 0, duration: 0.4, delay: 0.25 })
    },
    [langkah],
  )
  useGerakGsap(
    akarRef,
    (g) => {
      g.from('.ms-panel', { clipPath: 'inset(100% 0% 0% 0% round 32px)', duration: 0.75, ease: 'power4.inOut', clearProps: 'clipPath' })
    },
    [],
  )

  return (
    <div ref={akarRef} className="ap ms-dua ms-onb" data-langkah={kunci}>
      <a href="#onboarding-main" className="skip-link">
        Langsung ke langkah onboarding
      </a>

      {/* Panel Rina: warna, angka, dan ekspresinya mengikuti langkah */}
      <aside className="ms-panel" aria-label="Rina, AI Interviewer">
        <div className="ms-hitung ap-angka" aria-hidden="true">
          <span className="ms-hitung-jendela">
            <span className="ms-hitung-jalur" style={{ '--n': langkah } as CSSProperties}>
              {LANGKAH.map((k, n) => (
                <span key={k}>{n + 1}</span>
              ))}
            </span>
          </span>
          <span className="ms-hitung-total">/ {LANGKAH.length}</span>
        </div>
        <p key={`u-${kunci}`} className="ms-ucapan">{meta.sapaanRina}</p>
        <RinaIntip key={kunci} state={meta.rina} className="ms-rina" />
      </aside>

      <main id="onboarding-main" className="ms-onb-sisi">
        <div className="ms-onb-atas">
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
            <span>{langkah ? 'Kembali' : 'Keluar'}</span>
          </button>
          <div
            className="ms-ruas"
            role="progressbar"
            aria-label={`Langkah ${langkah + 1} dari ${LANGKAH.length}`}
            aria-valuemin={1}
            aria-valuemax={LANGKAH.length}
            aria-valuenow={langkah + 1}
          >
            {LANGKAH.map((k, n) => (
              <span key={k} data-isi={n <= langkah || undefined} />
            ))}
          </div>
        </div>

        <div className="ms-onb-isi space-y-6">
          <div className="space-y-2.5">
            <h1 ref={headingRef} tabIndex={-1} className="ap-judul ms-onb-judul text-text outline-none">
              <JudulNaik
                key={kunci}
                teks={`${langkah === 0 && me?.name ? `Hai ${me.name.split(' ')[0]}, ` : ''}${meta.judul}`}
              />
            </h1>
            <p key={kunci} className="type-body max-w-[60ch] text-text-muted" data-masuk>{meta.alasan}</p>
          </div>

          <div key={kunci} className="space-y-5">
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
                <label className="block" data-masuk>
                  <span className="label-kecil">Pendidikan terakhir / saat ini</span>
                  <input
                    className={`${kelasInput} mt-1.5`}
                    value={pendidikan}
                    maxLength={500}
                    onChange={(e) => setPendidikan(e.target.value)}
                    placeholder="Misalnya: S1, semester akhir"
                  />
                </label>

                <label className="block" data-masuk>
                  <span className="label-kecil">Jurusan</span>
                  <input
                    className={`${kelasInput} mt-1.5`}
                    value={jurusan}
                    maxLength={150}
                    onChange={(e) => setJurusan(e.target.value)}
                    placeholder="Misalnya: Rekayasa Perangkat Lunak"
                  />
                </label>

                <fieldset className="space-y-2.5" data-masuk>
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
                          className="ms-skill"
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
                  <label key={label} className="block" data-masuk>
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

          {/* Satu bar aksi: menempel di bawah pada HP, menyatu dengan isi mulai 768px */}
          <div className="ms-aksi">
            <p className="type-caption text-text-muted" aria-live="polite">
              {menyimpan ? 'Menyimpan…' : tersimpan ? 'Jawaban tersimpan di akunmu' : ''}
            </p>
            <Tombol besar disabled={!bisaLanjut || menyimpan} onClick={() => void lanjut()}>
              {menyimpan ? 'Menyimpan…' : labelTombolUtama}
              {!menyimpan && <IconArrowRight size={18} />}
            </Tombol>
          </div>
        </div>
      </main>
    </div>
  )
}
