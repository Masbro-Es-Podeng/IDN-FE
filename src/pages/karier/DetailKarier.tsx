import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Tombol } from '../../components/ui'
import { KotakError, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { DIMENSI, URUTAN_DIMENSI, tanggalID } from '../../lib/label'
import type { DetailKarier, ProfilSkill, TargetKarier } from '../../lib/tipeApi'

export default function DetailKarierPage() {
  const { slug = '' } = useParams()
  const k = useMuat(() => api.get<DetailKarier>(`/api/v1/careers/${encodeURIComponent(slug)}`), [slug])
  const profil = useMuat(() => api.get<ProfilSkill>('/api/v1/skill-profile'))
  const [target, setTarget] = useState<TargetKarier[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sibuk, setSibuk] = useState(false)

  const targetAktif = target ?? profil.data?.target_careers ?? []
  const sudahTarget = targetAktif.some((t) => t.slug === slug)

  async function jadikanTarget() {
    const slugs = targetAktif.map((t) => t.slug)
    if (slugs.length >= 5) return setError('Maksimal 5 target karier. Hapus salah satu di halaman Eksplorasi.')
    setSibuk(true)
    setError(null)
    try {
      const r = await api.put<{ target_careers: TargetKarier[] }>('/api/v1/profile/target-careers', {
        career_slugs: [...slugs, slug],
        primary_slug: targetAktif.find((t) => t.is_primary)?.slug ?? slug,
      })
      setTarget(r.target_careers)
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  if (k.memuat) return <Memuat />
  if (k.error || !k.data) return <KotakError pesan={k.error ?? 'Karier tidak ditemukan.'} onUlang={() => void k.muat()} />
  const d = k.data
  const tagRiasec = URUTAN_DIMENSI.filter((x) => (d.riasec_tags[x] ?? 0) >= 0.6)

  return (
    <article className="space-y-5 pb-8">
      <Link to="/karier" className="text-[14px] font-semibold text-muted hover:underline">← Eksplorasi karier</Link>
      <header>
        <span className="label-kecil">{d.field}</span>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-tight">{d.title}</h1>
        {d.description && <p className="mt-2 text-[15px]">{d.description}</p>}
      </header>

      <div className="flex flex-wrap gap-2">
        {sudahTarget ? (
          <Link to={`/roadmap?career_slug=${d.slug}`} className="btn btn-primary px-4">Lihat skill gap & roadmap</Link>
        ) : (
          <Tombol disabled={sibuk} onClick={() => void jadikanTarget()}>{sibuk ? 'Menyimpan…' : 'Jadikan target karier'}</Tombol>
        )}
      </div>
      {error && <PesanError>{error}</PesanError>}

      <section className="kartu p-5">
        <h2 className="font-display text-[18px] font-bold">Yang biasa dikerjakan</h2>
        {d.tasks.length ? (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">{d.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
        ) : (
          <p className="mt-2 text-[14px] text-muted">Belum ada data tugas.</p>
        )}
      </section>

      <section className="kartu p-5">
        <h2 className="font-display text-[18px] font-bold">Skill yang dibutuhkan</h2>
        <ul className="mt-3 space-y-3">
          {d.skills.map((s) => (
            <li key={s.id}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{s.name}</span>
                <span className="text-[12px] text-muted">{s.is_core ? 'Skill inti' : 'Bisa dipelajari'} · level diharapkan {s.expected_level}</span>
              </div>
              {s.description && <p className="text-[14px] text-muted">{s.description}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-muted">Pengalaman relevan bisa berasal dari proyek, PKL/magang, organisasi, atau tugas sekolah/kuliah.</p>
      </section>

      <section className="kartu p-5">
        <h2 className="font-display text-[18px] font-bold">Jalur & minat terkait</h2>
        <p className="mt-2 text-[14px]"><span className="text-muted">Pendidikan: </span>{d.education_paths.join(', ') || '-'}</p>
        {tagRiasec.length > 0 && (
          <p className="mt-1 text-[14px]"><span className="text-muted">Area minat yang sering terkait: </span>{tagRiasec.map((x) => DIMENSI[x].nama).join(', ')}</p>
        )}
        <p className="mt-1 text-[14px]"><span className="text-muted">Gaji: </span>{d.salary_note ?? 'Data gaji belum tersedia.'}</p>
      </section>

      <p className="text-[12px] text-muted">
        Sumber: {d.provenance.source} {d.provenance.source_version ? `(${d.provenance.source_version})` : ''} · diperiksa {tanggalID(d.provenance.fetched_at)} · {d.provenance.license_note}
      </p>
    </article>
  )
}
