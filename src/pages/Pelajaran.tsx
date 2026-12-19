import { useCallback, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { cariNode } from '../data/kurikulum'
import type { Soal } from '../data/tipe'
import { useGame } from '../store/useGame'
import { BarProgres, Ikon, IkonCentang, Modal, Tombol } from '../components/ui'
import { JudulSoal, SoalJawabBebas, SoalJodohkan, SoalLebihBaik, SoalPilihan, SoalUrutkan, type HasilCek } from '../components/soal'
import { sfx } from '../lib/efek'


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
      nav('/pelajaran-hasil', { replace: true, state: { xp, akurasi, detik: Math.round((Date.now() - mulaiPada.current) / 1000), streakNaik, judul: node.judul } })
      return
    }
    setHasil(null)
    setCek(null)
    setPosisi((p) => p + 1)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[760px] flex-col">
      <header className="sticky top-0 z-20 bg-background px-4 pt-4">
        <div className="flex h-12 items-center gap-3">
          <button onClick={() => setKonfirmKeluar(true)} aria-label="Keluar dari pelajaran" className="btn btn-ghost h-11 w-11 shrink-0 !px-0">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <BarProgres nilai={progres} tinggi="h-2.5" label="Progres pelajaran" />
          <span className="flex shrink-0 items-center gap-1 text-[14px] font-semibold tabular-nums" title="Energi">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden className={energi ? 'text-accent' : 'text-garis-kuat'}>
              <path fill="currentColor" d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.2 5 6.6 5c2 0 3.6 1.1 4.4 2.6h2C13.8 6.1 15.4 5 17.4 5c3.4 0 5.4 3.6 4.1 6.8C19.5 16.4 12 21 12 21z" />
            </svg>
            {energi}
          </span>
        </div>
        <p className="pb-2 text-[13px] text-muted">
          Unit {unit.nomor} · {node.judul}
          {posisi >= total && <span className="text-accent-dark"> · Mengulang soal yang belum tepat</span>}
        </p>
      </header>

      <main className="flex-1 px-4 pb-56 pt-4">
        {benarBeruntun >= 3 && !hasil && <p className="mb-4 animate-masuk text-[13px] font-semibold text-accent-dark">{benarBeruntun} jawaban tepat berturut-turut</p>}
        <AnimatePresence mode="wait">
          <motion.div key={posisi} initial={{ x: 16, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -16, opacity: 0 }} transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}>
            <JudulSoal soal={soal} />
            {soal.tipe === 'pilihan' && <SoalPilihan soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'lebihBaik' && <SoalLebihBaik soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'urutkan' && <SoalUrutkan soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'jodohkan' && <SoalJodohkan soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
            {soal.tipe === 'jawabBebas' && <SoalJawabBebas soal={soal} terkunci={!!hasil} onSiap={onSiap} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Panel umpan balik: warna tenang, tidak menghakimi */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-garis bg-surface">
        <div className="mx-auto max-w-[760px] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          <AnimatePresence mode="wait">
            {hasil && (
              <motion.div
                key="umpan"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className={`mb-4 flex items-start gap-3 rounded-xl p-4 ${hasil.benar ? 'bg-sukses-bg' : 'bg-secondary'}`}
              >
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${hasil.benar ? 'bg-sukses text-background' : 'bg-netral-bg text-netral'}`} aria-hidden>
                  {hasil.benar ? <IkonCentang className="h-4 w-4" /> : <span className="text-[15px] font-bold">i</span>}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className={`font-display text-[18px] font-bold ${hasil.benar ? 'text-sukses' : 'text-teks'}`}>{hasil.benar ? 'Jawaban tepat' : 'Belum tepat'}</h3>
                  <p className="text-[15px]">{soal.jelas}</p>
                  {hasil.catatan}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {hasil ? (
            <Tombol besar penuh varian={hasil.benar ? 'accent' : 'primary'} onClick={lanjut} autoFocus>
              Lanjut
            </Tombol>
          ) : (
            <Tombol besar penuh disabled={!cek} onClick={periksa}>
              Periksa jawaban
            </Tombol>
          )}
        </div>
      </footer>

      <Modal buka={konfirmKeluar} onTutup={() => setKonfirmKeluar(false)}>
        <h2 className="font-display text-[22px] font-bold">Keluar dari pelajaran?</h2>
        <p className="mb-5 mt-1 text-muted">Jawaban di pelajaran ini belum tersimpan.</p>
        <div className="flex flex-col gap-2">
          <Tombol besar penuh onClick={() => setKonfirmKeluar(false)}>Lanjutkan pelajaran</Tombol>
          <Tombol besar penuh varian="ghost" onClick={() => nav('/belajar')}>Keluar</Tombol>
        </div>
      </Modal>

      <Modal buka={energiHabis}>
        <h2 className="font-display text-[22px] font-bold">Energi habis</h2>
        <p className="mb-5 mt-1 text-muted">Energi bertambah 1 setiap 30 menit. Kamu juga bisa mengisinya penuh dengan 50 koin (kamu punya {koin}).</p>
        <div className="flex flex-col gap-2">
          <Tombol
            besar
            penuh
            varian="accent"
            disabled={koin < 50}
            onClick={() => {
              if (beli(50)) {
                isiEnergi()
                setEnergiHabis(false)
              }
            }}
          >
            <Ikon src="/assets/koin.svg" ukuran={20} /> Isi penuh · 50 koin
          </Tombol>
          <Tombol besar penuh varian="ghost" onClick={() => nav('/belajar')}>Kembali ke jalur</Tombol>
        </div>
      </Modal>
    </div>
  )
}
