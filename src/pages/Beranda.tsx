import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { AngkaNaik, BarisSesi, MingguAktif, PanggungAksi, Tampak } from '../components/app/Dasbor'
import { BarProgres, Status } from '../components/ui'
import { IconArrowRight, IconCheck, IconFlame } from '../components/ui/Icons'
import { JudulNaik, KotakError, Memuat, useMuat } from '../components/data/Muat'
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

  if (dash.memuat) return <Memuat pesan={t.dashboard.loading} bentuk="beranda" />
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

  const angka: { nama: string; isi: ReactNode }[] = [
    { nama: t.dashboard.statCompleted, isi: `${st.completed_sessions}/${st.total_sessions}` },
    {
      nama: t.dashboard.statAvgScore,
      isi: st.average_score === null ? '–' : <AngkaNaik nilai={Math.round(st.average_score)} />,
    },
    { nama: t.dashboard.statReports, isi: st.total_reports },
    {
      nama: t.dashboard.statModules,
      isi: ls.has_active_path ? `${ls.passed_modules}/${ls.total_modules}` : '–',
    },
  ]

  return (
    <div className="masuk-berurutan space-y-6 pb-8">
      <header className="space-y-1.5">
        <h1 className="ap-judul text-text">
          <JudulNaik teks={`${t.dashboard.greeting}, ${me?.name.split(' ')[0] ?? ''}`} />
        </h1>
        <p className="type-body text-text-muted">
          {d.is_empty_state ? t.dashboard.emptySub : t.dashboard.activeSub}
        </p>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        {/* Satu tindakan berikutnya */}
        <PanggungAksi aria-labelledby="judul-aksi-utama">
          <div className="ap-aksi-teks">
            <div className="space-y-2">
              <p className="type-label text-accent">{nextAction.eyebrow}</p>
              <h2 id="judul-aksi-utama" className="ap-judul text-text-inverse">
                <JudulNaik teks={nextAction.title} />
              </h2>
              <p className="max-w-[56ch] text-[0.9375rem] text-text-inverse-muted">{nextAction.desc}</p>
            </div>
            <Link to={nextAction.to} className="btn btn-inverse-primary btn-lg w-full sm:w-auto">
              {nextAction.cta}
              <IconArrowRight size={18} />
            </Link>
          </div>
        </PanggungAksi>

        <section className="ap-streak" aria-label={t.progress.streakTitle}>
          <div className="flex items-end gap-3">
            <p className="ap-angka text-[5.5rem]">{d.private_streak.current_streak_days}</p>
            <p className="pb-0.5 text-[1.0625rem] leading-tight font-semibold">
              hari aktif
              <br />
              berturut-turut
            </p>
            <IconFlame size={26} className="api-nyala mb-1 ml-auto" />
          </div>
          <div className="space-y-3">
            <MingguAktif hari={d.private_streak.recent_activity_days} />
            <p className="type-caption">Hanya kamu yang melihat ini.</p>
          </div>
        </section>
      </div>

      {/* Langkah persiapan dari status akun yang sebenarnya */}
      <section aria-labelledby="judul-langkah" className="space-y-3">
        <h2 id="judul-langkah" className="type-h3 text-text">
          {t.dashboard.stepsTitle}
        </h2>
        <ol className="ap-langkah">
          {langkah.map((l, i) => (
            <li key={l.judul} data-selesai={l.selesai ? '' : undefined}>
              <Link to={l.ke}>
                <span
                  aria-hidden="true"
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.8125rem] font-bold ${
                    l.selesai ? 'bg-brand text-text-inverse' : 'bg-action-primary text-on-action'
                  }`}
                >
                  {l.selesai ? <IconCheck size={15} /> : i + 1}
                </span>
                <span>
                  {l.judul}
                  {l.selesai && <span className="sr-only"> (selesai)</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Ringkasan aktivitas">
        <dl className="ap-deret">
          {angka.map((a) => (
            <div key={a.nama}>
              <dt>{a.nama}</dt>
              <dd className="ap-angka text-text">
                <span>{a.isi}</span>
              </dd>
            </div>
          ))}
        </dl>
        {st.average_score === null && (
          <p className="type-caption mt-3 text-text-muted">{t.dashboard.avgScoreHint}</p>
        )}
      </section>

      <div className="grid items-start gap-x-4 gap-y-8 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div className="min-w-0 space-y-8">
          <Tampak>
            <section aria-labelledby="judul-sesi" className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="judul-sesi" className="type-h2 text-text">
                  Sesi terakhir
                </h2>
                <Link to="/laporan" className="ap-tautan">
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
                <ul className="ap-daftar">
                  {d.recent_sessions.slice(0, 4).map((s) => (
                    <BarisSesi
                      key={s.session_id}
                      ke={s.status === 'completed' ? `/laporan/${s.session_id}` : `/latihan/sesi/${s.session_id}`}
                      judul={s.target_role}
                      ket={`${formatDate(s.created_at)} · ${STATUS_SESI[s.status] ?? s.status}${s.overall_score === null ? ' · Belum ada skor' : ''}`}
                      skor={s.overall_score}
                      aksi={s.status === 'completed' ? 'Laporan' : 'Lanjutkan'}
                    />
                  ))}
                </ul>
              )}
            </section>
          </Tampak>

          {d.recent_learning_activity.length > 0 && (
            <Tampak>
              <section aria-labelledby="judul-aktivitas-belajar" className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 id="judul-aktivitas-belajar" className="type-h2 text-text">
                    Latihan modul terakhir
                  </h2>
                  <Link to="/belajar" className="ap-tautan">
                    Learning Path
                  </Link>
                </div>
                <ul className="ap-daftar" style={{ '--area-takaran': 'var(--color-tone-sky)' } as CSSProperties}>
                  {d.recent_learning_activity.map((item) => (
                    <BarisSesi
                      key={item.attempt_id}
                      ke={urlModulBelajar(item.module_id)}
                      judul={item.module_title}
                      ket={`${formatDate(item.created_at)} · ${item.passed ? 'Lulus' : 'Belum lulus'}`}
                      skor={item.score_percentage}
                      aksi="Buka modul"
                    />
                  ))}
                </ul>
              </section>
            </Tampak>
          )}
        </div>

        <aside className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          {/* Learning Path */}
          <section className="space-y-3 rounded-[20px] bg-tone-sky p-5" aria-labelledby="judul-lp">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="judul-lp" className="type-h3 text-text">
                {t.dashboard.lpTitle}
              </h2>
              <Link to="/belajar" className="ap-tautan">
                {t.common.open}
              </Link>
            </div>

            {ls.has_active_path && d.learning_continue ? (
              <>
                <p className="text-[0.9375rem] text-text">
                  {t.dashboard.lpNextModule}: <strong>{d.learning_continue.module_title}</strong> (
                  {d.learning_continue.target_dimension})
                </p>
                <BarProgres
                  nilai={ls.progress_percent}
                  warna="bg-action-primary"
                  label={`${ls.passed_modules}/${ls.total_modules}`}
                />
                <Link to={urlModulBelajar(d.learning_continue.module_id)} className="btn btn-primary w-full">
                  {t.dashboard.lpContinueModule}
                </Link>
              </>
            ) : ls.eligible_for_learning_path ? (
              <>
                <p className="text-[0.9375rem] leading-normal text-text">{t.dashboard.lpEligibleCopy}</p>
                <Link to="/belajar" className="btn btn-primary w-full">
                  {t.dashboard.lpBuildCta}
                </Link>
              </>
            ) : (
              <p className="text-[0.9375rem] leading-normal text-text">{t.dashboard.lpNotReadyCopy}</p>
            )}
          </section>

          {/* Target pekerjaan */}
          <section className="card space-y-3 p-5" aria-labelledby="judul-target">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="judul-target" className="type-h3 text-text">
                {t.dashboard.targetsTitle}
              </h2>
              <Link to="/target" className="ap-tautan">
                {t.common.manage}
              </Link>
            </div>

            {d.interview_targets.length === 0 ? (
              <p className="type-caption text-text-muted">
                {t.dashboard.noTargetsShort}{' '}
                <Link to="/target" className="font-semibold text-text underline underline-offset-4">
                  {t.dashboard.addTarget}
                </Link>
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {d.interview_targets.slice(0, 4).map((x) => (
                  <li key={x.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold text-text">{x.target_role}</p>
                      {x.is_default && <Status jenis="utama">{t.dashboard.primaryBadge}</Status>}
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
        </aside>
      </div>
    </div>
  )
}
