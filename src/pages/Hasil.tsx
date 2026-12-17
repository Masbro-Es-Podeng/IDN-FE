import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Maskot } from '../components/Maskot'
import { Ikon, Tombol } from '../components/ui'
import { rayakan, sfx } from '../lib/efek'
import { useGame } from '../store/useGame'

interface StateHasil {
  xp: number
  akurasi: number
  detik: number
  streakNaik: boolean
  judul: string
}

const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

export default function Hasil() {
  const nav = useNavigate()
  const st = useLocation().state as StateHasil | null
  const { streak, harian, targetHarian } = useGame()
  const [tahap, setTahap] = useState<'hasil' | 'streak'>('hasil')

  useEffect(() => {
    sfx.menang()
    rayakan()
  }, [tahap])

  if (!st) return <Navigate to="/belajar" replace />

  function lanjut() {
    if (tahap === 'hasil' && st!.streakNaik) return setTahap('streak')
    nav('/belajar', { replace: true })
  }

  const menit = `${Math.floor(st.detik / 60)}:${String(st.detik % 60).padStart(2, '0')}`
  const hariKe = (new Date().getDay() + 6) % 7

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col items-center px-5 py-10 text-center">
      {tahap === 'hasil' ? (
        <>
          <Maskot ekspresi="heboh" ukuran={180} animasi="lompat" />
          <h1 className="mt-4 font-display text-4xl font-extrabold">Pelajaran tuntas!</h1>
          <p className="mt-1 font-bold text-ink/70">{st.judul}</p>
          <div className="mt-8 grid w-full grid-cols-3 gap-3">
            <Kartu label="Total XP" nilai={`+${st.xp}`} warna="bg-kuning" ikon="/assets/streak.svg" i={0} />
            <Kartu label="Akurasi" nilai={`${st.akurasi}%`} warna="bg-hijau" ikon="/assets/bendera.svg" i={1} />
            <Kartu label="Waktu" nilai={menit} warna="bg-cyan" ikon="/assets/misi.svg" i={2} />
          </div>
          <div className="brutal mt-6 w-full bg-white p-4 text-left">
            <div className="flex items-center justify-between font-bold">
              <span>Target harian</span>
              <span>{Math.min(harian.xpHariIni, targetHarian)}/{targetHarian} XP</span>
            </div>
            <div className="mt-2 h-4 overflow-hidden rounded-full border-[3px] border-ink bg-kertas">
              <div className="h-full bg-kuning" style={{ width: `${Math.min(100, (harian.xpHariIni / targetHarian) * 100)}%` }} />
            </div>
          </div>
        </>
      ) : (
        <>
          <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }}>
            <Ikon src="/assets/streak.svg" ukuran={170} className="stiker" />
          </motion.div>
          <div className="mt-2 font-display text-8xl font-extrabold text-oranye [text-shadow:4px_4px_0_#231f20]">{streak}</div>
          <h1 className="font-display text-3xl font-extrabold">hari streak!</h1>
          <p className="mt-2 max-w-xs font-bold text-ink/70">Latihan tiap hari bikin kamu makin siap wawancara. Jangan putus ya!</p>
          <div className="brutal mt-8 flex w-full justify-between bg-white p-4">
            {HARI.map((h, i) => (
              <div key={h} className="flex flex-col items-center gap-1">
                <span className="text-xs font-black uppercase">{h}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-ink ${i <= hariKe && i > hariKe - streak ? 'bg-oranye text-white' : 'bg-abu'}`}>
                  {i <= hariKe && i > hariKe - streak ? '✓' : ''}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <div className="mt-auto w-full pt-10">
        <Tombol besar penuh varian="hijau" onClick={lanjut}>Lanjut</Tombol>
      </div>
    </div>
  )
}

function Kartu({ label, nilai, warna, ikon, i }: { label: string; nilai: string; warna: string; ikon: string; i: number }) {
  return (
    <motion.div
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 + i * 0.15 }}
      className={`brutal overflow-hidden ${warna}`}
    >
      <div className="border-b-[3px] border-ink py-1 text-[11px] font-black uppercase">{label}</div>
      <div className="flex items-center justify-center gap-1 bg-white py-3 font-display text-2xl font-extrabold">
        <Ikon src={ikon} ukuran={22} />
        {nilai}
      </div>
    </motion.div>
  )
}
