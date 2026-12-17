import { BarProgres, Ikon, IkonCentang, Judul, Status, Tombol } from '../components/ui'
import { MISI_HARIAN } from '../data/dummy'
import { useGame } from '../store/useGame'
import { sfx } from '../lib/efek'

export default function Misi() {
  const { harian, klaimMisi, streak, streakTerbaik, pembekuStreak, targetHarian } = useGame()
  const jamSisa = 24 - new Date().getHours()

  return (
    <div>
      <Judul sub={`Misi diatur ulang dalam ${jamSisa} jam.`}>Misi harian</Judul>

      <section className="kartu mb-6 grid grid-cols-3 divide-x divide-garis">
        {[
          ['Streak', `${streak} hari`],
          ['Terbaik', `${streakTerbaik} hari`],
          ['Pembeku', `${pembekuStreak}`],
        ].map(([k, v]) => (
          <div key={k} className="p-4">
            <p className="label-kecil">{k}</p>
            <p className="font-display text-[22px] font-bold">{v}</p>
          </div>
        ))}
      </section>

      <p className="mb-3 text-[14px] text-muted">Target XP harianmu {targetHarian}. Koin dari misi bisa ditukar di Toko.</p>

      <ul className="space-y-3">
        {MISI_HARIAN.map((m) => {
          const nilai = Math.min(harian[m.kunci], m.target)
          const selesai = nilai >= m.target
          const diklaim = harian.misiDiklaim.includes(m.id)
          return (
            <li key={m.id} className="kartu flex items-center gap-4 p-4">
              <Ikon src="/assets/misi.svg" ukuran={40} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{m.judul}</p>
                <div className="mt-2 flex items-center gap-3">
                  <BarProgres nilai={(nilai / m.target) * 100} warna={selesai ? 'bg-sukses' : 'bg-accent'} label={m.judul} />
                  <span className="shrink-0 font-mono text-[13px] text-muted">{nilai}/{m.target}</span>
                </div>
              </div>
              {diklaim ? (
                <Status jenis="sukses"><IkonCentang className="h-4 w-4" /> Diklaim</Status>
              ) : (
                <Tombol
                  varian={selesai ? 'accent' : 'secondary'}
                  disabled={!selesai}
                  onClick={() => {
                    klaimMisi(m.id, m.hadiah)
                    sfx.koin()
                  }}
                  aria-label={`Klaim ${m.hadiah} koin`}
                >
                  <Ikon src="/assets/koin.svg" ukuran={18} /> {m.hadiah}
                </Tombol>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
