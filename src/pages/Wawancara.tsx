import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gelembung, Maskot } from '../components/Maskot'
import { Ikon, Judul, Tombol } from '../components/ui'
import { KARIER } from '../data/kurikulum'
import { PEWAWANCARA } from '../data/dummy'
import type { KarierId } from '../data/tipe'
import { sisaKuotaInterview, useGame } from '../store/useGame'

export default function Wawancara() {
  const nav = useNavigate()
  const s = useGame()
  const [karier, setKarier] = useState<KarierId>(s.karier)
  const kuota = sisaKuotaInterview(s)
  const p = PEWAWANCARA[karier]

  return (
    <div>
      <Judul sub="Latihan wawancara kerja dengan AI. Dapat skor & saran untuk setiap jawaban.">Wawancara AI</Judul>

      <div className="brutal relative mb-6 overflow-hidden bg-biru p-5 text-white">
        <div className="absolute -right-6 -top-6 h-32 w-32 rotate-12 rounded-3xl border-[3px] border-ink bg-cyan" />
        <div className="relative flex items-center gap-4">
          <Ikon src="/assets/kamera.svg" ukuran={84} className="stiker" />
          <div>
            <p className="text-xs font-black uppercase opacity-80">Kuota hari ini</p>
            <p className="font-display text-4xl font-extrabold">{kuota} sesi</p>
            <p className="text-sm font-bold opacity-90">5 pertanyaan · ±10 menit</p>
          </div>
        </div>
      </div>

      <h2 className="mb-3 font-display text-xl font-extrabold">Pilih posisi</h2>
      <div className="no-scrollbar -mx-4 mb-6 flex gap-3 overflow-x-auto px-4 pb-2">
        {KARIER.map((k) => (
          <button key={k.id} onClick={() => setKarier(k.id)} className="opsi flex w-36 shrink-0 flex-col items-center gap-2 p-3 text-center" data-dipilih={karier === k.id}>
            <div className={`flex h-14 w-14 items-center justify-center rounded-xl border-[3px] border-ink ${k.warna}`}>
              <Ikon src={k.ikon} ukuran={42} />
            </div>
            <span className="font-display text-sm font-extrabold leading-tight">{k.nama}</span>
          </button>
        ))}
      </div>

      <div className="brutal mb-6 bg-white p-5">
        <div className="flex items-center gap-4">
          <AvatarPewawancara nama={p.nama} />
          <div>
            <p className="font-display text-xl font-extrabold">{p.nama}</p>
            <p className="text-sm font-bold text-ink/70">{p.jabatan} · {p.perusahaan}</p>
            <span className="tag mt-1 bg-kuning">AI · Simulasi</span>
          </div>
        </div>
        <div className="mt-4 flex items-start gap-2">
          <Maskot ukuran={64} ekspresi="senang" animasi="diam" />
          <Gelembung className="flex-1 text-sm">Tips: jawab pakai STAR dan sebut hasil dengan angka. Kamu bisa mengetik atau pakai mikrofon!</Gelembung>
        </div>
        <Tombol besar penuh className="mt-5" varian="kuning" disabled={kuota === 0} onClick={() => nav(`/wawancara/sesi?karier=${karier}`)}>
          <Ikon src="/assets/mulai.svg" ukuran={28} /> {kuota === 0 ? 'Kuota habis' : 'Mulai wawancara'}
        </Tombol>
        {kuota === 0 && (
          <button onClick={() => nav('/toko')} className="mt-3 w-full text-center font-display text-sm font-extrabold uppercase text-biru">
            Tambah kuota di toko
          </button>
        )}
      </div>

      <h2 className="mb-3 font-display text-xl font-extrabold">Riwayat</h2>
      {s.riwayat.length === 0 ? (
        <div className="brutal flex flex-col items-center gap-2 bg-white p-6 text-center">
          <Ikon src="/assets/mic.svg" ukuran={60} />
          <p className="font-bold text-ink/60">Belum ada sesi. Coba wawancara pertamamu!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {s.riwayat.map((r) => {
            const k = KARIER.find((x) => x.id === r.karier)!
            return (
              <div key={r.id} className="brutal-sm flex items-center gap-3 bg-white p-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl border-[2.5px] border-ink ${k.warna}`}>
                  <Ikon src={k.ikon} ukuran={34} />
                </div>
                <div className="flex-1">
                  <p className="font-display font-extrabold">{k.nama}</p>
                  <p className="text-xs font-bold text-ink/60">{new Date(r.tanggal).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <Skor nilai={r.skor} />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function AvatarPewawancara({ nama, ukuran = 64 }: { nama: string; ukuran?: number }) {
  const inisial = nama.split(' ').pop()!.slice(0, 1)
  return (
    <div className="flex shrink-0 items-center justify-center rounded-2xl border-[3px] border-ink bg-pink font-display font-extrabold text-white shadow-[3px_3px_0_#231f20]" style={{ width: ukuran, height: ukuran, fontSize: ukuran * 0.45 }}>
      {inisial}
    </div>
  )
}

export function Skor({ nilai, besar }: { nilai: number; besar?: boolean }) {
  const w = nilai >= 80 ? 'bg-hijau' : nilai >= 60 ? 'bg-kuning' : 'bg-merah text-white'
  return (
    <div className={`flex items-center justify-center rounded-full border-[3px] border-ink font-display font-extrabold ${w} ${besar ? 'h-28 w-28 text-5xl shadow-[5px_5px_0_#231f20]' : 'h-12 w-12 text-lg'}`}>
      {nilai}
    </div>
  )
}
