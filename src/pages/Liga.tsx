import { Ikon, IkonKunci, Judul } from '../components/ui'
import { LIGA, PESAING_LIGA } from '../data/dummy'
import { useGame } from '../store/useGame'

const NAIK = 5
const TURUN = 3

export default function Liga() {
  const { nama, xpMinggu } = useGame()
  const papan = [...PESAING_LIGA.map((p) => ({ ...p, saya: false })), { nama: nama || 'Kamu', xp: xpMinggu, warna: '', saya: true }].sort((a, b) => b.xp - a.xp)
  const sisaHari = 7 - ((new Date().getDay() + 6) % 7)

  return (
    <div>
      <Judul sub={`Lima besar naik ke Liga ${LIGA[1]}. Berakhir dalam ${sisaHari} hari.`}>Liga {LIGA[0]}</Judul>

      <ol className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Tingkatan liga">
        {LIGA.map((l, i) => (
          <li key={l} className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-semibold ${i === 0 ? 'border-primary bg-primary text-background' : 'border-garis text-muted'}`}>
            {i === 0 ? <Ikon src="/assets/piala.svg" ukuran={18} /> : <IkonKunci className="h-4 w-4" />}
            {l}
          </li>
        ))}
      </ol>

      <div className="kartu overflow-hidden">
        {papan.map((p, i) => {
          const r = i + 1
          return (
            <div key={p.nama + i}>
              {r === papan.length - TURUN + 1 && <Pembatas teks="Zona turun" />}
              <div className={`flex min-h-[56px] items-center gap-3 px-4 py-2 ${i ? 'border-t border-garis' : ''} ${p.saya ? 'bg-accent-soft' : ''}`}>
                <span className="w-6 text-center font-mono text-[14px] text-muted">{r}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-[15px] font-bold ${p.saya ? 'bg-primary text-background' : 'bg-secondary'}`}>
                  {p.nama.slice(0, 1)}
                </span>
                <span className="flex-1 font-medium">
                  {p.nama}
                  {p.saya && <span className="ml-2 text-[13px] text-muted">(kamu)</span>}
                </span>
                <span className="font-semibold tabular-nums">{p.xp} XP</span>
              </div>
              {r === NAIK && <Pembatas teks="Batas naik liga" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Pembatas({ teks }: { teks: string }) {
  return (
    <div className="flex items-center gap-3 bg-secondary px-4 py-1 text-[12px] font-semibold text-muted">
      <span className="h-px flex-1 bg-garis-kuat" /> {teks} <span className="h-px flex-1 bg-garis-kuat" />
    </div>
  )
}
