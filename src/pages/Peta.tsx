import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { KURIKULUM, KARIER } from '../data/kurikulum'
import type { NodePeta, Unit } from '../data/tipe'
import { statusNode, useGame } from '../store/useGame'
import { Maskot } from '../components/Maskot'
import { Ikon, Modal, Tombol } from '../components/ui'
import { rayakan, sfx } from '../lib/efek'

// pola zig-zag ala Duolingo (px)
const GESER = [0, 56, 84, 56, 0, -56, -84, -56]

// indeks node pertama tiap unit (untuk pola zig-zag yang menyambung antar unit)
const AWAL_IDX: Record<string, number> = {}
{
  let i = 0
  for (const b of KURIKULUM) for (const u of b.units) { AWAL_IDX[u.id] = i; i += u.nodes.length }
}

export default function Peta() {
  const { selesai, nama, karier } = useGame()
  const k = KARIER.find((x) => x.id === karier)!
  const aktifRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const r = aktifRef.current?.getBoundingClientRect()
    if (r && (r.top < 0 || r.bottom > innerHeight)) window.scrollTo({ top: scrollY + r.top - innerHeight / 2, behavior: "smooth" })
  }, [])

  return (
    <div>
      <div className="brutal mb-6 flex items-center gap-3 bg-white p-4">
        <Ikon src={k.ikon} ukuran={48} />
        <div className="min-w-0">
          <p className="text-xs font-black uppercase text-ink/60">Jalur karier</p>
          <h2 className="truncate font-display text-xl font-extrabold">{k.nama}</h2>
        </div>
        <span className="tag ml-auto bg-hijau">Hai, {nama || 'kamu'}!</span>
      </div>

      {KURIKULUM.map((bag) => (
        <section key={bag.id} className="mb-10">
          <div className="my-6 flex items-center gap-3">
            <div className="h-[3px] flex-1 bg-ink" />
            <span className="font-display text-sm font-extrabold uppercase tracking-wide">{bag.judul}</span>
            <div className="h-[3px] flex-1 bg-ink" />
          </div>
          {bag.units.map((u) => (
            <BlokUnit key={u.id} unit={u} awalIdx={AWAL_IDX[u.id]} selesai={selesai} aktifRef={aktifRef} />
          ))}
        </section>
      ))}

      <div className="brutal mb-10 flex flex-col items-center gap-2 bg-kuning p-6 text-center">
        <Ikon src="/assets/segera.svg" ukuran={80} />
        <h3 className="font-display text-xl font-extrabold">Unit baru segera hadir</h3>
        <p className="font-bold text-ink/70">Nego gaji, LinkedIn, dan hari pertama kerja.</p>
      </div>
    </div>
  )
}

function BlokUnit({ unit, awalIdx, selesai, aktifRef }: { unit: Unit; awalIdx: number; selesai: Record<string, { bintang: number }>; aktifRef: React.RefObject<HTMLDivElement | null> }) {
  const nav = useNavigate()
  const tambahKoin = useGame((s) => s.tambahKoin)
  const selesaikanNode = useGame((s) => s.selesaikanNode)
  const [dipilih, setDipilih] = useState<string | null>(null)
  const [peti, setPeti] = useState<number | null>(null)
  const tamat = unit.nodes.every((n) => selesai[n.id])
  const posisiMaskot = 2 // di samping node ke-3

  function bukaNode(n: NodePeta) {
    if (n.jenis === 'peti') {
      const dapat = 20 + Math.floor(Math.random() * 21)
      tambahKoin(dapat)
      selesaikanNode(n.id, { xp: 5, bintang: 3, jenis: 'peti' })
      sfx.koin()
      rayakan()
      setPeti(dapat)
      setDipilih(null)
      return
    }
    if (n.jenis === 'boss') return nav(`/wawancara/sesi?node=${n.id}`)
    nav(`/pelajaran/${n.id}`)
  }

  return (
    <div className="mb-8">
      {/* banner unit (sticky ala Duolingo) */}
      <div className={`brutal sticky top-[72px] z-20 flex items-center gap-3 p-4 lg:top-3 ${unit.warna} ${unit.warnaTeks}`}>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black uppercase opacity-80">Unit {unit.nomor}</p>
          <h3 className="font-display text-2xl font-extrabold leading-tight">{unit.judul}</h3>
          <p className="text-sm font-bold opacity-90">{unit.deskripsi}</p>
        </div>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-[3px] border-ink bg-white">
          <Ikon src={tamat ? '/assets/piala.svg' : unit.ikon} ukuran={48} />
        </div>
      </div>

      <div className="relative mt-8 flex flex-col items-center gap-5">
        {unit.nodes.map((n, i) => {
          const st = statusNode(n.id, selesai)
          const geser = GESER[(awalIdx + i) % GESER.length]
          const isAktif = st === 'aktif'
          return (
            <div key={n.id} ref={isAktif ? aktifRef : undefined} className="relative" style={{ transform: `translateX(${geser}px)` }}>
              {isAktif && (
                <div className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 animate-melayang whitespace-nowrap rounded-xl border-[3px] border-ink bg-white px-3 py-1 font-display text-sm font-extrabold uppercase text-biru">
                  Mulai
                  <span className="absolute -bottom-[9px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-ink bg-white" />
                </div>
              )}
              <TombolNode node={n} status={st} warna={unit.warna} onClick={() => st !== 'terkunci' && setDipilih(dipilih === n.id ? null : n.id)} />

              <AnimatePresence>
                {dipilih === n.id && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    className={`brutal absolute left-1/2 top-[92px] z-30 w-72 -translate-x-1/2 p-4 ${unit.warna} ${unit.warnaTeks}`}
                  >
                    <p className="text-xs font-black uppercase opacity-80">{labelJenis(n)}</p>
                    <h4 className="font-display text-xl font-extrabold">{n.judul}</h4>
                    <p className="mb-3 text-sm font-bold opacity-90">
                      {n.jenis === 'boss'
                        ? 'Wawancara simulasi dengan AI. Skor ≥ 60 untuk menamatkan unit.'
                        : n.jenis === 'peti'
                          ? 'Buka koper untuk dapat koin!'
                          : `${n.soal?.length ?? 0} soal · +${(n.soal?.length ?? 0) * 3} XP`}
                    </p>
                    <Tombol penuh varian={unit.warnaTeks === 'text-white' ? 'putih' : 'biru'} onClick={() => bukaNode(n)}>
                      {st === 'selesai' ? (n.jenis === 'peti' ? 'Sudah dibuka' : 'Ulangi +XP') : n.jenis === 'peti' ? 'Buka' : 'Mulai'}
                    </Tombol>
                  </motion.div>
                )}
              </AnimatePresence>

              {i === posisiMaskot && (
                <div className="pointer-events-none absolute top-1/2 -translate-y-1/2" style={geser >= 0 ? { right: 130 } : { left: 130 }}>
                  <Maskot ukuran={110} ekspresi={tamat ? 'heboh' : 'normal'} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <Modal buka={peti !== null} onTutup={() => setPeti(null)}>
        <div className="flex flex-col items-center text-center">
          <Maskot ekspresi="heboh" ukuran={120} animasi="lompat" />
          <h2 className="mt-2 font-display text-3xl font-extrabold">Koper terbuka!</h2>
          <div className="my-4 flex items-center gap-2 font-display text-4xl font-extrabold">
            <Ikon src="/assets/koin.svg" ukuran={48} /> +{peti}
          </div>
          <Tombol besar penuh varian="kuning" onClick={() => setPeti(null)}>Mantap</Tombol>
        </div>
      </Modal>
    </div>
  )
}

function labelJenis(n: NodePeta) {
  return { pelajaran: 'Pelajaran', latihan: 'Latihan', peti: 'Hadiah', boss: 'Boss · Wawancara AI' }[n.jenis]
}

function TombolNode({ node, status, warna, onClick }: { node: NodePeta; status: 'selesai' | 'aktif' | 'terkunci'; warna: string; onClick: () => void }) {
  const bos = node.jenis === 'boss'
  const ukuran = bos ? 'h-[88px] w-[88px]' : 'h-[76px] w-[76px]'
  const bg = status === 'terkunci' ? 'bg-abu' : status === 'selesai' ? 'bg-emas' : warna
  const ikon =
    node.jenis === 'peti' ? '/assets/koin.svg' : node.jenis === 'boss' ? '/assets/kamera.svg' : node.jenis === 'latihan' ? '/assets/materi.svg' : null

  return (
    <button
      onClick={onClick}
      disabled={status === 'terkunci'}
      aria-label={`${node.judul} (${status})`}
      className={`relative flex ${ukuran} items-center justify-center rounded-full border-[3px] border-ink ${bg} transition-transform active:translate-y-[6px] ${
        status === 'aktif' ? 'animate-denyut' : ''
      } ${status === 'terkunci' ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}
      style={{ boxShadow: status === 'aktif' ? undefined : '0 6px 0 #231f20' }}
    >
      <span className="absolute left-3 top-2 h-3 w-5 rotate-[-20deg] rounded-full bg-white/50" />
      {status === 'terkunci' ? (
        <span className="text-2xl opacity-60">🔒</span>
      ) : ikon ? (
        <Ikon src={ikon} ukuran={bos ? 56 : 46} className={status === 'selesai' && node.jenis === 'peti' ? 'opacity-60' : ''} />
      ) : status === 'selesai' ? (
        <span className="font-display text-4xl font-extrabold text-ink">✓</span>
      ) : (
        <span className="font-display text-4xl font-extrabold text-white [text-shadow:2px_2px_0_#231f20]">★</span>
      )}
      {bos && <span className="tag absolute -bottom-3 bg-merah px-2 py-0 text-[10px] text-white">Boss</span>}
    </button>
  )
}
