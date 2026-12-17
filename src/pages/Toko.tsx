import { useState } from 'react'
import { Ikon, Judul, Modal, Tombol } from '../components/ui'
import { ITEM_TOKO } from '../data/dummy'
import { ENERGI_MAKS, useGame } from '../store/useGame'
import { sfx } from '../lib/efek'

export default function Toko() {
  const s = useGame()
  const [info, setInfo] = useState<{ judul: string; isi: string } | null>(null)

  function beli(id: string, nama: string, harga: number) {
    if (id === 'energi' && s.energi >= ENERGI_MAKS) return setInfo({ judul: 'Energi masih penuh', isi: `Energimu ${s.energi}/${ENERGI_MAKS}. Koin tidak dipotong.` })
    if (!s.beli(harga)) return setInfo({ judul: 'Koin belum cukup', isi: `Butuh ${harga} koin, kamu punya ${s.koin}. Selesaikan misi harian untuk menambah koin.` })
    if (id === 'energi') s.isiEnergi()
    if (id === 'freeze') s.tambahPembeku()
    if (id === 'kuota') s.tambahKuota()
    sfx.koin()
    setInfo({ judul: `${nama} ditambahkan`, isi: `${harga} koin terpakai. Sisa ${s.koin - harga} koin.` })
  }

  return (
    <div>
      <Judul sub="Tukar koin dengan item yang membantu latihan.">Toko</Judul>
      <div className="kartu-2 mb-6 flex items-center gap-3 p-4">
        <Ikon src="/assets/koin.svg" ukuran={36} />
        <div>
          <p className="label-kecil">Koin kamu</p>
          <p className="font-display text-[28px] font-bold tabular-nums">{s.koin}</p>
        </div>
      </div>

      <ul className="kartu divide-y divide-garis">
        {ITEM_TOKO.map((it) => (
          <li key={it.id} className="flex items-center gap-4 p-4">
            <Ikon src={it.ikon} ukuran={44} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{it.nama}</p>
              <p className="text-[14px] text-muted">{it.deskripsi}</p>
            </div>
            <Tombol varian="secondary" onClick={() => beli(it.id, it.nama, it.harga)} aria-label={`Beli ${it.nama} seharga ${it.harga} koin`}>
              <Ikon src="/assets/koin.svg" ukuran={18} /> {it.harga}
            </Tombol>
          </li>
        ))}
      </ul>

      <p className="mt-6 flex items-center gap-3 text-[14px] text-muted">
        <Ikon src="/assets/segera.svg" ukuran={32} /> Paket berlangganan (sesi wawancara tanpa batas dan review CV) belum tersedia di versi uji coba.
      </p>

      <Modal buka={!!info} onTutup={() => setInfo(null)}>
        <h2 className="font-display text-[22px] font-bold">{info?.judul}</h2>
        <p className="mb-5 mt-1 text-muted">{info?.isi}</p>
        <Tombol besar penuh onClick={() => setInfo(null)}>Tutup</Tombol>
      </Modal>
    </div>
  )
}
