import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { FormTarget } from '../../components/FormTarget'
import { Tombol } from '../../components/ui'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { BAHASA_INTERVIEW, JENIS_INTERVIEW, TINGKAT_PENGALAMAN, tanggalID } from '../../lib/label'
import type { InputTarget, TargetWawancara } from '../../lib/tipeApi'

export default function Target() {
  const { muatUlang } = useAuth()
  const daftar = useMuat(() => api.get<{ targets: TargetWawancara[]; total: number }>('/api/v1/interview-targets'))
  const [mode, setMode] = useState<'lihat' | 'baru' | string>('lihat') // string = id yang diedit
  const [hapus, setHapus] = useState<string | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function jalankan(fn: () => Promise<unknown>) {
    setError(null)
    setSibuk(true)
    try {
      await fn()
      await daftar.muat()
      void muatUlang() // routing.has_interview_target ikut berubah
      setMode('lihat')
      setHapus(null)
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  const simpanBaru = (v: InputTarget) => jalankan(() => api.post('/api/v1/interview-targets', v))
  const simpanEdit = (id: string, v: InputTarget) => jalankan(() => api.patch(`/api/v1/interview-targets/${id}`, v))
  const jadikanUtama = (id: string) => jalankan(() => api.patch(`/api/v1/interview-targets/${id}`, { is_default: true }))
  const hapusTarget = (id: string) => jalankan(() => api.del(`/api/v1/interview-targets/${id}`))

  const targets = daftar.data?.targets ?? []

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman judul="Target pekerjaan" sub="Posisi apa pun yang ingin kamu latih. Rina menyesuaikan pertanyaan dengan target ini." />
      {error && <PesanError>{error}</PesanError>}

      {mode === 'baru' ? (
        <section className="kartu p-5">
          <h2 className="mb-3 font-display text-[18px] font-bold">Target baru</h2>
          <FormTarget awal={{ is_default: targets.length === 0 }} sibuk={sibuk} onKirim={(v) => void simpanBaru(v)} onBatal={() => setMode('lihat')} />
        </section>
      ) : (
        <Tombol onClick={() => setMode('baru')}>+ Tambah target</Tombol>
      )}

      {daftar.memuat && <Memuat />}
      {daftar.error && <KotakError pesan={daftar.error} onUlang={() => void daftar.muat()} />}
      {daftar.data && targets.length === 0 && mode !== 'baru' && <Kosong>Belum ada target pekerjaan. Tambahkan satu, atau isi langsung saat memulai latihan.</Kosong>}

      <ul className="space-y-3">
        {targets.map((t) => (
          <li key={t.id} className="kartu p-5">
            {mode === t.id ? (
              <FormTarget awal={t} sibuk={sibuk} labelKirim="Simpan perubahan" onKirim={(v) => void simpanEdit(t.id, v)} onBatal={() => setMode('lihat')} />
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-[18px] font-bold">
                      {t.target_role}
                      {t.is_default && <span className="pill ml-2 align-middle text-[11px]">Utama</span>}
                    </h3>
                    <p className="text-[13px] text-muted">
                      {t.company_name ?? 'Perusahaan belum diisi'} · {JENIS_INTERVIEW[t.interview_type]?.nama ?? t.interview_type} · {TINGKAT_PENGALAMAN[t.experience_level] ?? t.experience_level} · {BAHASA_INTERVIEW[t.interview_language] ?? t.interview_language}
                    </p>
                  </div>
                  <Link to={`/latihan?target=${t.id}`} className="btn btn-accent px-4">Latihan</Link>
                </div>
                {t.job_description && (
                  <details className="mt-2 text-[14px]">
                    <summary className="cursor-pointer font-semibold">Deskripsi pekerjaan</summary>
                    <p className="mt-1 whitespace-pre-line text-muted">{t.job_description}</p>
                  </details>
                )}
                {t.additional_context && <p className="mt-2 text-[13px] text-muted">Konteks: {t.additional_context}</p>}
                <p className="mt-2 text-[12px] text-muted">Diperbarui {tanggalID(t.updated_at)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Tombol varian="secondary" onClick={() => setMode(t.id)}>Edit</Tombol>
                  {!t.is_default && <Tombol varian="ghost" disabled={sibuk} onClick={() => void jadikanUtama(t.id)}>Jadikan utama</Tombol>}
                  {hapus === t.id ? (
                    <>
                      <Tombol disabled={sibuk} onClick={() => void hapusTarget(t.id)}>Ya, hapus</Tombol>
                      <Tombol varian="ghost" onClick={() => setHapus(null)}>Batal</Tombol>
                    </>
                  ) : (
                    <Tombol varian="ghost" onClick={() => setHapus(t.id)}>Hapus</Tombol>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
