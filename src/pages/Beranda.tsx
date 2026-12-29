import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { RinaAvatar } from '../components/rina/Rina'
import { BarProgres, Status } from '../components/ui'
import { IconArrowRight, IconCheck, IconFlame } from '../components/ui/Icons'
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
  if (dash.error || !dash.data) {
    return <KotakError pesan={dash.error ?? t.common.loadFailed} onUlang={() => void dash.muat()} />
  }

  const d = dash.data
  const sesiAktif = aktif.data?.session ?? null
  const st = d.interview_stats
  const ls = d.learning_stats
  const targetUtama = d.interview_targets.find((x) => x.is_default) ?? d.interview_targets[0] ?? null

  const langkah = [
    { judul: t.dashboard.stepProfile, selesai: d.routing.onboarding_done, ke: '/pengaturan' },
    { judul: t.dashboard.stepTarget, selesai: d.routing.has_interview_target, ke: '/target' },
    { judul: t.dashboard.stepPractice, selesai: d.routing.has_interview_session, ke: '/latihan' },
    { judul: t.dashboard.stepLearning, selesai: ls.passed_modules > 0, ke: '/belajar' },
  ]

  // Single contextual primary CTA per design.md §2 & P05 spec
  const nextAction = sesiAktif
    ? {
        eyebrow: 'Sesi aktif',
        title: t.dashboard.resumeSessionTitle,
        desc: `${sesiAktif.target_role}${sesiAktif.company_name ? ` · ${sesiAktif.company_name}` : ''} · ${STATUS_SESI[sesiAktif.status] ?? sesiAktif.status}`,
        cta: t.dashboard.resumeSessionCta,
        to: `/latihan/sesi/${sesiAktif.id}`,
      }
    : !targetUtama
      ? {
          eyebrow: 'Langkah berikutnya',
          title: t.dashboard.stepTarget,
          desc: t.dashboard.noTargetYet,
          cta: t.dashboard.addTarget,
          to: '/target',
        }
      : {
          eyebrow: 'Langkah berikutnya',
          title: `Latihan untuk ${targetUtama.target_role}`,
          desc: `${targetUtama.company_name ?? t.dashboard.companyUnset} · ${JENIS_INTERVIEW[targetUtama.interview_type]?.nama ?? targetUtama.interview_type} · ${targetUtama.interview_language}`,
          cta: t.dashboard.startSessionCta,
          to: `/latihan?target=${targetUtama.id}`,
        }

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-1">
        <h1 className="type-h1 text-text">
          {t.dashboard.greeting}, {me?.name.split(' ')[0]}
        </h1>
        <p className="type-body text-text-muted">
          {d.is_empty_state ? t.dashboard.emptySub : t.dashboard.activeSub}
        </p>
      </header>

      {/* Desktop 8/4 layout per P05 spec; Tablet full hero then 2-col; Mobile single column */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        {/* Primary Column (8 cols) */}
        <div className="masuk-berurutan min-w-0 space-y-6">
          {/* Feature Panel: One clear next action */}
          <section className="stage-surface surface-inverse p-5 md:p-6" aria-labelledby="judul-aksi-utama">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <RinaAvatar size={64} inverse className="mt-0.5" />
                <div className="min-w-0 space-y-1">
                  <p className="type-caption font-semibold text-accent">{nextAction.eyebrow}</p>
                  <h2 id="judul-aksi-utama" className="type-h2 text-text-inverse">
                    {nextAction.title}
                  </h2>
                  <p className="type-body text-[0.9375rem] text-text-inverse-muted">
                    {nextAction.desc}
                  </p>
                </div>
              </div>

              <Link
                to={nextAction.to}
                className="btn btn-inverse-primary btn-lg shrink-0"
              >
                {nextAction.cta}
                <IconArrowRight size={18} />
              </Link>
            </div>
          </section>

          {/* Recent Interview Reports / Sessions List Rows */}
          <section aria-labelledby="judul-sesi" className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="judul-sesi" className="type-h2 text-text">
                Sesi terakhir
              </h2>
              <Link to="/laporan" className="type-label text-brand hover:underline">
                Semua laporan
              </Link>
            </div>

            {d.recent_sessions.length === 0 ? (
              <div className="card-sunken flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
                <p className="type-body text-text-muted">
                  Belum ada sesi wawancara. Sesi yang sudah kamu jalani akan tercatat di sini.
                </p>
                <Link to="/latihan" className="btn btn-secondary shrink-0">
                  Mulai latihan
                </Link>
              </div>
            ) : (
              <div className="card overflow-hidden">
                <ul className="divide-y divide-border">
                  {d.recent_sessions.slice(0, 4).map((s) => (
                    <li key={s.session_id}>
                      <Link
                        to={s.status === 'completed' ? `/laporan/${s.session_id}` : `/latihan/sesi/${s.session_id}`}
                        className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-sunken"
                      >
                        <div className="min-w-0">
                          <p className="type-label truncate text-text">{s.target_role}</p>
                          <p className="type-caption text-text-muted">
                            {formatDate(s.created_at)} · {STATUS_SESI[s.status] ?? s.status}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-[1rem] font-bold tabular-nums text-text">
                          {s.overall_score === null ? (
                            <span className="type-caption font-medium text-text-muted">Belum ada skor</span>
                          ) : (
                            `${Math.round(s.overall_score)}/100`
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Recent Learning Activity */}
          {d.recent_learning_activity.length > 0 && (
            <section aria-labelledby="judul-aktivitas-belajar" className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="judul-aktivitas-belajar" className="type-h2 text-text">
                  Latihan modul terakhir
                </h2>
                <Link to="/belajar" className="type-label text-brand hover:underline">
                  Learning Path
                </Link>
              </div>
              <div className="card overflow-hidden">
                <ul className="divide-y divide-border">
                  {d.recent_learning_activity.map((item) => (
                    <li key={item.attempt_id}>
                      <Link
                        to={urlModulBelajar(item.module_id)}
                        className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-sunken"
                      >
                        <div className="min-w-0">
                          <p className="type-label truncate text-text">{item.module_title}</p>
                          <p className="type-caption text-text-muted">
                            {formatDate(item.created_at)} · {item.passed ? 'Lulus' : 'Belum lulus'}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-[1rem] font-bold tabular-nums text-text">
                          {Math.round(item.score_percentage)}%
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Preparation Checklist from real routing state */}
          <section className="card p-5 md:p-6" aria-labelledby="judul-langkah">
            <h2 id="judul-langkah" className="type-h3 text-text">
              {t.dashboard.stepsTitle}
            </h2>
            <ol className="mt-3 divide-y divide-border">
              {langkah.map((l, i) => (
                <li key={l.judul}>
                  <Link
                    to={l.ke}
                    className="flex min-h-[48px] items-center gap-3 py-2.5 transition-colors hover:text-brand"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-bold ${
                        l.selesai
                          ? 'bg-success text-text-inverse'
                          : 'border border-border-control text-text-muted'
                      }`}
                    >
                      {l.selesai ? <IconCheck size={15} /> : i + 1}
                    </span>
                    <span
                      className={`type-body flex-1 ${
                        l.selesai ? 'text-text-muted line-through' : 'font-semibold text-text'
                      }`}
                    >
                      {l.judul}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Secondary Sidebar (4 cols on Desktop, 2-col on Tablet, stacked on Mobile) */}
        <aside className="masuk-berurutan grid min-w-0 gap-6 md:grid-cols-2 xl:grid-cols-1">
          {/* Active Career Targets */}
          <section className="card space-y-3 p-5" aria-labelledby="judul-target">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="judul-target" className="type-h3 text-text">
                {t.dashboard.targetsTitle}
              </h2>
              <Link to="/target" className="type-label text-brand hover:underline">
                {t.common.manage}
              </Link>
            </div>

            {d.interview_targets.length === 0 ? (
              <p className="type-caption text-text-muted">
                {t.dashboard.noTargetsShort}{' '}
                <Link to="/target" className="font-semibold text-brand underline">
                  {t.dashboard.addTarget}
                </Link>
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {d.interview_targets.slice(0, 4).map((x) => (
                  <li key={x.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="type-label truncate text-text">{x.target_role}</p>
                      {x.is_default && <Status jenis="sukses">{t.dashboard.primaryBadge}</Status>}
                    </div>
                    <p className="type-caption mt-0.5 text-text-muted">
                      {x.company_name ?? t.dashboard.companyUnset} ·{' '}
                      {JENIS_INTERVIEW[x.interview_type]?.nama ?? x.interview_type} · {x.interview_language}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Personalized Learning Path Summary */}
          <section className="card space-y-3 p-5" aria-labelledby="judul-lp">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="judul-lp" className="type-h3 text-text">
                {t.dashboard.lpTitle}
              </h2>
              <Link to="/belajar" className="type-label text-brand hover:underline">
                {t.common.open}
              </Link>
            </div>

            {ls.has_active_path && d.learning_continue ? (
              <>
                <p className="type-caption text-text-muted">
                  {t.dashboard.lpNextModule}:{' '}
                  <strong className="text-text">{d.learning_continue.module_title}</strong> (
                  {d.learning_continue.target_dimension})
                </p>
                <BarProgres
                  nilai={ls.progress_percent}
                  label={`${ls.passed_modules}/${ls.total_modules}`}
                />
                <Link
                  to={urlModulBelajar(d.learning_continue.module_id)}
                  className="btn btn-secondary w-full"
                >
                  {t.dashboard.lpContinueModule}
                </Link>
              </>
            ) : ls.eligible_for_learning_path ? (
              <>
                <p className="type-caption text-text-muted">{t.dashboard.lpEligibleCopy}</p>
                <Link to="/belajar" className="btn btn-secondary w-full">
                  {t.dashboard.lpBuildCta}
                </Link>
              </>
            ) : (
              <p className="type-caption text-text-muted">{t.dashboard.lpNotReadyCopy}</p>
            )}
          </section>

          {/* Real Account Activity Summary (compact list instead of 4 identical boxes) */}
          <section className="card space-y-3 p-5 md:col-span-2 xl:col-span-1" aria-label="Ringkasan aktivitas">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="type-h3 text-text">Ringkasan aktivitas</h2>
              <Link to="/progres" className="type-label text-brand hover:underline">
                Progres
              </Link>
            </div>

            <dl className="divide-y divide-border text-[0.875rem]">
              <div className="flex justify-between py-2">
                <dt className="text-text-muted">{t.dashboard.statCompleted}</dt>
                <dd className="font-semibold tabular-nums text-text">
                  {st.completed_sessions}/{st.total_sessions}
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-text-muted">{t.dashboard.statAvgScore}</dt>
                <dd className="font-semibold tabular-nums text-text">
                  {st.average_score === null ? '–' : `${Math.round(st.average_score)}/100`}
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-text-muted">{t.dashboard.statReports}</dt>
                <dd className="font-semibold tabular-nums text-text">{st.total_reports}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-text-muted">{t.dashboard.statModules}</dt>
                <dd className="font-semibold tabular-nums text-text">
                  {ls.has_active_path ? `${ls.passed_modules}/${ls.total_modules}` : '–'}
                </dd>
              </div>
            </dl>
            {st.average_score === null && (
              <p className="type-caption text-text-muted">{t.dashboard.avgScoreHint}</p>
            )}

            <div className="flex items-start gap-2.5 rounded-[14px] bg-tone-butter p-3">
              <IconFlame size={18} className="api-nyala mt-0.5 text-text" />
              <p className="type-caption text-text">
                <strong>{d.private_streak.current_streak_days} hari</strong> aktif berturut-turut.{' '}
                <span>Hanya kamu yang melihat ini.</span>
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
