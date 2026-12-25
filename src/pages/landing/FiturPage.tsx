import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { sfx } from '../../lib/efek'

const RINA_STATES = [
  {
    kode: 'HR_SPEAKING',
    judul: 'Rina Sedang Bertanya',
    badge: 'Mikrofon Terkunci',
    isi: 'Pertanyaan dibacakan dengan subtitle besar di tengah layar. Kamu bisa mengatur kecepatan suara atau mengulang pertanyaan.',
    aksi: 'Tombol: Ulangi Pertanyaan',
  },
  {
    kode: 'WAITING_FOR_USER',
    judul: 'Giliranmu Menjawab',
    badge: 'Siap Merekam / Ketik',
    isi: 'Pilih mode yang paling nyaman: tekan Mulai Bicara untuk rekam suara, atau pilih Ketik Jawaban jika sedang di tempat ramai.',
    aksi: 'Tombol: Mulai Bicara / Ketik Jawaban',
  },
  {
    kode: 'RECORDING',
    judul: 'Merekam Jawaban',
    badge: 'VU Meter Aktif',
    isi: 'Indikator level audio nyata bergerak mengikuti suaramu, lengkap dengan timer berjalan dan tombol jeda kapan saja.',
    aksi: 'Tombol: Selesai Menjawab',
  },
  {
    kode: 'TRANSCRIPT_REVIEW',
    judul: 'Tinjau Transkrip',
    badge: 'Dapat Diedit',
    isi: 'Hasil suara diubah menjadi teks yang bisa kamu sunting jika ada salah dengar sebelum dikirim untuk evaluasi bukti STAR.',
    aksi: 'Tombol: Kirim untuk Evaluasi',
  },
  {
    kode: 'PAUSED / ERROR',
    judul: 'Fallback Tanpa Panik',
    badge: 'Mode Teks Tersedia',
    isi: 'Jika mikrofon tidak terdeteksi atau izin ditolak, sistem tidak menyalahkanmu—langsung tersedia tombol lanjutkan dengan mengetik.',
    aksi: 'Tombol: Lanjutkan dengan Mengetik',
  },
] as const

const PILAR_FITUR = [
  { nama: 'Target Wawancara Bebas', ket: 'Masukkan posisi, perusahaan, deskripsi pekerjaan (JD), level pengalaman, jenis, dan bahasa wawancara.' },
  { nama: 'Simulasi Suara & Teks', ket: 'Jawab pertanyaan bersama Rina dengan suara atau ketik teks. Sunting transkrip sebelum dikirim.' },
  { nama: 'Learning Path Personal', ket: 'Modul dan soal latihan yang disusun AI berdasarkan bukti kelemahan aktual dari evaluasi wawancaramu.' },
  { nama: 'Laporan & Progres Nyata', ket: 'Ringkasan kekuatan, area perbaikan, kutipan bukti terverifikasi, tren skor AI, dan streak pribadi.' },
]

export default function FiturPage() {
  const [stateIdx, setStateIdx] = useState(0)
  const aktif = RINA_STATES[stateIdx]

  return (
    <LandingLayout>
      <section className="border-b-2 border-primary bg-background">
        <div className="mx-auto max-w-[1120px] px-5 py-12 sm:py-16">
          <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-accent-dark">
            Fitur &amp; Mekanik Latihan
          </p>
          <h1 className="mt-3 max-w-[18ch] font-display text-[34px] font-bold leading-[1.08] sm:text-[48px]">
            Alur latihan wawancara yang jelas dari target hingga laporan.
          </h1>
          <p className="mt-4 max-w-[58ch] text-[16px] text-muted sm:text-[18px]">
            Setiap komponen di INKARIER memisahkan fakta transkrip dari saran perbaikan agar kamu tahu langkah konkret berikutnya.
          </p>
        </div>
      </section>

      {/* Simulasi Rina State Machine */}
      <section className="mx-auto max-w-[1120px] px-5 pt-14">
        <div className="nb-card-lg bg-surface p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-2 border-b-2 border-primary pb-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-[26px] font-bold sm:text-[32px]">
                Status Ruang Wawancara Rina
              </h2>
              <p className="mt-1 text-[14px] text-muted">
                Pilih salah satu status di bawah untuk melihat kapan mikrofon aktif dan kontrol apa yang tersedia.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {RINA_STATES.map((s, i) => (
              <button
                key={s.kode}
                type="button"
                onClick={() => {
                  sfx.klik()
                  setStateIdx(i)
                }}
                className={`nb-btn px-3.5 py-2 font-mono text-[12px] ${
                  i === stateIdx ? 'nb-btn-primary' : 'nb-btn-secondary'
                }`}
              >
                {s.kode}
              </button>
            ))}
          </div>

          <div className="nb-card-accent mt-6 grid gap-6 p-6 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[12px] font-bold text-teks">{aktif.kode}</span>
                <span className="nb-pill bg-surface font-mono">{aktif.badge}</span>
              </div>
              <h3 className="mt-3 font-display text-[24px] font-bold">{aktif.judul}</h3>
              <p className="mt-2 text-[15px] text-teks/90">{aktif.isi}</p>
            </div>
            <div className="nb-card flex flex-col justify-between bg-surface p-4">
              <p className="font-mono text-[11px] font-bold uppercase text-muted">Kontrol Utama Pengguna</p>
              <p className="mt-2 font-display text-[18px] font-bold text-teks">{aktif.aksi}</p>
              <Link to="/latihan" onClick={() => sfx.klik()} className="nb-btn nb-btn-accent mt-4 w-full">
                Coba simulasi
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pilar Platform sebagai Daftar Editorial Terstruktur */}
      <section className="mx-auto max-w-[1120px] px-5 pt-14">
        <div className="nb-card overflow-hidden bg-surface">
          <div className="border-b-2 border-primary bg-secondary p-6">
            <h2 className="font-display text-[26px] font-bold sm:text-[30px]">4 Pilar Platform INKARIER</h2>
          </div>
          <div className="divide-y-2 divide-garis sm:grid sm:grid-cols-2 sm:divide-y-0">
            {PILAR_FITUR.map((t, idx) => (
              <div
                key={t.nama}
                className={`p-6 ${idx < 2 ? 'sm:border-b-2 sm:border-garis' : ''} ${
                  idx % 2 === 0 ? 'sm:border-r-2 sm:border-garis' : ''
                }`}
              >
                <span className="font-mono text-[12px] font-bold text-accent-dark">PILAR 0{idx + 1}</span>
                <h3 className="mt-1 font-display text-[20px] font-bold">{t.nama}</h3>
                <p className="mt-2 text-[14px] text-muted">{t.ket}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}
