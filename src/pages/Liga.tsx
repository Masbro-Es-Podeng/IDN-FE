import { Ikon, Judul } from '../components/ui'
import { LIGA, PESAING_LIGA } from '../data/dummy'
import { useGame } from '../store/useGame'

const WARNA_LIGA = ['bg-abu', 'bg-cyan', 'bg-hijau', 'bg-kuning', 'bg-pink', 'bg-biru-muda', 'bg-ungu', 'bg-emas']
const NAIK = 5
const TURUN = 3

export default function Liga() {
  const { nama, xpMinggu } = useGame()
  const papan = [...PESAING_LIGA, { nama: nama || 'Kamu', xp: xpMinggu, warna: 'bg-biru', saya: true as const }].sort((a, b) => b.xp - a.xp)
  const sisaHari = 7 - ((new Date().getDay() + 6) % 7)

  return (
    <div>
      <div className="no-scrollbar -mx-4 mb-6 flex gap-3 overflow-x-auto px-4 pb-3 pt-1">
        {LIGA.map((l, i) => (
          <div key={l} className={`flex w-20 shrink-0 flex-col items-center gap-1 ${i === 0 ? '' : 'opacity-40 grayscale'}`}>
            <div className={`flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-ink ${WARNA_LIGA[i]} ${i === 0 ? 'shadow-[4px_4px_0_#231f20]' : ''}`}>
              {i === 0 ? <Ikon src="/assets/piala.svg" ukuran={46} /> : <span className="text-xl">🔒</span>}
            </div>
            <span className="text-[11px] font-black uppercase">{l}</span>
          </div>
        ))}
      </div>

      <Judul sub={`5 teratas naik ke Liga ${LIGA[1]}. Berakhir dalam ${sisaHari} hari.`}>Liga {LIGA[0]}</Judul>

      <div className="brutal overflow-hidden bg-white">
        {papan.map((p, i) => {
          const r = i + 1
          const zonaNaik = r === NAIK
          const zonaTurun = r === papan.length - TURUN + 1
          return (
            <div key={p.nama + i}>
              {zonaTurun && <Pembatas teks="Zona turun" warna="text-merah" />}
              <div className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t-[2px] border-ink/15' : ''} ${'saya' in p ? 'bg-cyan/40' : ''}`}>
                <span className={`w-7 text-center font-display text-lg font-extrabold ${r <= 3 ? '' : 'text-ink/50'}`}>{r <= 3 ? ['🥇', '🥈', '🥉'][r - 1] : r}</span>
                <span className={`flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink font-display font-extrabold ${p.warna} ${'saya' in p ? 'text-white' : ''}`}>
                  {p.nama.slice(0, 1)}
                </span>
                <span className="flex-1 font-bold">{p.nama}{'saya' in p && <span className="tag ml-2 bg-kuning py-0">Kamu</span>}</span>
                <span className="font-display font-extrabold">{p.xp} XP</span>
              </div>
              {zonaNaik && <Pembatas teks="Zona naik" warna="text-hijau-tua" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Pembatas({ teks, warna }: { teks: string; warna: string }) {
  return (
    <div className={`flex items-center gap-2 bg-kertas px-4 py-1.5 text-xs font-black uppercase ${warna}`}>
      <span className="h-[2px] flex-1 bg-current" /> {teks} <span className="h-[2px] flex-1 bg-current" />
    </div>
  )
}
