import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { Tombol } from '../../components/ui'
import { IconArrowLeft, IconDownload, IconTrash } from '../../components/ui/Icons'
import { Dialog } from '../../components/ui/Overlay'
import { StatusBanner } from '../../components/ui/StatusBlock'
import { JudulHalaman, KotakError, Kosong, Memuat, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { STATUS_SESI, tanggalID } from '../../lib/label'
import type { DaftarConsent, InfoPrivasi, JenisConsent, SesiWawancara } from '../../lib/tipeApi'

const JENIS: Record<JenisConsent, { judul: string; ket: string }> = {
  microphone: { judul: 'Mikrofon', ket: 'Dipakai hanya saat kamu menekan “Mulai menjawab” di latihan suara.' },
  camera: { judul: 'Kamera', ket: 'Hanya pratinjau lokal opsional; tidak direkam, dikirim, atau dianalisis.' },
  analytics: { judul: 'Analitik penggunaan', ket: 'Data pemakaian anonim untuk memperbaiki aplikasi.' },
  research: { judul: 'Riset pengembangan', ket: 'Jawaban latihan tanpa identitas untuk meneliti kualitas umpan balik.' },
  audio_storage: { judul: 'Penyimpanan audio', ket: 'Saat ini tidak dipakai: server tidak menyimpan rekaman suara.' },
}

export default function Privasi() {
  const nav = useNavigate()
  const { keluar } = useAuth()
  const info0 = useMuat(() => api.get<InfoPrivasi>('/api/v1/privacy'))
  const consent = useMuat(() => api.get<DaftarConsent>('/api/v1/consents'))
  const sesi = useMuat(() => api.get<{ sessions: SesiWawancara[] }>('/api/v1/interview/sessions'))
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [hapusSesiId, setHapusSesiId] = useState<string | null>(null)
  const [teksHapus, setTeksHapus] = useState('')
  const [sibuk, setSibuk] = useState(false)

  const aktif = (j: JenisConsent) => consent.data?.active.find((c) => c.consent_type === j && c.granted)
  const sesiAkanDihapus = sesi.data?.sessions.find((s) => s.id === hapusSesiId) ?? null

  async function ubahConsent(j: JenisConsent, beri: boolean) {
    setError(null)
    try {
      if (beri) await api.post('/api/v1/consents', { consent_type: j, granted: true, policy_version: 'v1' })
      else await api.post(`/api/v1/consents/${j}/revoke`)
      await consent.muat()
    } catch (e) {
      setError(pesanError(e))
    }
  }

  async function ekspor() {
    setError(null)
    setSibuk(true)
    try {
      const data = await api.get<unknown>('/api/v1/privacy/export')
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `incarrier-data-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      setInfo('File JSON berisi seluruh data akunmu sudah diunduh.')
    } catch (e) {
      setError(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  async function hapusSatuSesi(id: string) {
    setError(null)
    try {
      await api.del(`/api/v1/interview/sessions/${id}`)
      setHapusSesiId(null)
      await sesi.muat()
      setInfo('Sesi beserta transkrip, evaluasi, dan laporannya sudah dihapus.')
    } catch (e) {
      setError(pesanError(e))
    }
  }

  async function hapusAkun() {
    setError(null)
    setSibuk(true)
    try {
      await api.del('/api/v1/account')
      await keluar().catch(() => {})
      nav('/', { replace: true })
    } catch (e) {
      setError(pesanError(e))
      setSibuk(false)
    }
  }

  return (
    <div className="masuk-berurutan max-w-[720px] space-y-6 pb-10">
      <div>
        <Link to="/pengaturan" className="btn btn-tertiary -ml-2 mb-2 px-2.5 text-text-muted">
          <IconArrowLeft size={18} />
          Kembali ke Pengaturan
        </Link>
        <JudulHalaman judul="Privasi & data" sub="Kendalikan izin, unduh salinan data, atau hapus datamu." />
      </div>

      {error && <PesanError>{error}</PesanError>}
      {info && <StatusBanner tone="success">{info}</StatusBanner>}

      <section className="card space-y-3 p-5 md:p-6">
        <h2 className="type-h2 text-text">Data apa yang diproses</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[0.9375rem] text-text">
          <li>
            Profil persiapan, target pekerjaan, sesi latihan, laporan, dan progres belajar disimpan per akun di server InCarrier
            {info0.data ? (info0.data.data_storage_policy.cross_account_access ? '.' : ' dan tidak bisa diakses akun lain.') : '.'}
          </li>
          <li>
            Latihan wawancara: server hanya menerima <strong>teks transkrip</strong> yang sudah kamu periksa.
            {info0.data &&
              ` Rekaman suara ${info0.data.data_storage_policy.raw_audio_stored ? 'disimpan' : 'tidak disimpan'}; video ${info0.data.data_storage_policy.raw_video_stored ? 'disimpan' : 'tidak disimpan'}.`}
          </li>
          <li>Pengenalan suara dijalankan oleh browser. Mode ketik selalu tersedia.</li>
          <li>
            Evaluasi, skor, dan laporan dibuat oleh layanan AI/ML. Server memverifikasi bahwa kutipan bukti benar-benar ada di transkripmu dan menyimpan hasilnya apa adanya.
          </li>
          {info0.data?.data_storage_policy.transcripts_redacted_in_logs && (
            <li>Isi transkrip disamarkan di log server.</li>
          )}
        </ul>
        {info0.data?.backup_retention_note && (
          <p className="type-caption text-text-muted">{info0.data.backup_retention_note}</p>
        )}
      </section>

      <section className="card p-5 md:p-6" aria-labelledby="judul-izin">
        <h2 id="judul-izin" className="type-h2 text-text">
          Izin
        </h2>
        {consent.memuat && <Memuat />}
        {consent.error && <KotakError pesan={consent.error} onUlang={() => void consent.muat()} />}
        {consent.data && (
          <ul className="mt-2 divide-y divide-border">
            {(Object.keys(JENIS) as JenisConsent[]).map((j) => {
              const c = aktif(j)
              return (
                <li key={j} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="type-body font-semibold text-text">{JENIS[j].judul}</p>
                    <p className="type-caption text-text-muted">{JENIS[j].ket}</p>
                    {c && (
                      <p className="type-caption mt-0.5 text-brand">
                        Diberikan {tanggalID(c.granted_at)} · kebijakan {c.policy_version}
                      </p>
                    )}
                  </div>
                  {j === 'audio_storage' ? (
                    <span className="type-caption shrink-0 text-text-muted">Tidak aktif</span>
                  ) : (
                    <Tombol
                      varian={c ? 'secondary' : 'tertiary'}
                      className="shrink-0 self-start sm:self-auto"
                      onClick={() => void ubahConsent(j, !c)}
                    >
                      {c ? 'Cabut izin' : 'Izinkan'}
                    </Tombol>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        {consent.data && consent.data.history.length > 0 && (
          <details className="type-caption mt-3 text-text-muted">
            <summary className="cursor-pointer py-3 font-semibold text-brand">
              Riwayat izin ({consent.data.history.length})
            </summary>
            <ul className="mt-2 space-y-1">
              {consent.data.history.map((c) => (
                <li key={c.id}>
                  {JENIS[c.consent_type]?.judul ?? c.consent_type}: {c.granted ? 'diizinkan' : 'ditolak'}{' '}
                  {tanggalID(c.granted_at)}
                  {c.revoked_at ? `, dicabut ${tanggalID(c.revoked_at)}` : ''}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className="card space-y-3 p-5 md:p-6">
        <h2 className="type-h2 text-text">Unduh data</h2>
        <p className="type-body text-text-muted">
          Unduh seluruh data pribadi akunmu dalam satu file JSON.
        </p>
        <Tombol varian="secondary" disabled={sibuk} onClick={() => void ekspor()}>
          <IconDownload size={18} />
          Unduh data (JSON)
        </Tombol>
      </section>

      <section className="card space-y-3 p-5 md:p-6" aria-labelledby="judul-sesi">
        <h2 id="judul-sesi" className="type-h2 text-text">
          Hapus sesi latihan
        </h2>
        {sesi.data && sesi.data.sessions.length === 0 && <Kosong>Belum ada sesi.</Kosong>}
        {sesi.data && sesi.data.sessions.length > 0 && (
          <ul className="divide-y divide-border">
            {sesi.data.sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="type-label truncate text-text">{s.target_role}</p>
                  <p className="type-caption text-text-muted">
                    {tanggalID(s.created_at)} · {STATUS_SESI[s.status]}
                  </p>
                </div>
                <Tombol
                  varian="tertiary"
                  className="shrink-0 text-error hover:bg-error-bg"
                  onClick={() => setHapusSesiId(s.id)}
                >
                  <IconTrash size={16} />
                  Hapus
                </Tombol>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Danger Zone */}
      <section className="card space-y-4 border-error/40 p-5 md:p-6">
        <h2 className="type-h2 text-error">Hapus akun permanen</h2>
        <p className="type-body text-text-muted">
          Akun dan seluruh data turunannya (profil, target, latihan, laporan, progres) dihapus permanen dari database utama. Tindakan ini tidak bisa dibatalkan.
        </p>
        <label className="block">
          <span className="label-kecil">
            Ketik <strong>HAPUS</strong> untuk konfirmasi
          </span>
          <input
            className={`${kelasInput} mt-1.5`}
            value={teksHapus}
            onChange={(e) => setTeksHapus(e.target.value)}
            placeholder="HAPUS"
          />
        </label>
        <Tombol
          varian="destructive"
          disabled={teksHapus !== 'HAPUS' || sibuk}
          onClick={() => void hapusAkun()}
        >
          Hapus akun permanen
        </Tombol>
      </section>

      <Dialog
        open={Boolean(sesiAkanDihapus)}
        onClose={() => setHapusSesiId(null)}
        title="Hapus sesi latihan?"
        description="Transkrip, evaluasi, dan laporan sesi ini akan dihapus permanen."
      >
        {sesiAkanDihapus && (
          <div className="space-y-4">
            <p className="type-body text-text">
              Hapus sesi <strong>{sesiAkanDihapus.target_role}</strong> ({tanggalID(sesiAkanDihapus.created_at)})?
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <Tombol varian="secondary" onClick={() => setHapusSesiId(null)}>
                Batal
              </Tombol>
              <Tombol varian="destructive" onClick={() => void hapusSatuSesi(sesiAkanDihapus.id)}>
                Ya, hapus sesi
              </Tombol>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
