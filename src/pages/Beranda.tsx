import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { Ikon, IkonCentang, Tombol } from '../components/ui'
import { api, pesanError } from '../lib/api'
import { alasanPenting, DIMENSI } from '../lib/label'
import type { Dashboard, DimensiRiasec } from '../lib/tipeApi'

function namaKode(kode: string | null) {
  if (!kode) return null
  return kode
    .split('')
    .filter((c): c is DimensiRiasec => c in DIMENSI)
    .map((c) => DIMENSI[c].nama)
    .join(' · ')
}

const STATUS_SESI: Record<string, string> = {
  created: 'Belum dimulai',
  in_progress: 'Berlangsung',
  paused: 'Dijeda',
  completed: 'Selesai',
  abandoned: 'Ditinggalkan',
}

export default function Beranda() {
  const { me } = useAuth()
  const [d, setD] = useState<Dashboard | null>(null)
  const [error, setError] = useState<string | null>(null)

  const muat = useCallback(async () => {
    setError(null)
    try {
      setD(await api.get<Dashboard>('/api/v1/dashboard'))
    } catch (e) {
      setError(pesanError(e))
    }
  }, [])

  useEffect(() => {
    void muat()
  }, [muat])

  if (error)
    return (
      <div className="kartu p-6 text-center">
        <p className="text-[15px]">{error}</p>
        <Tombol className="mt-4" onClick={() => void muat()}>Coba lagi</Tombol>
      </div>
    )
  if (!d) return <p className="py-10 text-center text-[15px] text-muted" role="status">Memuat beranda…</p>

  const nama = me?.name.split(' ')[0] ?? ''
  const target = d.target_careers.find((t) => t.is_primary)?.title ?? d.profile_summary.target_role

  const perjalanan = [
    { judul: 'Kenali diri', selesai: !!d.riasec_summary, ke: '/hasil' },
    { judul: 'Temukan arah karier', selesai: d.target_careers.length > 0, ke: '/karier' },
    { judul: 'Persiapkan interview', selesai: d.routing.preparation_done, ke: '/persiapan' },
    { judul: 'Latihan bersama Rina', selesai: d.interview_summary.completed_sessions > 0, ke: '/latihan' },
    { judul: 'Tingkatkan kemampuan', selesai: d.skill_summary.done > 0, ke: '/belajar' },
  ]
  const berikutnya = perjalanan.find((p) => !p.selesai)
  const sesiTerakhir = d.interview_summary.recent_sessions.find((s) => s.status === 'in_progress' || s.status === 'paused')

  return (
    <div className="space-y-6 pb-6">
      <header>
        <h1 className="font-display text-[28px] font-bold leading-tight">Halo, {nama}</h1>
        <p className="mt-1 text-[15px] text-muted">{target ? `Tujuanmu: ${target}` : 'Belum ada target karier. Pilih satu dari rekomendasi di bawah.'}</p>
      </header>

      {/* Your Interview Journey */}
      <section className="kartu p-5" aria-labelledby="judul-perjalanan">
        <h2 id="judul-perjalanan" className="font-display text-[19px] font-bold">Perjalanan interview-mu</h2>
        <ol className="mt-4 space-y-2.5">
          {perjalanan.map((p, i) => (
            <li key={p.judul} className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${p.selesai ? 'bg-sukses/15 text-sukses' : p === berikutnya ? 'bg-accent text-teks' : 'border border-garis text-muted'}`}
                aria-hidden
              >
                {p.selesai ? <IkonCentang className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`flex-1 text-[15px] ${p === berikutnya ? 'font-semibold' : ''}`}>{p.judul}</span>
              <span className="sr-only">{p.selesai ? 'selesai' : p === berikutnya ? 'langkah berikutnya' : 'belum'}</span>
              {p === berikutnya && (
                <Link to={p.ke} className="text-[13px] font-semibold text-accent-dark hover:underline">
                  Mulai
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Continue practicing */}
      <section className="rounded-2xl bg-primary p-5 text-background">
        <h2 className="font-display text-[19px] font-bold">{sesiTerakhir ? 'Lanjutkan latihan' : 'Latihan wawancara'}</h2>
        <p className="mt-1 mb-4 text-[14px] opacity-80">
          {sesiTerakhir
            ? `${sesiTerakhir.target_role ?? 'Sesi'} · ${sesiTerakhir.total_questions} pertanyaan · ${STATUS_SESI[sesiTerakhir.status] ?? sesiTerakhir.status}`
            : d.interview_summary.total_sessions === 0
              ? 'Kamu belum pernah berlatih. Mulai simulasi 3 pertanyaan bersama Rina.'
              : `${d.interview_summary.completed_sessions} dari ${d.interview_summary.total_sessions} sesi sudah selesai.`}
        </p>
        <Link to={sesiTerakhir ? `/latihan/sesi/${sesiTerakhir.id}` : "/latihan"} className="btn btn-accent w-full">
          {sesiTerakhir ? 'Lanjutkan' : 'Mulai latihan'}
        </Link>
      </section>

      {/* Rekomendasi */}
      <section aria-labelledby="judul-rek">
        <div className="flex items-baseline justify-between">
          <h2 id="judul-rek" className="font-display text-[19px] font-bold">Rekomendasi untukmu</h2>
          {d.riasec_summary && (
            <span className="text-[13px] text-muted">Minat teratas: {namaKode(d.riasec_summary.top_code)}</span>
          )}
        </div>
        {d.recommendations.length === 0 ? (
          <p className="kartu-2 mt-3 p-4 text-[14px] text-muted">Belum ada rekomendasi. Lengkapi profil atau ulangi asesmen minat untuk mendapatkan saran.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {d.recommendations.map((r) => (
              <li key={r.id} className="kartu p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[17px] font-bold">{r.career_title}</h3>
                    <p className="text-[13px] text-muted">{r.field}</p>
                  </div>
                  <span className="pill text-[12px]">#{r.rank}</span>
                </div>
                {alasanPenting(r.reason_codes).length > 0 && (
                  <p className="mt-2 text-[13px] text-muted">{alasanPenting(r.reason_codes).join(' · ')}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[12px] text-muted">Rekomendasi bersifat eksploratif dan tidak menentukan satu karier mutlak.</p>
      </section>

      {/* Ringkasan progres */}
      <section className="kartu p-5" aria-labelledby="judul-progres">
        <h2 id="judul-progres" className="font-display text-[19px] font-bold">Ringkasan progres</h2>
        {d.is_empty_state ? (
          <p className="mt-2 text-[14px] text-muted">Belum ada aktivitas latihan atau skill yang dilacak. Angka di sini akan terisi setelah kamu mulai berlatih.</p>
        ) : null}
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div>
            <dt className="text-[12px] text-muted">Sesi selesai</dt>
            <dd className="font-display text-[22px] font-bold tabular-nums">{d.interview_summary.completed_sessions}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-muted">Skill dikuasai</dt>
            <dd className="font-display text-[22px] font-bold tabular-nums">
              {d.skill_summary.done}
              <span className="text-[14px] font-normal text-muted">/{d.skill_summary.total_tracked}</span>
            </dd>
          </div>
          <div>
            <dt className="flex items-center justify-center gap-1 text-[12px] text-muted">
              <Ikon src="/assets/streak.svg" ukuran={14} /> Streak pribadi
            </dt>
            <dd className="font-display text-[22px] font-bold tabular-nums">
              {d.private_activity.current_streak_days}
              <span className="text-[14px] font-normal text-muted"> hari</span>
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-[12px] text-muted">Streak hanya terlihat olehmu.</p>
      </section>
    </div>
  )
}
