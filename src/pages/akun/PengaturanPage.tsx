import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { terapkanPengaturan } from '../../auth/PenerapPengaturan'
import { Tombol } from '../../components/ui'
import { JudulHalaman, KotakError, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { useLocale, type UiLocale } from '../../lib/i18n'
import { TINGKAT_PENGALAMAN } from '../../lib/label'
import type { Pengaturan, Profil } from '../../lib/tipeApi'

const KATEGORI: Record<string, string> = { fresh_graduate: 'Baru lulus', job_seeker: 'Sedang mencari kerja', beginner_no_experience: 'Belum punya pengalaman kerja formal', other: 'Lainnya' }

function Baris({ label, ket, children }: { label: string; ket?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-[15px] font-semibold">{label}</p>
        {ket && <p className="text-[13px] text-muted">{ket}</p>}
      </div>
      <div className="sm:w-[220px]">{children}</div>
    </div>
  )
}

export default function PengaturanPage() {
  const nav = useNavigate()
  const { me, keluar, muatUlang } = useAuth()
  const { t } = useLocale()
  const s = useMuat(() => api.get<Pengaturan>('/api/v1/settings'))
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const p0 = me?.profile
  const [profil, setProfil] = useState({
    user_category: p0?.user_category ?? 'other',
    experience_level: p0?.experience_level ?? 'none',
    education_context: p0?.education_context ?? '',
    major: p0?.major ?? '',
    work_experience: p0?.work_experience ?? '',
    organization_experience: p0?.organization_experience ?? '',
    project_experience: p0?.project_experience ?? '',
    skills: (p0?.highlighted_skills ?? []).join(', '),
  })
  const ubahProfil = (k: keyof typeof profil) => (e: { target: { value: string } }) => setProfil((x) => ({ ...x, [k]: e.target.value }))

  async function ubah(patch: Partial<Pengaturan>) {
    setError(null)
    setStatus(t.common.saving)
    const lama = s.data
    s.setData((d) => (d ? { ...d, ...patch } : d))
    if (lama) terapkanPengaturan({ ...lama, ...patch })
    try {
      const baru = await api.patch<Pengaturan>('/api/v1/settings', patch)
      s.setData(baru)
      terapkanPengaturan(baru)
      setStatus(t.common.saved)
    } catch (e) {
      s.setData(lama)
      if (lama) terapkanPengaturan(lama)
      setError(pesanError(e))
      setStatus(null)
    }
  }

  async function simpanProfil() {
    setError(null)
    try {
      const kosong = (v: string) => v.trim() || null
      await api.patch<{ profile: Profil }>('/api/v1/profile', {
        user_category: profil.user_category,
        experience_level: profil.experience_level,
        education_context: kosong(profil.education_context),
        major: kosong(profil.major),
        work_experience: kosong(profil.work_experience),
        organization_experience: kosong(profil.organization_experience),
        project_experience: kosong(profil.project_experience),
        highlighted_skills: profil.skills.split(',').map((x) => x.trim().slice(0, 80)).filter(Boolean).slice(0, 30),
      })
      await muatUlang()
      setStatus('Profil tersimpan')
    } catch (e) {
      setError(pesanError(e))
    }
  }

  if (s.memuat) return <Memuat />
  if (s.error || !s.data) return <KotakError pesan={s.error ?? 'Gagal memuat.'} onUlang={() => void s.muat()} />
  const d = s.data

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman judul={t.settings.title} sub={<span aria-live="polite">{status ?? t.settings.autoSaveNote}</span>} />
      {error && <PesanError>{error}</PesanError>}

      <section className="kartu divide-y divide-garis px-5">
        <h2 className="py-3 font-display text-[18px] font-bold">{t.settings.voiceAndText}</h2>
        <Baris label={t.settings.uiLanguage} ket={t.settings.uiLanguageHelp}>
          <select
            aria-label={t.settings.uiLanguage}
            className={kelasInput}
            value={d.locale}
            onChange={(e) => void ubah({ locale: e.target.value as UiLocale })}
          >
            <option value="id-ID">Bahasa Indonesia (id-ID)</option>
            <option value="en-US">English (en-US)</option>
          </select>
        </Baris>
        <p className="py-2 text-[12px] text-muted">{t.settings.englishReadinessNotice}</p>
        <Baris label={t.settings.rinaSubtitles}>
          <input type="checkbox" role="switch" className="h-5 w-5 accent-[var(--color-primary)]" checked={d.subtitle_enabled} onChange={(e) => void ubah({ subtitle_enabled: e.target.checked })} aria-label={t.settings.rinaSubtitles} />
        </Baris>
        <Baris label={t.settings.voiceRate} ket={`${d.voice_rate}%`}>
          <input type="range" min={50} max={200} step={10} className="w-full" value={d.voice_rate} onChange={(e) => s.setData({ ...d, voice_rate: Number(e.target.value) })} onPointerUp={(e) => void ubah({ voice_rate: Number((e.target as HTMLInputElement).value) })} onKeyUp={(e) => void ubah({ voice_rate: Number((e.target as HTMLInputElement).value) })} aria-label={t.settings.voiceRate} />
        </Baris>
        <Baris label={t.settings.voiceVolume} ket={`${d.voice_volume}%`}>
          <input type="range" min={0} max={100} step={5} className="w-full" value={d.voice_volume} onChange={(e) => s.setData({ ...d, voice_volume: Number(e.target.value) })} onPointerUp={(e) => void ubah({ voice_volume: Number((e.target as HTMLInputElement).value) })} onKeyUp={(e) => void ubah({ voice_volume: Number((e.target as HTMLInputElement).value) })} aria-label={t.settings.voiceVolume} />
        </Baris>
        <Baris label={t.settings.defaultInputMethod}>
          <select className={kelasInput} value={d.input_method} onChange={(e) => void ubah({ input_method: e.target.value as Pengaturan['input_method'] })}>
            <option value="text">{t.settings.inputText}</option>
            <option value="voice">{t.settings.inputVoice}</option>
          </select>
        </Baris>
      </section>

      <section className="kartu divide-y divide-garis px-5">
        <h2 className="py-3 font-display text-[18px] font-bold">{t.settings.accessibility}</h2>
        <Baris label={t.settings.fontSize}>
          <select className={kelasInput} value={d.font_size} onChange={(e) => void ubah({ font_size: e.target.value as Pengaturan['font_size'] })}>
            <option value="small">{t.settings.fontSmall}</option>
            <option value="medium">{t.settings.fontMedium}</option>
            <option value="large">{t.settings.fontLarge}</option>
            <option value="xlarge">{t.settings.fontXLarge}</option>
          </select>
        </Baris>
        <Baris label={t.settings.highContrast}>
          <input type="checkbox" role="switch" className="h-5 w-5 accent-[var(--color-primary)]" checked={d.contrast_mode === 'high'} onChange={(e) => void ubah({ contrast_mode: e.target.checked ? 'high' : 'normal' })} aria-label={t.settings.highContrast} />
        </Baris>
        <Baris label={t.settings.reducedMotion}>
          <input type="checkbox" role="switch" className="h-5 w-5 accent-[var(--color-primary)]" checked={d.reduced_motion} onChange={(e) => void ubah({ reduced_motion: e.target.checked })} aria-label={t.settings.reducedMotion} />
        </Baris>
      </section>

      <section className="kartu space-y-3 p-5">
        <h2 className="font-display text-[18px] font-bold">{t.settings.profileSection}</h2>
        <p className="text-[13px] text-muted">{t.settings.profileHelp}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-[13px]">
            <span className="text-muted">{t.settings.category}</span>
            <select className={`${kelasInput} mt-1`} value={profil.user_category} onChange={ubahProfil('user_category')}>
              {Object.entries(KATEGORI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="block text-[13px]">
            <span className="text-muted">{t.settings.experienceLevel}</span>
            <select className={`${kelasInput} mt-1`} value={profil.experience_level} onChange={ubahProfil('experience_level')}>
              {Object.entries(TINGKAT_PENGALAMAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="block text-[13px]">
            <span className="text-muted">{t.settings.education}</span>
            <input className={`${kelasInput} mt-1`} maxLength={500} value={profil.education_context} onChange={ubahProfil('education_context')} />
          </label>
          <label className="block text-[13px]">
            <span className="text-muted">{t.settings.major}</span>
            <input className={`${kelasInput} mt-1`} maxLength={150} value={profil.major} onChange={ubahProfil('major')} />
          </label>
        </div>
        {(
          [
            ['work_experience', t.settings.workExp],
            ['organization_experience', t.settings.orgExp],
            ['project_experience', t.settings.projectExp],
          ] as const
        ).map(([k, l]) => (
          <label key={k} className="block text-[13px]">
            <span className="text-muted">{l}</span>
            <textarea className={`${kelasInput} mt-1 min-h-[80px]`} maxLength={4000} value={profil[k]} onChange={ubahProfil(k)} />
          </label>
        ))}
        <label className="block text-[13px]">
          <span className="text-muted">{t.settings.skills}</span>
          <input className={`${kelasInput} mt-1`} value={profil.skills} onChange={ubahProfil('skills')} placeholder="Komunikasi, Excel, SQL" />
        </label>
        <div className="flex flex-wrap gap-2">
          <Tombol varian="secondary" onClick={() => void simpanProfil()}>{t.settings.saveProfile}</Tombol>
          <Link to="/target" className="btn btn-ghost px-4">{t.settings.manageTargets}</Link>
        </div>
      </section>

      <section className="kartu flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[15px] font-semibold">{me?.name}</p>
          <p className="text-[13px] text-muted">{me?.email}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/privasi" className="btn btn-secondary px-4">{t.settings.privacyData}</Link>
          <Tombol varian="ghost" onClick={() => void keluar().then(() => nav('/login', { replace: true }))}>{t.nav.signOut}</Tombol>
        </div>
      </section>
    </div>
  )
}
