import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LandingLayout } from '../components/landing/LandingLayout'
import { TrackCarousel } from '../components/landing/TrackCarousel'
import { HowItWorksStage } from '../components/landing/HowItWorksStage'
import { RadarExplorer } from '../components/landing/RadarExplorer'
import { useAuth } from '../auth/AuthProvider'
import { sfx } from '../lib/efek'

const FITUR_HERO = [
  { ikon: '/assets/kamera.svg', nama: 'Simulasi Wawancara', sub: 'Target bebas, suara atau teks' },
  { ikon: '/assets/materi.svg', nama: 'Learning Path Personal', sub: 'Modul latihan AI dari hasil evaluasimu' },
  { ikon: '/assets/rapor.svg', nama: 'Laporan Berbasis Bukti', sub: 'Evaluasi AI & kutipan transkrip' },
  { ikon: '/assets/streak.svg', nama: 'Progres Nyata', sub: 'Riwayat sesi & streak pribadi' },
] as const

const MEKANIK_LATIHAN = [
  {
    ikon: '/assets/kamera.svg',
    judul: 'Target pekerjaan bebas',
    isi: 'Masukkan posisi apa saja, nama perusahaan, dan deskripsi pekerjaan opsional tanpa dibatasi katalog tetap.',
  },
  {
    ikon: '/assets/materi.svg',
    judul: 'Learning Path personal berbasis AI',
    isi: 'Setelah menyelesaikan wawancara, AI menyusun modul dan soal latihan terarah berdasarkan kelemahan aktual jawabanmu.',
  },
  {
    ikon: '/assets/streak.svg',
    judul: 'Streak pribadi tanpa peringkat',
    isi: 'Catat hari aktif latihanmu secara pribadi. Tidak ada papan peringkat, XP, koin, atau hukuman saat terputus.',
  },
] as const

export default function Sambut() {
  const nav = useNavigate()
  const { status } = useAuth()
  const sudah = status === 'masuk'
  const [modeRapor, setModeRapor] = useState<'lengkap' | 'kurang'>('lengkap')

  return (
    <LandingLayout>
      {/* HERO: Clean Editorial + Playful Brutalism (tanpa stat-strip atau widget palsu) */}
      <section className="border-b-2 border-primary bg-background">
        <div className="mx-auto grid max-w-[1120px] items-center gap-10 px-5 py-12 md:grid-cols-[1.15fr_0.95fr] md:py-16">
          <div>
            <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-accent-dark">
              Untuk lulusan baru, siswa SMK/SMA &amp; pencari kerja pertama
            </p>
            <h1 className="mt-3 font-display text-[36px] font-bold leading-[1.08] tracking-tight sm:text-[50px]">
              Latihan wawancara kerja, selangkah demi selangkah, dengan umpan balik yang bisa kamu periksa.
            </h1>
            <p className="mt-5 max-w-[54ch] text-[16px] text-muted sm:text-[18px]">
              Belum punya pengalaman kerja formal? Pengalaman organisasi, kepanitiaan, dan proyek sekolah tetap dapat disusun menjadi jawaban STAR yang jelas.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  sfx.klik()
                  nav(sudah ? '/latihan' : '/mulai')
                }}
                className="nb-btn nb-btn-primary min-h-[52px] px-6 text-[15px]"
              >
                {sudah ? 'Mulai latihan' : 'Mulai latihan'}
              </button>
              <Link
                to="/fitur"
                onClick={() => sfx.klik()}
                className="nb-btn nb-btn-accent min-h-[52px] px-6 text-[15px]"
              >
                Pelajari cara kerja
              </Link>
            </div>
          </div>

          {/* 4 Pilar Platform INKARIER */}
          <div className="nb-card-secondary p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-3">
              {FITUR_HERO.map((t) => (
                <Link
                  key={t.nama}
                  to="/fitur"
                  onClick={() => sfx.klik()}
                  className="nb-card flex flex-col items-start gap-2.5 bg-surface p-4 transition-transform hover:-translate-y-0.5"
                >
                  <img src={t.ikon} alt={t.nama} className="h-12 w-12 object-contain" draggable={false} />
                  <div>
                    <p className="font-display text-[16px] font-bold leading-tight text-teks">{t.nama}</p>
                    <p className="mt-1 text-[12px] text-muted">{t.sub}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CONTOH SKENARIO LINTAS POSISI */}
      <section className="mx-auto max-w-[1120px] px-5 pt-14">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h2 className="font-display text-[28px] font-bold sm:text-[34px]">
            Latihan untuk posisi apa pun
          </h2>
          <p className="max-w-[44ch] text-[14px] text-muted">
            Contoh di bawah hanya ilustrasi. Kamu bebas mengetik target pekerjaan sendiri saat memulai sesi wawancara.
          </p>
        </div>

        <TrackCarousel />
      </section>

      {/* STEPPER 1-2-3-4 CARA KERJA */}
      <section className="mx-auto max-w-[1120px] px-5 pt-16">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h2 className="font-display text-[28px] font-bold sm:text-[34px]">
            Empat langkah dalam satu sesi
          </h2>
          <p className="max-w-[42ch] text-[14px] text-muted">
            Tekan angka 1 sampai 4 untuk melihat urutan materi, simulasi Rina, hingga rapor bukti STAR.
          </p>
        </div>

        <HowItWorksStage />
      </section>

      {/* PRINSIP PROGRES NYATA */}
      <section className="mx-auto max-w-[1120px] px-5 pt-16">
        <div className="nb-card-lg grid overflow-hidden bg-surface md:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col justify-between border-b-2 border-primary bg-secondary p-6 md:border-r-2 md:border-b-0 sm:p-8">
            <div>
              <h2 className="font-display text-[28px] font-bold leading-tight sm:text-[32px]">
                Progres interview dan belajar yang terpisah
              </h2>
              <p className="mt-3 text-[15px] text-muted">
                Semua angka berasal dari aktivitas nyata akunmu di server backend — tanpa skor palsu, XP, atau data buatan.
              </p>
            </div>
            <div className="mt-6">
              <Link to="/fitur" onClick={() => sfx.klik()} className="nb-btn nb-btn-secondary">
                Lihat detail fitur
              </Link>
            </div>
          </div>

          <div className="divide-y-2 divide-garis">
            {MEKANIK_LATIHAN.map((m) => (
              <div key={m.judul} className="flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-primary bg-accent-soft">
                  <img src={m.ikon} alt="" className="h-6 w-6 object-contain" draggable={false} />
                </div>
                <div>
                  <h3 className="font-display text-[18px] font-bold text-teks">{m.judul}</h3>
                  <p className="mt-1 text-[14px] text-muted">{m.isi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PETA DIMENSI EVALUASI STAR */}
      <section className="mx-auto max-w-[1120px] px-5 pt-16">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h2 className="font-display text-[28px] font-bold sm:text-[34px]">
            Dimensi evaluasi jawaban STAR
          </h2>
          <p className="max-w-[44ch] text-[14px] text-muted">
            Klik pin S, T, A, atau R untuk melihat unsur bukti yang diperiksa dari transkrip jawabanmu.
          </p>
        </div>

        <RadarExplorer />
      </section>

      {/* RAPOR BERBASIS BUKTI (STAR) */}
      <section className="mx-auto max-w-[1120px] px-5 pt-16">
        <div className="nb-card-lg bg-surface p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-primary pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-[26px] font-bold sm:text-[32px]">
                Rapor berbasis bukti transkrip
              </h2>
              <p className="mt-1 text-[14px] text-muted">
                Bandingkan contoh jawaban yang memuat unsur STAR lengkap dengan jawaban yang masih perlu diperjelas.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx.klik()
                  setModeRapor('lengkap')
                }}
                className={`nb-btn px-4 py-2 text-[13px] ${
                  modeRapor === 'lengkap' ? 'nb-btn-primary' : 'nb-btn-secondary'
                }`}
              >
                Bukti ditemukan
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.klik()
                  setModeRapor('kurang')
                }}
                className={`nb-btn px-4 py-2 text-[13px] ${
                  modeRapor === 'kurang' ? 'nb-btn-accent' : 'nb-btn-secondary'
                }`}
              >
                Perlu diperjelas
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-[1.15fr_1fr]">
            <div className="nb-card-secondary p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase text-muted">Transkrip jawaban</span>
                <span className="font-mono text-[11px] text-muted">Sumber: Suara / Teks</span>
              </div>

              {modeRapor === 'lengkap' ? (
                <p className="text-[15px] leading-relaxed text-teks">
                  <mark className="rounded bg-accent-soft px-1 py-0.5 underline decoration-accent decoration-2">
                    Saat menjadi panitia pentas seni sekolah, jumlah pendaftar awal hanya 12 tim
                  </mark>{' '}
                  <span className="font-mono text-[11px] font-bold text-accent-dark">[Situation]</span>.{' '}
                  <mark className="rounded bg-accent-soft px-1 py-0.5 underline decoration-accent decoration-2">
                    Saya bertugas mengelola publikasi agar target 25 tim tercapai dalam 2 minggu
                  </mark>{' '}
                  <span className="font-mono text-[11px] font-bold text-accent-dark">[Task]</span>.{' '}
                  <mark className="rounded bg-accent-soft px-1 py-0.5 underline decoration-accent decoration-2">
                    Saya membuat jadwal konten harian dan menghubungi perwakilan OSIS tiap kelas
                  </mark>{' '}
                  <span className="font-mono text-[11px] font-bold text-accent-dark">[Action]</span>.{' '}
                  <mark className="rounded bg-accent-soft px-1 py-0.5 underline decoration-accent decoration-2">
                    Hasilnya, 28 tim mendaftar sebelum batas waktu berakhir
                  </mark>{' '}
                  <span className="font-mono text-[11px] font-bold text-accent-dark">[Result]</span>.
                </p>
              ) : (
                <p className="text-[15px] leading-relaxed text-teks">
                  “Saya pernah ikut panitia acara sekolah tahun lalu. Waktu itu lumayan sibuk karena banyak yang harus disiapkan bersama teman-teman, tapi akhirnya acaranya berjalan lancar dan semua senang.”
                </p>
              )}
            </div>

            <div className="flex flex-col justify-between gap-4">
              {modeRapor === 'lengkap' ? (
                <div className="nb-card bg-sukses-bg p-5">
                  <p className="font-mono text-[11px] font-bold uppercase text-sukses">Bukti ditemukan</p>
                  <h3 className="mt-2 font-display text-[20px] font-bold text-teks">
                    Keempat unsur STAR tercatat pada transkrip
                  </h3>
                  <p className="mt-2 text-[14px] text-teks/90">
                    Kamu menjelaskan peran pribadi pada kalimat kedua dan menyertakan angka hasil akhir (12 menjadi 28 tim).
                  </p>
                </div>
              ) : (
                <div className="nb-card-accent p-5">
                  <p className="font-mono text-[11px] font-bold uppercase text-peringatan">
                    Belum cukup bukti untuk menilai
                  </p>
                  <h3 className="mt-2 font-display text-[20px] font-bold text-teks">
                    Tindakan pribadi &amp; hasil belum disebutkan
                  </h3>
                  <p className="mt-2 text-[14px] text-teks/90">
                    Tambahkan 1 kalimat tentang tugas spesifik yang kamu kerjakan sendiri dan ukuran keberhasilannya.
                  </p>
                </div>
              )}

              <Link to="/panduan-star" onClick={() => sfx.klik()} className="nb-btn nb-btn-primary w-full">
                Buka panduan metode STAR
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA PENUTUP */}
      <section className="mx-auto max-w-[1120px] px-5 pt-16">
        <div className="nb-card-primary flex flex-col items-start justify-between gap-6 p-6 sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-[28px] font-bold text-background sm:text-[34px]">
              Siap mencoba satu sesi latihan?
            </h2>
            <p className="mt-2 max-w-[52ch] text-[15px] text-background/80">
              Masukkan target pekerjaanmu, jawab pertanyaan bersama Rina, dan periksa umpan balik berbasis bukti langsung dari browser.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.klik()
                nav(sudah ? '/latihan' : '/mulai')
              }}
              className="nb-btn nb-btn-accent min-h-[52px] px-6 text-[15px]"
            >
              {sudah ? 'Mulai latihan' : 'Mulai latihan'}
            </button>
            <Link
              to="/tentang"
              onClick={() => sfx.klik()}
              className="nb-btn nb-btn-secondary min-h-[52px] px-5 text-[15px]"
            >
              Tentang &amp; FAQ
            </Link>
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}
