import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { Ikon } from '../components/ui'
import { KotakError, Memuat, useMuat } from '../components/data/Muat'
import { LanjutkanBelajar } from '../components/belajar/LanjutkanBelajar'
import { AktivitasTerbaru } from '../components/belajar/AktivitasTerbaru'
import { api } from '../lib/api'
import { JENIS_INTERVIEW, STATUS_SESI, tanggalID } from '../lib/label'
import type { Dashboard, SesiAktif } from '../lib/tipeApi'

export default function Beranda() {
  const { me } = useAuth()
  const dash = useMuat(() => api.get<Dashboard>('/api/v1/dashboard'))
  const aktif = useMuat(() => api.get<SesiAktif>('/api/v1/interview/sessions/active'))

  if (dash.memuat) return <Memuat pesan="Memuat beranda…" />
  if (dash.error || !dash.data) return <KotakError pesan={dash.error ?? 'Gagal memuat.'} onUlang={() => void dash.muat()} />
  const d = dash.data
  const sesiAktif = aktif.data?.session ?? null
  const st = d.interview_stats
  const targetUtama = d.interview_targets.find((t) => t.is_default) ?? d.interview_targets[0]

  const langkah = [
    { judul: 'Lengkapi profil', selesai: d.routing.onboarding_done, ke: '/pengaturan' },
    { judul: 'Tentukan target pekerjaan', selesai: d.routing.has_interview_target, ke: '/target' },
    { judul: 'Latihan wawancara pertama', selesai: d.routing.has_interview_session, ke: '/latihan' },
    { judul: 'Pelajari materi persiapan', selesai: d.learning_stats.lessons_completed > 0, ke: '/belajar' },
  ]

  return (
    <div className="space-y-6 pb-8">
      <header>
        <h1 className="font-display text-[26px] font-bold">Halo, {me?.name.split(' ')[0]}</h1>
        <p className="text-[15px] text-muted">
          {d.is_empty_state ? 'Ayo mulai persiapan wawancaramu. Semua angka di sini berasal dari latihanmu sendiri.' : 'Ini ringkasan persiapan wawancaramu.'}
        </p>
      </header>

      {/* Akses cepat belajar + ringkasan progres (bukan katalog kedua) */}
      <LanjutkanBelajar
        info={d.learning_continue ?? null}
        stats={{
          completed_lessons: d.learning_stats.lessons_completed,
          total_lessons: d.learning_stats.total_lessons ?? d.learning_stats.available_lessons,
          worlds_completed: d.learning_stats.worlds_completed ?? 0,
          total_worlds: d.learning_stats.total_worlds ?? d.learning_stats.available_units,
          progress_percent: d.learning_stats.progress_percent ?? 0,
        }}
      />

      {/* Sesi berjalan / mulai latihan bersama Rina */}
      <section className="rounded-2xl bg-primary p-5 text-background">
        <h2 className="font-display text-[19px] font-bold">
          {sesiAktif ? 'Lanjutkan latihan bersama Rina' : 'Latihan wawancara bersama Rina'}
        </h2>
        <p className="mt-1 mb-4 text-[14px] opacity-80">
          {sesiAktif
            ? `${sesiAktif.target_role}${sesiAktif.company_name ? ` · ${sesiAktif.company_name}` : ''} · ${STATUS_SESI[sesiAktif.status] ?? sesiAktif.status}`
            : targetUtama
              ? `Target utama: ${targetUtama.target_role}${targetUtama.company_name ? ` di ${targetUtama.company_name}` : ''} (${JENIS_INTERVIEW[targetUtama.interview_type]?.nama ?? targetUtama.interview_type}).`
              : 'Belum ada target pekerjaan. Tentukan posisi yang ingin kamu latih, atau isi langsung saat memulai sesi.'}
        </p>
        <Link to={sesiAktif ? `/latihan/sesi/${sesiAktif.id}` : '/latihan'} className="btn btn-accent w-full">
          {sesiAktif ? 'Lanjutkan sesi' : 'Mulai latihan bersama Rina'}
        </Link>
      </section>

      {/* Langkah persiapan dari status routing nyata */}
      <section className="kartu p-5" aria-labelledby="judul-langkah">
        <h2 id="judul-langkah" className="font-display text-[18px] font-bold">Langkah persiapan</h2>
        <ol className="mt-3 space-y-2">
          {langkah.map((l, i) => (
            <li key={l.judul}>
              <Link to={l.ke} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-secondary">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${l.selesai ? 'bg-sukses text-white' : 'border border-garis-kuat text-muted'}`} aria-hidden>
                  {l.selesai ? '✓' : i + 1}
                </span>
                <span className={`text-[15px] ${l.selesai ? 'text-muted line-through' : 'font-semibold'}`}>{l.judul}</span>
                <span className="sr-only">{l.selesai ? '(selesai)' : '(belum)'}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Target */}
      <section aria-labelledby="judul-target">
        <div className="flex items-baseline justify-between">
          <h2 id="judul-target" className="font-display text-[18px] font-bold">Target pekerjaan</h2>
          <Link to="/target" className="text-[14px] font-semibold text-accent-dark hover:underline">Kelola</Link>
        </div>
        {d.interview_targets.length === 0 ? (
          <p className="kartu mt-2 p-4 text-[14px] text-muted">Belum ada target. <Link to="/target" className="font-semibold underline">Tambah target</Link></p>
        ) : (
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {d.interview_targets.slice(0, 4).map((t) => (
              <li key={t.id} className="kartu p-4">
                <p className="font-semibold">{t.target_role}{t.is_default && <span className="pill ml-2 text-[11px]">Utama</span>}</p>
                <p className="text-[13px] text-muted">{t.company_name ?? 'Perusahaan belum diisi'} · {JENIS_INTERVIEW[t.interview_type]?.nama ?? t.interview_type}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Statistik nyata */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Sesi selesai', `${st.completed_sessions}/${st.total_sessions}`],
          ['Rata-rata skor', st.average_score === null ? '–' : String(Math.round(st.average_score))],
          ['Laporan', String(st.total_reports)],
          ['Lesson selesai', `${d.learning_stats.lessons_completed}/${d.learning_stats.total_lessons ?? d.learning_stats.available_lessons}`],
        ].map(([k, v]) => (
          <div key={k} className="kartu p-3 text-center">
            <p className="text-[12px] text-muted">{k}</p>
            <p className="font-display text-[22px] font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </section>
      {st.average_score === null && <p className="-mt-4 text-[12px] text-muted">Rata-rata skor muncul setelah ada laporan yang dinilai AI.</p>}

      {/* Sesi terakhir */}
      {d.recent_sessions.length > 0 && (
        <section aria-labelledby="judul-sesi">
          <div className="flex items-baseline justify-between">
            <h2 id="judul-sesi" className="font-display text-[18px] font-bold">Sesi terakhir</h2>
            <Link to="/laporan" className="text-[14px] font-semibold text-accent-dark hover:underline">Semua laporan</Link>
          </div>
          <ul className="kartu mt-2 divide-y divide-garis">
            {d.recent_sessions.slice(0, 3).map((s) => (
              <li key={s.session_id}>
                <Link to={s.status === 'completed' ? `/laporan/${s.session_id}` : `/latihan/sesi/${s.session_id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-secondary">
                  <span className="text-[14px]">
                    <span className="font-semibold">{s.target_role}</span>
                    <span className="block text-[12px] text-muted">{tanggalID(s.created_at)} · {STATUS_SESI[s.status] ?? s.status}</span>
                  </span>
                  <span className="text-[14px] font-semibold tabular-nums">{s.overall_score === null ? 'Belum ada skor' : Math.round(s.overall_score)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Aktivitas belajar terbaru dari sesi nyata */}
      <AktivitasTerbaru items={d.recent_learning_activity ?? []} />

      {/* Streak pribadi */}
      <section className="kartu flex items-center gap-3 p-4">
        <Ikon src="/assets/streak.svg" ukuran={32} />
        <p className="text-[14px]">
          <strong>{d.private_streak.current_streak_days} hari</strong> aktif berturut-turut
          <span className="block text-[12px] text-muted">Hanya kamu yang melihat ini. Tidak ada peringkat.</span>
        </p>
      </section>
    </div>
  )
}
