import { useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { KotakError, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { Tombol } from '../../components/ui'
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
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <Link
          to={urlLearningPath({ targetId: targetIdParam })}
          className="text-[14px] font-semibold text-muted hover:underline"
        >
          ← Kembali ke Learning Path
        </Link>
        <span className="pill text-[12px]">{LABEL_STATUS_MODUL[mod.status]}</span>
      </div>

      <header className="space-y-2">
        <div className="flex flex-wrap gap-2 text-[12px] text-muted">
          <span className="pill">{LABEL_PRIORITAS_MODUL[mod.priority]}</span>
          <span className="pill">Dimensi: {mod.target_dimension}</span>
          <span>
            Target: {q.data.target_role} · ~{mod.estimated_minutes} menit · Batas lulus{' '}
            {Math.round(mod.pass_threshold_score)}%
          </span>
        </div>
        <h1 className="font-display text-[24px] font-bold leading-tight">{mod.title}</h1>
        <p className="text-[15px] text-muted">{mod.objective}</p>
      </header>

      {mod.practice_tips.length > 0 && (
        <section className="kartu p-5">
          <h2 className="font-display text-[17px] font-bold">Panduan praktik</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px]">
            {mod.practice_tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      <form onSubmit={kirimJawaban} className="space-y-4">
        <h2 className="font-display text-[18px] font-bold">Latihan evaluasi AI</h2>

        {mod.test_items.map((item, idx) => (
          <fieldset key={item.item_id} className="kartu space-y-3 p-5">
            <legend className="text-[12px] font-semibold uppercase tracking-wide text-muted">
              Soal {idx + 1} · {LABEL_TIPE_SOAL[item.test_type]} · {item.points} poin
            </legend>
            <p className="font-semibold text-[15px]">{item.prompt}</p>

            {item.context_excerpt && (
              <blockquote className="rounded-xl border border-garis bg-secondary p-3 text-[14px] italic">
                “{item.context_excerpt}”
              </blockquote>
            )}

            {item.test_type === 'star_scenario' ? (
              <textarea
                rows={5}
                className={kelasInput}
                placeholder="Tuliskan jawaban berdasarkan pengalaman nyatamu dengan alur STAR…"
                value={isian[item.item_id] ?? ''}
                onChange={(e) => {
                  setKunciSubmit(null)
                  setIsian((prev) => ({ ...prev, [item.item_id]: e.target.value }))
                }}
              />
            ) : (
              <div className="space-y-2">
                {item.options.map((opt) => {
                  const checked = pilihan[item.item_id] === opt.option_id
                  return (
                    <label
                      key={opt.option_id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-[14px] transition-colors ${
                        checked
                          ? 'border-primary bg-secondary font-semibold'
                          : 'border-garis hover:bg-secondary/60'
                      }`}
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
                        className="mt-1"
                      />
                      <span>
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
          <Tombol type="submit" disabled={mengirim}>
            {mengirim
              ? 'AI sedang menilai jawaban…'
              : errorKirim
                ? 'Coba kirim ulang jawaban'
                : 'Kirim jawaban untuk dinilai AI'}
          </Tombol>
          <Link to="/latihan" className="btn btn-secondary">
            Simulasi wawancara ulang
          </Link>
        </div>
      </form>

      {hasilTampil && (
        <section className="kartu space-y-4 p-5" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="label-kecil">Hasil penilaian tes modul AI terakhir</span>
              <h2 className="font-display text-[22px] font-bold tabular-nums">
                {Math.round(hasilTampil.score_percentage)}% ({hasilTampil.earned_points}/
                {hasilTampil.max_points} poin)
              </h2>
            </div>
            <span
              className={`pill text-[12px] ${hasilTampil.passed ? 'bg-sukses text-white' : ''}`}
            >
              {hasilTampil.passed
                ? 'Lulus modul'
                : `Belum mencapai ${Math.round(hasilTampil.pass_threshold_score)}%`}
            </span>
          </div>

          <p className="text-[14px]">{hasilTampil.next_recommendation}</p>

          <ul className="space-y-2">
            {hasilTampil.item_results.map((ir) => (
              <li key={ir.item_id} className="rounded-xl bg-secondary p-3 text-[14px] space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                  <span>
                    {LABEL_TIPE_SOAL[ir.test_type]} · {ir.target_dimension}
                  </span>
                  <span className="tabular-nums">
                    {ir.earned_points}/{ir.max_points} poin ·{' '}
                    {LABEL_STATUS_ITEM_HASIL[ir.status] ?? ir.status}
                  </span>
                </div>
                <p className="text-muted">{ir.feedback}</p>
                {ir.verified_quotes && ir.verified_quotes.length > 0 && (
                  <p className="text-[12px] italic text-muted">
                    Kutipan terverifikasi: “{ir.verified_quotes[0]}”
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {q.data.attempts.length > 0 && (
        <section className="kartu space-y-3 p-5" aria-labelledby="judul-riwayat-percobaan">
          <h2 id="judul-riwayat-percobaan" className="font-display text-[17px] font-bold">
            Riwayat percobaan modul ({q.data.attempts.length})
          </h2>
          <ul className="divide-y divide-garis text-[14px]">
            {q.data.attempts.map((att) => (
              <li
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span>
                  <strong>Percobaan #{att.attempt_number}</strong> · {tanggalID(att.created_at)}
                </span>
                <span className="tabular-nums text-muted">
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
