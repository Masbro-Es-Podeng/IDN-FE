import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { sfx } from '../../lib/efek'

const PRINSIP = [
  {
    nomor: '01',
    judul: 'No Shame, Calm & Safe',
    isi: 'Tidak ada warna merah yang menghakimi untuk skor latihan. Kekurangan bukti pada jawaban ditampilkan secara netral beserta langkah perbaikan.',
  },
  {
    nomor: '02',
    judul: 'Explainable UI',
    isi: 'Sistem memisahkan dengan tegas antara kutipan transkrip jawabanmu dengan saran perbaikan agar kamu tahu persis dasar evaluasinya.',
  },
  {
    nomor: '03',
    judul: 'Inclusive & Low-Friction',
    isi: 'Kontras warna tinggi (WCAG 2.2 AA), target sentuh minimal 44x44px, serta dukungan mode teks jika mikrofon tidak tersedia.',
  },
  {
    nomor: '04',
    judul: 'Privasi & Kendali Data',
    isi: 'Rekaman suara mentah tidak disimpan di server. Kamu dapat mengekspor data akun, menghapus sesi latihan, atau menghapus akun kapan saja.',
  },
]

const FAQ = [
  {
    tanya: 'Apakah saya harus punya pengalaman kerja formal untuk memakai INKARIER?',
    jawab: 'Tidak. Materi dan simulasi dirancang untuk siswa SMA/SMK, mahasiswa, dan pencari kerja pertama yang mengandalkan pengalaman organisasi, kepanitiaan, magang singkat, atau proyek sekolah.',
  },
  {
    tanya: 'Bagaimana jika perangkat saya tidak punya mikrofon atau sedang di tempat ramai?',
    jawab: 'Pada simulasi wawancara Rina, kamu selalu dapat memilih mode ketik teks sebagai alternatif langsung dari rekam suara.',
  },
  {
    tanya: 'Apakah penilaian wawancara langsung menentukan kelulusan kerja?',
    jawab: 'Tidak. Rapor INKARIER adalah panduan latihan berbasis bukti struktur STAR untuk membantumu berlatih, bukan penilaian psikotes klinis atau jaminan rekrutmen.',
  },
]

export default function TentangPage() {
  const [bukaFaq, setBukaFaq] = useState<number | null>(0)

  return (
    <LandingLayout>
      <section className="border-b-2 border-primary bg-background">
        <div className="mx-auto max-w-[1120px] px-5 py-12 sm:py-16">
          <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-accent-dark">
            Tentang INKARIER
          </p>
          <h1 className="mt-3 max-w-[18ch] font-display text-[34px] font-bold leading-[1.08] sm:text-[48px]">
            Ruang Bimbingan yang Jujur, Aman, dan Membumi.
          </h1>
          <p className="mt-4 max-w-[58ch] text-[16px] text-muted sm:text-[18px]">
            INKARIER (Jejak Karier) dibangun agar pencari kerja pertama bisa berlatih menyusun bukti pengalaman tanpa rasa terintimidasi.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pt-12">
        <div className="nb-card overflow-hidden bg-surface">
          <div className="border-b-2 border-primary bg-secondary p-6">
            <h2 className="font-display text-[26px] font-bold sm:text-[30px]">4 Prinsip Desain Kami</h2>
          </div>
          <div className="divide-y-2 divide-garis sm:grid sm:grid-cols-2 sm:divide-y-0">
            {PRINSIP.map((p, idx) => (
              <div
                key={p.nomor}
                className={`p-6 ${idx < 2 ? 'sm:border-b-2 sm:border-garis' : ''} ${
                  idx % 2 === 0 ? 'sm:border-r-2 sm:border-garis' : ''
                }`}
              >
                <span className="font-mono text-[12px] font-bold text-accent-dark">{p.nomor}</span>
                <h3 className="mt-1 font-display text-[22px] font-bold">{p.judul}</h3>
                <p className="mt-2 text-[15px] text-muted">{p.isi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pt-14">
        <div className="nb-card-lg bg-surface p-6 sm:p-8">
          <h2 className="font-display text-[26px] font-bold sm:text-[32px]">Pertanyaan Umum (FAQ)</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((f, i) => {
              const terbuka = bukaFaq === i
              return (
                <div key={f.tanya} className="nb-card-secondary overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.klik()
                      setBukaFaq(terbuka ? null : i)
                    }}
                    aria-expanded={terbuka}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left font-display text-[17px] font-bold"
                  >
                    <span>{f.tanya}</span>
                    <span className="nb-pill shrink-0 bg-surface font-mono">{terbuka ? '−' : '+'}</span>
                  </button>
                  {terbuka && (
                    <div className="border-t-2 border-primary bg-surface p-4 text-[15px] text-muted">
                      {f.jawab}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-garis pt-5">
            <span className="text-[14px] text-muted">Siap mencoba latihan 5 menit pertamamu?</span>
            <Link to="/mulai" onClick={() => sfx.klik()} className="nb-btn nb-btn-accent">
              Mulai latihan
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}
