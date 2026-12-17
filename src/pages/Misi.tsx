import { BarProgres, Ikon, Judul, Tombol } from '../components/ui'
import { Maskot, Gelembung } from '../components/Maskot'
import { MISI_HARIAN } from '../data/dummy'
import { useGame } from '../store/useGame'
import { rayakan, sfx } from '../lib/efek'

export default function Misi() {
  const { harian, klaimMisi, streak, streakTerbaik, pembekuStreak, targetHarian } = useGame()
  const jamSisa = 24 - new Date().getHours()
  const semuaSelesai = MISI_HARIAN.every((m) => harian.misiDiklaim.includes(m.id))

  return (
    <div>
      <Judul sub={`Reset dalam ${jamSisa} jam`}>Misi Harian</Judul>

      <div className="brutal mb-6 flex items-center gap-4 bg-kuning p-5">
        <Ikon src="/assets/streak.svg" ukuran={72} className="stiker" />
        <div className="flex-1">
          <p className="font-display text-4xl font-extrabold leading-none">{streak} hari</p>
          <p className="font-bold">Streak terbaik: {streakTerbaik} · Pembeku: {pembekuStreak}</p>
        </div>
      </div>

      <div className="mb-6 flex items-start gap-2">
        <Maskot ukuran={80} ekspresi={semuaSelesai ? 'heboh' : 'normal'} />
        <Gelembung className="mt-2 flex-1">
          {semuaSelesai ? 'Semua misi beres! Kamu keren banget hari ini!' : `Target XP harianmu ${targetHarian}. Selesaikan misi untuk dapat koin!`}
        </Gelembung>
      </div>

      <div className="space-y-4">
        {MISI_HARIAN.map((m) => {
          const nilai = Math.min(harian[m.kunci], m.target)
          const selesai = nilai >= m.target
          const diklaim = harian.misiDiklaim.includes(m.id)
          return (
            <div key={m.id} className={`brutal flex items-center gap-4 p-4 ${diklaim ? 'bg-hijau/40' : 'bg-white'}`}>
              <Ikon src="/assets/misi.svg" ukuran={52} />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-extrabold">{m.judul}</p>
                <div className="mt-1 flex items-center gap-2">
                  <BarProgres nilai={(nilai / m.target) * 100} warna="bg-kuning" tinggi="h-4" />
                  <span className="shrink-0 text-sm font-black">{nilai}/{m.target}</span>
                </div>
              </div>
              {diklaim ? (
                <span className="font-display text-2xl">✓</span>
              ) : (
                <Tombol
                  varian={selesai ? 'kuning' : 'putih'}
                  disabled={!selesai}
                  onClick={() => {
                    klaimMisi(m.id, m.hadiah)
                    sfx.koin()
                    rayakan()
                  }}
                >
                  <Ikon src="/assets/koin.svg" ukuran={18} /> {m.hadiah}
                </Tombol>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
