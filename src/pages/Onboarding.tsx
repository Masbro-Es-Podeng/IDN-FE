import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Gelembung, Maskot, type Ekspresi } from '../components/Maskot'
import { BarProgres, Ikon, Tombol } from '../components/ui'
import { KARIER } from '../data/kurikulum'
import type { KarierId } from '../data/tipe'
import { useGame, type StatusPengguna } from '../store/useGame'

const STATUS: { id: StatusPengguna; label: string; ket: string }[] = [
  { id: 'fresh-grad', label: 'Baru lulus', ket: 'SMA, SMK, atau kuliah' },
  { id: 'pencari-kerja', label: 'Sedang mencari kerja', ket: 'Sudah melamar, ingin lebih siap' },
  { id: 'pemula', label: 'Belum punya pengalaman kerja formal', ket: 'Mulai dari pengalaman organisasi atau proyek' },
]

const TARGET = [
  { xp: 10, menit: '3 menit per hari' },
  { xp: 20, menit: '5 menit per hari' },
  { xp: 30, menit: '10 menit per hari' },
  { xp: 50, menit: '15 menit per hari' },
]

function Radio({ aktif }: { aktif: boolean }) {
  return (
    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${aktif ? 'border-primary' : 'border-garis-kuat'}`} aria-hidden>
      {aktif && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
    </span>
  )
}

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
    ['Halo, aku Inko. Siapa nama panggilanmu?', 'lambai'],
    [`Salam kenal, ${nama || 'kamu'}. Saat ini kamu…`, 'senang'],
    ['Mau kerja di bidang apa? Nanti wawancaranya kusesuaikan.', 'mikir'],
    ['Berapa lama kamu mau latihan setiap hari?', 'normal'],
    ['Ini rencanamu. Kamu bisa mengubahnya nanti di Profil.', 'senang'],
  ]

  const bisaLanjut = [nama.trim().length >= 2, !!status, !!karier, !!target, true][langkah]

  function lanjut() {
    if (langkah < TOTAL - 1) return setLangkah(langkah + 1)
    mulai({ nama: nama.trim(), status: status!, karier: karier!, targetHarian: target! })
    nav('/belajar', { replace: true })
  }

  const baris = (aktif: boolean) => `opsi flex w-full items-center gap-4 px-4 py-3.5 text-left ${aktif ? '' : ''}`

  return (
    <div className="mx-auto flex min-h-dvh max-w-[760px] flex-col px-5">
      <div className="flex h-16 items-center gap-4">
        <button onClick={() => (langkah ? setLangkah(langkah - 1) : nav('/'))} className="btn btn-ghost h-11 w-11 !px-0" aria-label="Kembali">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <BarProgres nilai={((langkah + 1) / TOTAL) * 100} label="Progres pengisian" />
        <span className="shrink-0 font-mono text-[13px] text-muted">{langkah + 1}/{TOTAL}</span>
      </div>

      <div className="mt-6 flex items-end gap-3">
        <Maskot ekspresi={kalimat[langkah][1]} ukuran={84} key={langkah} />
        <Gelembung className="mb-4 flex-1 text-[16px] sm:text-[18px]" key={`g${langkah}`}>{kalimat[langkah][0]}</Gelembung>
      </div>

      <div className="mt-8 flex-1 pb-6">
        <AnimatePresence mode="wait">
          <motion.div key={langkah} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}>
            {langkah === 0 && (
              <label className="block">
                <span className="label-kecil">Nama panggilan</span>
                <input
                  autoFocus
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && bisaLanjut && lanjut()}
                  placeholder="Misalnya: Rani"
                  maxLength={24}
                  className="mt-2 w-full rounded-xl border border-garis bg-surface px-4 py-3.5 font-display text-[22px] font-bold outline-none transition-colors focus:border-primary"
                />
              </label>
            )}

            {langkah === 1 && (
              <div className="grid gap-2" role="radiogroup">
                {STATUS.map((s) => (
                  <button key={s.id} role="radio" aria-checked={status === s.id} className={baris(status === s.id)} data-dipilih={status === s.id} onClick={() => setStatus(s.id)}>
                    <Radio aktif={status === s.id} />
                    <span>
                      <span className="block font-semibold">{s.label}</span>
                      <span className="block text-[14px] text-muted">{s.ket}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {langkah === 2 && (
              <div className="grid gap-2" role="radiogroup" aria-label="Bidang kerja">
                {KARIER.map((k) => (
                  <button key={k.id} role="radio" aria-checked={karier === k.id} className={baris(karier === k.id)} data-dipilih={karier === k.id} onClick={() => setKarier(k.id)}>
                    <Ikon src={k.ikon} ukuran={44} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[18px] font-bold leading-tight">{k.nama}</span>
                      <span className="block text-[14px] text-muted">{k.contoh}</span>
                    </span>
                    <Radio aktif={karier === k.id} />
                  </button>
                ))}
              </div>
            )}

            {langkah === 3 && (
              <div className="grid gap-2" role="radiogroup">
                {TARGET.map((t) => (
                  <button key={t.xp} role="radio" aria-checked={target === t.xp} className={baris(target === t.xp)} data-dipilih={target === t.xp} onClick={() => setTarget(t.xp)}>
                    <Radio aktif={target === t.xp} />
                    <span className="flex-1 font-semibold">{t.menit}</span>
                    <span className="pill">{t.xp} XP</span>
                  </button>
                ))}
              </div>
            )}

            {langkah === 4 && (
              <dl className="kartu divide-y divide-garis">
                {[
                  ['Nama', nama],
                  ['Status', STATUS.find((s) => s.id === status)?.label],
                  ['Bidang', KARIER.find((k) => k.id === karier)?.nama],
                  ['Target harian', `${target} XP`],
                  ['Simulasi wawancara', '3 sesi per hari'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="sticky bottom-0 -mx-5 border-t border-garis bg-background px-5 py-4">
        <Tombol besar penuh varian={langkah === 4 ? 'accent' : 'primary'} disabled={!bisaLanjut} onClick={lanjut}>
          {langkah === 4 ? 'Mulai latihan' : 'Lanjut'}
        </Tombol>
      </div>
    </div>
  )
}
