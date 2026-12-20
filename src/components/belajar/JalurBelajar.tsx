import { Kosong } from '../data/Muat'
import { DuniaKartu } from './DuniaKartu'
import type { WorldSummary } from '../../lib/learningApi'

/** Daftar 10 dunia sesuai urutan kurikulum dari BE. */
export function JalurBelajar({ worlds }: { worlds: WorldSummary[] }) {
  if (worlds.length === 0) {
    return <Kosong>Belum ada dunia belajar yang tersedia.</Kosong>
  }
  return (
    <ol className="space-y-3" aria-label="Jalur belajar 10 dunia">
      {worlds.map((world) => (
        <DuniaKartu key={world.key} world={world} />
      ))}
    </ol>
  )
}

export default JalurBelajar
