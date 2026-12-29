import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { FormTarget } from '../../components/FormTarget'
import { ScenePlaceholder } from '../../components/rina/Rina'
import { Status, Tombol } from '../../components/ui'
import { IconArrowRight, IconEdit, IconPlus, IconTrash } from '../../components/ui/Icons'
import { Dialog } from '../../components/ui/Overlay'
import { JudulHalaman, KotakError, Memuat, PesanError, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { BAHASA_INTERVIEW, JENIS_INTERVIEW, TINGKAT_PENGALAMAN, tanggalID } from '../../lib/label'
import type { InputTarget, TargetWawancara } from '../../lib/tipeApi'

export default function Target() {
  const { muatUlang } = useAuth()
  const daftar = useMuat(() => api.get<{ targets: TargetWawancara[]; total: number }>('/api/v1/interview-targets'))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mode, setMode] = useState<'lihat' | 'baru' | 'edit'>('lihat')
  const [hapusId, setHapusId] = useState<string | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const targets = daftar.data?.targets ?? []
  const aktifTarget =
    targets.find((t) => t.id === selectedId) ??
    targets.find((t) => t.is_default) ??
    targets[0] ??
    null
  const targetAkanDihapus = targets.find((t) => t.id === hapusId) ?? null

  async function jalankan(fn: () => Promise<unknown>, resetMode = true) {
    setError(null)
    setSibuk(true)
    try {
      await fn()
      await daftar.muat()
      void muatUlang()
      if (resetMode) setMode('lihat')
      setHapusId(null)
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  const simpanBaru = (v: InputTarget) => jalankan(() => api.post('/api/v1/interview-targets', v))
  const simpanEdit = (id: string, v: InputTarget) =>
    jalankan(() => api.patch(`/api/v1/interview-targets/${id}`, v))
  const jadikanUtama = (id: string) =>
    jalankan(() => api.patch(`/api/v1/interview-targets/${id}`, { is_default: true }), false)
  const hapusTarget = (id: string) =>
    jalankan(async () => {
      await api.del(`/api/v1/interview-targets/${id}`)
      if (selectedId === id) setSelectedId(null)
    })

  return (
    <div className="space-y-6 pb-8">
      <JudulHalaman
        judul="Target pekerjaan"
        sub="Tentukan posisi yang ingin kamu latih. Rina menyesuaikan pertanyaan wawancara berdasarkan target ini."
        aksi={
          mode !== 'baru' ? (
            <Tombol
              onClick={() => {
                setError(null)
                setMode('baru')
              }}
            >
              <IconPlus size={18} />
              Buat target
            </Tombol>
          ) : undefined
        }
      />

      {error && <PesanError>{error}</PesanError>}

      {daftar.memuat && <Memuat pesan="Memuat target pekerjaan…" />}
      {daftar.error && <KotakError pesan={daftar.error} onUlang={() => void daftar.muat()} />}

      {/* Create form view */}
      {mode === 'baru' && (
        <section className="card p-5 md:p-6" aria-labelledby="judul-target-baru">
          <h2 id="judul-target-baru" className="type-h2 mb-4 text-text">
            Target baru
          </h2>
          <FormTarget
            awal={{ is_default: targets.length === 0 }}
            sibuk={sibuk}
            onKirim={(v) => void simpanBaru(v)}
            onBatal={() => setMode('lihat')}
          />
        </section>
      )}

      {/* Empty state with S-02 placeholder */}
      {daftar.data && targets.length === 0 && mode !== 'baru' && (
        <section className="card grid items-center gap-6 p-6 md:grid-cols-[240px_minmax(0,1fr)]">
          <ScenePlaceholder id="S-02" note="Rina menunjuk peta tujuan karier" />
          <div className="space-y-3">
            <h2 className="type-h2 text-text">Belum ada target pekerjaan</h2>
            <p className="type-body max-w-[56ch] text-text-muted">
              Tambahkan posisi yang ingin kamu lamar (beserta deskripsi lowongan bila ada) agar simulasi wawancara dan Learning Path lebih terarah.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Tombol onClick={() => setMode('baru')}>
                <IconPlus size={18} />
                Buat target pertama
              </Tombol>
              <Link to="/latihan" className="btn btn-secondary">
                Langsung ke pengaturan latihan
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Master-detail layout (Desktop 5/7, Tablet/Mobile stacked list + detail/edit) */}
      {daftar.data && targets.length > 0 && mode !== 'baru' && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* Left: Target list rows */}
          <section aria-label="Daftar target pekerjaan" className="card overflow-hidden">
            <ul className="divide-y divide-border">
              {targets.map((t) => {
                const selected = aktifTarget?.id === t.id
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(t.id)
                        setMode('lihat')
                      }}
                      aria-current={selected ? 'true' : undefined}
                      className={`relative flex w-full flex-col items-start gap-1 px-4 py-4 text-left transition-colors ${
                        selected ? 'bg-brand-subtle/60' : 'bg-surface hover:bg-surface-sunken'
                      }`}
                    >
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="absolute top-0 bottom-0 left-0 w-[3px] bg-brand"
                        />
                      )}
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="type-h3 truncate text-text">{t.target_role}</span>
                        {t.is_default && <Status jenis="sukses">Utama</Status>}
                      </div>
                      <span className="type-caption text-text-muted">
                        {t.company_name ?? 'Perusahaan belum diisi'} ·{' '}
                        {JENIS_INTERVIEW[t.interview_type]?.nama ?? t.interview_type} ·{' '}
                        {BAHASA_INTERVIEW[t.interview_language] ?? t.interview_language}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Right: Detail or Edit Form */}
          {aktifTarget && (
            <section className="card space-y-5 p-5 md:p-6" aria-label="Detail target">
              {mode === 'edit' ? (
                <>
                  <h2 className="type-h2 text-text">Ubah target</h2>
                  <FormTarget
                    key={aktifTarget.id}
                    awal={aktifTarget}
                    sibuk={sibuk}
                    labelKirim="Simpan perubahan"
                    onKirim={(v) => void simpanEdit(aktifTarget.id, v)}
                    onBatal={() => setMode('lihat')}
                  />
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="type-h2 text-text">{aktifTarget.target_role}</h2>
                        {aktifTarget.is_default && <Status jenis="sukses">Utama</Status>}
                      </div>
                      <p className="type-body text-text-muted">
                        {aktifTarget.company_name ?? 'Perusahaan belum diisi'}
                      </p>
                    </div>
                    <Link
                      to={`/latihan?target=${aktifTarget.id}`}
                      className="btn btn-primary"
                    >
                      Latihan untuk target ini
                      <IconArrowRight size={18} />
                    </Link>
                  </div>

                  <dl className="grid gap-3 text-[0.875rem] sm:grid-cols-3">
                    <div className="rounded-[8px] bg-surface-sunken p-3">
                      <dt className="type-caption text-text-muted">Jenis wawancara</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {JENIS_INTERVIEW[aktifTarget.interview_type]?.nama ?? aktifTarget.interview_type}
                      </dd>
                    </div>
                    <div className="rounded-[8px] bg-surface-sunken p-3">
                      <dt className="type-caption text-text-muted">Pengalaman</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {TINGKAT_PENGALAMAN[aktifTarget.experience_level] ?? aktifTarget.experience_level}
                      </dd>
                    </div>
                    <div className="rounded-[8px] bg-surface-sunken p-3">
                      <dt className="type-caption text-text-muted">Bahasa wawancara</dt>
                      <dd className="mt-0.5 font-semibold text-text">
                        {BAHASA_INTERVIEW[aktifTarget.interview_language] ?? aktifTarget.interview_language}
                      </dd>
                    </div>
                  </dl>

                  {aktifTarget.job_description && (
                    <div className="space-y-1">
                      <h3 className="type-label text-text">Deskripsi pekerjaan</h3>
                      <p className="type-body max-h-[220px] overflow-y-auto whitespace-pre-line rounded-[8px] border border-border bg-surface-sunken/50 p-3.5 text-[0.9375rem] text-text-muted">
                        {aktifTarget.job_description}
                      </p>
                    </div>
                  )}

                  {aktifTarget.additional_context && (
                    <div className="space-y-1">
                      <h3 className="type-label text-text">Konteks tambahan</h3>
                      <p className="type-body text-text-muted">{aktifTarget.additional_context}</p>
                    </div>
                  )}

                  <p className="type-caption text-text-muted">
                    Terakhir diperbarui {tanggalID(aktifTarget.updated_at)}. Mengubah target tidak mengubah laporan sesi yang sudah lampau.
                  </p>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    <Tombol varian="secondary" onClick={() => setMode('edit')}>
                      <IconEdit size={16} />
                      Edit
                    </Tombol>
                    {!aktifTarget.is_default && (
                      <Tombol
                        varian="tertiary"
                        disabled={sibuk}
                        onClick={() => void jadikanUtama(aktifTarget.id)}
                      >
                        Jadikan utama
                      </Tombol>
                    )}
                    <Tombol
                      varian="tertiary"
                      className="text-error hover:bg-error-bg"
                      onClick={() => setHapusId(aktifTarget.id)}
                    >
                      <IconTrash size={16} />
                      Hapus
                    </Tombol>
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      )}

      {/* Delete confirmation Dialog */}
      <Dialog
        open={Boolean(targetAkanDihapus)}
        onClose={() => setHapusId(null)}
        title="Hapus target pekerjaan?"
        description="Laporan sesi yang pernah dibuat dengan target ini tetap tersimpan di riwayatmu."
      >
        {targetAkanDihapus && (
          <div className="space-y-4">
            <p className="type-body text-text">
              Target <strong>{targetAkanDihapus.target_role}</strong>
              {targetAkanDihapus.company_name ? ` (${targetAkanDihapus.company_name})` : ''} akan dihapus dari daftar.
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <Tombol varian="secondary" onClick={() => setHapusId(null)}>
                Batal
              </Tombol>
              <Tombol
                varian="destructive"
                disabled={sibuk}
                onClick={() => void hapusTarget(targetAkanDihapus.id)}
              >
                {sibuk ? 'Menghapus…' : 'Ya, hapus'}
              </Tombol>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
