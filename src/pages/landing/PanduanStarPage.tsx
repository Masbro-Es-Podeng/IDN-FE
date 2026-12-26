import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { IconArrowRight } from '../../components/ui/Icons'
import { StatusBanner } from '../../components/ui/StatusBlock'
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
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 md:py-16 xl:px-8">
          <p className="type-caption font-semibold text-brand">Panduan Metode STAR</p>
          <h1 className="type-h1 mt-2 max-w-[22ch] text-text">
            Susun pengalaman non-formal menjadi jawaban terstruktur.
          </h1>
          <p className="type-body mt-4 max-w-[58ch] text-text-muted">
            Pewawancara mencari bukti tindakan dan hasil nyata melalui struktur Situation, Task, Action, dan Result.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-6 xl:px-8">
        <div className="card space-y-6 p-6 md:p-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="tablist" aria-label="Unsur STAR">
            {STAR_ITEMS.map((s, i) => {
              const aktif = i === idx
              return (
                <button
                  key={s.huruf}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => {
                    sfx.klik()
                    setIdx(i)
                  }}
                  className={`flex min-h-[64px] flex-col items-center justify-center rounded-[12px] border px-3 py-3 transition-colors ${
                    aktif
                      ? 'border-brand bg-brand text-text-inverse'
                      : 'border-border-control bg-surface text-text hover:bg-surface-sunken'
                  }`}
                >
                  <span className="font-display text-[1.5rem] font-extrabold leading-none">{s.huruf}</span>
                  <span className="mt-1 text-[0.8125rem] font-semibold">{s.nama}</span>
                </button>
              )
            })}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[12px] border border-border bg-surface-sunken p-5 space-y-3">
              <p className="type-caption font-semibold text-brand">
                Unsur {item.huruf} · {item.nama}
              </p>
              <h2 className="type-h2 text-text">{item.arti}</h2>
              <p className="type-body text-text-muted">
                <strong className="text-text">Tips praktis:</strong> {item.tips}
              </p>
            </div>

            <div className="space-y-4">
              <StatusBanner tone="warning" title="Contoh · Belum ada bukti spesifik">
                “{item.contohLemah}”
              </StatusBanner>
              <StatusBanner tone="success" title={`Contoh · Dengan bukti ${item.nama}`}>
                “{item.contohKuat}”
              </StatusBanner>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            <p className="type-body text-text-muted">Uji jawaban STAR milikmu bersama Rina.</p>
            <Link to="/login" onClick={() => sfx.klik()} className="btn btn-primary btn-lg">
              Mulai latihan
              <IconArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}
