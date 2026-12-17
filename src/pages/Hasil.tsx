import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Maskot } from '../components/Maskot'
import { BarProgres, Ikon, Tombol } from '../components/ui'
import { sfx } from '../lib/efek'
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
  }, [tahap])

  if (!st) return <Navigate to="/belajar" replace />

  function lanjut() {
    if (tahap === 'hasil' && st!.streakNaik) return setTahap('streak')
    nav('/belajar', { replace: true })
  }

  const waktu = `${Math.floor(st.detik / 60)}:${String(st.detik % 60).padStart(2, '0')}`
  const hariKe = (new Date().getDay() + 6) % 7
  const xpTarget = Math.min(harian.xpHariIni, targetHarian)

  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col px-5 py-10">
      {tahap === 'hasil' ? (
        <motion.div key="hasil" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
          <Maskot ekspresi="senang" ukuran={96} />
          <p className="label-kecil mt-6">Pelajaran selesai</p>
          <h1 className="font-display text-[28px] font-bold sm:text-[36px]">{st.judul}</h1>

          <dl className="kartu mt-8 grid grid-cols-3 divide-x divide-garis">
            {[
              ['XP', `+${st.xp}`],
              ['Akurasi', `${st.akurasi}%`],
              ['Waktu', waktu],
            ].map(([k, v], i) => (
              <motion.div key={k} className="p-4" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08, duration: 0.2 }}>
                <dt className="label-kecil">{k}</dt>
                <dd className="font-display text-[24px] font-bold tabular-nums">{v}</dd>
              </motion.div>
            ))}
          </dl>
          <p className="mt-2 text-[13px] text-muted">Akurasi dihitung dari percobaan pertama setiap soal.</p>

          <div className="kartu-2 mt-6 p-4">
            <div className="mb-2 flex justify-between text-[14px]">
              <span className="font-semibold">Target harian</span>
              <span className="tabular-nums text-muted">{xpTarget}/{targetHarian} XP</span>
            </div>
            <BarProgres nilai={(xpTarget / targetHarian) * 100} label="Target harian" />
          </div>
        </motion.div>
      ) : (
        <motion.div key="streak" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
          <Ikon src="/assets/streak.svg" ukuran={88} />
          <p className="label-kecil mt-6">Streak harian</p>
          <h1 className="font-display text-[34px] font-bold sm:text-[48px]">{streak} hari berturut-turut</h1>
          <p className="mt-2 text-muted">Kamu sudah latihan hari ini. Streak bertambah sekali per hari.</p>
          <ol className="kartu mt-8 grid grid-cols-7 p-3" aria-label="Aktivitas minggu ini">
            {HARI.map((h, i) => {
              const aktif = i <= hariKe && i > hariKe - streak
              return (
                <li key={h} className="flex flex-col items-center gap-1.5">
                  <span className="text-[12px] text-muted">{h}</span>
                  <span className={`h-8 w-8 rounded-lg ${aktif ? 'bg-accent' : 'bg-secondary'} ${i === hariKe ? 'ring-2 ring-primary ring-offset-2' : ''}`} aria-label={aktif ? `${h}: latihan` : `${h}: belum`} />
                </li>
              )
            })}
          </ol>
        </motion.div>
      )}
      <div className="mt-auto pt-10">
        <Tombol besar penuh varian="accent" onClick={lanjut} autoFocus>
          Lanjut
        </Tombol>
      </div>
    </div>
  )
}
