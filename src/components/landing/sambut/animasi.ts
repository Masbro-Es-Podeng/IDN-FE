import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

/** Sama dengan media query adegan horizontal di sambut.css. */
const LEBAR = '(min-width: 1024px) and (min-height: 620px)'
const SEMPIT = '(max-width: 1023.98px), (max-height: 619.98px)'

/** Arah terbang kartu posisi, relatif terhadap setengah layar; selang-seling agar layar tidak berat sebelah. */
const ARAH = [
  [-1, -0.6],
  [1, 0.7],
  [-0.85, 0.8],
  [0.95, -0.75],
  [0.8, 0.6],
  [-1, -0.9],
  [-0.9, 0.65],
  [0.75, -0.85],
] as const

/**
 * Semua gerak berbasis gulir di landing. Adegan "diam" memakai position: sticky dari CSS,
 * jadi GSAP hanya menggerakkan transform/clip-path dan tidak pernah mengubah tinggi halaman.
 * Mengembalikan fungsi pembersih untuk unmount.
 */
export function pasangAnimasi(akar: HTMLElement) {
  const mm = gsap.matchMedia(akar)
  const satu = (s: string) => akar.querySelector<HTMLElement>(s)!
  const semua = (s: string, dari: ParentNode = akar) => [...dari.querySelectorAll<HTMLElement>(s)]

  mm.add({ lebar: LEBAR, sempit: SEMPIT }, (konteks) => {
    const lebar = Boolean(konteks.conditions?.lebar)

    gsap.fromTo(
      satu('.lp-kemajuan'),
      { scaleX: 0 },
      { scaleX: 1, ease: 'none', scrollTrigger: { trigger: akar, start: 'top top', end: 'bottom bottom', scrub: 0.2 } },
    )

    // 1. Celah gelap terbuka dari tengah, coretan stabilo ikut terisi.
    const buka = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: lebar
        ? { trigger: satu('.lp-buka'), start: 'top top', end: () => `+=${window.innerHeight}`, scrub: 0.2, invalidateOnRefresh: true }
        : { trigger: satu('.lp-pernyataan'), start: 'top 85%', end: () => `+=${window.innerHeight * 1.3}`, scrub: 0.2, invalidateOnRefresh: true },
    })
    buka.fromTo('.lp-panel', { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.65 }, 0)
    if (lebar) buka.to('.lp-hero', { opacity: 0.25, duration: 0.5 }, 0)
    buka
      .fromTo('.lp-coretan b', { scaleX: 0 }, { scaleX: 1, stagger: 0.07, duration: 0.25 }, 0.3)
      .fromTo('.lp-panel h2', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.25)
      .to({}, { duration: 0.1 })

    // Panel mundur sedikit saat bagian berikutnya menutupinya.
    gsap.to('.lp-panel-isi', {
      scale: 0.94,
      opacity: 0.45,
      ease: 'none',
      scrollTrigger: { trigger: satu('.lp-langkah'), start: 'top bottom', end: 'top top', scrub: 0.2 },
    })

    // 2. Tiga langkah: galeri horizontal di layar lebar, tumpukan biasa di layar sempit.
    const jalur = satu('.lp-jalur')
    let geser: gsap.core.Tween | undefined
    if (lebar) {
      const jarak = () => jalur.scrollWidth - (jalur.parentElement?.clientWidth ?? 0)
      geser = gsap.to(jalur, {
        x: () => -jarak(),
        ease: 'none',
        scrollTrigger: { trigger: satu('.lp-langkah'), start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true },
      })
    }
    semua('[data-buka]', jalur).forEach((el) => {
      // Bingkai pertama sudah tampak sebelum galeri bergeser, jadi ia dipicu gulir vertikal.
      const awal = geser && el.offsetLeft < window.innerWidth && !el.closest('.lp-isi:not(:first-child)')
      gsap.fromTo(
        el,
        { clipPath: 'inset(50% 50% 50% 50%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger:
            geser && !awal
              ? { trigger: el, containerAnimation: geser, start: 'left 88%', once: true }
              : { trigger: lebar ? satu('.lp-langkah') : el, start: lebar ? 'top 45%' : 'top 82%', once: true },
        },
      )
    })

    // 3. Jendela kecil di antara dua kata membesar menjadi ruang wawancara penuh.
    const ruang = satu('.lp-ruang')
    const zoom = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: satu('.lp-zoom'), start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true },
    })
    zoom
      .fromTo(
        '.lp-ruang',
        {
          // Angka px, karena calc() di clip-path tidak bisa diinterpolasi dengan benar.
          clipPath: () => {
            const [l, t] = [window.innerWidth, ruang.offsetHeight]
            const jl = lebar ? l * 0.25 : Math.min(l * 0.72, 420)
            const jt = lebar ? l * 0.17 : t * 0.38
            return `inset(${(t - jt) / 2}px ${(l - jl) / 2}px ${(t - jt) / 2}px ${(l - jl) / 2}px)`
          },
        },
        { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.7 },
        0.08,
      )
      .fromTo('.lp-ruang-adegan', { scale: 0.52 }, { scale: 1, duration: 0.7 }, 0.08)
      .to('.lp-kata-kiri', lebar ? { x: '-62vw', duration: 0.62 } : { y: '-46svh', duration: 0.62 }, 0.08)
      .to('.lp-kata-kanan', lebar ? { x: '62vw', duration: 0.62 } : { y: '46svh', duration: 0.62 }, 0.08)
      .fromTo('.lp-subjudul', { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.72)
      .to({}, { duration: 0.14 })

    // 4. Kartu posisi terbang keluar dari belakang judul.
    const kartu = semua('.lp-kartu')
    const terbang = gsap.timeline({
      scrollTrigger: { trigger: satu('.lp-posisi'), start: 'top 35%', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true },
    })
    kartu.forEach((el, i) => {
      const [ax, ay] = ARAH[i % ARAH.length]
      const mulai = i * 0.2
      terbang
        .fromTo(
          el,
          { xPercent: -50, yPercent: -50, x: () => ax * window.innerWidth * (lebar ? 0.34 : 0.3), y: () => ay * window.innerHeight * 0.68, z: -1150 },
          {
            x: () => ax * window.innerWidth * (lebar ? 0.64 : 0.95),
            y: () => ay * window.innerHeight * 0.66,
            z: 480,
            rotationY: ax < 0 ? 7 : -7,
            duration: 1,
            ease: 'power1.in',
          },
          mulai,
        )
        .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18, ease: 'none' }, mulai + 0.05)
    })
    terbang.fromTo('.lp-posisi-kaki', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.2 }, '-=0.35')

    // 5. Paralaks ringan dan kata penutup yang naik dari balik garis.
    gsap.fromTo(
      '.lp-paralaks',
      { yPercent: 7 },
      { yPercent: -7, ease: 'none', scrollTrigger: { trigger: satu('.lp-belajar'), start: 'top bottom', end: 'bottom top', scrub: 0.3 } },
    )
    gsap.fromTo(
      '.lp-kaki-raksasa > *',
      { yPercent: 105 },
      {
        yPercent: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: satu('.lp-kaki-raksasa'), start: 'top 96%', once: true },
      },
    )

    // Judul seksi terbuka per baris; SplitText memecah ulang sendiri bila lebar atau font berubah.
    semua('[data-baris]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (s) =>
          gsap.from(s.lines, {
            yPercent: 110,
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.07,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }),
      })
    })
  })

  return () => mm.revert()
}
