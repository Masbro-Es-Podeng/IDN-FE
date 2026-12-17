/* ============================================================
   MASKOT DUMMY "Inko": tetesan tinta biru berdasi.
   Placeholder sampai desain maskot final siap: cukup ganti
   isi komponen ini dengan <img src="/assets/maskot-{ekspresi}.svg">.
   ============================================================ */

export type Ekspresi = 'normal' | 'senang' | 'sedih' | 'mikir' | 'heboh' | 'lambai'

interface Props {
  ekspresi?: Ekspresi
  ukuran?: number
  animasi?: 'melayang' | 'lompat' | 'goyang' | 'diam'
  className?: string
}

const INK = '#231F20'

export function Maskot({ ekspresi = 'normal', ukuran = 140, animasi = 'melayang', className = '' }: Props) {
  const anim = {
    melayang: 'animate-melayang',
    lompat: 'animate-lompat',
    goyang: 'animate-goyang',
    diam: '',
  }[animasi]

  return (
    <div className={`inline-block ${anim} ${className}`} style={{ width: ukuran, height: ukuran }} aria-label={`Maskot Inko (${ekspresi})`} role="img">
      <svg viewBox="0 0 200 200" width="100%" height="100%">
        {/* bayangan keras */}
        <ellipse cx="104" cy="188" rx="52" ry="8" fill={INK} opacity="0.18" />

        {/* kaki */}
        <rect x="68" y="166" width="24" height="18" rx="9" fill="#1A4FB8" stroke={INK} strokeWidth="5" />
        <rect x="108" y="166" width="24" height="18" rx="9" fill="#1A4FB8" stroke={INK} strokeWidth="5" />

        {/* lengan */}
        {ekspresi === 'lambai' || ekspresi === 'heboh' ? (
          <path d="M150 112 C170 96 176 78 170 62" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        ) : (
          <path d="M152 118 C166 126 170 140 164 150" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        )}
        {ekspresi === 'lambai' || ekspresi === 'heboh' ? (
          <path d="M150 112 C170 96 176 78 170 62" fill="none" stroke="#2669E6" strokeWidth="7" strokeLinecap="round" />
        ) : (
          <path d="M152 118 C166 126 170 140 164 150" fill="none" stroke="#2669E6" strokeWidth="7" strokeLinecap="round" />
        )}
        {ekspresi === 'heboh' ? (
          <>
            <path d="M50 112 C30 96 24 78 30 62" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
            <path d="M50 112 C30 96 24 78 30 62" fill="none" stroke="#2669E6" strokeWidth="7" strokeLinecap="round" />
          </>
        ) : ekspresi === 'mikir' ? (
          <>
            <path d="M50 122 C40 110 56 96 72 104" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
            <path d="M50 122 C40 110 56 96 72 104" fill="none" stroke="#2669E6" strokeWidth="7" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M48 118 C34 126 30 140 36 150" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
            <path d="M48 118 C34 126 30 140 36 150" fill="none" stroke="#2669E6" strokeWidth="7" strokeLinecap="round" />
          </>
        )}

        {/* badan: tetesan tinta */}
        <path
          d="M100 14 C112 34 158 62 158 112 C158 148 132 172 100 172 C68 172 42 148 42 112 C42 62 88 34 100 14 Z"
          fill="#2669E6"
          stroke={INK}
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* kilap */}
        <path d="M70 70 C76 56 86 46 94 40" fill="none" stroke="#7FB0FF" strokeWidth="8" strokeLinecap="round" />
        <circle cx="64" cy="86" r="4.5" fill="#7FB0FF" />

        {/* kerah + dasi */}
        <path d="M78 138 L100 148 L122 138" fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M100 146 L91 152 L96 158 L90 176 L100 184 L110 176 L104 158 L109 152 Z" fill="#FFE236" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />

        {/* pipi */}
        <ellipse cx="66" cy="118" rx="9" ry="5.5" fill="#FF52A1" opacity={ekspresi === 'sedih' ? 0.25 : 0.7} />
        <ellipse cx="134" cy="118" rx="9" ry="5.5" fill="#FF52A1" opacity={ekspresi === 'sedih' ? 0.25 : 0.7} />

        <Mata ekspresi={ekspresi} />
        <Mulut ekspresi={ekspresi} />

        {ekspresi === 'sedih' && <path d="M72 106 C68 114 68 120 72 122 C76 120 76 114 72 106 Z" fill="#48EEFF" stroke={INK} strokeWidth="3" />}
        {ekspresi === 'mikir' && (
          <g fill="white" stroke={INK} strokeWidth="4">
            <circle cx="166" cy="40" r="6" />
            <circle cx="180" cy="22" r="9" />
          </g>
        )}
        {ekspresi === 'heboh' && (
          <g fill="#FFE236" stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
            <path d="M24 30 l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2z" />
            <path d="M170 18 l4 8 9 1.5 -6.5 6.5 1.5 9 -8 -4 -8 4 1.5 -9 -6.5 -6.5 9 -1.5z" />
          </g>
        )}
      </svg>
    </div>
  )
}

function Mata({ ekspresi }: { ekspresi: Ekspresi }) {
  if (ekspresi === 'senang' || ekspresi === 'heboh' || ekspresi === 'lambai')
    return (
      <g fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round">
        <path d="M68 96 Q80 82 92 96" />
        <path d="M108 96 Q120 82 132 96" />
      </g>
    )
  if (ekspresi === 'sedih')
    return (
      <g>
        <ellipse cx="80" cy="96" rx="11" ry="13" fill="white" stroke={INK} strokeWidth="5" />
        <ellipse cx="120" cy="96" rx="11" ry="13" fill="white" stroke={INK} strokeWidth="5" />
        <circle cx="80" cy="101" r="5.5" fill={INK} />
        <circle cx="120" cy="101" r="5.5" fill={INK} />
        <path d="M66 80 L90 86 M134 80 L110 86" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g>
    )
  const atas = ekspresi === 'mikir'
  return (
    <g>
      <ellipse cx="80" cy="94" rx="12" ry="15" fill="white" stroke={INK} strokeWidth="5" />
      <ellipse cx="120" cy="94" rx="12" ry="15" fill="white" stroke={INK} strokeWidth="5" />
      <circle cx={atas ? 84 : 82} cy={atas ? 88 : 96} r="6.5" fill={INK} />
      <circle cx={atas ? 124 : 122} cy={atas ? 88 : 96} r="6.5" fill={INK} />
      <circle cx={atas ? 86 : 84} cy={atas ? 86 : 93} r="2" fill="white" />
      <circle cx={atas ? 126 : 124} cy={atas ? 86 : 93} r="2" fill="white" />
    </g>
  )
}

function Mulut({ ekspresi }: { ekspresi: Ekspresi }) {
  switch (ekspresi) {
    case 'senang':
    case 'lambai':
      return <path d="M86 118 Q100 134 114 118 Z" fill="#9B1212" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
    case 'heboh':
      return <ellipse cx="100" cy="124" rx="13" ry="11" fill="#9B1212" stroke={INK} strokeWidth="5" />
    case 'sedih':
      return <path d="M88 128 Q100 116 112 128" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    case 'mikir':
      return <path d="M90 124 L110 120" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    default:
      return <path d="M88 118 Q100 128 112 118" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
  }
}

/** Gelembung bicara brutal untuk maskot */
export function Gelembung({ children, arah = 'kiri', className = '' }: { children: React.ReactNode; arah?: 'kiri' | 'bawah'; className?: string }) {
  return (
    <div className={`relative brutal-sm bg-white px-4 py-3 font-bold animate-muncul ${className}`}>
      {children}
      {arah === 'kiri' ? (
        <span className="absolute -left-[11px] top-5 h-4 w-4 rotate-45 border-b-[2.5px] border-l-[2.5px] border-ink bg-white" />
      ) : (
        <span className="absolute -bottom-[11px] left-8 h-4 w-4 rotate-45 border-b-[2.5px] border-r-[2.5px] border-ink bg-white" />
      )}
    </div>
  )
}
