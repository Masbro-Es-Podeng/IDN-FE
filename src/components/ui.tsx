import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { sfx } from '../lib/efek'

const VARIAN = {
  biru: 'bg-biru text-white',
  kuning: 'bg-kuning text-ink',
  hijau: 'bg-hijau text-ink',
  merah: 'bg-merah text-white',
  pink: 'bg-pink text-white',
  putih: 'bg-white text-ink',
  cyan: 'bg-cyan text-ink',
} as const

type Varian = keyof typeof VARIAN

export function Tombol({
  varian = 'biru',
  besar = false,
  penuh = false,
  className = '',
  onClick,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { varian?: Varian; besar?: boolean; penuh?: boolean }) {
  return (
    <button
      {...rest}
      onClick={(e) => {
        sfx.klik()
        onClick?.(e)
      }}
      className={`btn ${VARIAN[varian]} ${besar ? 'px-6 py-4 text-lg' : 'px-4 py-2.5 text-sm'} ${penuh ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

export function Ikon({ src, ukuran = 28, className = '', alt = '' }: { src: string; ukuran?: number; className?: string; alt?: string }) {
  return <img src={src} alt={alt} width={ukuran} height={ukuran} className={`inline-block shrink-0 object-contain ${className}`} draggable={false} />
}

export function BarProgres({ nilai, warna = 'bg-hijau', tinggi = 'h-5', className = '' }: { nilai: number; warna?: string; tinggi?: string; className?: string }) {
  const p = Math.max(0, Math.min(100, nilai))
  return (
    <div className={`${tinggi} w-full overflow-hidden rounded-full border-[3px] border-ink bg-white ${className}`}>
      <div className={`relative h-full ${warna} border-r-[3px] border-ink transition-[width] duration-500 ease-out`} style={{ width: `${p}%`, borderRightWidth: p === 0 || p === 100 ? 0 : 3 }}>
        <span className="absolute left-2 right-2 top-[3px] h-[4px] rounded-full bg-white/50" />
      </div>
    </div>
  )
}

export function Modal({ buka, children, onTutup }: { buka: boolean; children: ReactNode; onTutup?: () => void }) {
  return (
    <AnimatePresence>
      {buka && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onTutup}
        >
          <motion.div
            className="brutal w-full max-w-md bg-kertas p-6"
            initial={{ y: 60, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Judul({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-5">
      <h1 className="font-display text-3xl font-extrabold leading-none sm:text-4xl">{children}</h1>
      {sub && <p className="mt-2 font-semibold text-ink/70">{sub}</p>}
    </div>
  )
}
