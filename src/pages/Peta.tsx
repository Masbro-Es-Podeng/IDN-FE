import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KURIKULUM, KARIER } from '../data/kurikulum'
import type { NodePeta, Unit } from '../data/tipe'
import { statusNode, useGame } from '../store/useGame'
import { Maskot } from '../components/Maskot'
import { BarProgres, Ikon, IkonCentang, IkonKunci, Modal, Status, Tombol } from '../components/ui'
import { sfx } from '../lib/efek'

const LABEL_JENIS: Record<NodePeta['jenis'], string> = { pelajaran: 'Pelajaran', latihan: 'Latihan campuran', peti: 'Hadiah', boss: 'Simulasi wawancara' }

export default function Peta() {
  const { selesai, karier } = useGame()
  const k = KARIER.find((x) => x.id === karier)!
  const aktifRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    const r = aktifRef.current?.getBoundingClientRect()
    if (r && (r.top < 80 || r.bottom > innerHeight)) window.scrollTo({ top: scrollY + r.top - innerHeight / 3, behavior: 'smooth' })
  }, [])

  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        <Ikon src={k.ikon} ukuran={52} />
        <div className="min-w-0">
          <p className="label-kecil">Jalur karier</p>
          <h1 className="font-display text-[28px] font-bold leading-tight">{k.nama}</h1>
        </div>
      </div>

      {KURIKULUM.map((bag) => (
        <section key={bag.id} className="mb-12">
          <h2 className="label-kecil mb-4 border-b border-garis pb-2">{bag.judul}</h2>
          <div className="space-y-6">
            {bag.units.map((u) => (
              <BlokUnit key={u.id} unit={u} selesai={selesai} aktifRef={aktifRef} />
            ))}
          </div>
        </section>
      ))}

      <div className="kartu-2 mb-10 flex items-center gap-4 p-5">
        <Ikon src="/assets/segera.svg" ukuran={56} />
        <div>
          <h3 className="font-display text-[18px] font-bold">Unit berikutnya sedang disiapkan</h3>
          <p className="text-[14px] text-muted">Negosiasi gaji, profil LinkedIn, dan hari pertama kerja.</p>
        </div>
      </div>
    </div>
  )
}

function BlokUnit({ unit, selesai, aktifRef }: { unit: Unit; selesai: Record<string, { bintang: number }>; aktifRef: React.RefObject<HTMLLIElement | null> }) {
  const nav = useNavigate()
  const tambahKoin = useGame((s) => s.tambahKoin)
  const selesaikanNode = useGame((s) => s.selesaikanNode)
  const [peti, setPeti] = useState<number | null>(null)
  const jumlahSelesai = unit.nodes.filter((n) => selesai[n.id]).length
  const tamat = jumlahSelesai === unit.nodes.length

  function bukaNode(n: NodePeta) {
    if (n.jenis === 'peti') {
      const dapat = 20 + Math.floor(Math.random() * 21)
      tambahKoin(dapat)
      selesaikanNode(n.id, { xp: 5, bintang: 3, jenis: 'peti' })
      sfx.koin()
      setPeti(dapat)
      return
    }
    if (n.jenis === 'boss') return nav(`/wawancara/sesi?node=${n.id}`)
    nav(`/pelajaran/${n.id}`)
  }

  return (
    <article className="kartu overflow-hidden">
      <header className="flex items-start gap-4 border-b border-garis p-5">
        <Ikon src={unit.ikon} ukuran={48} />
        <div className="min-w-0 flex-1">
          <p className="label-kecil">Unit {unit.nomor}</p>
          <h3 className="font-display text-[22px] font-bold leading-tight">{unit.judul}</h3>
          <p className="text-[14px] text-muted">{unit.deskripsi}</p>
          <div className="mt-3 flex items-center gap-3">
            <BarProgres nilai={(jumlahSelesai / unit.nodes.length) * 100} warna={tamat ? 'bg-sukses' : 'bg-accent'} label={`Progres unit ${unit.nomor}`} />
            <span className="shrink-0 font-mono text-[12px] text-muted">{jumlahSelesai}/{unit.nodes.length}</span>
          </div>
        </div>
      </header>

      <ol className="relative px-4 py-3">
        {/* garis jejak */}
        <span className="absolute bottom-8 left-[42px] top-8 w-px bg-garis" aria-hidden />
        {unit.nodes.map((n, i) => {
          const st = statusNode(n.id, selesai)
          const aktif = st === 'aktif'
          const petiSudah = n.jenis === 'peti' && st === 'selesai'
          return (
            <li key={n.id} ref={aktif ? aktifRef : undefined} className="relative">
              <button
                disabled={st === 'terkunci' || petiSudah}
                onClick={() => bukaNode(n)}
                className={`group flex w-full items-center gap-4 rounded-xl px-2 py-2.5 text-left transition-colors duration-150 ${
                  st === 'terkunci' ? 'cursor-not-allowed' : petiSudah ? 'cursor-default' : 'hover:bg-secondary'
                } ${aktif ? '!bg-accent-soft' : ''}`}
              >
                <Penanda st={st} jenis={n.jenis} nomor={i + 1} />
                <span className="min-w-0 flex-1">
                  <span className={`block font-semibold ${st === 'terkunci' ? 'text-muted' : ''}`}>{n.judul}</span>
                  <span className="block text-[13px] text-muted">
                    {LABEL_JENIS[n.jenis]}
                    {n.soal ? ` · ${n.soal.length} soal · ${n.soal.length * 3} XP` : ''}
                    {n.jenis === 'boss' ? ' · skor 60 untuk menyelesaikan unit' : ''}
                  </span>
                </span>
                {aktif && <span className="btn btn-primary pointer-events-none min-h-[36px] px-3 text-[13px]">{n.jenis === 'peti' ? 'Buka' : 'Mulai'}</span>}
                {st === 'selesai' && !petiSudah && <span className="text-[13px] font-semibold text-muted opacity-0 transition-opacity group-hover:opacity-100">Ulangi</span>}
              </button>
            </li>
          )
        })}
      </ol>

      {tamat && (
        <div className="border-t border-garis px-5 py-3">
          <Status jenis="sukses">Unit selesai</Status>
        </div>
      )}

      <Modal buka={peti !== null} onTutup={() => setPeti(null)}>
        <div className="flex flex-col items-center text-center">
          <Maskot ekspresi="senang" ukuran={96} animasi="lompat" />
          <h2 className="mt-3 font-display text-[24px] font-bold">Hadiah unit {unit.nomor}</h2>
          <p className="my-3 flex items-center gap-2 font-display text-[32px] font-bold">
            <Ikon src="/assets/koin.svg" ukuran={36} /> +{peti} koin
          </p>
          {/* Belum ada di BE / dokumen sinkronisasi — dinonaktifkan sementara
          <p className="mb-5 text-[14px] text-muted">Koin bisa ditukar dengan isi ulang energi atau sesi wawancara tambahan di Toko.</p>
          */}
          <Tombol besar penuh onClick={() => setPeti(null)}>Tutup</Tombol>
        </div>
      </Modal>
    </article>
  )
}

function Penanda({ st, jenis, nomor }: { st: 'selesai' | 'aktif' | 'terkunci'; jenis: NodePeta['jenis']; nomor: number }) {
  const base = 'relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-[14px] font-bold transition-colors'
  if (st === 'selesai') return <span className={`${base} border-primary bg-primary text-background`}><IkonCentang /></span>
  if (st === 'terkunci') return <span className={`${base} border-garis bg-secondary text-garis-kuat`}><IkonKunci /></span>
  const ikon = jenis === 'peti' ? '/assets/koin.svg' : jenis === 'boss' ? '/assets/kamera.svg' : null
  return (
    <span className={`${base} border-accent bg-surface ring-4 ring-accent/20`}>
      {ikon ? <Ikon src={ikon} ukuran={26} /> : <span className="font-mono">{String(nomor).padStart(2, '0')}</span>}
    </span>
  )
}
