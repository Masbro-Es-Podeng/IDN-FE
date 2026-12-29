import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { IconArrowRight, IconChevronDown } from '../../components/ui/Icons'
import { sfx } from '../../lib/efek'

const PRINSIP = [
  {
    nomor: '01',
    judul: 'Tenang & Tidak Menghakimi',
    isi: 'Kekurangan bukti pada jawaban ditampilkan sebagai peluang perbaikan yang konkret, bukan angka nol atau penilaian yang merendahkan.',
  },
  {
    nomor: '02',
    judul: 'Evaluasi Bisa Diperiksa',
    isi: 'Sistem memisahkan dengan tegas antara kutipan transkrip jawabanmu dengan saran perbaikan agar kamu tahu persis dasar evaluasinya.',
  },
  {
    nomor: '03',
    judul: 'Inklusif & Aksesibel',
    isi: 'Kontras warna memenuhi WCAG 2.2 AA, target sentuh minimal 44×44 px, navigasi keyboard lengkap, dan mode teks selalu tersedia.',
  },
  {
    nomor: '04',
    judul: 'Privasi & Kendali Data',
    isi: 'Rekaman suara dan video mentah tidak disimpan di server. Kamu dapat mengekspor data akun, menghapus sesi, atau menghapus akun kapan saja.',
  },
]

const FAQ = [
  {
    tanya: 'Apakah saya harus punya pengalaman kerja formal untuk memakai InCarrier?',
    jawab: 'Tidak. Materi dan simulasi dirancang untuk lulusan baru, mahasiswa, maupun pencari kerja berpengalaman. Pengalaman organisasi, kepanitiaan, magang singkat, atau proyek dapat digunakan.',
  },
  {
    tanya: 'Bagaimana jika perangkat saya tidak punya mikrofon atau sedang di tempat ramai?',
    jawab: 'Pada simulasi wawancara bersama Rina, kamu selalu dapat memilih mode ketik teks sebagai alternatif langsung dari rekam suara.',
  },
  {
    tanya: 'Apakah penilaian wawancara langsung menentukan kelulusan kerja?',
    jawab: 'Tidak. Laporan InCarrier adalah panduan latihan berbasis bukti struktur STAR untuk membantumu berlatih, bukan penilaian psikotes klinis atau jaminan rekrutmen.',
  },
]

export default function TentangPage() {
  const [bukaFaq, setBukaFaq] = useState<number | null>(0)

  return (
    <LandingLayout>
      <section>
        <div className="mx-auto max-w-[1200px] px-4 pt-10 md:px-6 md:pt-14 xl:px-8">
          <p className="type-caption font-semibold text-brand">Tentang InCarrier</p>
          <h1 className="type-display mt-2 max-w-[20ch] text-text">
            Ruang latihan wawancara yang jujur, aman, dan membumi.
          </h1>
          <p className="type-body mt-4 max-w-[58ch] text-text-muted">
            InCarrier dibangun agar pencari kerja bisa berlatih menyusun bukti pengalaman tanpa rasa terintimidasi dan dengan umpan balik yang dapat ditelusuri.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-6 xl:px-8">
        <div className="space-y-5">
          <div>
            <h2 className="type-headline text-text">Empat Prinsip Desain Kami</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {PRINSIP.map((p) => (
              <div
                key={p.nomor}
                data-muncul=""
                className="card space-y-2 p-6"
              >
                <span className="font-mono text-[0.8125rem] font-semibold text-brand">{p.nomor}</span>
                <h3 className="type-h3 text-text">{p.judul}</h3>
                <p className="type-body text-[0.9375rem] text-text-muted">{p.isi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-6 xl:px-8">
        <div className="card space-y-6 p-6 md:p-8">
          <h2 className="type-h2 text-text">Pertanyaan Umum (FAQ)</h2>
          <div className="divide-y divide-border">
            {FAQ.map((f, i) => {
              const terbuka = bukaFaq === i
              return (
                <div key={f.tanya}>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.klik()
                      setBukaFaq(terbuka ? null : i)
                    }}
                    aria-expanded={terbuka}
                    className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[1rem] font-semibold text-text hover:text-brand"
                  >
                    <span>{f.tanya}</span>
                    <IconChevronDown
                      size={20}
                      className={`shrink-0 text-text-muted transition-transform duration-[var(--motion-base)] ${
                        terbuka ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    inert={!terbuka}
                    aria-hidden={!terbuka}
                    className={`grid transition-[grid-template-rows,opacity] duration-[var(--motion-slow)] ease-[var(--ease-enter)] ${
                      terbuka ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="type-body pb-4 text-text-muted">{f.jawab}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="type-body text-text-muted">Siap mencoba satu sesi latihan pertamamu?</span>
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
