import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Tombol } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { alasanPenting, tanggalID } from '../../lib/label'
import type { DaftarKarier, DaftarRekomendasi, HasilBanding, ProfilSkill, RingkasanKarier, TargetKarier } from '../../lib/tipeApi'

function Sumber({ k }: { k: RingkasanKarier }) {
  return (
    <p className="mt-2 text-[12px] text-muted">
      Sumber: {k.provenance.source}
      {k.provenance.is_official ? '' : ' (kurasi tim)'} · diperiksa {tanggalID(k.provenance.fetched_at)}
      {k.provenance.freshness === 'stale' && ' · perlu diperbarui'}
    </p>
  )
}

export default function Karier() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [bidang, setBidang] = useState('')
  const daftar = useMuat(() => api.get<DaftarKarier>('/api/v1/careers', { query: { q, field: bidang } }), [q, bidang])
  const semua = useMuat(() => api.get<DaftarKarier>('/api/v1/careers'))
  const rek = useMuat(() => api.get<DaftarRekomendasi>('/api/v1/career-recommendations'))
  const profil = useMuat(() => api.get<ProfilSkill>('/api/v1/skill-profile'))

  const [banding, setBanding] = useState<string[]>([])
  const [hasilBanding, setHasilBanding] = useState<HasilBanding | null>(null)
  const [target, setTarget] = useState<TargetKarier[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sibuk, setSibuk] = useState(false)

  const targetAktif = target ?? profil.data?.target_careers ?? []
  const daftarBidang = useMemo(() => [...new Set((semua.data?.careers ?? []).map((c) => c.field))].sort(), [semua.data])

  function toggleBanding(slug: string) {
    setHasilBanding(null)
    setBanding((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : s.length >= 4 ? s : [...s, slug]))
  }

  async function bandingkan() {
    setError(null)
    try {
      setHasilBanding(await api.post<HasilBanding>('/api/v1/careers/compare', { slugs: banding }))
    } catch (e) {
      setError(pesanError(e))
    }
  }

  async function simpanTarget(slugs: string[], utama?: string) {
    setSibuk(true)
    setError(null)
    try {
      const r = await api.put<{ target_careers: TargetKarier[] }>('/api/v1/profile/target-careers', { career_slugs: slugs, primary_slug: utama ?? slugs[0] })
      setTarget(r.target_careers)
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  function toggleTarget(slug: string) {
    const sekarang = targetAktif.map((t) => t.slug)
    if (sekarang.includes(slug)) {
      const sisa = sekarang.filter((s) => s !== slug)
      if (sisa.length === 0) return setError('Minimal satu target karier. Pilih target lain sebelum menghapus yang ini.')
      const utama = targetAktif.find((t) => t.is_primary)?.slug
      return void simpanTarget(sisa, utama && utama !== slug ? utama : sisa[0])
    }
    if (sekarang.length >= 5) return setError('Maksimal 5 target karier.')
    void simpanTarget([...sekarang, slug], targetAktif.find((t) => t.is_primary)?.slug ?? slug)
  }

  async function sembunyikan(id: string) {
    try {
      await api.post(`/api/v1/career-recommendations/${id}/hide`)
      rek.setData((d) => (d ? { ...d, recommendations: d.recommendations.filter((r) => r.id !== id) } : d))
    } catch (e) {
      setError(pesanError(e))
    }
  }

  const providerMati = daftar.data?.providers.filter((p) => !p.configured) ?? []

  return (
    <div className="pb-24">
      <JudulHalaman judul="Eksplorasi karier" sub="Jelajahi beberapa pekerjaan, bandingkan, lalu pilih 1–5 target." />

      {/* Target aktif */}
      <section className="kartu mb-5 p-4" aria-labelledby="judul-target">
        <h2 id="judul-target" className="font-display text-[17px] font-bold">Target kariermu</h2>
        {targetAktif.length === 0 ? (
          <p className="mt-1 text-[14px] text-muted">Belum ada target. Tekan “Jadikan target” pada kartu karier.</p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-2">
            {targetAktif.map((t) => (
              <li key={t.slug}>
                <button
                  type="button"
                  disabled={sibuk || t.is_primary}
                  onClick={() => void simpanTarget(targetAktif.map((x) => x.slug), t.slug)}
                  className={`pill min-h-[36px] px-3 text-[13px] ${t.is_primary ? '!bg-primary !text-background' : ''}`}
                  title={t.is_primary ? 'Target utama' : 'Jadikan target utama'}
                >
                  {t.title}
                  {t.is_primary ? ' · utama' : ''}
                </button>
              </li>
            ))}
          </ul>
        )}
        {targetAktif.length > 0 && (
          <Link to="/roadmap" className="mt-3 inline-block text-[13px] font-semibold text-accent-dark hover:underline">
            Lihat skill gap & roadmap →
          </Link>
        )}
      </section>

      {error && <div className="mb-4"><PesanError>{error}</PesanError></div>}

      {/* Rekomendasi */}
      <section className="mb-6" aria-labelledby="judul-rek">
        <h2 id="judul-rek" className="mb-2 font-display text-[19px] font-bold">Rekomendasi untukmu</h2>
        {rek.memuat && <Memuat pesan="Memuat rekomendasi…" />}
        {rek.error && <KotakError pesan={rek.error} onUlang={() => void rek.muat()} />}
        {rek.data && rek.data.recommendations.length === 0 && <Kosong>Tidak ada rekomendasi aktif. Lengkapi profil atau ulangi asesmen minat.</Kosong>}
        {rek.data && rek.data.recommendations.length > 0 && (
          <>
            <ul className="grid gap-3">
              {rek.data.recommendations.slice(0, 5).map((r) => (
                <li key={r.id} className="kartu p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/karier/${r.career.slug}`} className="min-w-0 hover:underline">
                      <h3 className="font-display text-[17px] font-bold">{r.career.title}</h3>
                      <p className="text-[13px] text-muted">{r.career.field}</p>
                    </Link>
                    <span className="pill text-[12px]">#{r.rank}</span>
                  </div>
                  {alasanPenting(r.reason_codes).length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {alasanPenting(r.reason_codes).map((a) => (
                        <li key={a} className="pill text-[12px]">{a}</li>
                      ))}
                    </ul>
                  )}
                  <Sumber k={r.career} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Tombol varian="secondary" disabled={sibuk} onClick={() => toggleTarget(r.career.slug)}>
                      {targetAktif.some((t) => t.slug === r.career.slug) ? 'Hapus dari target' : 'Jadikan target'}
                    </Tombol>
                    <Tombol varian="ghost" onClick={() => void sembunyikan(r.id)}>Sembunyikan</Tombol>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] text-muted">{rek.data.disclaimer}</p>
          </>
        )}
      </section>

      {/* Katalog */}
      <section aria-labelledby="judul-katalog">
        <h2 id="judul-katalog" className="mb-2 font-display text-[19px] font-bold">Katalog karier</h2>
        <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_200px]">
          <input className={kelasInput} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari profesi, tugas, atau skill…" aria-label="Cari karier" />
          <select className={kelasInput} value={bidang} onChange={(e) => setBidang(e.target.value)} aria-label="Filter bidang">
            <option value="">Semua bidang</option>
            {daftarBidang.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        {providerMati.length > 0 && (
          <p className="mb-3 text-[12px] text-muted">
            Katalog resmi ({providerMati.map((p) => p.name.toUpperCase()).join(', ')}) belum terhubung; yang tampil adalah katalog kurasi tim.
          </p>
        )}
        {daftar.memuat && <Memuat />}
        {daftar.error && <KotakError pesan={daftar.error} onUlang={() => void daftar.muat()} />}
        {daftar.data && daftar.data.careers.length === 0 && <Kosong>Tidak ada karier yang cocok dengan pencarianmu.</Kosong>}
        <ul className="grid gap-3">
          {daftar.data?.careers.map((k) => (
            <li key={k.slug} className="kartu p-4">
              <div className="flex items-start justify-between gap-3">
                <Link to={`/karier/${k.slug}`} className="min-w-0 hover:underline">
                  <h3 className="font-display text-[17px] font-bold">{k.title}</h3>
                  <p className="text-[13px] text-muted">{k.field}</p>
                </Link>
                <label className="flex shrink-0 items-center gap-2 text-[13px]">
                  <input type="checkbox" className="h-4 w-4 accent-[var(--color-primary)]" checked={banding.includes(k.slug)} onChange={() => toggleBanding(k.slug)} disabled={!banding.includes(k.slug) && banding.length >= 4} />
                  Bandingkan
                </label>
              </div>
              {k.description && <p className="mt-2 text-[14px]">{k.description}</p>}
              <Sumber k={k} />
              <div className="mt-3 flex flex-wrap gap-2">
                <Tombol varian="secondary" disabled={sibuk} onClick={() => toggleTarget(k.slug)}>
                  {targetAktif.some((t) => t.slug === k.slug) ? 'Hapus dari target' : 'Jadikan target'}
                </Tombol>
                <Tombol varian="ghost" onClick={() => nav(`/karier/${k.slug}`)}>Detail</Tombol>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Hasil perbandingan */}
      {hasilBanding && (
        <section className="kartu mt-6 overflow-x-auto p-4" aria-labelledby="judul-banding">
          <h2 id="judul-banding" className="mb-3 font-display text-[19px] font-bold">Perbandingan</h2>
          <table className="w-full min-w-[520px] text-left text-[14px]">
            <thead>
              <tr>
                <th className="w-[120px] pb-2 text-muted">Aspek</th>
                {hasilBanding.compared_careers.map((c) => (
                  <th key={c.slug} className="pb-2 font-display">{c.title}</th>
                ))}
              </tr>
            </thead>
            <tbody className="align-top">
              <tr className="border-t border-garis">
                <td className="py-2 text-muted">Bidang</td>
                {hasilBanding.compared_careers.map((c) => <td key={c.slug} className="py-2">{c.field}</td>)}
              </tr>
              <tr className="border-t border-garis">
                <td className="py-2 text-muted">Tugas utama</td>
                {hasilBanding.compared_careers.map((c) => <td key={c.slug} className="py-2">{c.tasks.join('; ') || '-'}</td>)}
              </tr>
              <tr className="border-t border-garis">
                <td className="py-2 text-muted">Skill inti</td>
                {hasilBanding.compared_careers.map((c) => <td key={c.slug} className="py-2">{c.skills.filter((s) => s.is_core).map((s) => s.name).join(', ') || '-'}</td>)}
              </tr>
              <tr className="border-t border-garis">
                <td className="py-2 text-muted">Pendidikan</td>
                {hasilBanding.compared_careers.map((c) => <td key={c.slug} className="py-2">{c.education_paths.join(', ') || '-'}</td>)}
              </tr>
              <tr className="border-t border-garis">
                <td className="py-2 text-muted">Gaji</td>
                {hasilBanding.compared_careers.map((c) => <td key={c.slug} className="py-2 text-muted">{c.salary_note ?? '-'}</td>)}
              </tr>
            </tbody>
          </table>
        </section>
      )}

      {/* Bar banding */}
      {banding.length > 0 && (
        <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-garis bg-surface px-4 py-3 lg:bottom-0">
          <div className="mx-auto flex max-w-[680px] items-center justify-between gap-3">
            <span className="text-[14px]">{banding.length} dipilih (2–4)</span>
            <div className="flex gap-2">
              <Tombol varian="ghost" onClick={() => { setBanding([]); setHasilBanding(null) }}>Batal</Tombol>
              <Tombol disabled={banding.length < 2} onClick={() => void bandingkan()}>Bandingkan</Tombol>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
