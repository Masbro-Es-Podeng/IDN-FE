import { BarProgres } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, useMuat } from '../../components/data/Muat'
import { JalurBelajar } from '../../components/belajar/JalurBelajar'
import { LanjutkanBelajar } from '../../components/belajar/LanjutkanBelajar'
import { learningApi } from '../../lib/learningApi'

/** Pusat belajar: jalur 10 dunia dari paket konten BE. Tidak ada katalog kedua. */
export default function Belajar() {
  const jalur = useMuat(() => learningApi.path())

  if (jalur.memuat) return <Memuat pesan="Memuat jalur belajar…" />
  if (jalur.error || !jalur.data) {
    return (
      <KotakError
        pesan={jalur.error ?? 'Jalur belajar belum dapat dimuat.'}
        onUlang={() => void jalur.muat()}
      />
    )
  }

  const { summary, continue: lanjut, worlds } = jalur.data

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman
        judul="Belajar"
        sub="Jalur belajar wawancara universal: 10 dunia yang membawamu dari dasar hingga simulasi wawancara utuh."
      />

      {worlds.length === 0 ? (
        <Kosong>Belum ada dunia belajar yang tersedia.</Kosong>
      ) : (
        <>
          <section className="kartu p-5" aria-labelledby="judul-ringkasan-jalur">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="judul-ringkasan-jalur" className="font-display text-[18px] font-bold">
                Ringkasan jalur
              </h2>
              <span className="text-[14px] font-semibold tabular-nums">{summary.progress_percent}%</span>
            </div>
            <BarProgres
              className="mt-2"
              nilai={summary.progress_percent}
              label="Progres jalur belajar"
            />
            <p className="mt-2 text-[14px] text-muted">
              {summary.completed_lessons} dari {summary.total_lessons} lesson selesai ·{' '}
              {summary.completed_worlds}/{summary.total_worlds} dunia · {summary.total_activities} aktivitas
            </p>
            {summary.in_progress_lessons > 0 && (
              <p className="mt-1 text-[13px] text-muted">
                {summary.in_progress_lessons} lesson sedang berjalan dan tersimpan otomatis.
              </p>
            )}
          </section>

          <LanjutkanBelajar info={lanjut} />

          <section aria-labelledby="judul-dunia">
            <h2 id="judul-dunia" className="mb-2 font-display text-[19px] font-bold">
              10 dunia belajar
            </h2>
            <JalurBelajar worlds={worlds} />
          </section>
        </>
      )}
    </div>
  )
}
