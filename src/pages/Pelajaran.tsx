import { useCallback, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { cariNode } from '../data/kurikulum'
import type { Soal } from '../data/tipe'
import { useGame } from '../store/useGame'
import { BarProgres, Ikon, Modal, Tombol } from '../components/ui'
import { Maskot } from '../components/Maskot'
import { JudulSoal, SoalJawabBebas, SoalJodohkan, SoalLebihBaik, SoalPilihan, SoalUrutkan, type HasilCek } from '../components/soal'
import { sfx } from '../lib/efek'

const PUJIAN = ['Mantap!', 'Keren!', 'Tepat sekali!', 'Luar biasa!', 'Kamu jago!']

export default function Pelajaran() {
  const { nodeId = '' } = useParams()
  const nav = useNavigate()
  const ditemukan = cariNode(nodeId)
  const { energi, kurangiEnergi, koin, beli, isiEnergi, selesaikanNode } = useGame()

  const [antrian, setAntrian] = useState<Soal[]>(() => ditemukan?.node.soal ?? [])
  const total = useMemo(() => ditemukan?.node.soal?.length ?? 0, [ditemukan])
  const [posisi, setPosisi] = useState(0)
  const [cek, setCek] = useState<(() => HasilCek) | null>(null)
  const [hasil, setHasil] = useState<HasilCek | null>(null)
  const [benarBeruntun, setBenarBeruntun] = useState(0)
  const [jumlahBenarPertama, setJumlahBenarPertama] = useState(0)
  const [diulang, setDiulang] = useState<Set<string>>(new Set())
  const [konfirmKeluar, setKonfirmKeluar] = useState(false)
  const [energiHabis, setEnergiHabis] = useState(false)
  const mulaiPada = useRef(Date.now())

  const onSiap = useCallback((fn: (() => HasilCek) | null) => setCek(() => fn), [])

  if (!ditemukan || !ditemukan.node.soal) return <Navigate to="/belajar" replace />
  const { node, unit } = ditemukan
  const soal = antrian[posisi]
  const progres = ((posisi + (hasil ? 1 : 0)) / antrian.length) * 100

  function periksa() {
    if (!cek) return
    const h = cek()
    setHasil(h)
    if (h.benar) {
      sfx.benar()
      setBenarBeruntun((b) => b + 1)
      if (!diulang.has(soal.id)) setJumlahBenarPertama((n) => n + 1)
    } else {
      sfx.salah()
      setBenarBeruntun(0)
      kurangiEnergi()
      // soal salah diulang di akhir (sekali), kecuali jawab bebas
      if (soal.tipe !== 'jawabBebas' && !diulang.has(soal.id)) {
        setAntrian((a) => [...a, soal])
        setDiulang((d) => new Set(d).add(soal.id))
      }
    }
  }

  function lanjut() {
    if (!hasil?.benar && useGame.getState().energi === 0) {
      setEnergiHabis(true)
      return
    }
    if (posisi + 1 >= antrian.length) {
      const xp = total * 3 + (benarBeruntun >= 5 ? 5 : 0)
      const akurasi = Math.round((jumlahBenarPertama / total) * 100)
      const bintang = akurasi >= 90 ? 3 : akurasi >= 60 ? 2 : 1
      const { streakNaik } = selesaikanNode(node.id, { xp, bintang, jenis: 'pelajaran' })
      nav('/hasil', { replace: true, state: { xp, akurasi, detik: Math.round((Date.now() - mulaiPada.current) / 1000), streakNaik, judul: node.judul } })
      return
    }
    setHasil(null)
    setCek(null)
    setPosisi((p) => p + 1)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-5">
        <button onClick={() => setKonfirmKeluar(true)} aria-label="Keluar" className="shrink-0 transition active:scale-90">
          <Ikon src="/assets/tutup.svg" ukuran={36} />
        </button>
        <BarProgres nilai={progres} warna="bg-hijau" />
        <div className="flex shrink-0 items-center gap-1 font-display text-lg font-extrabold text-merah">
          <span className="text-2xl">♥</span>
          {energi}
        </div>
      </div>
      <div className="px-4 pt-2 text-xs font-black uppercase text-ink/50">
        Unit {unit.nomor} · {node.judul} {posisi >= total &&<span className="text-oranye">· Ulangi yang salah</span>}
      </div>

      {/* Soal */}
      <div className="flex-1 px-4 pb-48 pt-6">
        {benarBeruntun >= 3 && !hasil && (
          <div className="mb-4 inline-flex animate-muncul items-center gap-1 rounded-full border-[3px] border-ink bg-oranye px-3 py-1 font-display text-sm font-extrabold text-white">
            🔥 {benarBeruntun} benar beruntun!
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div key={posisi} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} transition={{ duration: 0.22 }}>
            <JudulSoal soal={soal} />
            {soal.tipe === 'pilihan' && <SoalPilihan soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'lebihBaik' && <SoalLebihBaik soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'urutkan' && <SoalUrutkan soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'jodohkan' && <SoalJodohkan soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'jawabBebas' && <SoalJawabBebas soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer / lembar umpan balik ala Duolingo */}
      <div className="fixed inset-x-0 bottom-0 z-30">
        <AnimatePresence>
          {hasil && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className={`border-t-[3px] border-ink ${hasil.benar ? 'bg-[#d7f7bd]' : 'bg-[#ffd6d6]'}`}
            >
              <div className="mx-auto flex max-w-2xl items-start gap-3 px-4 pb-28 pt-4">
                <Maskot ukuran={76} ekspresi={hasil.benar ? 'senang' : 'sedih'} animasi={hasil.benar ? 'lompat' : 'goyang'} />
                <div className="min-w-0 flex-1">
                  <h3 className={`font-display text-2xl font-extrabold ${hasil.benar ? 'text-hijau-tua' : 'text-merah'}`}>
                    {hasil.benar ? PUJIAN[posisi % PUJIAN.length] : 'Kurang tepat'}
                  </h3>
                  <p className="text-sm font-bold">{soal.jelas}</p>
                  {hasil.catatan && <div className="text-sm font-bold">{hasil.catatan}</div>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className={`absolute inset-x-0 bottom-0 ${hasil ? '' : 'border-t-[3px] border-ink bg-kertas'}`}>
          <div className="mx-auto max-w-2xl px-4 py-4">
            {hasil ? (
              <Tombol besar penuh varian={hasil.benar ? 'hijau' : 'merah'} onClick={lanjut}>Lanjut</Tombol>
            ) : (
              <Tombol besar penuh varian="biru" disabled={!cek} onClick={periksa}>Periksa</Tombol>
            )}
          </div>
        </div>
      </div>

      <Modal buka={konfirmKeluar} onTutup={() => setKonfirmKeluar(false)}>
        <div className="flex flex-col items-center text-center">
          <Maskot ekspresi="sedih" ukuran={110} animasi="diam" />
          <h2 className="mt-2 font-display text-2xl font-extrabold">Yakin mau berhenti?</h2>
          <p className="mb-5 font-bold text-ink/70">Progres pelajaran ini akan hilang.</p>
          <Tombol besar penuh onClick={() => setKonfirmKeluar(false)}>Lanjut belajar</Tombol>
          <button className="mt-4 font-display font-extrabold uppercase text-merah" onClick={() => nav('/belajar')}>Keluar</button>
        </div>
      </Modal>

      <Modal buka={energiHabis}>
        <div className="flex flex-col items-center text-center">
          <Ikon src="/assets/info.svg" ukuran={90} />
          <h2 className="mt-2 font-display text-2xl font-extrabold">Energimu habis!</h2>
          <p className="mb-5 font-bold text-ink/70">Energi terisi 1 setiap 30 menit, atau isi penuh sekarang.</p>
          <Tombol
            besar
            penuh
            varian="kuning"
            disabled={koin < 50}
            onClick={() => {
              if (beli(50)) {
                isiEnergi()
                setEnergiHabis(false)
              }
            }}
          >
            <Ikon src="/assets/koin.svg" ukuran={24} /> Isi penuh · 50
          </Tombol>
          <button className="mt-4 font-display font-extrabold uppercase text-ink/60" onClick={() => nav('/belajar')}>Nanti saja</button>
        </div>
      </Modal>
    </div>
  )
}
