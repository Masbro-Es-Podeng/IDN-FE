import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { sfx } from '../../lib/efek'

const STAR_ITEMS = [
  {
    huruf: 'S',
    nama: 'Situation',
    arti: 'Konteks singkat: kapan, di mana, dan tantangan apa yang terjadi.',
    contohLemah: 'Waktu itu saya ikut organisasi di sekolah.',
    contohKuat: 'Saat menjadi panitia pentas seni sekolah, pendaftar awal baru 12 tim padahal targetnya 25 tim.',
    tips: 'Cukup 1–2 kalimat agar pewawancara langsung paham situasinya.',
  },
  {
    huruf: 'T',
    nama: 'Task',
    arti: 'Tanggung jawab spesifik yang menjadi bagianmu.',
    contohLemah: 'Kami semua bareng-bareng ngurus acara.',
    contohKuat: 'Saya bertanggung jawab mengelola publikasi media sosial dan koordinasi ke tiap kelas.',
    tips: 'Gunakan kata "Saya" untuk peranmu sendiri, bukan hanya "Kami".',
  },
  {
    huruf: 'A',
    nama: 'Action',
    arti: 'Langkah nyata yang kamu lakukan untuk menyelesaikan tugas.',
    contohLemah: 'Saya kerja keras supaya ramai.',
    contohKuat: 'Saya menyusun kalender konten harian, membuat poster ringkas, dan menghubungi ketua kelas.',
    tips: 'Jelaskan 2–3 tindakan konkret dengan kata kerja aktif.',
  },
  {
    huruf: 'R',
    nama: 'Result',
    arti: 'Hasil akhir yang terukur atau pembelajaran nyata yang diperoleh.',
    contohLemah: 'Akhirnya acaranya berjalan lancar.',
    contohKuat: 'Total 28 tim mendaftar sebelum batas waktu berakhir, melampaui target awal 25 tim.',
    tips: 'Sertakan angka, waktu, atau dampak nyata bila memungkinkan.',
  },
] as const

export default function PanduanStarPage() {
  const [idx, setIdx] = useState(0)
  const item = STAR_ITEMS[idx]

  return (
    <LandingLayout>
      <section className="border-b-2 border-primary bg-background">
        <div className="mx-auto max-w-[1120px] px-5 py-12 sm:py-16">
          <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-accent-dark">
            Panduan Metode STAR
          </p>
          <h1 className="mt-3 max-w-[18ch] font-display text-[34px] font-bold leading-[1.08] sm:text-[48px]">
            Susun Pengalaman Non-Formal Menjadi Jawaban Terstruktur.
          </h1>
          <p className="mt-4 max-w-[58ch] text-[16px] text-muted sm:text-[18px]">
            Pewawancara mencari bukti tindakan dan hasil nyata melalui struktur Situation, Task, Action, dan Result.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pt-12">
        <div className="nb-card-lg bg-surface p-6 sm:p-8">
          <div className="grid grid-cols-4 gap-3">
            {STAR_ITEMS.map((s, i) => {
              const aktif = i === idx
              return (
                <button
                  key={s.huruf}
                  type="button"
                  onClick={() => {
                    sfx.klik()
                    setIdx(i)
                  }}
                  className={`nb-btn flex-col py-4 ${aktif ? 'nb-btn-accent' : 'nb-btn-secondary'}`}
                >
                  <span className="font-display text-[26px] font-bold leading-none">{s.huruf}</span>
                  <span className="font-mono text-[11px]">{s.nama}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="nb-card-secondary p-5">
              <p className="font-mono text-[12px] font-bold uppercase text-accent-dark">
                Unsur {item.huruf} • {item.nama}
              </p>
              <h2 className="mt-2 font-display text-[26px] font-bold">{item.arti}</h2>
              <p className="mt-3 text-[14px] text-muted">
                <strong className="text-teks">Tips Praktis:</strong> {item.tips}
              </p>
            </div>

            <div className="space-y-4">
              <div className="nb-card bg-netral-bg p-4">
                <span className="font-mono text-[11px] font-bold uppercase text-netral">Belum Ada Bukti</span>
                <p className="mt-1 text-[15px] text-teks">“{item.contohLemah}”</p>
              </div>
              <div className="nb-card-accent p-4">
                <span className="font-mono text-[11px] font-bold uppercase text-accent-dark">
                  Dengan Bukti {item.nama}
                </span>
                <p className="mt-1 text-[15px] font-semibold text-teks">“{item.contohKuat}”</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-garis pt-5">
            <p className="text-[14px] text-muted">Uji jawaban STAR milikmu bersama Rina.</p>
            <Link to="/mulai" onClick={() => sfx.klik()} className="nb-btn nb-btn-primary">
              Mulai latihan
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}
