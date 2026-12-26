import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LandingLayout } from '../components/landing/LandingLayout'
import { RinaStage, ScenePlaceholder } from '../components/rina/Rina'
import { Status } from '../components/ui'
import {
  IconArrowRight,
  IconBookOpen,
  IconFileText,
  IconMessageSquare,
  IconShield,
  IconTarget,
} from '../components/ui/Icons'
import { StatusBanner } from '../components/ui/StatusBlock'
import { useAuth } from '../auth/AuthProvider'
import { sfx } from '../lib/efek'

const TIGA_LANGKAH = [
  {
    nomor: '01',
    Icon: IconTarget,
    judul: 'Tentukan target pekerjaanmu',
    isi: 'Masukkan posisi apa saja, perusahaan, deskripsi lowongan, dan bahasa wawancara tanpa dibatasi katalog profesi tetap.',
  },
  {
    nomor: '02',
    Icon: IconMessageSquare,
    judul: 'Berlatih bersama Rina',
    isi: 'Jawab pertanyaan adaptif satu per satu lewat teks atau suara browser. Periksa transkrip jawaban sebelum dikirim untuk dinilai.',
  },
  {
    nomor: '03',
    Icon: IconFileText,
    judul: 'Periksa laporan & Learning Path',
    isi: 'Setiap umpan balik menautkan kutipan langsung dari jawabanmu, lalu menyusun modul latihan personal berdasarkan bukti yang kurang.',
  },
] as const

export default function Sambut() {
  const nav = useNavigate()
  const { status } = useAuth()
  const sudah = status === 'masuk'
  const [modeRapor, setModeRapor] = useState<'lengkap' | 'kurang'>('lengkap')

  return (
    <LandingLayout>
      {/* P01 Welcome Hero: Desktop 5/7 above fold, Tablet scene top + centered text, Mobile text + S-01 + primary CTA */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 py-10 md:px-6 md:py-14 xl:min-h-[620px] xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-12 xl:px-8 xl:py-16">
          <div className="order-2 space-y-5 text-left md:text-center xl:order-1 xl:text-left">
            <p className="type-caption font-semibold text-brand">
              Latihan wawancara kerja bersama Rina (AI Interviewer)
            </p>
            <h1 className="type-display text-text">
              Latihan wawancara dengan umpan balik yang bisa kamu periksa.
            </h1>
            <p className="type-body max-w-[54ch] text-text-muted md:mx-auto xl:mx-0">
              Cocok untuk fresh graduate maupun pencari kerja berpengalaman. Pengalaman organisasi, proyek, dan magang dapat disusun menjadi jawaban STAR yang terukur.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row md:justify-center xl:justify-start">
              <button
                type="button"
                onClick={() => {
                  sfx.klik()
                  nav(sudah ? '/latihan' : '/login')
                }}
                className="btn btn-primary btn-lg w-full sm:w-auto"
              >
                <span>Mulai latihan</span>
                <IconArrowRight size={18} />
              </button>
              <Link
                to={sudah ? '/beranda' : '/fitur'}
                onClick={() => sfx.klik()}
                className="btn btn-secondary btn-lg w-full sm:w-auto"
              >
                {sudah ? 'Buka beranda' : 'Lihat cara kerja'}
              </Link>
            </div>
          </div>

          <div className="order-1 xl:order-2">
            <ScenePlaceholder
              id="S-01"
              note="Adegan Hero Rina di meja latihan (4:3 desktop, 4:5 mobile)"
              className="mx-auto max-h-[46dvh] md:max-h-[460px] xl:max-h-none"
            />
          </div>
        </div>
      </section>

      {/* P02 Section 1: Three Concrete Steps (light background) */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-6 xl:px-8 xl:py-24">
        <div className="max-w-[64ch] space-y-2">
          <p className="type-caption font-semibold text-brand">Alur latihan nyata</p>
          <h2 className="type-h1 text-text">Tiga langkah dari target ke perbaikan</h2>
          <p className="type-body text-text-muted">
            Tidak ada skor instan dari tebakan. Setiap tahap terhubung ke data latihanmu sendiri di server.
          </p>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {TIGA_LANGKAH.map((langkah) => {
            const Icon = langkah.Icon
            return (
              <li key={langkah.nomor} className="card flex flex-col gap-4 p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-brand-subtle text-brand">
                    <Icon size={22} />
                  </span>
                  <span className="font-mono text-[0.8125rem] font-semibold text-text-muted">
                    {langkah.nomor}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="type-h3 text-text">{langkah.judul}</h3>
                  <p className="type-body text-[0.9375rem] text-text-muted">{langkah.isi}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* P02 Section 2: Dark surface.inverse showcase — Interview Stage Example */}
      <section className="surface-inverse bg-surface-inverse py-16 text-text-inverse xl:py-24">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 md:px-6 xl:grid-cols-2 xl:gap-12 xl:px-8">
          <div className="space-y-4">
            <span className="inline-flex rounded-[8px] bg-white/10 px-3 py-1 text-[0.8125rem] font-semibold text-accent">
              Contoh ruang wawancara
            </span>
            <h2 className="type-h1 text-text-inverse">
              Ruang latihan yang tenang, jujur, dan bisa diedit sebelum dinilai.
            </h2>
            <p className="type-body max-w-[54ch] text-text-inverse-muted">
              Rina mengajukan satu pertanyaan pada satu waktu sesuai target posisimu. Kamu bebas mengetik atau memakai suara browser, lalu memeriksa ulang transkrip sebelum mengirim.
            </p>
            <div className="pt-2">
              <Link
                to="/fitur"
                onClick={() => sfx.klik()}
                className="btn btn-inverse-secondary btn-lg"
              >
                Pelajari alur ruang wawancara
                <IconArrowRight size={18} />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <RinaStage
              state="speaking"
              variant="stage"
              statusText="Rina menyampaikan pertanyaan"
              caption="Contoh tampilan stage"
              className="min-h-[240px]"
            />
            <div className="flex flex-col justify-between gap-4 rounded-[16px] border border-white/15 bg-white/[0.06] p-5">
              <div className="space-y-2">
                <p className="type-caption font-semibold text-accent">Contoh · Pertanyaan 1 dari 5</p>
                <p className="type-question text-text-inverse">
                  Ceritakan satu tantangan saat kamu mengerjakan proyek atau kegiatan organisasi, dan langkah apa yang kamu ambil sendiri?
                </p>
              </div>
              <div className="rounded-[12px] border border-white/15 bg-black/25 p-3 text-[0.8125rem] text-text-inverse-muted">
                Ketik jawabanmu dengan alur Situation, Task, Action, dan Result…
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* P02 Section 3: Report Evidence Example (explicitly labeled "Contoh") */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-6 xl:px-8 xl:py-24">
        <div className="card p-6 md:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 md:flex-row md:items-end">
            <div className="space-y-1.5">
              <Status jenis="info">Contoh laporan</Status>
              <h2 className="type-h2 text-text">
                Evaluasi berbasis bukti transkrip, bukan skor tebakan
              </h2>
              <p className="type-body max-w-[60ch] text-text-muted">
                Bandingkan bagaimana laporan merespons jawaban dengan bukti STAR lengkap versus jawaban yang belum mencukupi.
              </p>
            </div>

            <div className="inline-flex gap-1 rounded-[12px] bg-surface-sunken p-1 self-start md:self-auto">
              <button
                type="button"
                aria-pressed={modeRapor === 'lengkap'}
                onClick={() => {
                  sfx.klik()
                  setModeRapor('lengkap')
                }}
                className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.875rem] font-semibold transition-colors ${
                  modeRapor === 'lengkap'
                    ? 'bg-surface text-text shadow-[var(--shadow-raised)]'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                Bukti ditemukan
              </button>
              <button
                type="button"
                aria-pressed={modeRapor === 'kurang'}
                onClick={() => {
                  sfx.klik()
                  setModeRapor('kurang')
                }}
                className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.875rem] font-semibold transition-colors ${
                  modeRapor === 'kurang'
                    ? 'bg-surface text-text shadow-[var(--shadow-raised)]'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                Bukti kurang
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="rounded-[12px] border border-border bg-surface-sunken p-5">
              <p className="type-caption mb-2 font-semibold text-text-muted">
                Contoh transkrip jawaban
              </p>
              {modeRapor === 'lengkap' ? (
                <p className="type-body text-text">
                  “Saat menjadi panitia pentas seni sekolah, jumlah pendaftar awal hanya 12 tim{' '}
                  <strong className="text-brand">[Situation]</strong>. Saya bertugas mengelola publikasi agar target 25 tim tercapai dalam 2 minggu{' '}
                  <strong className="text-brand">[Task]</strong>. Saya membuat jadwal konten harian dan menghubungi perwakilan tiap kelas{' '}
                  <strong className="text-brand">[Action]</strong>. Hasilnya, 28 tim mendaftar sebelum batas waktu berakhir{' '}
                  <strong className="text-brand">[Result]</strong>.”
                </p>
              ) : (
                <p className="type-body text-text">
                  “Saya pernah ikut panitia acara sekolah tahun lalu. Waktu itu lumayan sibuk karena banyak yang harus disiapkan bersama teman-teman, tapi akhirnya acaranya berjalan lancar.”
                </p>
              )}
            </div>

            <div className="flex flex-col justify-between gap-4">
              {modeRapor === 'lengkap' ? (
                <StatusBanner tone="success" title="Contoh · Bukti STAR terverifikasi">
                  Keempat unsur STAR cocok dengan transkrip. Tindakan pribadi dan hasil terukur (12 menjadi 28 tim) tercatat jelas.
                </StatusBanner>
              ) : (
                <StatusBanner tone="warning" title="Contoh · Bukti belum cukup untuk menilai">
                  Tindakan pribadi dan dampak terukur belum disebutkan. INKARIER tidak memberi skor tebakan atau angka nol — cukup tambahkan peran spesifik dan hasilmu.
                </StatusBanner>
              )}

              <Link
                to="/panduan-star"
                onClick={() => sfx.klik()}
                className="btn btn-secondary self-start"
              >
                <IconBookOpen size={18} />
                Baca panduan metode STAR
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* P02 Section 4: Learning Path & Privacy */}
      <section className="border-t border-border bg-surface py-16 xl:py-24">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 md:px-6 xl:grid-cols-2 xl:gap-12 xl:px-8">
          <ScenePlaceholder
            id="S-05"
            note="Rina di awal jalur belajar personal (16:9 desktop, 1:1 mobile)"
          />

          <div className="space-y-6">
            <div className="space-y-2">
              <p className="type-caption font-semibold text-brand">Learning Path & Privasi</p>
              <h2 className="type-h1 text-text">
                Belajar tepat pada bagian yang perlu diperkuat
              </h2>
              <p className="type-body text-text-muted">
                Setelah kamu menyelesaikan wawancara dengan bukti evaluasi yang memadai, INKARIER menyusun 1–3 modul latihan personal yang fokus pada dimensi STAR terlemahmu — tanpa kurikulum statis yang mengulang hal yang sudah kamu kuasai.
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-[12px] border border-border bg-surface-sunken p-4">
              <IconShield size={20} className="mt-0.5 text-brand" />
              <div className="space-y-1">
                <p className="type-label text-text">Kendali penuh atas data latihanmu</p>
                <p className="type-caption text-text-muted">
                  Server hanya menyimpan teks transkrip yang sudah kamu periksa (bukan rekaman audio/video mentah). Kamu bisa mengunduh atau menghapus data kapan saja.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-[1200px] px-4 pt-16 md:px-6 xl:px-8 xl:pt-24">
        <div className="stage-surface surface-inverse flex flex-col items-center gap-5 px-6 py-12 text-center md:px-10 md:py-16">
          <h2 className="type-h1 max-w-[20ch] text-text-inverse">
            Siap mencoba satu sesi latihan bersama Rina?
          </h2>
          <p className="type-body max-w-[52ch] text-text-inverse-muted">
            Tentukan posisi yang kamu tuju, berlatih dengan tenang, dan periksa umpan balik berbasis bukti dari jawabanmu sendiri.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                sfx.klik()
                nav(sudah ? '/latihan' : '/login')
              }}
              className="btn btn-inverse-primary btn-lg"
            >
              <span>Mulai latihan</span>
              <IconArrowRight size={18} />
            </button>
            <Link
              to="/tentang"
              onClick={() => sfx.klik()}
              className="btn btn-inverse-secondary btn-lg"
            >
              Tentang & FAQ
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}
