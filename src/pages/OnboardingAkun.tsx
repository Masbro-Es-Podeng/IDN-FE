import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useAuth } from '../auth/AuthProvider'
import { Gelembung, Maskot, type Ekspresi } from '../components/Maskot'
import { BarProgres, Tombol } from '../components/ui'
import { api, ApiError, pesanError } from '../lib/api'
import { RUTE_LANGKAH } from '../lib/rute'
import type { DaftarConsent, KategoriPengguna, TingkatPengalaman } from '../lib/tipeApi'

/** Versi kebijakan privasi yang disetujui pengguna (dicatat BE di user_consents). */
const POLICY_VERSION = 'v1'

const KATEGORI: { id: KategoriPengguna; label: string; ket: string }[] = [
  { id: 'fresh_graduate', label: 'Baru lulus', ket: 'SMA, SMK, atau kuliah' },
  { id: 'job_seeker', label: 'Sedang mencari kerja', ket: 'Sudah melamar, ingin lebih siap' },
  { id: 'beginner_no_experience', label: 'Belum punya pengalaman kerja formal', ket: 'Mulai dari organisasi, proyek, atau PKL' },
  { id: 'other', label: 'Lainnya', ket: 'Ingin beralih karier atau sekadar mengeksplorasi' },
]

const PENGALAMAN: { id: TingkatPengalaman; label: string; ket: string }[] = [
  { id: 'none', label: 'Belum ada', ket: 'Belum pernah bekerja, magang, atau PKL' },
  { id: 'beginner', label: 'Pemula', ket: 'Pernah PKL, magang, atau proyek kecil' },
  { id: 'intermediate', label: 'Menengah', ket: 'Sekitar 1–3 tahun pengalaman' },
  { id: 'advanced', label: 'Berpengalaman', ket: 'Lebih dari 3 tahun pengalaman' },
]

const SKILL_UMUM = ['Komunikasi', 'Kerja sama tim', 'Microsoft Office', 'Desain grafis', 'Pemrograman', 'Analisis data', 'Media sosial', 'Pelayanan pelanggan', 'Bahasa Inggris']

const LANGKAH = ['kategori', 'pengalaman', 'latar', 'cerita', 'privasi'] as const
type Langkah = (typeof LANGKAH)[number]

const KALIMAT: Record<Langkah, [string, Ekspresi]> = {
  kategori: ['Halo! Supaya latihannya relevan, ceritakan sedikit tentang dirimu. Saat ini kamu…', 'lambai'],
  pengalaman: ['Seberapa banyak pengalaman kerja yang sudah kamu punya?', 'mikir'],
  latar: ['Pendidikan dan skill apa yang ingin kamu tonjolkan saat wawancara? Boleh dilewati.', 'normal'],
  cerita: ['Ceritakan pengalaman yang bisa jadi bahan jawaban wawancara. Semua opsional.', 'mikir'],
  privasi: ['Terakhir, pilih data apa yang boleh kami pakai. Semuanya opsional.', 'senang'],
}

const kelasInput =
  'w-full rounded-xl border border-garis-kuat bg-surface px-3.5 py-3 text-[15px] outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40'

function Radio({ aktif }: { aktif: boolean }) {
  return (
    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${aktif ? 'border-primary' : 'border-garis-kuat'}`} aria-hidden>
      {aktif && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
    </span>
  )
}

function PilihanTunggal<T extends string>({ opsi, nilai, onPilih, label }: { opsi: { id: T; label: string; ket: string }[]; nilai: T | null; onPilih: (v: T) => void; label: string }) {
  return (
    <div className="grid gap-2" role="radiogroup" aria-label={label}>
      {opsi.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={nilai === o.id} data-dipilih={nilai === o.id} className="opsi flex w-full items-center gap-4 px-4 py-3.5 text-left" onClick={() => onPilih(o.id)}>
          <Radio aktif={nilai === o.id} />
          <span>
            <span className="block font-semibold">{o.label}</span>
            <span className="block text-[14px] text-muted">{o.ket}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

function Saklar({ id, judul, ket, nilai, onUbah }: { id: string; judul: string; ket: string; nilai: boolean; onUbah: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="kartu flex cursor-pointer items-start gap-4 p-4">
      <input id={id} type="checkbox" role="switch" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-primary)]" checked={nilai} onChange={(e) => onUbah(e.target.checked)} />
      <span>
        <span className="block font-semibold">{judul}</span>
        <span className="block text-[14px] text-muted">{ket}</span>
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
  const [kategori, setKategori] = useState<KategoriPengguna | null>((p?.user_category as KategoriPengguna) ?? null)
  const [pengalaman, setPengalaman] = useState<TingkatPengalaman | null>((p?.experience_level as TingkatPengalaman) ?? null)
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

  // Prefill consent yang sudah pernah diberikan
  useEffect(() => {
    api
      .get<DaftarConsent>('/api/v1/consents')
      .then((d) => {
        setAnalytics(d.active.some((c) => c.consent_type === 'analytics' && c.granted))
        setResearch(d.active.some((c) => c.consent_type === 'research' && c.granted))
      })
      .catch(() => {})
  }, [])

  const kunci = LANGKAH[langkah]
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
        return { education_context: pendidikan.trim() || null, major: jurusan.trim() || null, highlighted_skills: bidang }
      case 'cerita':
        return { work_experience: kerja.trim() || null, organization_experience: organisasi.trim() || null, project_experience: proyek.trim() || null }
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
        // Autosave per langkah + posisi langkah agar bisa dilanjutkan setelah reload
        await api.patch('/api/v1/onboarding', { ...dataLangkah(kunci), onboarding_step: LANGKAH[langkah + 1] })
        setTersimpan(true)
        setLangkah(langkah + 1)
        return
      }
      // Consent dicatat terpisah per jenis
      await Promise.all(
        (
          [
            ['analytics', analytics],
            ['research', research],
          ] as const
        ).map(([consent_type, granted]) => api.post('/api/v1/consents', { consent_type, granted, policy_version: POLICY_VERSION })),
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

  return (
    <div className="mx-auto flex min-h-dvh max-w-[760px] flex-col px-5">
      <div className="flex h-16 items-center gap-4">
        <button
          type="button"
          onClick={() => (langkah ? setLangkah(langkah - 1) : void keluar().then(() => nav('/', { replace: true })))}
          className="btn btn-ghost h-11 w-11 !px-0"
          aria-label={langkah ? 'Kembali ke langkah sebelumnya' : 'Keluar dan kembali ke halaman awal'}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <BarProgres nilai={((langkah + 1) / LANGKAH.length) * 100} label="Progres onboarding" />
        <span className="shrink-0 font-mono text-[13px] text-muted">{langkah + 1}/{LANGKAH.length}</span>
      </div>

      <div className="mt-6 flex items-end gap-3">
        <Maskot ekspresi={KALIMAT[kunci][1]} ukuran={84} key={kunci} />
        <Gelembung className="mb-4 flex-1 text-[16px] sm:text-[18px]" key={`g-${kunci}`}>
          {langkah === 0 && me?.name ? `Hai ${me.name.split(' ')[0]}! ` : ''}
          {KALIMAT[kunci][0]}
        </Gelembung>
      </div>

      <div className="mt-8 flex-1 pb-6">
        <AnimatePresence mode="wait">
          <motion.div key={kunci} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}>
            {kunci === 'kategori' && <PilihanTunggal label="Kategori pengguna" opsi={KATEGORI} nilai={kategori} onPilih={setKategori} />}

            {kunci === 'pengalaman' && <PilihanTunggal label="Tingkat pengalaman" opsi={PENGALAMAN} nilai={pengalaman} onPilih={setPengalaman} />}

            {kunci === 'latar' && (
              <div className="space-y-6">
                <label className="block">
                  <span className="label-kecil">Pendidikan terakhir / saat ini</span>
                  <input className={`${kelasInput} mt-2`} value={pendidikan} maxLength={500} onChange={(e) => setPendidikan(e.target.value)} placeholder="Misalnya: S1, semester akhir" />
                </label>
                <label className="block">
                  <span className="label-kecil">Jurusan</span>
                  <input className={`${kelasInput} mt-2`} value={jurusan} maxLength={150} onChange={(e) => setJurusan(e.target.value)} placeholder="Misalnya: Rekayasa Perangkat Lunak" />
                </label>
                <fieldset>
                  <legend className="label-kecil mb-2">Skill yang ingin ditonjolkan (boleh lebih dari satu)</legend>
                  <div className="flex flex-wrap gap-2">
                    {[...SKILL_UMUM, ...bidang.filter((b) => !SKILL_UMUM.includes(b))].map((b) => (
                      <button key={b} type="button" aria-pressed={bidang.includes(b)} onClick={() => toggleBidang(b)} className={`pill min-h-[40px] px-3.5 text-[14px] ${bidang.includes(b) ? '!bg-primary !text-background' : ''}`}>
                        {b}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      className={kelasInput}
                      value={bidangLain}
                      maxLength={80}
                      onChange={(e) => setBidangLain(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), tambahBidangLain())}
                      placeholder="Skill lain…"
                      aria-label="Tambah skill lain"
                    />
                    <Tombol type="button" varian="secondary" onClick={tambahBidangLain} disabled={!bidangLain.trim()}>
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
                    ['Pengalaman kerja / magang / PKL', kerja, setKerja, 'Misalnya: PKL 3 bulan di bagian IT, membantu input data inventaris.'],
                    ['Pengalaman organisasi', organisasi, setOrganisasi, 'Misalnya: Bendahara OSIS, mengelola kas acara pentas seni.'],
                    ['Proyek', proyek, setProyek, 'Misalnya: Tugas akhir membuat aplikasi absensi berbasis web.'],
                  ] as const
                ).map(([label, nilai, ubah, contoh]) => (
                  <label key={label} className="block">
                    <span className="label-kecil">{label}</span>
                    <textarea className={`${kelasInput} mt-2 min-h-[96px] resize-y`} value={nilai} maxLength={4000} onChange={(e) => ubah(e.target.value)} placeholder={contoh} />
                  </label>
                ))}
                <p className="text-[13px] text-muted">Konteks ini dikirim ke AI saat menyusun pertanyaan agar lebih relevan denganmu.</p>
              </div>
            )}

            {kunci === 'privasi' && (
              <div className="space-y-3">
                <Saklar id="c-analytics" judul="Analitik penggunaan" ket="Data pemakaian anonim untuk memperbaiki aplikasi. Tidak termasuk isi jawabanmu." nilai={analytics} onUbah={setAnalytics} />
                <Saklar id="c-research" judul="Riset pengembangan" ket="Jawaban latihan boleh dipakai (tanpa identitas) untuk meneliti kualitas umpan balik." nilai={research} onUbah={setResearch} />
                <p className="text-[13px] text-muted">
                  Izin mikrofon dan kamera tidak diminta sekarang; kami baru menanyakannya saat kamu memulai latihan wawancara. Pilihan ini dapat diubah kapan saja di halaman Privasi.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-2.5 text-[14px]">
            {error}
          </p>
        )}
      </div>

      <div className="sticky bottom-0 -mx-5 border-t border-garis bg-background px-5 py-4">
        <p className="mb-2 h-4 text-center text-[12px] text-muted" aria-live="polite">
          {menyimpan ? 'Menyimpan…' : tersimpan ? 'Jawaban tersimpan di akunmu' : ''}
        </p>
        <Tombol besar penuh varian={kunci === 'privasi' ? 'accent' : 'primary'} disabled={!bisaLanjut || menyimpan} onClick={() => void lanjut()}>
          {kunci === 'privasi' ? 'Simpan & mulai' : (kunci === 'latar' && !pendidikan && !jurusan && !bidang.length) || (kunci === 'cerita' && !kerja && !organisasi && !proyek) ? 'Lewati' : 'Lanjut'}
        </Tombol>
      </div>
    </div>
  )
}
