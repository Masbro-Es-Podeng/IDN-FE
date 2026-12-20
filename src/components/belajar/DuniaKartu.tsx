import { Link } from 'react-router-dom'
import { BarProgres, Ikon, IkonCentang, IkonKunci } from '../ui'
import {
  LABEL_STATUS_DUNIA,
  ikonDunia,
  type WorldSummary,
} from '../../lib/learningApi'

/** Kartu satu dunia pada jalur belajar. Dunia terkunci tidak bisa dibuka. */
export function DuniaKartu({ world }: { world: WorldSummary }) {
  const ikon = <Ikon src={ikonDunia(world.icon)} ukuran={34} />
  const statusClass =
    world.status === 'completed'
      ? 'bg-sukses-bg text-sukses'
      : world.status === 'in_progress'
        ? 'bg-peringatan-bg text-peringatan'
        : 'bg-netral-bg text-netral'

  const isi = (
    <>
      <div className="flex items-start gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${world.accent}1a` }}
          aria-hidden
        >
          {ikon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            Dunia {world.order} · {world.stage}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-[18px] font-bold leading-tight">{world.title}</h2>
            <span className={`pill text-[12px] ${statusClass}`}>
              {world.status === 'completed' && <IkonCentang className="mr-1 inline h-3.5 w-3.5" />}
              {world.status === 'locked' && <IkonKunci className="mr-1 inline h-3.5 w-3.5" />}
              {LABEL_STATUS_DUNIA[world.status]}
            </span>
          </div>
          <p className="mt-1 text-[14px] text-muted">{world.subtitle}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <BarProgres
          nilai={world.progress_percent}
          warna={world.status === 'completed' ? 'bg-sukses' : 'bg-accent'}
          label={`Progres ${world.title}`}
        />
        <span className="shrink-0 text-[12px] tabular-nums text-muted">
          {world.completed_lessons}/{world.total_lessons} lesson
        </span>
      </div>
    </>
  )

  return (
    <li>
      {world.unlocked ? (
        <Link
          to={`/belajar/${encodeURIComponent(world.key)}`}
          className="kartu block p-4 transition-colors hover:bg-secondary focus-visible:bg-secondary"
          style={{ borderLeft: `4px solid ${world.accent}` }}
        >
          {isi}
        </Link>
      ) : (
        <div
          className="kartu p-4 opacity-75"
          style={{ borderLeft: `4px solid ${world.accent}` }}
          aria-label={`${world.title} terkunci`}
        >
          {isi}
          <p className="mt-2 text-[12px] text-muted">
            Selesaikan dunia sebelumnya untuk membuka dunia ini.
          </p>
        </div>
      )}
    </li>
  )
}

export default DuniaKartu
