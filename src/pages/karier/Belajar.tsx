import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Tombol } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { FORMAT_MATERI, LEVEL_MATERI, tanggalID } from '../../lib/label'
import type { MateriBelajar, ProfilSkill } from '../../lib/tipeApi'

export default function Belajar() {
  const [params] = useSearchParams()
  const [q, setQ] = useState('')
  const [karier, setKarier] = useState('')
  const [level, setLevel] = useState('')
  const [format, setFormat] = useState('')
  const [hanyaSimpan, setHanyaSimpan] = useState(false)
  const skillId = params.get('skill_id') ?? ''
  const profil = useMuat(() => api.get<ProfilSkill>('/api/v1/skill-profile'))
  const daftar = useMuat(
    () => api.get<{ resources: MateriBelajar[]; total: number }>('/api/v1/learning-resources', { query: { q, career_slug: karier, level, format, skill_id: skillId } }),
    [q, karier, level, format, skillId],
  )
  const [error, setError] = useState<string | null>(null)

  function ubah(id: string, state: Partial<MateriBelajar['user_state']>) {
    daftar.setData((d) => (d ? { ...d, resources: d.resources.map((r) => (r.id === id ? { ...r, user_state: { ...r.user_state, ...state } } : r)) } : d))
  }

  async function bookmark(m: MateriBelajar) {
    setError(null)
    try {
      await api.post(`/api/v1/learning-resources/${m.id}/bookmark`, { is_bookmarked: !m.user_state.is_bookmarked })
      ubah(m.id, { is_bookmarked: !m.user_state.is_bookmarked })
    } catch (e) {
      setError(pesanError(e))
    }
  }

  async function selesai(m: MateriBelajar) {
    setError(null)
    const jadi = !m.user_state.is_completed
    try {
      await api.patch(`/api/v1/learning-resources/${m.id}/progress`, { is_completed: jadi, progress_percent: jadi ? 100 : 0 })
      ubah(m.id, { is_completed: jadi, progress_percent: jadi ? 100 : 0 })
    } catch (e) {
      setError(pesanError(e))
    }
  }

  const materi = (daftar.data?.resources ?? []).filter((m) => !hanyaSimpan || m.user_state.is_bookmarked)

  return (
    <div className="pb-8">
      <JudulHalaman judul="Learning Hub" sub="Materi terkurasi untuk menutup skill gap. Tautan dibuka di situs penyedianya." />

      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <input className={`${kelasInput} sm:col-span-2`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari materi…" aria-label="Cari materi" />
        <select className={kelasInput} value={karier} onChange={(e) => setKarier(e.target.value)} aria-label="Filter pekerjaan">
          <option value="">Semua pekerjaan</option>
          {profil.data?.target_careers.map((t) => (
            <option key={t.slug} value={t.slug}>{t.title}</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select className={kelasInput} value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Filter level">
            <option value="">Semua level</option>
            {Object.entries(LEVEL_MATERI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className={kelasInput} value={format} onChange={(e) => setFormat(e.target.value)} aria-label="Filter format">
            <option value="">Semua format</option>
            {Object.entries(FORMAT_MATERI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      <label className="mb-4 flex items-center gap-2 text-[14px]">
        <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" checked={hanyaSimpan} onChange={(e) => setHanyaSimpan(e.target.checked)} />
        Hanya yang disimpan
      </label>
      {skillId && <p className="mb-3 text-[13px] text-muted">Menampilkan materi untuk satu skill dari roadmap.</p>}

      {error && <div className="mb-3"><PesanError>{error}</PesanError></div>}
      {daftar.memuat && <Memuat />}
      {daftar.error && <KotakError pesan={daftar.error} onUlang={() => void daftar.muat()} />}
      {daftar.data && materi.length === 0 && <Kosong>Tidak ada materi yang cocok dengan filter.</Kosong>}

      <ul className="grid gap-3">
        {materi.map((m) => (
          <li key={m.id} className="kartu p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold">{m.title}</h3>
                <p className="text-[13px] text-muted">
                  {m.provider} · {m.external_domain}
                </p>
              </div>
              {m.user_state.is_completed && <span className="pill shrink-0 text-[12px]">Selesai</span>}
            </div>
            {m.description && <p className="mt-2 text-[14px]">{m.description}</p>}
            <p className="mt-2 text-[12px] text-muted">
              {FORMAT_MATERI[m.format] ?? m.format} · {LEVEL_MATERI[m.level] ?? m.level}
              {m.duration_minutes ? ` · ±${m.duration_minutes} menit` : ''} · {m.is_free ? 'Gratis' : 'Berbayar'} · diperiksa {tanggalID(m.last_checked_at)}
            </p>
            {m.license_note && <p className="text-[12px] text-muted">Lisensi: {m.license_note}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary px-4">
                Buka di {m.external_domain} ↗
              </a>
              <Tombol varian="secondary" onClick={() => void bookmark(m)} aria-pressed={m.user_state.is_bookmarked}>
                {m.user_state.is_bookmarked ? 'Tersimpan' : 'Simpan'}
              </Tombol>
              <Tombol varian="ghost" onClick={() => void selesai(m)}>{m.user_state.is_completed ? 'Tandai belum' : 'Tandai selesai'}</Tombol>
            </div>
            {m.requires_internet && <p className="mt-2 text-[12px] text-muted">Butuh koneksi internet.</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}
