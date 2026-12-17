import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Ikon, Modal, Tombol } from '../components/ui'
import { Maskot } from '../components/Maskot'
import { KARIER, SEMUA_NODE } from '../data/kurikulum'
import { LENCANA } from '../data/dummy'
import { useGame } from '../store/useGame'

export default function Profil() {
  const nav = useNavigate()
  const s = useGame()
  const [konfirm, setKonfirm] = useState(false)
  const k = KARIER.find((x) => x.id === s.karier)!
  const jumlahSelesai = Object.keys(s.selesai).length
  const skorTerbaik = Math.max(0, ...s.riwayat.map((r) => r.skor))
  // Skor Kesiapan Kerja (dummy): progres materi 50% + rata2 wawancara 50%
  const rataInterview = s.riwayat.length ? s.riwayat.slice(0, 5).reduce((a, r) => a + r.skor, 0) / Math.min(5, s.riwayat.length) : 0
  const kesiapan = Math.round((jumlahSelesai / SEMUA_NODE.length) * 50 + rataInterview * 0.5)

  const punya: Record<string, boolean> = {
    pertama: jumlahSelesai > 0,
    streak3: s.streakTerbaik >= 3,
    interview1: s.riwayat.length > 0,
    skor80: skorTerbaik >= 80,
    kaya: s.koin >= 300,
    unit1: SEMUA_NODE.filter((n) => n.id.startsWith('u1-')).every((n) => s.selesai[n.id]),
  }

  return (
    <div>
      <div className="brutal relative mb-6 overflow-hidden bg-cyan p-5">
        <div className="absolute -bottom-8 -right-8 h-40 w-40 rotate-12 rounded-3xl border-[3px] border-ink bg-kuning" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-[3px] border-ink bg-biru font-display text-5xl font-extrabold text-white shadow-[4px_4px_0_#231f20]">
            {(s.nama || 'K').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-display text-3xl font-extrabold">{s.nama || 'Kamu'}</h1>
            <p className="font-bold">{k.nama}</p>
            <span className="tag mt-1 bg-white">{s.status.replace('-', ' ')}</span>
          </div>
        </div>
      </div>

      {/* Skor kesiapan */}
      <div className="brutal mb-6 bg-white p-5">
        <div className="flex items-center gap-4">
          <Ikon src="/assets/rapor.svg" ukuran={70} />
          <div className="flex-1">
            <p className="text-xs font-black uppercase text-ink/60">Skor Kesiapan Kerja</p>
            <p className="font-display text-5xl font-extrabold leading-none">{kesiapan}<span className="text-2xl text-ink/40">/100</span></p>
          </div>
        </div>
        <div className="mt-4 flex h-24 items-end gap-2">
          {(s.riwayat.length ? [...s.riwayat].reverse().slice(-8) : []).map((r) => (
            <div key={r.id} className="relative flex-1 rounded-t-lg border-[2.5px] border-ink bg-biru-muda" style={{ height: `${r.skor}%` }} title={`Skor ${r.skor}`}>
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-black">{r.skor}</span>
            </div>
          ))}
          {!s.riwayat.length && <p className="w-full self-center text-center text-sm font-bold text-ink/50">Grafik skor wawancara muncul di sini.</p>}
        </div>
      </div>

      <h2 className="mb-3 font-display text-xl font-extrabold">Statistik</h2>
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Stat ikon="/assets/streak.svg" nilai={s.streak} label="Streak hari" warna="bg-kuning" />
        <Stat ikon="/assets/bendera.svg" nilai={s.xp} label="Total XP" warna="bg-hijau" />
        <Stat ikon="/assets/kamera.svg" nilai={s.riwayat.length} label="Wawancara" warna="bg-pink" />
        <Stat ikon="/assets/piala.svg" nilai={skorTerbaik} label="Skor terbaik" warna="bg-cyan" />
      </div>

      <h2 className="mb-3 font-display text-xl font-extrabold">Lencana</h2>
      <div className="mb-6 grid grid-cols-3 gap-3">
        {LENCANA.map((l) => (
          <div key={l.id} className={`brutal-sm flex flex-col items-center gap-1 p-3 text-center ${punya[l.id] ? 'bg-white' : 'bg-abu opacity-60 grayscale'}`} title={l.syarat}>
            <Ikon src={l.ikon} ukuran={46} />
            <p className="font-display text-xs font-extrabold leading-tight">{l.nama}</p>
            <p className="text-[10px] font-bold text-ink/60">{l.syarat}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-3 font-display text-xl font-extrabold">Pengaturan</h2>
      <div className="brutal mb-6 overflow-hidden bg-white">
        <button onClick={() => s.setSuara(!s.suara)} className="flex w-full items-center gap-3 px-4 py-3 text-left font-bold">
          <Ikon src="/assets/pengaturan.svg" ukuran={32} />
          <span className="flex-1">Efek suara</span>
          <Saklar nyala={s.suara} />
        </button>
        <button onClick={() => nav('/')} className="flex w-full items-center gap-3 border-t-[2px] border-ink/15 px-4 py-3 text-left font-bold">
          <Ikon src="/assets/info.svg" ukuran={32} />
          <span className="flex-1">Tentang INKARIER</span>›
        </button>
      </div>

      <Tombol penuh varian="putih" className="!text-merah" onClick={() => setKonfirm(true)}>Reset semua progres (dummy)</Tombol>

      <Modal buka={konfirm} onTutup={() => setKonfirm(false)}>
        <div className="flex flex-col items-center text-center">
          <Maskot ekspresi="sedih" ukuran={110} animasi="diam" />
          <h2 className="mt-2 font-display text-2xl font-extrabold">Hapus semua progres?</h2>
          <p className="mb-5 font-bold text-ink/70">XP, streak, dan riwayat akan kembali ke awal.</p>
          <Tombol besar penuh varian="merah" onClick={() => { s.reset(); nav('/', { replace: true }) }}>Ya, reset</Tombol>
          <button className="mt-4 font-display font-extrabold uppercase" onClick={() => setKonfirm(false)}>Batal</button>
        </div>
      </Modal>
    </div>
  )
}

function Stat({ ikon, nilai, label, warna }: { ikon: string; nilai: number; label: string; warna: string }) {
  return (
    <div className="brutal-sm flex items-center gap-3 bg-white p-3">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl border-[2.5px] border-ink ${warna}`}>
        <Ikon src={ikon} ukuran={34} />
      </div>
      <div>
        <p className="font-display text-2xl font-extrabold leading-none">{nilai}</p>
        <p className="text-xs font-bold text-ink/60">{label}</p>
      </div>
    </div>
  )
}

function Saklar({ nyala }: { nyala: boolean }) {
  return (
    <span className={`relative h-8 w-14 rounded-full border-[3px] border-ink transition ${nyala ? 'bg-hijau' : 'bg-abu'}`}>
      <span className={`absolute top-[2px] h-5 w-5 rounded-full border-[3px] border-ink bg-white transition-all ${nyala ? 'left-[26px]' : 'left-[2px]'}`} />
    </span>
  )
}
