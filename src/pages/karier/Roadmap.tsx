import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Tombol } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { JENIS_BUKTI, STATUS_SKILL } from '../../lib/label'
import type { BuktiSkill, ItemRoadmap, JenisBukti, ProfilSkill, Roadmap, SkillPengguna } from '../../lib/tipeApi'

const STATUS_ITEM: ItemRoadmap['status'][] = ['todo', 'learning', 'done']

function KartuSkill({ s, onUbah }: { s: SkillPengguna; onUbah: (s: SkillPengguna) => void }) {
  const [buka, setBuka] = useState(false)
  const [jenis, setJenis] = useState<JenisBukti>('project')
  const [judul, setJudul] = useState('')
  const [isi, setIsi] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function patch(body: Record<string, unknown>) {
    setSibuk(true)
    setError(null)
    try {
      const r = await api.patch<Partial<SkillPengguna>>(`/api/v1/skills/${s.skill_id}/progress`, body)
      onUbah({ ...s, ...r })
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  async function tambahBukti() {
    if (!judul.trim() || !isi.trim()) return setError('Isi judul dan cerita singkat buktinya.')
    setSibuk(true)
    setError(null)
    try {
      const b = await api.post<BuktiSkill>(`/api/v1/skills/${s.skill_id}/evidence`, { evidence_type: jenis, title: judul.trim(), description: isi.trim() })
      onUbah({ ...s, evidence_items: [...s.evidence_items, b] })
      setJudul('')
      setIsi('')
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  return (
    <li className="kartu p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold">{s.name}</h3>
          <p className="text-[13px] text-muted">
            {s.is_core ? 'Skill inti' : 'Pendukung'} · level diharapkan {s.expected_level}
          </p>
        </div>
        <span className={`pill shrink-0 text-[12px] ${s.status === 'unknown' ? 'border-dashed' : ''}`}>{STATUS_SKILL[s.status]}</span>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="text-[13px]">
          <span className="text-muted">Status</span>
          <select className={`${kelasInput} mt-1`} disabled={sibuk} value={s.status === 'unknown' ? '' : s.status} onChange={(e) => void patch({ status: e.target.value })}>
            {s.status === 'unknown' && <option value="">Belum diisi</option>}
            <option value="todo">Belum mulai</option>
            <option value="learning">Sedang dipelajari</option>
            <option value="done">Sudah dikuasai</option>
          </select>
        </label>
        <label className="text-[13px]">
          <span className="text-muted">Penilaian diri (self-reported)</span>
          <select className={`${kelasInput} mt-1`} disabled={sibuk} value={s.self_rating ?? ''} onChange={(e) => void patch({ self_rating: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Belum dinilai</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n} dari 5</option>
            ))}
          </select>
        </label>
      </div>

      {s.evidence_items.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {s.evidence_items.map((b) => (
            <li key={b.id} className="rounded-lg bg-secondary px-3 py-2 text-[13px]">
              <span className="font-semibold">{JENIS_BUKTI[b.evidence_type]}: {b.title}</span>
              <span className="block text-muted">{b.description}</span>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="mt-3 text-[13px] font-semibold text-accent-dark hover:underline" aria-expanded={buka} onClick={() => setBuka(!buka)}>
        {buka ? 'Tutup' : '+ Tambah bukti pengalaman'}
      </button>
      {buka && (
        <div className="mt-2 space-y-2">
          <select className={kelasInput} value={jenis} onChange={(e) => setJenis(e.target.value as JenisBukti)} aria-label="Jenis bukti">
            {Object.entries(JENIS_BUKTI).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <input className={kelasInput} value={judul} maxLength={200} onChange={(e) => setJudul(e.target.value)} placeholder="Judul, mis. Aplikasi kasir untuk OSIS" aria-label="Judul bukti" />
          <textarea className={`${kelasInput} min-h-[80px]`} value={isi} maxLength={2000} onChange={(e) => setIsi(e.target.value)} placeholder="Apa yang kamu kerjakan dan hasilnya" aria-label="Cerita bukti" />
          <Tombol varian="secondary" disabled={sibuk} onClick={() => void tambahBukti()}>Simpan bukti</Tombol>
        </div>
      )}
      {error && <div className="mt-2"><PesanError>{error}</PesanError></div>}
    </li>
  )
}

export default function RoadmapPage() {
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<'skill' | 'roadmap'>('skill')
  const profil = useMuat(() => api.get<ProfilSkill>('/api/v1/skill-profile'))
  const targets = profil.data?.target_careers ?? []
  const karier = params.get('career_slug') ?? targets.find((t) => t.is_primary)?.slug ?? targets[0]?.slug ?? ''
  const roadmap = useMuat(() => (karier ? api.get<Roadmap>('/api/v1/roadmap', { query: { career_slug: karier } }) : Promise.resolve(null)), [karier])
  const [error, setError] = useState<string | null>(null)

  function ubahSkill(baru: SkillPengguna) {
    profil.setData((d) => (d ? { ...d, skills: d.skills.map((s) => (s.skill_id === baru.skill_id && s.career_slug === baru.career_slug ? baru : s)) } : d))
  }

  async function ubahItem(item: ItemRoadmap, body: Partial<ItemRoadmap>) {
    setError(null)
    try {
      await api.patch(`/api/v1/roadmap/items/${item.id}`, body)
      await roadmap.muat()
    } catch (e) {
      setError(pesanError(e))
    }
  }

  /** BE tidak menggeser item lain: tukar posisi dua item (urutan 1-based). */
  async function tukar(daftar: ItemRoadmap[], i: number, j: number) {
    setError(null)
    try {
      await Promise.all([
        api.patch(`/api/v1/roadmap/items/${daftar[i].id}`, { order_index: j + 1 }),
        api.patch(`/api/v1/roadmap/items/${daftar[j].id}`, { order_index: i + 1 }),
      ])
      await roadmap.muat()
    } catch (e) {
      setError(pesanError(e))
    }
  }

  if (profil.memuat) return <Memuat />
  if (profil.error) return <KotakError pesan={profil.error} onUlang={() => void profil.muat()} />
  if (targets.length === 0)
    return (
      <>
        <JudulHalaman judul="Skill gap & roadmap" />
        <Kosong>
          Pilih target karier dulu supaya kami tahu skill apa yang dibandingkan. <Link to="/karier" className="font-semibold underline">Buka eksplorasi karier</Link>
        </Kosong>
      </>
    )

  const skillKarier = (profil.data?.skills ?? []).filter((s) => s.career_slug === karier)
  const items = [...(roadmap.data?.items ?? [])].sort((a, b) => a.order_index - b.order_index)

  return (
    <div className="pb-8">
      <JudulHalaman judul="Skill gap & roadmap" sub="Bandingkan skill yang dibutuhkan dengan kondisimu, lalu ikuti langkah belajarnya." />

      <label className="mb-4 block text-[13px]">
        <span className="text-muted">Target karier</span>
        <select className={`${kelasInput} mt-1`} value={karier} onChange={(e) => setParams({ career_slug: e.target.value })}>
          {targets.map((t) => (
            <option key={t.slug} value={t.slug}>{t.title}{t.is_primary ? ' (utama)' : ''}</option>
          ))}
        </select>
      </label>

      <div className="mb-4 flex gap-1 rounded-xl bg-secondary p-1" role="tablist">
        {(['skill', 'roadmap'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-[40px] flex-1 rounded-lg text-[14px] font-semibold ${tab === t ? 'bg-surface shadow-sm' : 'text-muted'}`}>
            {t === 'skill' ? 'Skill gap' : 'Roadmap'}
          </button>
        ))}
      </div>

      {error && <div className="mb-3"><PesanError>{error}</PesanError></div>}

      {tab === 'skill' && (
        <>
          <p className="mb-3 text-[13px] text-muted">{profil.data?.note}</p>
          {skillKarier.length === 0 ? (
            <Kosong>Belum ada data skill untuk karier ini.</Kosong>
          ) : (
            <ul className="grid gap-3">{skillKarier.map((s) => <KartuSkill key={s.skill_id} s={s} onUbah={ubahSkill} />)}</ul>
          )}
        </>
      )}

      {tab === 'roadmap' && (
        <>
          {roadmap.memuat && <Memuat />}
          {roadmap.error && <KotakError pesan={roadmap.error} onUlang={() => void roadmap.muat()} />}
          {roadmap.data && (
            <>
              <h2 className="mb-3 font-display text-[19px] font-bold">{roadmap.data.plan.title}</h2>
              {items.length === 0 && <Kosong>Roadmap belum punya langkah.</Kosong>}
              <ol className="grid gap-3">
                {items.map((it, i) => (
                  <li key={it.id} className="kartu p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[13px] font-bold">{i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <h3 className={`font-semibold ${it.status === 'done' ? 'text-muted line-through' : ''}`}>{it.title}</h3>
                        {it.description && <p className="text-[14px] text-muted">{it.description}</p>}
                        {it.rationale && <p className="mt-1 text-[13px] text-muted">{it.rationale}</p>}
                        {it.time_estimate_minutes && <p className="mt-1 text-[12px] text-muted">Perkiraan {it.time_estimate_minutes} menit</p>}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <select className={`${kelasInput} !min-h-[40px] w-auto`} value={it.status} onChange={(e) => void ubahItem(it, { status: e.target.value as ItemRoadmap['status'] })} aria-label={`Status ${it.title}`}>
                        {STATUS_ITEM.map((s) => (
                          <option key={s} value={s}>{STATUS_SKILL[s]}</option>
                        ))}
                      </select>
                      <Tombol varian="ghost" disabled={i === 0} onClick={() => void tukar(items, i, i - 1)} aria-label={`Naikkan ${it.title}`}>↑</Tombol>
                      <Tombol varian="ghost" disabled={i === items.length - 1} onClick={() => void tukar(items, i, i + 1)} aria-label={`Turunkan ${it.title}`}>↓</Tombol>
                      {it.resource_id && (
                        <Link to={`/belajar?skill_id=${it.skill_id ?? ''}`} className="text-[13px] font-semibold text-accent-dark hover:underline">Materi terkait</Link>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      )}
    </div>
  )
}
