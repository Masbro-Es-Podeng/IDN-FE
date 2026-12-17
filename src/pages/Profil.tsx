import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Ikon, Modal, Tombol } from '../components/ui'
import { KARIER, SEMUA_NODE } from '../data/kurikulum'
import { LENCANA } from '../data/dummy'
import { useGame } from '../store/useGame'

const STATUS_LABEL = { 'fresh-grad': 'Baru lulus', 'pencari-kerja': 'Sedang mencari kerja', pemula: 'Belum punya pengalaman formal' } as const

export default function Profil() {
  const nav = useNavigate()
  const s = useGame()
  const [konfirm, setKonfirm] = useState(false)
  const k = KARIER.find((x) => x.id === s.karier)!
  const jumlahSelesai = Object.keys(s.selesai).length
  const skorValid = s.riwayat.map((r) => r.skor).filter((x): x is number => x !== null)
  const skorTerbaik = skorValid.length ? Math.max(...skorValid) : null
  const grafik = [...s.riwayat].reverse().slice(-8)

  const punya: Record<string, boolean> = {
    pertama: jumlahSelesai > 0,
    streak3: s.streakTerbaik >= 3,
    interview1: s.riwayat.length > 0,
    skor80: (skorTerbaik ?? 0) >= 80,
    kaya: s.koin >= 300,
    unit1: SEMUA_NODE.filter((n) => n.id.startsWith('u1-')).every((n) => s.selesai[n.id]),
  }

  return (
    <div>
      <section className="mb-8 flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary font-display text-[28px] font-bold text-background" aria-hidden>
          {(s.nama || 'K').slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h1 className="truncate font-display text-[28px] font-bold leading-tight">{s.nama || 'Kamu'}</h1>
          <p className="text-[15px] text-muted">
            {k.nama} · {STATUS_LABEL[s.status]}
          </p>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-display text-[22px] font-bold">Ringkasan</h2>
        <dl className="kartu grid grid-cols-2 divide-garis sm:grid-cols-4 sm:divide-x">
          {[
            ['Streak', `${s.streak} hari`],
            ['Total XP', `${s.xp}`],
            ['Langkah selesai', `${jumlahSelesai}/${SEMUA_NODE.length}`],
            ['Simulasi', `${s.riwayat.length} sesi`],
          ].map(([a, b], i) => (
            <div key={a} className={`p-4 ${i >= 2 ? 'border-t border-garis sm:border-t-0' : ''} ${i % 2 ? 'border-l border-garis sm:border-l-0' : ''}`}>
              <dt className="label-kecil">{a}</dt>
              <dd className="font-display text-[22px] font-bold tabular-nums">{b}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mb-8">
        <h2 className="mb-1 font-display text-[22px] font-bold">Skor struktur jawaban</h2>
        <p className="mb-3 text-[14px] text-muted">Hingga 8 simulasi terakhir. Sesi yang belum cukup bukti tidak diberi angka.</p>
        <div className="kartu p-5">
          {grafik.length ? (
            <div className="flex h-36 items-end gap-2 border-b border-garis pt-5">
              {grafik.map((r) => (
                <div key={r.id} className="flex h-full flex-1 flex-col justify-end" title={r.skor === null ? 'Belum cukup bukti' : `Skor ${r.skor}`}>
                  {r.skor === null ? (
                    <span className="mb-1 text-center text-[11px] text-muted">–</span>
                  ) : (
                    <div className="relative rounded-t-md bg-primary" style={{ height: `${r.skor}%` }}>
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[11px] text-muted">{r.skor}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[15px] text-muted">Grafik muncul setelah kamu menyelesaikan simulasi wawancara pertama.</p>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-display text-[22px] font-bold">Lencana</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LENCANA.map((l) => (
            <li key={l.id} className={`kartu flex items-center gap-3 p-3 ${punya[l.id] ? '' : 'bg-secondary'}`}>
              <Ikon src={l.ikon} ukuran={36} className={punya[l.id] ? '' : 'opacity-40 grayscale'} />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold">{l.nama}</p>
                <p className="text-[12px] text-muted">{punya[l.id] ? 'Diperoleh' : l.syarat}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-display text-[22px] font-bold">Pengaturan</h2>
        <div className="kartu divide-y divide-garis">
          <button onClick={() => s.setSuara(!s.suara)} role="switch" aria-checked={s.suara} className="flex min-h-[56px] w-full items-center gap-3 px-4 text-left">
            <Ikon src="/assets/pengaturan.svg" ukuran={28} />
            <span className="flex-1">
              <span className="block font-medium">Suara</span>
              <span className="block text-[13px] text-muted">Efek suara dan pembacaan pertanyaan oleh Rina</span>
            </span>
            <Saklar nyala={s.suara} />
          </button>
          <button onClick={() => nav('/')} className="flex min-h-[56px] w-full items-center gap-3 px-4 text-left">
            <Ikon src="/assets/info.svg" ukuran={28} />
            <span className="flex-1 font-medium">Tentang INKARIER</span>
            <span aria-hidden className="text-muted">›</span>
          </button>
        </div>
      </section>

      <Tombol varian="ghost" className="text-muted" onClick={() => setKonfirm(true)}>
        Hapus semua progres di perangkat ini
      </Tombol>

      <Modal buka={konfirm} onTutup={() => setKonfirm(false)}>
        <h2 className="font-display text-[22px] font-bold">Hapus semua progres?</h2>
        <p className="mb-5 mt-1 text-muted">XP, streak, koin, dan riwayat simulasi di perangkat ini akan kembali ke awal.</p>
        <div className="flex flex-col gap-2">
          <Tombol
            besar
            penuh
            onClick={() => {
              s.reset()
              nav('/', { replace: true })
            }}
          >
            Ya, hapus progres
          </Tombol>
          <Tombol besar penuh varian="ghost" onClick={() => setKonfirm(false)}>
            Batal
          </Tombol>
        </div>
      </Modal>
    </div>
  )
}

function Saklar({ nyala }: { nyala: boolean }) {
  return (
    <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150 ${nyala ? 'bg-primary' : 'bg-garis-kuat'}`} aria-hidden>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface transition-[left] duration-150 ${nyala ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
  )
}
