import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import gambarSapa from '../assets/rina/ilustrasi/rina-greeting.svg'
import gambarBicara from '../assets/rina/ilustrasi/rina-speaking.svg'
import gambarDengar from '../assets/rina/ilustrasi/rina-listening.svg'
import gambarPikir from '../assets/rina/ilustrasi/rina-thinking.svg'
import gambarDukung from '../assets/rina/ilustrasi/rina-encouraging.svg'
import gambarRaya from '../assets/rina/ilustrasi/rina-celebrating.svg'
import adeganPersiapan from '../assets/rina/ilustrasi/adegan-persiapan.svg'
import adeganTarget from '../assets/rina/ilustrasi/adegan-target.svg'
import { KolaborasiStar } from '../components/landing/KolaborasiStar'
import { LandingLayout } from '../components/landing/LandingLayout'
import { LaciStar } from '../components/landing/sambut/LaciStar'
import { Penutup } from '../components/landing/sambut/Penutup'
import '../components/landing/sambut/sambut.css'
import { RinaScene } from '../components/rina/Rina'
import { IconArrowRight, IconBookOpen, IconShield } from '../components/ui/Icons'
import { StatusBanner } from '../components/ui/StatusBlock'
import { useAuth } from '../auth/AuthProvider'
import { TRACKS_LANDING } from '../data/landingData'
import { useBolehGerak } from '../lib/bolehGerak'
import { sfx } from '../lib/efek'

const TIGA_LANGKAH = [
  {
    latar: 'bg-tone-peach',
    gambar: adeganTarget,
    judul: 'Tentukan target pekerjaanmu',
    isi: 'Masukkan posisi apa saja, perusahaan, deskripsi lowongan, dan bahasa wawancara tanpa dibatasi katalog profesi tetap.',
    contoh: [
      ['Posisi', 'Staf Administrasi'],
      ['Jenis', 'Wawancara HRD'],
      ['Bahasa', 'Indonesia'],
    ],
  },
  {
    latar: 'bg-tone-mint',
    gambar: gambarBicara,
    judul: 'Berlatih bersama Rina',
    isi: 'Jawab pertanyaan adaptif satu per satu lewat teks atau suara browser. Periksa transkrip jawaban sebelum dikirim untuk dinilai.',
    contoh: [
      ['Pertanyaan', '1 dari 5'],
      ['Cara menjawab', 'Ketik atau suara'],
      ['Sebelum dikirim', 'Transkrip bisa diedit'],
    ],
  },
  {
    latar: 'bg-tone-butter',
    gambar: adeganPersiapan,
    judul: 'Periksa laporan & Learning Path',
    isi: 'Setiap umpan balik menautkan kutipan langsung dari jawabanmu, lalu menyusun modul latihan personal berdasarkan bukti yang kurang.',
    contoh: [
      ['Kutipan', '“28 tim mendaftar”'],
      ['Unsur', 'Result'],
      ['Berikutnya', '1–3 modul latihan'],
    ],
  },
] as const

const CORETAN = [
  { lebar: '58%', kiri: '6%', warna: 'bg-tone-peach' },
  { lebar: '63%', kiri: '24%', warna: 'bg-tone-butter' },
  { lebar: '81%', kiri: '6%' },
  { lebar: '88%', kiri: '6%' },
  { lebar: '76%', kiri: '14%' },
  { lebar: '84%', kiri: '6%' },
  { lebar: '47%', kiri: '6%', warna: 'bg-tone-mint' },
  { lebar: '58%', kiri: '36%', warna: 'bg-tone-sky' },
] as const

const LATAR_KARTU = ['bg-surface', 'bg-tone-butter', 'bg-surface', 'bg-tone-mint'] as const
const EKSPRESI = [
  { src: gambarDengar, latar: 'bg-tone-peach' },
  { src: gambarPikir, latar: 'bg-tone-sky' },
  { src: gambarDukung, latar: 'bg-tone-butter' },
  { src: gambarRaya, latar: 'bg-tone-mint' },
] as const

export default function Sambut() {
  const nav = useNavigate()
  const { status } = useAuth()
  const sudah = status === 'masuk'
  const [modeRapor, setModeRapor] = useState<'lengkap' | 'kurang'>('lengkap')
  const akarRef = useRef<HTMLDivElement>(null)
  const boleh = useBolehGerak()
  const [gagal, setGagal] = useState(false)
  const gerak = boleh && !gagal

  // GSAP dimuat setelah hero tampil; bila gagal, halaman kembali ke susunan statis.
  useEffect(() => {
    if (!gerak) return
    let batal = false
    let bersihkan: (() => void) | undefined
    import('../components/landing/sambut/animasi')
      .then(({ pasangAnimasi }) => {
        if (!batal && akarRef.current) bersihkan = pasangAnimasi(akarRef.current)
      })
      .catch(() => {
        if (!batal) setGagal(true)
      })
    return () => {
      batal = true
      bersihkan?.()
    }
  }, [gerak])

  return (
    <LandingLayout kaki={null}>
      <div ref={akarRef} className="lp" data-gerak={gerak ? 'ya' : 'tidak'}>
        <div aria-hidden="true" className="lp-kemajuan" />

        <div className="lp-buka relative">
          {/* Penanda tinggi hero untuk NavLinks: logo muncul setelah layar pertama lewat. */}
          <div data-hero aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-svh" />

          <div className="lp-lekat">
            <section className="lp-hero">
              <h1 className="lp-besar lp-raksasa" aria-label="Latihan wawancara">
                <span aria-hidden="true" className="lp-suku">Latihan</span>
                <span aria-hidden="true" className="lp-suku">Wawancara</span>
                <span aria-hidden="true" className="lp-intip">
                  <img src={gambarSapa} alt="" width={760} height={600} draggable={false} />
                </span>
              </h1>

              <div className="lp-hero-bawah">
                <div className="hidden self-end xl:block">
                  <p className="lp-kecil font-semibold text-text">Rina</p>
                  <p className="lp-kecil max-w-[26ch] text-text-muted">
                    AI Interviewer. Mengajukan satu pertanyaan pada satu waktu, sesuai posisi yang kamu tuju.
                  </p>
                </div>

                <div className="hero-isi hero-isi-2 space-y-5 lg:col-span-2 xl:col-span-1">
                  <p className="max-w-[24ch] text-[clamp(1.375rem,1.1rem+0.9vw,2rem)] leading-[1.15] font-semibold text-text">
                    Umpan baliknya bisa kamu periksa.
                  </p>
                  <p className="lp-teks max-w-[52ch] text-text-muted">
                    Cocok untuk fresh graduate maupun pencari kerja berpengalaman. Pengalaman organisasi, proyek, dan magang dapat disusun menjadi jawaban STAR yang terukur.
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row">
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
                  <p className="lp-kecil text-text-muted">(Gulir untuk melihat alurnya)</p>
                </div>

                <img
                  src={adeganTarget}
                  alt="Papan berisi peta menuju target karier"
                  width={800}
                  height={800}
                  className="lp-hero-papan hidden md:block"
                  draggable={false}
                />
              </div>
            </section>

            <div className="lp-pernyataan">
              <div className="lp-panel">
                <div className="lp-panel-isi">
                  <div aria-hidden="true" className="lp-coretan">
                    {CORETAN.map((c, i) => (
                      <i key={i} style={{ width: c.lebar, marginLeft: c.kiri }}>
                        {'warna' in c && <b className={c.warna} />}
                      </i>
                    ))}
                  </div>
                  <h2 className="lp-besar">
                    Rina bertanya.
                    <br />
                    Kamu menjawab.
                    <br />
                    Buktinya ditandai.
                  </h2>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="lp-langkah">
          <div className="lp-rel">
            <div className="lp-jalur">
              <div className="lp-pengantar">
                <h2 data-baris className="lp-besar lp-h2 max-w-[13ch] text-text">
                  Tiga langkah dari target ke perbaikan
                </h2>
                <p className="lp-teks mt-6 max-w-[34ch] text-text-muted">
                  Tidak ada skor instan dari tebakan. Setiap tahap terhubung ke data latihanmu sendiri di server.
                </p>
              </div>

              {TIGA_LANGKAH.map((l, i) => (
                <article key={l.judul} className="lp-bingkai">
                  <div data-buka className={`lp-gambar ${l.latar}`}>
                    <img src={l.gambar} alt="" width={800} height={700} loading="lazy" decoding="async" draggable={false} />
                  </div>
                  <div className="lp-isi">
                    <div className="space-y-4">
                      <p className="lp-besar lp-nomor text-text">
                        0{i + 1}
                        <span aria-hidden="true">/</span>
                      </p>
                      <h3 className="lp-besar text-[clamp(1.875rem,1.3rem+1.6vw,3.25rem)] text-text">{l.judul}</h3>
                      <p className="lp-teks max-w-[38ch] text-text">{l.isi}</p>
                    </div>
                    <div data-buka className="lp-contoh">
                      <p className="lp-kecil mb-2 font-semibold text-text-muted">Contoh</p>
                      <dl className="lp-kecil">
                        {l.contoh.map(([nama, nilai]) => (
                          <div key={nama} className="flex justify-between gap-4 border-t border-border py-2">
                            <dt className="text-text-muted">{nama}</dt>
                            <dd className="text-right font-semibold text-text">{nilai}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section>
          <div className="lp-zoom">
            <div className="lp-zoom-panggung">
              <h2 className="lp-besar lp-kata text-text" aria-label="Ruang latihan">
                <span aria-hidden="true" className="lp-kata-kiri">Ruang</span>
                <span aria-hidden="true" className="lp-kata-kanan">Latihan</span>
              </h2>
              <div className="lp-ruang">
                <div className="lp-ruang-adegan">
                  <RinaScene id="S-01" />
                </div>
                <div className="lp-subjudul">
                  <p className="lp-kecil font-semibold text-accent">Contoh · Pertanyaan 1 dari 5</p>
                  <p className="mt-1 text-[clamp(1.0625rem,0.95rem+0.55vw,1.5rem)] leading-[1.35] font-semibold">
                    Ceritakan satu tantangan saat kamu mengerjakan proyek atau kegiatan organisasi, dan langkah apa yang kamu ambil sendiri?
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="lp-ruang-teks surface-inverse">
            <h3 data-baris className="lp-besar lp-h2 max-w-[18ch]">
              Tenang, jujur, dan bisa diedit sebelum dinilai
            </h3>
            <div className="space-y-6">
              <p className="lp-teks max-w-[46ch] text-text-inverse-muted">
                Rina mengajukan satu pertanyaan pada satu waktu sesuai target posisimu. Kamu bebas mengetik atau memakai suara browser, lalu memeriksa ulang transkrip sebelum mengirim.
              </p>
              <Link to="/fitur" onClick={() => sfx.klik()} className="btn btn-inverse-secondary btn-lg">
                Pelajari alur ruang wawancara
                <IconArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        <section className="lp-bukti">
          <div className="lp-bukti-kiri">
            <h2 data-baris className="lp-besar lp-h2 max-w-[15ch] text-text">
              Evaluasi berbasis bukti transkrip, bukan skor tebakan
            </h2>
            <p className="lp-teks mt-5 max-w-[52ch] text-text-muted">
              Bandingkan bagaimana laporan merespons jawaban dengan bukti STAR lengkap versus jawaban yang belum mencukupi.
            </p>

            <div className="mt-7 flex gap-6 border-b border-border-control/50">
              {(
                [
                  ['lengkap', 'Bukti ditemukan'],
                  ['kurang', 'Bukti kurang'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={modeRapor === mode}
                  onClick={() => {
                    sfx.klik()
                    setModeRapor(mode)
                  }}
                  className={`-mb-px min-h-[48px] cursor-pointer border-b-2 text-[1rem] font-semibold transition-colors ${
                    modeRapor === mode ? 'border-text text-text' : 'border-transparent text-text-muted hover:text-text'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-3">
              {modeRapor === 'lengkap' ? (
                <KolaborasiStar />
              ) : (
                <div key="kurang" className="ganti-isi">
                  <p className="type-caption mb-2 flex min-h-[44px] items-center font-semibold text-text-muted">
                    Contoh transkrip jawaban
                  </p>
                  <p className="type-body leading-[1.9] text-text">
                    “Saya pernah ikut panitia acara sekolah tahun lalu. Waktu itu lumayan sibuk karena banyak yang harus disiapkan bersama teman-teman, tapi akhirnya acaranya berjalan lancar.”
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 max-w-[620px] space-y-4">
              {modeRapor === 'lengkap' ? (
                <StatusBanner tone="success" title="Contoh · Bukti STAR terverifikasi">
                  Keempat unsur STAR cocok dengan transkrip. Tindakan pribadi dan hasil terukur (12 menjadi 28 tim) tercatat jelas.
                </StatusBanner>
              ) : (
                <StatusBanner tone="warning" title="Contoh · Bukti belum cukup untuk menilai">
                  Tindakan pribadi dan dampak terukur belum disebutkan. INKARIER tidak memberi skor tebakan atau angka nol — cukup tambahkan peran spesifik dan hasilmu.
                </StatusBanner>
              )}
              <Link to="/panduan-star" onClick={() => sfx.klik()} className="btn btn-secondary">
                <IconBookOpen size={18} />
                Baca panduan metode STAR
              </Link>
            </div>
          </div>

          <LaciStar />
        </section>

        <section className="lp-posisi">
          <div className="lp-posisi-panggung">
            <div className="lp-posisi-tengah">
              <h2 className="lp-besar text-[clamp(3.25rem,2rem+5vw,7.5rem)] text-text">Untuk posisi apa pun</h2>
              <div className="lp-posisi-kaki mt-5 space-y-5">
                <p className="lp-teks mx-auto max-w-[40ch] text-text">
                  Ketik sendiri pekerjaan yang kamu incar. Pertanyaannya menyesuaikan, tidak terbatas pada contoh ini.
                </p>
                <Link to="/jalur-karier" onClick={() => sfx.klik()} className="btn btn-primary btn-lg">
                  Lihat contoh posisi
                  <IconArrowRight size={18} />
                </Link>
              </div>
            </div>

            <ul className="lp-posisi-daftar">
              {TRACKS_LANDING.flatMap((t, i) => [
                <li key={t.id} className={`lp-kartu ${LATAR_KARTU[i % 4]} text-text`}>
                  <p className="lp-besar text-[1.625rem]">{t.judul}</p>
                  <p className="lp-kecil mt-3 text-text-muted">Contoh pertanyaan</p>
                  <p className="mt-1 text-[1rem] leading-[1.45] font-medium">“{t.contohPertanyaan}”</p>
                </li>,
                <li key={`${t.id}-rina`} aria-hidden="true" className={`lp-kartu lp-kartu-gambar ${EKSPRESI[i % 4].latar}`}>
                  <img src={EKSPRESI[i % 4].src} alt="" width={760} height={600} loading="lazy" decoding="async" draggable={false} />
                </li>,
              ])}
            </ul>
          </div>
        </section>

        <section className="lp-belajar">
          <div className="lp-paralaks">
            <RinaScene id="S-05" />
          </div>
          <div className="space-y-6">
            <h2 data-baris className="lp-besar lp-h2 max-w-[14ch] text-text">
              Belajar tepat pada bagian yang perlu diperkuat
            </h2>
            <p className="lp-teks max-w-[52ch] text-text-muted">
              Setelah kamu menyelesaikan wawancara dengan bukti evaluasi yang memadai, INKARIER menyusun 1–3 modul latihan personal yang fokus pada dimensi STAR terlemahmu — tanpa kurikulum statis yang mengulang hal yang sudah kamu kuasai.
            </p>
            <div className="flex max-w-[56ch] items-start gap-3 border-t border-border-control/50 pt-5">
              <IconShield size={20} className="mt-0.5 text-brand" />
              <div className="space-y-1">
                <p className="type-label text-text">Kendali penuh atas data latihanmu</p>
                <p className="lp-kecil text-text-muted">
                  Server hanya menyimpan teks transkrip yang sudah kamu periksa (bukan rekaman audio/video mentah). Kamu bisa mengunduh atau menghapus data kapan saja.
                </p>
              </div>
            </div>
          </div>
        </section>

        <Penutup sudah={sudah} />
      </div>
    </LandingLayout>
  )
}
