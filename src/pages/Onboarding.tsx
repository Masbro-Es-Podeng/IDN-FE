import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Gelembung, Maskot, type Ekspresi } from '../components/Maskot'
import { BarProgres, Ikon, Tombol } from '../components/ui'
import { KARIER } from '../data/kurikulum'
import type { KarierId } from '../data/tipe'
import { useGame, type StatusPengguna } from '../store/useGame'

const STATUS: { id: StatusPengguna; label: string; ket: string }[] = [
  { id: 'fresh-grad', label: 'Fresh graduate', ket: 'Baru lulus SMA/SMK/kuliah' },
  { id: 'pencari-kerja', label: 'Sedang cari kerja', ket: 'Sudah melamar, ingin lebih siap' },
  { id: 'pemula', label: 'Pemula total', ket: 'Belum punya pengalaman kerja formal' },
]

const TARGET = [
  { xp: 10, label: 'Santai', menit: '3 menit/hari' },
  { xp: 20, label: 'Normal', menit: '5 menit/hari' },
  { xp: 30, label: 'Serius', menit: '10 menit/hari' },
  { xp: 50, label: 'Ngebut', menit: '15 menit/hari' },
]

export default function Onboarding() {
  const nav = useNavigate()
  const mulai = useGame((s) => s.mulai)
  const [langkah, setLangkah] = useState(0)
  const [nama, setNama] = useState('')
  const [status, setStatus] = useState<StatusPengguna | null>(null)
  const [karier, setKarier] = useState<KarierId | null>(null)
  const [target, setTarget] = useState<number | null>(null)

  const TOTAL = 5
  const kalimat: [string, Ekspresi][] = [
    ['Halo! Aku Inko, pelatih kariermu. Siapa namamu?', 'lambai'],
    [`Salam kenal, ${nama || 'kamu'}! Kamu sekarang sedang…`, 'senang'],
    ['Mau kerja di bidang apa? Nanti wawancaranya kusesuaikan.', 'mikir'],
    ['Berapa target latihan harianmu?', 'normal'],
    ['Siap! Kita mulai perjalanan kariermu sekarang!', 'heboh'],
  ]

  const bisaLanjut = [nama.trim().length >= 2, !!status, !!karier, !!target, true][langkah]

  function lanjut() {
    if (langkah < TOTAL - 1) return setLangkah(langkah + 1)
    mulai({ nama: nama.trim(), status: status!, karier: karier!, targetHarian: target! })
    nav('/belajar', { replace: true })
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 py-5">
      <div className="flex items-center gap-4">
        <button onClick={() => (langkah ? setLangkah(langkah - 1) : nav('/'))} className="font-display text-3xl font-extrabold" aria-label="Kembali">
          ←
        </button>
        <BarProgres nilai={((langkah + 1) / TOTAL) * 100} warna="bg-biru-muda" />
      </div>

      <div className="mt-8 flex items-start gap-3">
        <Maskot ekspresi={kalimat[langkah][1]} ukuran={110} key={langkah} animasi={langkah === 4 ? 'lompat' : 'melayang'} />
        <Gelembung className="mt-4 flex-1 text-lg" key={`g${langkah}`}>{kalimat[langkah][0]}</Gelembung>
      </div>

      <div className="mt-8 flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={langkah} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.2 }}>
            {langkah === 0 && (
              <input
                autoFocus
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && bisaLanjut && lanjut()}
                placeholder="Nama panggilanmu"
                maxLength={24}
                className="brutal w-full bg-white px-5 py-4 font-display text-2xl font-extrabold outline-none focus:bg-cyan/20"
              />
            )}

            {langkah === 1 && (
              <div className="grid gap-3">
                {STATUS.map((s) => (
                  <button key={s.id} className="opsi px-5 py-4 text-left" data-dipilih={status === s.id} onClick={() => setStatus(s.id)}>
                    <div className="font-display text-xl font-extrabold">{s.label}</div>
                    <div className="text-sm font-bold text-ink/60">{s.ket}</div>
                  </button>
                ))}
              </div>
            )}

            {langkah === 2 && (
              <div className="grid grid-cols-2 gap-3">
                {KARIER.map((k) => (
                  <button key={k.id} className="opsi flex flex-col items-center gap-2 p-4 text-center" data-dipilih={karier === k.id} onClick={() => setKarier(k.id)}>
                    <div className={`flex h-20 w-20 items-center justify-center rounded-2xl border-[3px] border-ink ${k.warna}`}>
                      <Ikon src={k.ikon} ukuran={60} />
                    </div>
                    <div className="font-display text-base font-extrabold leading-tight">{k.nama}</div>
                    <div className="text-xs font-bold text-ink/60">{k.contoh}</div>
                  </button>
                ))}
              </div>
            )}

            {langkah === 3 && (
              <div className="brutal overflow-hidden bg-white">
                {TARGET.map((t, i) => (
                  <button
                    key={t.xp}
                    onClick={() => setTarget(t.xp)}
                    className={`flex w-full items-center justify-between px-5 py-4 text-left font-bold transition ${i ? 'border-t-[3px] border-ink' : ''} ${target === t.xp ? 'bg-cyan' : 'hover:bg-kertas'}`}
                  >
                    <span className="font-display text-lg font-extrabold">{t.menit}</span>
                    <span className="tag bg-kuning">{t.label} · {t.xp} XP</span>
                  </button>
                ))}
              </div>
            )}

            {langkah === 4 && (
              <div className="brutal bg-kuning p-5">
                <h2 className="font-display text-2xl font-extrabold">Rencana kamu</h2>
                <ul className="mt-3 space-y-2 font-bold">
                  <li>👤 {nama}, {STATUS.find((s) => s.id === status)?.label.toLowerCase()}</li>
                  <li>🎯 Jalur: {KARIER.find((k) => k.id === karier)?.nama}</li>
                  <li>⚡ Target: {target} XP per hari</li>
                  <li>🎤 3 sesi wawancara AI gratis per hari</li>
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="sticky bottom-0 -mx-5 border-t-[3px] border-ink bg-kertas px-5 py-4">
        <Tombol besar penuh varian={langkah === 4 ? 'hijau' : 'biru'} disabled={!bisaLanjut} onClick={lanjut}>
          {langkah === 4 ? 'Ayo mulai!' : 'Lanjut'}
        </Tombol>
      </div>
    </div>
  )
}
