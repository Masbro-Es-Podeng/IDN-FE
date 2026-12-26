import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { KotakError, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { Status, Tombol } from '../../components/ui'
import { IconArrowLeft, IconClock } from '../../components/ui/Icons'
import { buatIdempotencyKey, pesanError } from '../../lib/api'
import {
  LABEL_PRIORITAS_MODUL,
  LABEL_STATUS_ITEM_HASIL,
  LABEL_STATUS_MODUL,
  LABEL_TIPE_SOAL,
  learningApi,
  urlLearningPath,
  type LearningPathGradeResult,
  type ModuleTestSubmissionItem,
} from '../../lib/learningApi'
import { tanggalID } from '../../lib/label'

export default function ModulBelajar() {
  const { moduleId = '' } = useParams()
  const [params] = useSearchParams()
  const targetIdParam = params.get('target_id') || undefined
  const pathIdParam = params.get('path_id') || undefined

  const q = useMuat(
    () => learningApi.moduleDetail(moduleId, { targetId: targetIdParam, pathId: pathIdParam }),
    [moduleId, targetIdParam, pathIdParam],
  )

  const [pilihan, setPilihan] = useState<Record<string, string>>({})
  const [isian, setIsian] = useState<Record<string, string>>({})
  const [mengirim, setMengirim] = useState(false)
  const [errorKirim, setErrorKirim] = useState<string | null>(null)
  const [hasil, setHasil] = useState<LearningPathGradeResult | null>(null)
  const [kunciSubmit, setKunciSubmit] = useState<string | null>(null)

  if (q.memuat) return <Memuat pesan="Memuat modul latihan…" />
  if (q.error || !q.data) {
    return (
      <KotakError
        pesan={q.error ?? 'Modul belajar tidak ditemukan.'}
        onUlang={() => void q.muat()}
      />
    )
  }

  const mod = q.data.module
  const hasilTampil = hasil ?? q.data.attempts[0]?.result ?? null

  async function kirimJawaban(e: FormEvent) {
    e.preventDefault()
    setErrorKirim(null)

    const submissions: ModuleTestSubmissionItem[] = []
    for (const item of mod.test_items) {
      if (item.test_type === 'star_scenario') {
        const text = (isian[item.item_id] ?? '').trim()
        if (!text) {
          setErrorKirim('Lengkapi seluruh jawaban latihan sebelum mengirim ke AI untuk dinilai.')
          return
        }
        submissions.push({ item_id: item.item_id, answer_text: text })
      } else {
        const selected = pilihan[item.item_id]
        if (!selected) {
          setErrorKirim('Pilih jawaban untuk seluruh soal sebelum mengirim ke AI untuk dinilai.')
          return
        }
        submissions.push({ item_id: item.item_id, selected_option_id: selected })
      }
    }

    const activeKey = kunciSubmit ?? buatIdempotencyKey('lp-att')
    setKunciSubmit(activeKey)
    setMengirim(true)
    try {
      const res = await learningApi.submitModuleAttempt(mod.module_id, submissions, {
        targetId: targetIdParam,
        pathId: pathIdParam ?? q.data?.path_id,
        idempotencyKey: activeKey,
      })
      setHasil(res.result)
      setKunciSubmit(null)
      await q.muat()
    } catch (err) {
      setErrorKirim(pesanError(err))
    } finally {
      setMengirim(false)
    }
  }

  return (
    /* Centered focused 720px reading/assessment column per P11 spec */
    <div className="mx-auto max-w-[720px] space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={urlLearningPath({ targetId: targetIdParam })}
          className="btn btn-tertiary -ml-2 px-2.5 text-text-muted"
        >
          <IconArrowLeft size={18} />
          Kembali ke Learning Path
        </Link>
        <Status jenis={mod.status === 'passed' ? 'sukses' : 'netral'}>
          {LABEL_STATUS_MODUL[mod.status]}
        </Status>
      </div>

      <header className="space-y-2">
        <p className="type-caption flex flex-wrap items-center gap-2 font-semibold text-text-muted">
          <span className="text-brand">{LABEL_PRIORITAS_MODUL[mod.priority]}</span>
          <span>· Dimensi {mod.target_dimension}</span>
          <span>· Target: {q.data.target_role}</span>
          <span className="inline-flex items-center gap-1">
            · <IconClock size={14} /> ~{mod.estimated_minutes} menit
          </span>
          <span>· Batas lulus {Math.round(mod.pass_threshold_score)}%</span>
        </p>
        <h1 className="type-h1 text-text">{mod.title}</h1>
        <p className="type-body text-text-muted">{mod.objective}</p>
      </header>

      {mod.practice_tips.length > 0 && (
        <section className="card p-5">
          <h2 className="type-h3 text-text">Panduan praktik</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.9375rem] text-text">
            {mod.practice_tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      <form onSubmit={kirimJawaban} className="space-y-5">
        <h2 className="type-h2 text-text">Latihan evaluasi AI</h2>

        {mod.test_items.map((item, idx) => (
          <fieldset key={item.item_id} className="card space-y-4 p-5">
            <legend className="type-caption font-semibold text-text-muted">
              Soal {idx + 1} dari {mod.test_items.length} · {LABEL_TIPE_SOAL[item.test_type]} ·{' '}
              {item.points} poin
            </legend>
            <p className="type-h3 text-text">{item.prompt}</p>

            {item.context_excerpt && (
              <blockquote className="rounded-r-[8px] border-l-[3px] border-brand bg-surface-sunken py-3 pr-4 pl-4 text-[0.9375rem] italic text-text">
                “{item.context_excerpt}”
              </blockquote>
            )}

            {item.test_type === 'star_scenario' ? (
              <textarea
                rows={5}
                className={`${kelasInput} min-h-[132px] resize-y`}
                placeholder="Tuliskan jawaban berdasarkan pengalaman nyatamu dengan alur STAR…"
                value={isian[item.item_id] ?? ''}
                onChange={(e) => {
                  setKunciSubmit(null)
                  setIsian((prev) => ({ ...prev, [item.item_id]: e.target.value }))
                }}
              />
            ) : (
              <div className="space-y-2.5">
                {item.options.map((opt) => {
                  const checked = pilihan[item.item_id] === opt.option_id
                  return (
                    <label
                      key={opt.option_id}
                      data-dipilih={checked}
                      className="opsi flex cursor-pointer items-start gap-3 px-4 py-3 text-[0.9375rem]"
                    >
                      <input
                        type="radio"
                        name={`item-${item.item_id}`}
                        value={opt.option_id}
                        checked={checked}
                        onChange={() => {
                          setKunciSubmit(null)
                          setPilihan((prev) => ({ ...prev, [item.item_id]: opt.option_id }))
                        }}
                        className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-brand)]"
                      />
                      <span className="text-text">
                        <strong className="mr-1.5">{opt.option_id}.</strong>
                        {opt.text}
                      </span>
                    </label>
                  )
                })}
              </div>
            )}
          </fieldset>
        ))}

        {errorKirim && <PesanError>{errorKirim}</PesanError>}

        <div className="flex flex-wrap gap-3">
          <Tombol type="submit" besar disabled={mengirim}>
            {mengirim
              ? 'AI sedang menilai jawaban…'
              : errorKirim
                ? 'Coba kirim ulang jawaban'
                : 'Kirim jawaban untuk dinilai AI'}
          </Tombol>
          <Link to="/latihan" className="btn btn-secondary btn-lg">
            Simulasi wawancara ulang
          </Link>
        </div>
      </form>

      {hasilTampil && (
        <section className="card space-y-4 p-5 md:p-6" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <div>
              <p className="type-caption font-semibold text-text-muted">
                Hasil penilaian tes modul AI terakhir
              </p>
              <h2 className="type-h2 mt-1 tabular-nums text-text">
                {Math.round(hasilTampil.score_percentage)}% ({hasilTampil.earned_points}/
                {hasilTampil.max_points} poin)
              </h2>
            </div>
            <Status jenis={hasilTampil.passed ? 'sukses' : 'peringatan'}>
              {hasilTampil.passed
                ? 'Lulus modul'
                : `Belum mencapai ${Math.round(hasilTampil.pass_threshold_score)}%`}
            </Status>
          </div>

          <p className="type-body text-text">{hasilTampil.next_recommendation}</p>

          <ul className="space-y-3">
            {hasilTampil.item_results.map((ir) => (
              <li
                key={ir.item_id}
                className="space-y-1.5 rounded-[12px] border border-border bg-surface-sunken/50 p-4 text-[0.9375rem]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-text">
                  <span>
                    {LABEL_TIPE_SOAL[ir.test_type]} · {ir.target_dimension}
                  </span>
                  <span className="tabular-nums text-[0.875rem] text-text-muted">
                    {ir.earned_points}/{ir.max_points} poin ·{' '}
                    {LABEL_STATUS_ITEM_HASIL[ir.status] ?? ir.status}
                  </span>
                </div>
                <p className="text-text-muted">{ir.feedback}</p>
                {ir.verified_quotes && ir.verified_quotes.length > 0 && (
                  <p className="type-caption italic text-text-muted">
                    Kutipan terverifikasi: “{ir.verified_quotes[0]}”
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {q.data.attempts.length > 0 && (
        <section className="card space-y-3 p-5" aria-labelledby="judul-riwayat-percobaan">
          <h2 id="judul-riwayat-percobaan" className="type-h3 text-text">
            Riwayat percobaan modul ({q.data.attempts.length})
          </h2>
          <ul className="divide-y divide-border text-[0.875rem]">
            {q.data.attempts.map((att) => (
              <li
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span>
                  <strong>Percobaan #{att.attempt_number}</strong> · {tanggalID(att.created_at)}
                </span>
                <span className="tabular-nums text-text-muted">
                  {Math.round(att.score_percentage)}% ({att.earned_points}/{att.max_points} poin) ·{' '}
                  {att.passed ? 'Lulus' : 'Belum lulus'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
