import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { Gelembung, Maskot } from '../components/Maskot'
import { IkonCentang, Tombol } from '../components/ui'
import { api, buatIdempotencyKey, pesanError } from '../lib/api'
import { LANGKAH_PERSIAPAN } from '../lib/label'
import type { LangkahPersiapan, RunPersiapan } from '../lib/tipeApi'

const KUNCI_IDEM = 'inkarier-prepare-key'

function IkonStatus({ status }: { status: LangkahPersiapan['status'] }) {
  if (status === 'completed' || status === 'skipped')
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sukses/15 text-sukses" aria-hidden>
        <IkonCentang className="h-4 w-4" />
      </span>
    )
  if (status === 'failed')
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-bold text-peringatan" aria-hidden>
        !
      </span>
    )
  if (status === 'processing') return <span className="h-7 w-7 shrink-0 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
  return <span className="h-7 w-7 shrink-0 rounded-full border-2 border-garis" aria-hidden />
}

const LABEL_STATUS: Record<string, string> = {
  completed: 'selesai',
  skipped: 'dilewati',
  failed: 'gagal',
  processing: 'sedang diproses',
  pending: 'menunggu',
}

export default function Persiapan() {
  const nav = useNavigate()
  const { me, muatUlang } = useAuth()
  const [run, setRun] = useState<RunPersiapan | null>(null)
  const [memproses, setMemproses] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sudahMulai = useRef(false)

  const jalankan = useCallback(async () => {
    setMemproses(true)
    setError(null)
    try {
      // Kunci idempotensi disimpan per tab: reload / StrictMode tidak membuat run ganda
      let kunci = sessionStorage.getItem(KUNCI_IDEM)
      if (!kunci) {
        kunci = buatIdempotencyKey('prepare')
        sessionStorage.setItem(KUNCI_IDEM, kunci)
      }
      const r = await api.post<RunPersiapan>('/api/v1/personalization/prepare', {}, { idempotencyKey: kunci })
      setRun(r)
      if (r.status === 'completed') {
        sessionStorage.removeItem(KUNCI_IDEM)
        await muatUlang()
      }
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setMemproses(false)
    }
  }, [muatUlang])

  useEffect(() => {
    if (sudahMulai.current) return
    sudahMulai.current = true
    void jalankan()
  }, [jalankan])

  async function ulangi() {
    if (!run) return jalankan()
    setMemproses(true)
    setError(null)
    try {
      const r = await api.post<RunPersiapan>(`/api/v1/personalization/preparation/${run.id}/retry`)
      setRun(r)
      if (r.status === 'completed') {
        sessionStorage.removeItem(KUNCI_IDEM)
        await muatUlang()
      }
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setMemproses(false)
    }
  }

  const selesai = run?.status === 'completed'
  const gagal = !!run && (run.status === 'failed' || run.status === 'partial')
  const nama = me?.name.split(' ')[0] ?? ''

  const pesan = selesai
    ? run?.cached
      ? `Akunmu sudah siap, ${nama}. Tidak ada perubahan profil sejak persiapan terakhir.`
      : `Semua siap, ${nama}. Beranda sudah disesuaikan dengan profil dan minatmu.`
    : gagal || error
      ? 'Ada langkah yang belum berhasil. Jawabanmu aman; coba ulangi langkah yang gagal.'
      : `Sebentar ya, ${nama}. Server sedang menyiapkan akunmu berdasarkan profil dan hasil minat.`

  return (
    <div className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center px-5 py-10">
      <div className="flex items-end gap-3">
        <Maskot ekspresi={selesai ? 'senang' : gagal || error ? 'mikir' : 'normal'} ukuran={96} animasi={memproses ? 'melayang' : 'diam'} />
        <Gelembung className="mb-4 flex-1 text-[16px] sm:text-[18px]">{pesan}</Gelembung>
      </div>

      <section className="kartu mt-8 p-5" aria-labelledby="judul-persiapan" aria-busy={memproses}>
        <div className="flex items-baseline justify-between gap-3">
          <h1 id="judul-persiapan" className="font-display text-[20px] font-bold">Persiapan akun</h1>
          {run && (
            <span className="text-[13px] tabular-nums text-muted">
              {run.completed_steps}/{run.total_steps} langkah selesai
            </span>
          )}
        </div>

        {!run && memproses && (
          <p className="mt-4 flex items-center gap-3 text-[15px] text-muted" role="status">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-garis-kuat border-t-accent" aria-hidden />
            Menjalankan 6 langkah persiapan di server…
          </p>
        )}

        {run && (
          <ol className="mt-4 space-y-3">
            {run.steps.map((s) => (
              <li key={s.id} className="flex items-center gap-3">
                <IkonStatus status={s.status} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{LANGKAH_PERSIAPAN[s.step_key] ?? s.step_key}</span>
                  {s.status === 'failed' && <span className="block text-[13px] text-muted">Kode: {s.error_code ?? 'tidak diketahui'}</span>}
                </span>
                <span className="text-[13px] text-muted">{LABEL_STATUS[s.status] ?? s.status}</span>
              </li>
            ))}
          </ol>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-2.5 text-[14px]">
            {error}
          </p>
        )}
      </section>

      <div className="mt-6">
        {selesai ? (
          <Tombol besar penuh varian="accent" onClick={() => nav('/beranda', { replace: true })}>
            Buka beranda
          </Tombol>
        ) : (gagal || error) && (
          <Tombol besar penuh disabled={memproses} onClick={() => void ulangi()}>
            {memproses ? 'Mengulang…' : 'Ulangi langkah yang gagal'}
          </Tombol>
        )}
      </div>
    </div>
  )
}
