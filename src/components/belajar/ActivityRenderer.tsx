import { PesanError } from '../data/Muat'
import { Tombol } from '../ui'
import { LABEL_AKTIVITAS, type AttemptView, type LearningActivity } from '../../lib/learningApi'
import { UmpanBalik } from './UmpanBalik'
import { PilihanActivity } from './PilihanActivity'
import { SpotMistakeActivity } from './SpotMistakeActivity'
import { BuildAnswerActivity } from './BuildAnswerActivity'
import { CompareAnswersActivity } from './CompareAnswersActivity'
import { IndependentPracticeActivity } from './IndependentPracticeActivity'
import { ReflectionActivity } from './ReflectionActivity'

type ActivityRendererProps = {
  activity: LearningActivity
  /** Attempt terakhir pada sesi (run) ini untuk aktivitas tersebut, atau null. */
  attempt: AttemptView | null
  /** true bila hasil attempt terakhir sedang ditampilkan (bukan mode coba lagi). */
  showResult: boolean
  submitting: boolean
  error: string | null
  allowRetry: boolean
  onSubmit: (response: Record<string, unknown>) => void
  onRetry: () => void
}

/**
 * Menampilkan satu aktivitas: instruksi, form sesuai tipe, dan umpan balik
 * setelah submit. Semua kunci jawaban berasal dari BE dan baru ada di attempt.
 */
export function ActivityRenderer({
  activity,
  attempt,
  showResult,
  submitting,
  error,
  allowRetry,
  onSubmit,
  onRetry,
}: ActivityRendererProps) {
  const tampilHasil = showResult && attempt !== null
  const formProps = { disabled: submitting, onSubmit }

  return (
    <section className="kartu p-4 sm:p-5" aria-label={`Aktivitas: ${LABEL_AKTIVITAS[activity.type]}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="pill bg-secondary text-[12px]">{LABEL_AKTIVITAS[activity.type]}</span>
        {!activity.is_objective && (
          <span className="pill bg-netral-bg text-[12px] text-netral">Tanpa skor otomatis</span>
        )}
      </div>

      {activity.scenario && (
        <div className="mb-3 rounded-xl border border-garis bg-secondary/60 p-3.5 text-[14px] leading-relaxed">
          <p className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-muted">Situasi</p>
          <p className="whitespace-pre-wrap">{activity.scenario}</p>
        </div>
      )}

      {activity.question && (
        <div className="mb-3 rounded-xl border border-garis bg-surface p-3.5 text-[14px] leading-relaxed">
          <p className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-muted">Pertanyaan wawancara</p>
          <p className="font-semibold">{activity.question}</p>
        </div>
      )}

      <h3 className="text-[16px] font-semibold leading-snug">{activity.instruction}</h3>

      <div className="mt-4">
        {tampilHasil ? (
          <div className="space-y-3">
            <UmpanBalik attempt={attempt} />
            <div className="flex flex-wrap items-center gap-3">
              {attempt.attempt_number > 1 && (
                <span className="text-[12px] text-muted">Percobaan ke-{attempt.attempt_number}</span>
              )}
              {allowRetry && (
                <Tombol varian="secondary" onClick={onRetry}>
                  Coba lagi
                </Tombol>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {activity.type === 'choose_best' ||
            activity.type === 'what_would_you_say' ||
            activity.type === 'scenario_challenge' ? (
              <PilihanActivity {...formProps} options={activity.options} />
            ) : activity.type === 'spot_mistake' ? (
              <SpotMistakeActivity {...formProps} options={activity.options} />
            ) : activity.type === 'build_answer' ? (
              <BuildAnswerActivity {...formProps} parts={activity.parts} />
            ) : activity.type === 'compare_answers' ? (
              <CompareAnswersActivity
                {...formProps}
                answers={activity.answers}
                criteria={activity.criteria}
              />
            ) : activity.type === 'independent_practice' ? (
              <IndependentPracticeActivity
                {...formProps}
                guide={activity.guide}
                rubric={activity.rubric}
                minChars={activity.min_chars}
              />
            ) : activity.type === 'reflection' ? (
              <ReflectionActivity
                {...formProps}
                questions={activity.questions}
                minChars={activity.min_chars}
              />
            ) : null}
            {error && <PesanError>{error}</PesanError>}
          </div>
        )}
      </div>
    </section>
  )
}

export default ActivityRenderer
