import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { BarProgres, Ikon } from '../components/ui'
import { KotakError, Memuat, useMuat } from '../components/data/Muat'
import { api } from '../lib/api'
import { useLocale } from '../lib/i18n'
import { JENIS_INTERVIEW, STATUS_SESI } from '../lib/label'
import { urlModulBelajar } from '../lib/learningApi'
import type { Dashboard, SesiAktif } from '../lib/tipeApi'

export default function Beranda() {
  const { me } = useAuth()
  const { t, formatDate } = useLocale()
  const dash = useMuat(() => api.get<Dashboard>('/api/v1/dashboard'))
  const aktif = useMuat(() => api.get<SesiAktif>('/api/v1/interview/sessions/active'))

  if (dash.memuat) return <Memuat pesan={t.dashboard.loading} />
  if (dash.error || !dash.data) return <KotakError pesan={dash.error ?? t.common.loadFailed} onUlang={() => void dash.muat()} />
  const d = dash.data
  const sesiAktif = aktif.data?.session ?? null
  const st = d.interview_stats
  const ls = d.learning_stats
  const targetUtama = d.interview_targets.find((x) => x.is_default) ?? d.interview_targets[0]

  const langkah = [
    { judul: t.dashboard.stepProfile, selesai: d.routing.onboarding_done, ke: '/pengaturan' },
    { judul: t.dashboard.stepTarget, selesai: d.routing.has_interview_target, ke: '/target' },
    { judul: t.dashboard.stepPractice, selesai: d.routing.has_interview_session, ke: '/latihan' },
    { judul: t.dashboard.stepLearning, selesai: ls.passed_modules > 0, ke: '/belajar' },
  ]

  return (
    <div className="space-y-6 pb-8">
      <header>
        <h1 className="font-display text-[26px] font-bold">{t.dashboard.greeting}, {me?.name.split(' ')[0]}</h1>
        <p className="text-[15px] text-muted">
          {d.is_empty_state ? t.dashboard.emptySub : t.dashboard.activeSub}
        </p>
      </header>

      {/* Sesi berjalan / mulai latihan bersama Rina */}
      <section className="rounded-2xl bg-primary p-5 text-background">
        <h2 className="font-display text-[19px] font-bold">
          {sesiAktif ? t.dashboard.resumeSessionTitle : t.dashboard.startSessionTitle}
        </h2>
        <p className="mt-1 mb-4 text-[14px] opacity-80">
          {sesiAktif
            ? `${sesiAktif.target_role}${sesiAktif.company_name ? ` · ${sesiAktif.company_name}` : ''} · ${STATUS_SESI[sesiAktif.status] ?? sesiAktif.status}`
            : targetUtama
              ? `${targetUtama.target_role}${targetUtama.company_name ? ` · ${targetUtama.company_name}` : ''} (${JENIS_INTERVIEW[targetUtama.interview_type]?.nama ?? targetUtama.interview_type})`
              : t.dashboard.noTargetYet}
        </p>
        <Link to={sesiAktif ? `/latihan/sesi/${sesiAktif.id}` : '/latihan'} className="btn btn-accent w-full">
          {sesiAktif ? t.dashboard.resumeSessionCta : t.dashboard.startSessionCta}
        </Link>
      </section>

      {/* Ringkasan Personalized Learning Path */}
      <section className="kartu space-y-3 p-5" aria-labelledby="judul-lp">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="judul-lp" className="font-display text-[18px] font-bold">{t.dashboard.lpTitle}</h2>
          <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">
            {t.common.open}
          </Link>
        </div>
        {ls.has_active_path && d.learning_continue ? (
          <>
            <p className="text-[14px] text-muted">
              {t.dashboard.lpNextModule}: <strong className="text-foreground">{d.learning_continue.module_title}</strong> ({d.learning_continue.target_dimension})
            </p>
            <BarProgres
              nilai={ls.progress_percent}
              label={`${ls.passed_modules}/${ls.total_modules}`}
            />
            <Link to={urlModulBelajar(d.learning_continue.module_id)} className="btn btn-secondary">
              {t.dashboard.lpContinueModule}
            </Link>
          </>
        ) : ls.eligible_for_learning_path ? (
          <>
            <p className="text-[14px] text-muted">
              {t.dashboard.lpEligibleCopy}
            </p>
            <Link to="/belajar" className="btn btn-secondary">
              {t.dashboard.lpBuildCta}
            </Link>
          </>
        ) : (
          <p className="text-[14px] text-muted">
            {t.dashboard.lpNotReadyCopy}
          </p>
        )}
      </section>

      {/* Langkah persiapan dari status routing nyata */}
      <section className="kartu p-5" aria-labelledby="judul-langkah">
        <h2 id="judul-langkah" className="font-display text-[18px] font-bold">{t.dashboard.stepsTitle}</h2>
        <ol className="mt-3 space-y-2">
          {langkah.map((l, i) => (
            <li key={l.judul}>
              <Link to={l.ke} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-secondary">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${l.selesai ? 'bg-sukses text-white' : 'border border-garis-kuat text-muted'}`} aria-hidden>
                  {l.selesai ? '✓' : i + 1}
                </span>
                <span className={`text-[15px] ${l.selesai ? 'text-muted line-through' : 'font-semibold'}`}>{l.judul}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Target */}
      <section aria-labelledby="judul-target">
        <div className="flex items-baseline justify-between">
          <h2 id="judul-target" className="font-display text-[18px] font-bold">{t.dashboard.targetsTitle}</h2>
          <Link to="/target" className="text-[14px] font-semibold text-accent-dark hover:underline">{t.common.manage}</Link>
        </div>
        {d.interview_targets.length === 0 ? (
          <p className="kartu mt-2 p-4 text-[14px] text-muted">{t.dashboard.noTargetsShort} <Link to="/target" className="font-semibold underline">{t.dashboard.addTarget}</Link></p>
        ) : (
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {d.interview_targets.slice(0, 4).map((x) => (
              <li key={x.id} className="kartu p-4">
                <p className="font-semibold">{x.target_role}{x.is_default && <span className="pill ml-2 text-[11px]">{t.dashboard.primaryBadge}</span>}</p>
                <p className="text-[13px] text-muted">{x.company_name ?? t.dashboard.companyUnset} · {JENIS_INTERVIEW[x.interview_type]?.nama ?? x.interview_type} · {x.interview_language}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Statistik nyata */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [t.dashboard.statCompleted, `${st.completed_sessions}/${st.total_sessions}`],
          [t.dashboard.statAvgScore, st.average_score === null ? '–' : String(Math.round(st.average_score))],
          [t.dashboard.statReports, String(st.total_reports)],
          [t.dashboard.statModules, ls.has_active_path ? `${ls.passed_modules}/${ls.total_modules}` : '–'],
        ].map(([k, v]) => (
          <div key={k} className="kartu p-3 text-center">
            <p className="text-[12px] text-muted">{k}</p>
            <p className="font-display text-[22px] font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </section>
      {st.average_score === null && <p className="-mt-4 text-[12px] text-muted">{t.dashboard.avgScoreHint}</p>}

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
                    <span className="block text-[12px] text-muted">{formatDate(s.created_at)} · {STATUS_SESI[s.status] ?? s.status}</span>
                  </span>
                  <span className="text-[14px] font-semibold tabular-nums">{s.overall_score === null ? 'Belum ada skor' : Math.round(s.overall_score)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Aktivitas latihan modul terbaru */}
      {d.recent_learning_activity.length > 0 && (
        <section aria-labelledby="judul-aktivitas-belajar">
          <div className="flex items-baseline justify-between">
            <h2 id="judul-aktivitas-belajar" className="font-display text-[18px] font-bold">Latihan modul terakhir</h2>
            <Link to="/belajar" className="text-[14px] font-semibold text-accent-dark hover:underline">Learning Path</Link>
          </div>
          <ul className="kartu mt-2 divide-y divide-garis">
            {d.recent_learning_activity.map((item) => (
              <li key={item.attempt_id}>
                <Link to={urlModulBelajar(item.module_id)} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-secondary">
                  <span className="text-[14px]">
                    <span className="font-semibold">{item.module_title}</span>
                    <span className="block text-[12px] text-muted">{formatDate(item.created_at)} · {item.passed ? 'Lulus' : 'Belum lulus'}</span>
                  </span>
                  <span className="text-[14px] font-semibold tabular-nums">{Math.round(item.score_percentage)}%</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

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
