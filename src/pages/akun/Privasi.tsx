import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { Tombol } from '../../components/ui'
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
  const [hapusSesi, setHapusSesi] = useState<string | null>(null)
  const [teksHapus, setTeksHapus] = useState('')
  const [sibuk, setSibuk] = useState(false)

  const aktif = (j: JenisConsent) => consent.data?.active.find((c) => c.consent_type === j && c.granted)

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
      a.download = `inkarier-data-${new Date().toISOString().slice(0, 10)}.json`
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
      setHapusSesi(null)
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
    <div className="space-y-5 pb-8">
      <JudulHalaman judul="Privasi & data" sub="Kendalikan izin, unduh, atau hapus datamu." />
      {error && <PesanError>{error}</PesanError>}
      {info && <p className="rounded-xl bg-sukses-bg px-3.5 py-2.5 text-[14px]" role="status">{info}</p>}

      <section className="kartu space-y-2 p-5 text-[14px]">
        <h2 className="font-display text-[18px] font-bold">Data apa yang diproses</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Profil persiapan, target pekerjaan, sesi latihan, laporan, dan progres belajar disimpan per akun di server INKARIER{info0.data ? (info0.data.data_storage_policy.cross_account_access ? '.' : ' dan tidak bisa diakses akun lain.') : '.'}</li>
          <li>
            Latihan wawancara: server hanya menerima <strong>teks transkrip</strong> yang sudah kamu periksa.
            {info0.data && ` Rekaman suara ${info0.data.data_storage_policy.raw_audio_stored ? 'disimpan' : 'tidak disimpan'}; video ${info0.data.data_storage_policy.raw_video_stored ? 'disimpan' : 'tidak disimpan'}.`}
          </li>
          <li>Pengenalan suara dijalankan oleh browser (pada Chrome/Edge audio diproses layanan vendor browser). Mode ketik selalu tersedia.</li>
          <li>Evaluasi, skor, dan laporan dibuat oleh layanan AI/ML. Server memverifikasi bahwa kutipan bukti benar-benar ada di transkripmu dan menyimpan hasilnya apa adanya, tanpa membuat angka sendiri.</li>
          {info0.data?.data_storage_policy.transcripts_redacted_in_logs && <li>Isi transkrip disamarkan di log server.</li>}
          <li>Tanpa internet kamu tidak bisa mengirim jawaban untuk dinilai atau membuka materi dari situs luar.</li>
        </ul>
        {info0.data?.backup_retention_note && <p className="text-[13px] text-muted">{info0.data.backup_retention_note}</p>}
      </section>

      <section className="kartu p-5" aria-labelledby="judul-izin">
        <h2 id="judul-izin" className="font-display text-[18px] font-bold">Izin</h2>
        {consent.memuat && <Memuat />}
        {consent.error && <KotakError pesan={consent.error} onUlang={() => void consent.muat()} />}
        {consent.data && (
          <ul className="mt-2 divide-y divide-garis">
            {(Object.keys(JENIS) as JenisConsent[]).map((j) => {
              const c = aktif(j)
              return (
                <li key={j} className="flex items-center justify-between gap-3 py-3">
                  <span>
                    <span className="block text-[15px] font-semibold">{JENIS[j].judul}</span>
                    <span className="block text-[13px] text-muted">{JENIS[j].ket}</span>
                    {c && <span className="block text-[12px] text-muted">Diberikan {tanggalID(c.granted_at)} · kebijakan {c.policy_version}</span>}
                  </span>
                  {j === 'audio_storage' ? (
                    <span className="text-[13px] text-muted">Tidak aktif</span>
                  ) : (
                    <Tombol varian={c ? 'secondary' : 'ghost'} onClick={() => void ubahConsent(j, !c)}>{c ? 'Cabut' : 'Izinkan'}</Tombol>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {consent.data && consent.data.history.length > 0 && (
          <details className="mt-3 text-[13px]">
            <summary className="cursor-pointer font-semibold">Riwayat izin ({consent.data.history.length})</summary>
            <ul className="mt-2 space-y-1 text-muted">
              {consent.data.history.map((c) => (
                <li key={c.id}>{JENIS[c.consent_type]?.judul ?? c.consent_type}: {c.granted ? 'diizinkan' : 'ditolak'} {tanggalID(c.granted_at)}{c.revoked_at ? `, dicabut ${tanggalID(c.revoked_at)}` : ''}</li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className="kartu p-5">
        <h2 className="font-display text-[18px] font-bold">Unduh data</h2>
        <p className="mt-1 text-[14px] text-muted">Seluruh data pribadi akunmu dalam satu file JSON.</p>
        <Tombol className="mt-3" varian="secondary" disabled={sibuk} onClick={() => void ekspor()}>Unduh data (JSON)</Tombol>
      </section>

      <section className="kartu p-5" aria-labelledby="judul-sesi">
        <h2 id="judul-sesi" className="font-display text-[18px] font-bold">Hapus sesi latihan</h2>
        {sesi.data && sesi.data.sessions.length === 0 && <div className="mt-2"><Kosong>Belum ada sesi.</Kosong></div>}
        <ul className="mt-2 divide-y divide-garis">
          {sesi.data?.sessions.map((s) => (
            <li key={s.id} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[14px]">
                  <span className="font-semibold">{s.target_role}</span>
                  <span className="block text-[12px] text-muted">{tanggalID(s.created_at)} · {STATUS_SESI[s.status]}</span>
                </span>
                {hapusSesi === s.id ? (
                  <span className="flex gap-2">
                    <Tombol onClick={() => void hapusSatuSesi(s.id)}>Ya, hapus</Tombol>
                    <Tombol varian="ghost" onClick={() => setHapusSesi(null)}>Batal</Tombol>
                  </span>
                ) : (
                  <Tombol varian="ghost" onClick={() => setHapusSesi(s.id)}>Hapus</Tombol>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-garis-kuat p-5">
        <h2 className="font-display text-[18px] font-bold">Hapus akun</h2>
        <p className="mt-1 text-[14px] text-muted">Akun dan seluruh data turunannya (profil, target, latihan, laporan, progres) dihapus permanen dari database utama. Tindakan ini tidak bisa dibatalkan.</p>
        <label className="mt-3 block text-[13px]">
          <span className="text-muted">Ketik <strong>HAPUS</strong> untuk konfirmasi</span>
          <input className={`${kelasInput} mt-1`} value={teksHapus} onChange={(e) => setTeksHapus(e.target.value)} />
        </label>
        <Tombol className="mt-3" disabled={teksHapus !== 'HAPUS' || sibuk} onClick={() => void hapusAkun()}>Hapus akun permanen</Tombol>
      </section>
    </div>
  )
}
