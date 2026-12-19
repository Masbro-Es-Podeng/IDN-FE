import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Ikon, Judul, Tombol } from '../components/ui'
import { KARIER } from '../data/kurikulum'
import { PEWAWANCARA, PERTANYAAN_INTERVIEW } from '../data/dummy'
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
      <Judul sub="Rina mengajukan pertanyaan, kamu menjawab dengan suara atau teks, lalu rapor menunjukkan bukti STAR di jawabanmu.">Simulasi wawancara</Judul>

      <section className="kartu mb-6 overflow-hidden">
        <div className="border-b border-garis p-5">
          <p className="label-kecil mb-3">Pilih posisi</p>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
            {KARIER.map((k) => (
              <button key={k.id} role="radio" aria-checked={karier === k.id} data-dipilih={karier === k.id} onClick={() => setKarier(k.id)} className="opsi flex items-center gap-3 px-3 py-2.5 text-left">
                <Ikon src={k.ikon} ukuran={32} />
                <span className="text-[15px] font-medium leading-tight">{k.nama}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 p-5">
          <AvatarRina />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[18px] font-bold">Rina · Simulasi Wawancara</p>
            <p className="text-[14px] text-muted">
              Berperan sebagai {p.jabatan}, {p.perusahaan}
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-garis border-t border-garis text-center">
          {[
            ['Pertanyaan', `${PERTANYAAN_INTERVIEW[karier].length}`],
            ['Perkiraan', '10 menit'],
            ['Sisa hari ini', `${kuota} sesi`],
          ].map(([k, v]) => (
            <div key={k} className="p-3">
              <dt className="text-[12px] text-muted">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-garis p-5">
          <Tombol besar penuh varian="accent" disabled={kuota === 0} onClick={() => nav(`/wawancara/sesi?karier=${karier}`)}>
            {kuota === 0 ? 'Kuota hari ini sudah terpakai' : 'Mulai simulasi'}
          </Tombol>
          {/* Belum ada di BE / dokumen sinkronisasi — dinonaktifkan sementara
          {kuota === 0 && (
            <Tombol penuh varian="ghost" className="mt-2" onClick={() => nav('/toko')}>
              Tambah sesi di Toko
            </Tombol>
          )}
          */}
          <p className="mt-3 text-[13px] text-muted">Mikrofon bersifat opsional. Rekaman suara tidak disimpan; hanya transkrip yang kamu kirim yang dinilai.</p>
        </div>
      </section>

      <h2 className="mb-3 font-display text-[22px] font-bold">Riwayat</h2>
      {s.riwayat.length === 0 ? (
        <div className="kartu-2 flex items-center gap-4 p-5">
          <Ikon src="/assets/mic.svg" ukuran={40} />
          <p className="text-[15px] text-muted">Belum ada sesi. Rapor sesi pertamamu akan muncul di sini.</p>
        </div>
      ) : (
        <ul className="kartu divide-y divide-garis">
          {s.riwayat.map((r) => {
            const k = KARIER.find((x) => x.id === r.karier)!
            return (
              <li key={r.id} className="flex items-center gap-3 p-4">
                <Ikon src={k.ikon} ukuran={32} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{k.nama}</p>
                  <p className="text-[13px] text-muted">{new Date(r.tanggal).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <Skor nilai={r.skor} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/** Monogram tipografis, bukan foto/robot (spesifikasi 2.4). */
export function AvatarRina({ ukuran = 48 }: { ukuran?: number }) {
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full bg-primary font-display font-bold text-background" style={{ width: ukuran, height: ukuran, fontSize: ukuran * 0.42 }} aria-hidden>
      R
    </div>
  )
}

/** Skor netral: tidak ada merah untuk skor rendah. */
export function Skor({ nilai, besar }: { nilai: number | null; besar?: boolean }) {
  if (nilai === null) return <span className="pill bg-netral-bg text-netral">Belum cukup bukti</span>
  const w = nilai >= 70 ? 'bg-sukses-bg text-sukses' : nilai >= 50 ? 'bg-peringatan-bg text-peringatan' : 'bg-netral-bg text-netral'
  return (
    <span className={`inline-flex items-center justify-center rounded-xl font-display font-bold tabular-nums ${w} ${besar ? 'h-20 w-20 text-[34px]' : 'h-10 min-w-10 px-2 text-[16px]'}`} aria-label={`Skor ${nilai} dari 100`}>
      {nilai}
    </span>
  )
}
