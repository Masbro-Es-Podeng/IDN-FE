import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { Tombol } from '../../components/ui'
import { JudulHalaman, Kosong, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, pesanError } from '../../lib/api'
import { STATUS_SESI, tanggalID } from '../../lib/label'
import { dukungan } from '../../lib/suara'
import type { DaftarKarier, DetailSesi, Pengaturan, ProfilSkill, SesiWawancara, TingkatPengalaman } from '../../lib/tipeApi'

const PENGALAMAN: { id: TingkatPengalaman; label: string }[] = [
  { id: 'none', label: 'Belum ada' },
  { id: 'beginner', label: 'Pemula' },
  { id: 'intermediate', label: 'Menengah' },
  { id: 'advanced', label: 'Berpengalaman' },
]

/** Uji mikrofon lokal: level input nyata dari AnalyserNode; audio tidak direkam/dikirim. */
function UjiMic({ onHasil }: { onHasil: (ok: boolean, pesan?: string) => void }) {
  const [level, setLevel] = useState(0)
  const [aktif, setAktif] = useState(false)
  const stop = useRef<() => void>(() => {})

  useEffect(() => () => stop.current(), [])

  async function mulai() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const an = ctx.createAnalyser()
      an.fftSize = 512
      ctx.createMediaStreamSource(stream).connect(an)
      const buf = new Uint8Array(an.frequencyBinCount)
      let raf = 0
      const loop = () => {
        an.getByteTimeDomainData(buf)
        let maks = 0
        for (const v of buf) maks = Math.max(maks, Math.abs(v - 128))
        setLevel(Math.min(1, maks / 64))
        raf = requestAnimationFrame(loop)
      }
      loop()
      setAktif(true)
      onHasil(true)
      stop.current = () => {
        cancelAnimationFrame(raf)
        stream.getTracks().forEach((t) => t.stop())
        void ctx.close()
        setAktif(false)
        setLevel(0)
      }
    } catch (e) {
      const nama = (e as DOMException).name
      onHasil(false, nama === 'NotAllowedError' ? 'Izin mikrofon ditolak.' : nama === 'NotFoundError' ? 'Mikrofon tidak ditemukan.' : 'Mikrofon tidak bisa dipakai.')
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Tombol varian="secondary" onClick={() => (aktif ? stop.current() : void mulai())}>{aktif ? 'Matikan mic' : 'Uji mikrofon'}</Tombol>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary" role="meter" aria-label="Level input mikrofon" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)}>
        <div className="h-full bg-accent transition-[width] duration-75" style={{ width: `${level * 100}%` }} />
      </div>
    </div>
  )
}

function PratinjauKamera() {
  const ref = useRef<HTMLVideoElement>(null)
  const [aktif, setAktif] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const stream = useRef<MediaStream | null>(null)
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), [])
  async function toggle() {
    if (aktif) {
      stream.current?.getTracks().forEach((t) => t.stop())
      stream.current = null
      return setAktif(false)
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: true })
      if (ref.current) ref.current.srcObject = stream.current
      setAktif(true)
      setError(null)
    } catch {
      setError('Kamera tidak bisa dibuka. Latihan tetap bisa dilakukan tanpa kamera.')
    }
  }
  return (
    <div>
      <Tombol varian="ghost" onClick={() => void toggle()}>{aktif ? 'Matikan pratinjau kamera' : 'Pratinjau kamera (opsional)'}</Tombol>
      <video ref={ref} autoPlay muted playsInline className={`mt-2 w-full max-w-[240px] rounded-xl bg-primary ${aktif ? '' : 'hidden'}`} aria-label="Pratinjau kamera lokal" />
      <p className="mt-1 text-[12px] text-muted">Hanya ditampilkan di perangkatmu; tidak direkam, dikirim, atau dianalisis.</p>
      {error && <p className="text-[13px]">{error}</p>}
    </div>
  )
}

export default function Latihan() {
  const nav = useNavigate()
  const { me } = useAuth()
  const profil = useMuat(() => api.get<ProfilSkill>('/api/v1/skill-profile'))
  const katalog = useMuat(() => api.get<DaftarKarier>('/api/v1/careers'))
  const sesi = useMuat(() => api.get<{ sessions: SesiWawancara[] }>('/api/v1/interview/sessions'))
  const setelan = useMuat(() => api.get<Pengaturan>('/api/v1/settings'))

  const [karier, setKarier] = useState('')
  const [peran, setPeran] = useState('')
  const [pengalaman, setPengalaman] = useState<TingkatPengalaman>((me?.profile.experience_level as TingkatPengalaman) ?? 'beginner')
  const [jumlah, setJumlah] = useState<3 | 5>(3)
  const [mode, setMode] = useState<'voice' | 'text' | null>(null)
  const [mic, setMic] = useState<{ ok: boolean; pesan?: string } | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const targets = profil.data?.target_careers ?? []
  const pilihanKarier = [...targets.map((t) => ({ slug: t.slug, title: t.title })), ...(katalog.data?.careers ?? []).filter((c) => !targets.some((t) => t.slug === c.slug))]
  const karierAktif = karier || targets.find((t) => t.is_primary)?.slug || pilihanKarier[0]?.slug || ''
  const judulKarier = pilihanKarier.find((c) => c.slug === karierAktif)?.title ?? ''
  const modeAktif = mode ?? setelan.data?.input_method ?? 'text'
  const suaraDidukung = dukungan.stt && dukungan.tts && dukungan.mic

  async function catatIzinMic(ok: boolean, pesan?: string) {
    setMic({ ok, pesan })
    if (ok) {
      try {
        await api.post('/api/v1/consents', { consent_type: 'microphone', granted: true, policy_version: 'v1' })
      } catch {
        /* consent gagal dicatat tidak menghalangi uji lokal */
      }
    }
  }

  async function mulai() {
    setSibuk(true)
    setError(null)
    try {
      if (modeAktif === 'voice') await api.post('/api/v1/consents', { consent_type: 'microphone', granted: true, policy_version: 'v1' })
      const d = await api.post<DetailSesi>('/api/v1/interview/sessions', {
        career_slug: karierAktif || undefined,
        target_role: (peran.trim() || judulKarier || me?.profile.target_role || 'Posisi umum').slice(0, 160),
        experience_level: pengalaman,
        locale: 'id-ID',
        modality: modeAktif,
        total_questions: jumlah,
      })
      nav(`/latihan/sesi/${d.session.id}`)
    } catch (e) {
      setError(pesanError(e))
      setSibuk(false)
    }
  }

  const berjalan = (sesi.data?.sessions ?? []).filter((s) => s.status !== 'completed')
  const selesai = (sesi.data?.sessions ?? []).filter((s) => s.status === 'completed')

  return (
    <div className="space-y-5 pb-8">
      <JudulHalaman judul="Latihan wawancara" sub="Simulasi tanya-jawab bersama Rina dengan umpan balik berbasis bukti STAR." />

      {berjalan.length > 0 && (
        <section className="kartu p-4" aria-labelledby="judul-lanjut">
          <h2 id="judul-lanjut" className="font-display text-[17px] font-bold">Lanjutkan sesi</h2>
          <ul className="mt-2 divide-y divide-garis">
            {berjalan.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-[14px]">
                  <span className="font-semibold">{s.target_role}</span>
                  <span className="block text-[12px] text-muted">{s.total_questions} pertanyaan · {s.modality === 'voice' ? 'suara' : 'teks'} · {STATUS_SESI[s.status]} · {tanggalID(s.created_at)}</span>
                </span>
                <Link to={`/latihan/sesi/${s.id}`} className="btn btn-secondary px-4">Lanjutkan</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="kartu space-y-4 p-5" aria-labelledby="judul-atur">
        <h2 id="judul-atur" className="font-display text-[19px] font-bold">Atur sesi baru</h2>
        <label className="block text-[13px]">
          <span className="text-muted">Bidang / pekerjaan</span>
          <select className={`${kelasInput} mt-1`} value={karierAktif} onChange={(e) => setKarier(e.target.value)}>
            {pilihanKarier.map((c) => (
              <option key={c.slug} value={c.slug}>{c.title}</option>
            ))}
          </select>
        </label>
        <label className="block text-[13px]">
          <span className="text-muted">Nama posisi (opsional)</span>
          <input className={`${kelasInput} mt-1`} value={peran} maxLength={160} onChange={(e) => setPeran(e.target.value)} placeholder={judulKarier || 'Misalnya: Staf Administrasi'} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[13px]">
            <span className="text-muted">Tingkat pengalaman</span>
            <select className={`${kelasInput} mt-1`} value={pengalaman} onChange={(e) => setPengalaman(e.target.value as TingkatPengalaman)}>
              {PENGALAMAN.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </label>
          <label className="block text-[13px]">
            <span className="text-muted">Bahasa</span>
            <select className={`${kelasInput} mt-1`} value="id-ID" disabled>
              <option value="id-ID">Bahasa Indonesia</option>
            </select>
            <span className="mt-1 block text-[12px] text-muted">Bahasa Inggris belum tersedia.</span>
          </label>
        </div>
        <fieldset>
          <legend className="text-[13px] text-muted">Jumlah pertanyaan</legend>
          <div className="mt-1 flex gap-2">
            {([3, 5] as const).map((n) => (
              <button key={n} type="button" aria-pressed={jumlah === n} onClick={() => setJumlah(n)} className={`pill min-h-[40px] px-4 ${jumlah === n ? '!bg-primary !text-background' : ''}`}>
                {n} pertanyaan
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[13px] text-muted">Cara menjawab</legend>
          <div className="mt-1 flex gap-2">
            <button type="button" aria-pressed={modeAktif === 'text'} onClick={() => setMode('text')} className={`pill min-h-[40px] px-4 ${modeAktif === 'text' ? '!bg-primary !text-background' : ''}`}>Ketik</button>
            <button type="button" aria-pressed={modeAktif === 'voice'} disabled={!suaraDidukung} onClick={() => setMode('voice')} className={`pill min-h-[40px] px-4 disabled:opacity-50 ${modeAktif === 'voice' ? '!bg-primary !text-background' : ''}`}>Suara</button>
          </div>
        </fieldset>
      </section>

      {/* Device check */}
      <section className="kartu space-y-3 p-5" aria-labelledby="judul-cek">
        <h2 id="judul-cek" className="font-display text-[19px] font-bold">Cek perangkat</h2>
        <ul className="space-y-1.5 text-[14px]">
          <li>{dukungan.tts ? '✓' : '–'} Suara Rina (text-to-speech): {dukungan.tts ? 'didukung' : 'tidak didukung, pertanyaan ditampilkan sebagai teks'}</li>
          <li>{dukungan.stt ? '✓' : '–'} Pengenalan suara: {dukungan.stt ? 'didukung browser ini' : 'tidak didukung, gunakan mode ketik (coba Chrome/Edge)'}</li>
          <li>{navigator.onLine ? '✓' : '–'} Koneksi: {navigator.onLine ? 'online' : 'offline, evaluasi jawaban butuh internet'}</li>
          {mic && <li>{mic.ok ? '✓ Mikrofon berfungsi' : `– ${mic.pesan}`}</li>}
        </ul>
        {dukungan.mic && <UjiMic onHasil={(ok, p) => void catatIzinMic(ok, p)} />}
        {modeAktif === 'voice' && (
          <p className="text-[12px] text-muted">
            Mic hanya aktif saat kamu menekan “Mulai menjawab”. Pengenalan suara diproses oleh browser (pada Chrome/Edge audio dikirim ke layanan vendor browser). Server INKARIER hanya menerima teks yang sudah kamu periksa; rekaman suara tidak disimpan.
          </p>
        )}
        {mic && !mic.ok && modeAktif === 'voice' && <p className="text-[13px]">Kamu bisa beralih ke mode ketik dan tetap melanjutkan latihan.</p>}
        <PratinjauKamera />
      </section>

      {error && <PesanError>{error}</PesanError>}
      <Tombol besar penuh varian="accent" disabled={sibuk || !karierAktif} onClick={() => void mulai()}>
        {sibuk ? 'Menyiapkan sesi…' : `Mulai simulasi ${jumlah} pertanyaan`}
      </Tombol>

      <section aria-labelledby="judul-riwayat">
        <h2 id="judul-riwayat" className="mb-2 font-display text-[19px] font-bold">Riwayat sesi</h2>
        {selesai.length === 0 ? (
          <Kosong>Belum ada sesi yang selesai.</Kosong>
        ) : (
          <ul className="kartu divide-y divide-garis">
            {selesai.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-[14px]">
                  <span className="font-semibold">{s.target_role}</span>
                  <span className="block text-[12px] text-muted">{s.total_questions} pertanyaan · {tanggalID(s.completed_at ?? s.created_at)}</span>
                </span>
                <Link to={`/laporan/${s.id}`} className="text-[13px] font-semibold text-accent-dark hover:underline">Lihat rapor</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
