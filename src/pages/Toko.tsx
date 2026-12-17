import { useState } from 'react'
import { Ikon, Judul, Modal, Tombol } from '../components/ui'
import { Maskot } from '../components/Maskot'
import { ITEM_TOKO } from '../data/dummy'
import { ENERGI_MAKS, useGame } from '../store/useGame'
import { sfx } from '../lib/efek'

export default function Toko() {
  const s = useGame()
  const [info, setInfo] = useState<string | null>(null)

  function beli(id: string, harga: number) {
    if (id === 'energi' && s.energi >= ENERGI_MAKS) return setInfo('Energimu masih penuh!')
    if (!s.beli(harga)) return setInfo('Koinmu belum cukup. Selesaikan misi untuk dapat koin!')
    if (id === 'energi') s.isiEnergi()
    if (id === 'freeze') s.tambahPembeku()
    if (id === 'kuota') s.tambahKuota()
    sfx.koin()
    setInfo('Berhasil dibeli!')
  }

  return (
    <div>
      <Judul sub="Tukar koin dengan item berguna.">Toko</Judul>
      <div className="brutal mb-6 flex items-center gap-4 bg-kuning p-5">
        <Ikon src="/assets/koin.svg" ukuran={64} className="stiker" />
        <div>
          <p className="text-xs font-black uppercase">Koin kamu</p>
          <p className="font-display text-4xl font-extrabold">{s.koin}</p>
        </div>
        <Ikon src="/assets/toko.svg" ukuran={80} className="ml-auto" />
      </div>

      <div className="space-y-4">
        {ITEM_TOKO.map((it) => (
          <div key={it.id} className="brutal flex items-center gap-4 bg-white p-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-[3px] border-ink bg-kertas">
              <Ikon src={it.ikon} ukuran={46} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-extrabold">{it.nama}</p>
              <p className="text-sm font-bold text-ink/60">{it.deskripsi}</p>
            </div>
            <Tombol varian="kuning" onClick={() => beli(it.id, it.harga)}>
              <Ikon src="/assets/koin.svg" ukuran={18} /> {it.harga}
            </Tombol>
          </div>
        ))}
      </div>

      <div className="brutal mt-8 flex items-center gap-4 bg-biru p-5 text-white">
        <Ikon src="/assets/segera.svg" ukuran={70} />
        <div>
          <p className="font-display text-xl font-extrabold">INKARIER Premium</p>
          <p className="text-sm font-bold opacity-90">Wawancara AI tanpa batas + review CV. Segera hadir.</p>
        </div>
      </div>

      <Modal buka={!!info} onTutup={() => setInfo(null)}>
        <div className="flex flex-col items-center text-center">
          <Maskot ekspresi={info === 'Berhasil dibeli!' ? 'senang' : 'mikir'} ukuran={110} animasi="lompat" />
          <p className="my-4 font-display text-2xl font-extrabold">{info}</p>
          <Tombol besar penuh onClick={() => setInfo(null)}>Oke</Tombol>
        </div>
      </Modal>
    </div>
  )
}
