import { useAuth } from '../auth/AuthProvider'
import { Maskot } from '../components/Maskot'
import { Tombol } from '../components/ui'

/**
 * Penanda jujur untuk route P0 yang belum dibangun (bukan UI palsu).
 * Ganti dengan halaman sebenarnya sesuai INKARIER_Daftar_Halaman_FE_dan_Sinkronisasi_BE.md.
 */
export default function BelumTersedia({ judul, endpoint }: { judul: string; endpoint: string }) {
  const { me, keluar } = useAuth()
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Maskot ekspresi="mikir" ukuran={96} />
      <h1 className="font-display text-[24px] font-bold">{judul}</h1>
      <p className="max-w-md text-[15px] text-muted">
        Halaman ini sedang dibangun. Kamu masuk sebagai <strong>{me?.name}</strong>, langkah berikutnya menurut server: <code>{me?.routing.next_step}</code>.
      </p>
      <p className="text-[13px] text-muted">Endpoint: <code>{endpoint}</code></p>
      <Tombol varian="secondary" onClick={() => void keluar()}>Keluar</Tombol>
    </div>
  )
}
