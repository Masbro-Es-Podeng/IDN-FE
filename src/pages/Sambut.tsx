import { useNavigate } from 'react-router-dom'
import { Ikon, Tombol } from '../components/ui'
import { useGame } from '../store/useGame'

const LANGKAH = [
  { ikon: '/assets/materi.svg', judul: 'Latihan 5 menit', isi: 'Materi CV, etika wawancara, dan metode STAR dalam soal singkat.' },
  { ikon: '/assets/kamera.svg', judul: 'Simulasi wawancara', isi: 'Jawab pertanyaan Rina dengan suara atau teks, lalu tinjau transkripmu.' },
  { ikon: '/assets/rapor.svg', judul: 'Rapor berbasis bukti', isi: 'Lihat bagian jawaban yang sudah memuat Situation, Task, Action, Result.' },
]

export default function Sambut() {
  const nav = useNavigate()
  const sudah = useGame((s) => s.sudahOnboarding)

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-20 max-w-[1120px] items-center justify-between px-5">
        <img src="/assets/Logo.png" alt="inCarrier" className="h-14 w-auto sm:h-16" draggable={false} />
        <span className="pill">Versi uji coba</span>
      </header>

      <main className="mx-auto max-w-[1120px] px-5">
        <section className="grid items-center gap-10 py-10 md:grid-cols-[1.15fr_1fr] md:py-16">
          <div>
            <p className="label-kecil mb-4">Untuk lulusan baru & pencari kerja pertama</p>
            <h1 className="font-display text-[34px] font-bold leading-[1.1] sm:text-[48px]">
              Latihan wawancara kerja, sedikit demi sedikit, dengan umpan balik yang bisa kamu periksa.
            </h1>
            <p className="mt-5 max-w-[52ch] text-[16px] text-muted sm:text-[18px]">
              Belum punya pengalaman kerja formal? Pengalaman organisasi, kepanitiaan, dan proyek kuliah tetap bisa jadi jawaban yang kuat. INKARIER membantumu menyusunnya.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Tombol besar onClick={() => nav(sudah ? '/belajar' : '/mulai')}>{sudah ? 'Lanjutkan latihan' : 'Mulai latihan'}</Tombol>
              {!sudah && (
                <Tombol besar varian="secondary" onClick={() => nav('/mulai')}>
                  Saya sudah punya akun
                </Tombol>
              )}
            </div>
          </div>

          <div className="kartu-2 grid grid-cols-2 gap-3 p-4">
            {[
              ['/assets/karier-it.svg', 'IT & Programmer'],
              ['/assets/karier-desain.svg', 'Desain & Multimedia'],
              ['/assets/karier-perbankan.svg', 'Perbankan & Keuangan'],
              ['/assets/karier-konten.svg', 'Marketing & Konten'],
            ].map(([src, nama]) => (
              <div key={nama} className="kartu flex flex-col items-start gap-3 p-4">
                <Ikon src={src} ukuran={56} />
                <span className="font-display text-[16px] font-bold leading-tight">{nama}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 border-t border-garis py-10 sm:grid-cols-3">
          {LANGKAH.map((l, i) => (
            <div key={l.judul} className="flex gap-4">
              <span className="font-mono text-[13px] text-muted">0{i + 1}</span>
              <div>
                <Ikon src={l.ikon} ukuran={36} className="mb-2" />
                <h3 className="font-display text-[18px] font-bold">{l.judul}</h3>
                <p className="text-[15px] text-muted">{l.isi}</p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}
