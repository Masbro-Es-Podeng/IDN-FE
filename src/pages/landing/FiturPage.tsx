import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LandingLayout } from '../../components/landing/LandingLayout'
import { RinaStage, type RinaState } from '../../components/rina/Rina'
import { Status } from '../../components/ui'
import { IconArrowRight } from '../../components/ui/Icons'
import { sfx } from '../../lib/efek'

const RINA_STATES: {
  kode: string
  rinaState: RinaState
  judul: string
  badge: string
  isi: string
  aksi: string
}[] = [
  {
    kode: 'speaking',
    rinaState: 'speaking',
    judul: 'Rina menyampaikan pertanyaan',
    badge: 'Fokus membaca / mendengar',
    isi: 'Pertanyaan ditampilkan jelas di layar. Pada mode suara, mikrofon terkunci selama Rina membacakan pertanyaan agar suara tidak bertabrakan.',
    aksi: 'Kontrol: Lewati suara / Dengarkan ulang',
  },
  {
    kode: 'listening',
    rinaState: 'listening',
    judul: 'Giliranmu menjawab',
    badge: 'Mode teks atau suara browser',
    isi: 'Tulis jawabanmu langsung di kolom teks atau aktifkan mikrofon browser. Transkrip selalu bisa kamu sunting sebelum dikirim.',
    aksi: 'Kontrol: Periksa jawaban / Selesai bicara',
  },
  {
    kode: 'thinking',
    rinaState: 'thinking',
    judul: 'Evaluasi berbasis bukti berjalan',
    badge: 'Verifikasi transkrip',
    isi: 'Setelah kamu mengirim, layanan AI menilai struktur STAR dan server memverifikasi bahwa setiap kutipan benar-benar ada di transkripmu.',
    aksi: 'Draft tersimpan aman selama proses',
  },
  {
    kode: 'encouraging',
    rinaState: 'encouraging',
    judul: 'Umpan balik siap ditinjau',
    badge: 'Kutipan & saran konkret',
    isi: 'Kamu melihat dimensi STAR yang terpenuhi, kutipan bukti dari jawabanmu sendiri, serta saran perbaikan sebelum lanjut ke pertanyaan berikutnya.',
    aksi: 'Kontrol: Jawab ulang / Pertanyaan berikutnya',
  },
  {
    kode: 'connection_error',
    rinaState: 'connection_error',
    judul: 'Pemulihan gangguan tanpa kehilangan teks',
    badge: 'Mode teks selalu siap',
    isi: 'Bila koneksi terputus atau mikrofon tidak tersedia, teks jawabanmu tetap tersimpan dan kamu bisa mencoba mengirim ulang atau beralih ke ketik.',
    aksi: 'Kontrol: Coba evaluasi lagi / Cek status',
  },
]

const PILAR_FITUR = [
  {
    nomor: '01',
    nama: 'Target Wawancara Bebas',
    ket: 'Masukkan posisi, perusahaan, deskripsi pekerjaan (JD), level pengalaman, jenis, dan bahasa wawancara sesuai kebutuhanmu.',
  },
  {
    nomor: '02',
    nama: 'Simulasi Teks & Suara Jujur',
    ket: 'Berlatih bersama Rina dengan teks atau Web Speech API browser. Sunting transkrip sebelum dikirim ke server.',
  },
  {
    nomor: '03',
    nama: 'Learning Path Personal',
    ket: 'Modul dan soal latihan yang disusun AI berdasarkan bukti kelemahan aktual dari evaluasi wawancaramu.',
  },
  {
    nomor: '04',
    nama: 'Laporan & Progres Terpisah',
    ket: 'Ringkasan kekuatan, area perbaikan, kutipan bukti terverifikasi, tren skor wawancara, dan progres belajar yang tidak dicampur.',
  },
]

export default function FiturPage() {
  const [stateIdx, setStateIdx] = useState(0)
  const aktif = RINA_STATES[stateIdx]

  return (
    <LandingLayout>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 md:py-16 xl:px-8">
          <p className="type-caption font-semibold text-brand">Fitur & Mekanik Latihan</p>
          <h1 className="type-h1 mt-2 max-w-[22ch] text-text">
            Alur latihan wawancara yang jelas dari target hingga laporan.
          </h1>
          <p className="type-body mt-4 max-w-[58ch] text-text-muted">
            Setiap komponen di INKARIER memisahkan fakta transkrip dari saran perbaikan agar kamu tahu langkah konkret berikutnya.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-6 xl:px-8">
        <div className="card space-y-6 p-6 md:p-8">
          <div className="space-y-1 border-b border-border pb-4">
            <h2 className="type-h2 text-text">Status Ruang Wawancara Rina</h2>
            <p className="type-body text-text-muted">
              Pilih status di bawah untuk melihat bagaimana ekspresi Rina mengikuti state sesi yang nyata.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Status Rina">
            {RINA_STATES.map((s, i) => (
              <button
                key={s.kode}
                type="button"
                role="tab"
                aria-selected={i === stateIdx}
                onClick={() => {
                  sfx.klik()
                  setStateIdx(i)
                }}
                className={`min-h-[44px] rounded-[12px] border px-4 text-[0.875rem] font-semibold transition-colors ${
                  i === stateIdx
                    ? 'border-brand bg-brand text-text-inverse'
                    : 'border-border-control bg-surface text-text hover:bg-surface-sunken'
                }`}
              >
                {s.kode}
              </button>
            ))}
          </div>

          <div className="grid items-stretch gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <RinaStage
              state={aktif.rinaState}
              variant="companion"
              statusText={aktif.judul}
              className="min-h-[240px]"
            />

            <div className="flex flex-col justify-between gap-4 rounded-[12px] border border-border bg-surface-sunken/50 p-5">
              <div className="space-y-3">
                <Status jenis="info">{aktif.badge}</Status>
                <h3 className="type-h2 text-text">{aktif.judul}</h3>
                <p className="type-body text-text-muted">{aktif.isi}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <span className="type-caption font-semibold text-text">{aktif.aksi}</span>
                <Link to="/latihan" onClick={() => sfx.klik()} className="btn btn-primary">
                  Coba simulasi
                  <IconArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pt-12 md:px-6 xl:px-8">
        <div className="card overflow-hidden">
          <div className="border-b border-border bg-surface-sunken px-6 py-4">
            <h2 className="type-h2 text-text">Empat Pilar Platform INKARIER</h2>
          </div>
          <div className="divide-y divide-border md:grid md:grid-cols-2 md:divide-y-0">
            {PILAR_FITUR.map((t, idx) => (
              <div
                key={t.nama}
                className={`space-y-2 p-6 ${idx < 2 ? 'md:border-b md:border-border' : ''} ${
                  idx % 2 === 0 ? 'md:border-r md:border-border' : ''
                }`}
              >
                <span className="font-mono text-[0.8125rem] font-semibold text-brand">
                  PILAR {t.nomor}
                </span>
                <h3 className="type-h3 text-text">{t.nama}</h3>
                <p className="type-body text-[0.9375rem] text-text-muted">{t.ket}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}
