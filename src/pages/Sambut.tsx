import { useNavigate } from 'react-router-dom'
import { Maskot } from '../components/Maskot'
import { Tombol, Ikon } from '../components/ui'
import { Logo } from '../components/AppShell'
import { useGame } from '../store/useGame'

export default function Sambut() {
  const nav = useNavigate()
  const sudah = useGame((s) => s.sudahOnboarding)

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <header className="flex items-center justify-between px-5 py-4 sm:px-10">
        <Logo />
        <span className="tag bg-kuning">Beta · Dummy</span>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 pb-10 sm:px-10 md:grid-cols-2">
        {/* Hero maskot */}
        <div className="relative mx-auto flex h-[300px] w-[300px] items-center justify-center sm:h-[420px] sm:w-[420px] md:order-2">
          <div className="absolute inset-6 rotate-6 rounded-[40px] border-[3px] border-ink bg-cyan shadow-[8px_8px_0_#231f20]" />
          <div className="absolute inset-6 -rotate-3 rounded-[40px] border-[3px] border-ink bg-kuning shadow-[8px_8px_0_#231f20]" />
          <Maskot ekspresi="lambai" ukuran={240} className="relative" />
          <Ikon src="/assets/karier-it.svg" ukuran={78} className="stiker absolute -left-2 top-6 -rotate-12" />
          <Ikon src="/assets/piala.svg" ukuran={74} className="stiker absolute -right-2 top-10 rotate-12" />
          <Ikon src="/assets/streak.svg" ukuran={64} className="stiker absolute bottom-6 left-2 -rotate-6" />
          <Ikon src="/assets/koin.svg" ukuran={58} className="stiker absolute bottom-4 right-6 rotate-6" />
        </div>

        <div className="md:order-1">
          <span className="tag mb-4 bg-pink text-white">Untuk fresh graduate & pencari kerja</span>
          <h1 className="font-display text-5xl font-extrabold leading-[0.95] sm:text-6xl lg:text-7xl">
            Latihan siap kerja,{' '}
            <span className="relative inline-block">
              <span className="relative z-10">seru</span>
              <span className="absolute inset-x-[-6px] bottom-1 z-0 h-5 -rotate-1 bg-kuning" />
            </span>{' '}
            kayak main game.
          </h1>
          <p className="mt-5 max-w-md text-lg font-bold text-ink/75">
            5 menit sehari: bikin CV lolos ATS, kuasai metode STAR, lalu uji nyalimu di wawancara simulasi bersama AI.
          </p>
          <div className="mt-8 flex max-w-sm flex-col gap-4">
            <Tombol besar penuh onClick={() => nav(sudah ? '/belajar' : '/mulai')}>
              {sudah ? 'Lanjut belajar' : 'Mulai sekarang'}
            </Tombol>
            {!sudah && (
              <Tombol besar penuh varian="putih" onClick={() => nav('/mulai')}>
                Saya sudah punya akun
              </Tombol>
            )}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {['Wawancara AI', 'CV ATS', 'Metode STAR', 'Psikotes'].map((t, i) => (
              <span key={t} className={`tag ${['bg-cyan', 'bg-kuning', 'bg-hijau', 'bg-white'][i]}`}>{t}</span>
            ))}
          </div>
        </div>
      </main>

      {/* marquee brutalist */}
      <div className="overflow-hidden border-y-[3px] border-ink bg-biru py-3 text-white">
        <div className="flex w-max animate-[geser_22s_linear_infinite] gap-8 whitespace-nowrap font-display text-xl font-extrabold uppercase">
          {Array.from({ length: 2 }).map((_, j) => (
            <div key={j} className="flex gap-8">
              {['Belajar 5 menit', '★', 'Streak harian', '★', 'Liga mingguan', '★', 'Feedback AI instan', '★', 'Gratis untuk mulai', '★'].map((t, i) => (
                <span key={i}>{t}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes geser{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    </div>
  )
}
