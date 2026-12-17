import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { KarierId } from '../data/tipe'
import { SEMUA_NODE } from '../data/kurikulum'

/* ============================================================
   State game. Disimpan di localStorage (dummy).
   Nanti disinkron ke POST /api/progres.
   ============================================================ */

export const ENERGI_MAKS = 5
const REGEN_MS = 30 * 60 * 1000 // +1 energi tiap 30 menit
export const KUOTA_INTERVIEW = 3

export type StatusPengguna = 'fresh-grad' | 'pencari-kerja' | 'pemula'

export interface RiwayatInterview {
  id: string
  tanggal: string
  karier: KarierId
  skor: number | null
  rubrik: Record<string, string>
}

export const hariIni = () => new Date().toLocaleDateString('en-CA')
const kemarin = () => {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toLocaleDateString('en-CA')
}

interface Harian {
  tanggal: string
  xpHariIni: number
  pelajaranHariIni: number
  interviewHariIni: number
  misiDiklaim: string[]
}

interface State {
  sudahOnboarding: boolean
  nama: string
  status: StatusPengguna
  karier: KarierId
  targetHarian: number

  xp: number
  xpMinggu: number
  koin: number
  energi: number
  energiDiisiPada: number
  streak: number
  streakTerbaik: number
  tanggalAktifTerakhir: string | null
  pembekuStreak: number
  kuotaTambahan: number
  suara: boolean

  selesai: Record<string, { bintang: number }>
  harian: Harian
  riwayat: RiwayatInterview[]

  // aksi
  mulai: (p: { nama: string; status: StatusPengguna; karier: KarierId; targetHarian: number }) => void
  sinkronHarian: () => void
  kurangiEnergi: () => void
  selesaikanNode: (id: string, p: { xp: number; bintang: number; jenis: 'pelajaran' | 'interview' | 'peti' }) => { streakNaik: boolean }
  tambahKoin: (n: number) => void
  beli: (harga: number) => boolean
  isiEnergi: () => void
  tambahPembeku: () => void
  tambahKuota: () => void
  klaimMisi: (id: string, hadiah: number) => void
  simpanInterview: (r: RiwayatInterview) => void
  setSuara: (v: boolean) => void
  reset: () => void
}

const harianBaru = (): Harian => ({ tanggal: hariIni(), xpHariIni: 0, pelajaranHariIni: 0, interviewHariIni: 0, misiDiklaim: [] })

const awal = {
  sudahOnboarding: false,
  nama: '',
  status: 'fresh-grad' as StatusPengguna,
  karier: 'it' as KarierId,
  targetHarian: 20,
  xp: 0,
  xpMinggu: 0,
  koin: 100,
  energi: ENERGI_MAKS,
  energiDiisiPada: Date.now(),
  streak: 0,
  streakTerbaik: 0,
  tanggalAktifTerakhir: null as string | null,
  pembekuStreak: 0,
  kuotaTambahan: 0,
  suara: true,
  selesai: {} as Record<string, { bintang: number }>,
  harian: harianBaru(),
  riwayat: [] as RiwayatInterview[],
}

export const useGame = create<State>()(
  persist(
    (set, get) => ({
      ...awal,

      mulai: (p) => set({ ...p, sudahOnboarding: true }),

      sinkronHarian: () => {
        const s = get()
        const patch: Partial<State> = {}
        // regen energi
        if (s.energi < ENERGI_MAKS) {
          const tambah = Math.floor((Date.now() - s.energiDiisiPada) / REGEN_MS)
          if (tambah > 0) {
            patch.energi = Math.min(ENERGI_MAKS, s.energi + tambah)
            patch.energiDiisiPada = s.energiDiisiPada + tambah * REGEN_MS
          }
        }
        // reset harian & cek streak putus
        if (s.harian.tanggal !== hariIni()) {
          patch.harian = harianBaru()
          const t = s.tanggalAktifTerakhir
          if (t && t !== kemarin() && t !== hariIni()) {
            if (s.pembekuStreak > 0) {
              patch.pembekuStreak = s.pembekuStreak - 1
              patch.tanggalAktifTerakhir = kemarin()
            } else patch.streak = 0
          }
        }
        if (Object.keys(patch).length) set(patch)
      },

      kurangiEnergi: () =>
        set((s) => ({
          energi: Math.max(0, s.energi - 1),
          energiDiisiPada: s.energi === ENERGI_MAKS ? Date.now() : s.energiDiisiPada,
        })),

      selesaikanNode: (id, { xp, bintang, jenis }) => {
        const s = get()
        const streakNaik = s.tanggalAktifTerakhir !== hariIni()
        const streak = streakNaik ? s.streak + 1 : s.streak
        const lama = s.selesai[id]?.bintang ?? 0
        // id kosong = aktivitas bebas (mis. wawancara dari tab), tidak menandai node
        const selesai = id ? { ...s.selesai, [id]: { bintang: Math.max(lama, bintang) } } : s.selesai
        set({
          xp: s.xp + xp,
          xpMinggu: s.xpMinggu + xp,
          koin: s.koin + Math.round(xp / 2),
          streak,
          streakTerbaik: Math.max(s.streakTerbaik, streak),
          tanggalAktifTerakhir: hariIni(),
          selesai,
          harian: {
            ...s.harian,
            xpHariIni: s.harian.xpHariIni + xp,
            pelajaranHariIni: s.harian.pelajaranHariIni + (jenis === 'pelajaran' ? 1 : 0),
            interviewHariIni: s.harian.interviewHariIni + (jenis === 'interview' ? 1 : 0),
          },
        })
        return { streakNaik }
      },

      tambahKoin: (n) => set((s) => ({ koin: s.koin + n })),
      beli: (harga) => {
        if (get().koin < harga) return false
        set((s) => ({ koin: s.koin - harga }))
        return true
      },
      isiEnergi: () => set({ energi: ENERGI_MAKS, energiDiisiPada: Date.now() }),
      tambahPembeku: () => set((s) => ({ pembekuStreak: s.pembekuStreak + 1 })),
      tambahKuota: () => set((s) => ({ kuotaTambahan: s.kuotaTambahan + 1 })),
      klaimMisi: (id, hadiah) =>
        set((s) => ({ koin: s.koin + hadiah, harian: { ...s.harian, misiDiklaim: [...s.harian.misiDiklaim, id] } })),
      simpanInterview: (r) => set((s) => ({ riwayat: [r, ...s.riwayat].slice(0, 30) })),
      setSuara: (v) => set({ suara: v }),
      reset: () => set({ ...awal, harian: harianBaru(), energiDiisiPada: Date.now() }),
    }),
    { name: 'inkarier-v1' },
  ),
)

/** Node terbuka jika node sebelumnya sudah selesai. */
export function statusNode(id: string, selesai: Record<string, unknown>): 'selesai' | 'aktif' | 'terkunci' {
  if (selesai[id]) return 'selesai'
  const i = SEMUA_NODE.findIndex((n) => n.id === id)
  if (i === 0 || (i > 0 && selesai[SEMUA_NODE[i - 1].id])) return 'aktif'
  return 'terkunci'
}

export const sisaKuotaInterview = (s: Pick<State, 'harian' | 'kuotaTambahan'>) =>
  Math.max(0, KUOTA_INTERVIEW + s.kuotaTambahan - s.harian.interviewHariIni)
