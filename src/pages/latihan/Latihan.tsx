import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FormTarget } from '../../components/FormTarget'
import { ScenePlaceholder } from '../../components/rina/Rina'
import { Tombol } from '../../components/ui'
import { IconArrowRight, IconCheck, IconMic, IconVideo, IconVideoOff } from '../../components/ui/Icons'
import { StatusBanner } from '../../components/ui/StatusBlock'
import { JudulHalaman, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, ApiError, buatIdempotencyKey, pesanError, requestRaw } from '../../lib/api'
import { JENIS_INTERVIEW, STATUS_SESI, TINGKAT_PENGALAMAN, tanggalID } from '../../lib/label'
import { dukungan } from '../../lib/suara'
import type { InputTarget, Pengaturan, SesiAktif, SesiBaru, TargetWawancara } from '../../lib/tipeApi'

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
      onHasil(
        false,
        nama === 'NotAllowedError'
          ? 'Izin mikrofon ditolak.'
          : nama === 'NotFoundError'
            ? 'Mikrofon tidak ditemukan.'
            : 'Mikrofon tidak bisa dipakai.',
      )
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tombol varian="secondary" onClick={() => (aktif ? stop.current() : void mulai())}>
        <IconMic size={18} />
        {aktif ? 'Matikan uji mic' : 'Uji mikrofon'}
      </Tombol>
      <div
        className="h-2.5 min-w-[140px] flex-1 overflow-hidden rounded-full bg-surface-sunken"
        role="meter"
        aria-label="Level input mikrofon"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(level * 100)}
      >
        <div
          className="h-full bg-brand transition-[width] duration-75"
          style={{ width: `${level * 100}%` }}
        />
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
    <div className="space-y-2 border-t border-border pt-3">
      <Tombol varian="tertiary" onClick={() => void toggle()}>
        {aktif ? <IconVideoOff size={18} /> : <IconVideo size={18} />}
        {aktif ? 'Matikan pratinjau kamera' : 'Pratinjau kamera (opsional)'}
      </Tombol>
      <video
        ref={ref}
        autoPlay
        muted
        playsInline
        className={`w-full max-w-[260px] rounded-[12px] bg-surface-inverse [transform:scaleX(-1)] ${aktif ? '' : 'hidden'}`}
        aria-label="Pratinjau kamera lokal"
      />
      <p className="type-caption text-text-muted">
        Hanya ditampilkan di perangkatmu; tidak direkam, dikirim, atau dianalisis.
      </p>
      {error && <p className="type-caption text-warning">{error}</p>}
    </div>
  )
}

export default function Latihan() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const daftarTarget = useMuat(() => api.get<{ targets: TargetWawancara[]; total: number }>('/api/v1/interview-targets'))
  const aktif = useMuat(() => api.get<SesiAktif>('/api/v1/interview/sessions/active'))
  const setelan = useMuat(() => api.get<Pengaturan>('/api/v1/settings'))

  const [sumberTarget, setSumberTarget] = useState<'pilih' | 'baru' | null>(null)
  const [targetId, setTargetId] = useState(params.get('target') ?? '')
  const [jumlah, setJumlah] = useState(5)
  const [mode, setMode] = useState<'voice' | 'text' | null>(null)
  const [mic, setMic] = useState<{ ok: boolean; pesan?: string } | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aiBelumSiap, setAiBelumSiap] = useState(false)
  const kunci = useRef<string | null>(null)

  useEffect(() => {
    requestRaw<{ checks?: { ai_service?: string } }>('GET', '/health/ready')
      .then((res) => setAiBelumSiap(res?.checks?.ai_service === 'not_configured'))
      .catch(() => {})
  }, [])

  const targets = daftarTarget.data?.targets ?? []
  const targetAktif = targetId || targets.find((t) => t.is_default)?.id || targets[0]?.id || ''
  const sumber = sumberTarget ?? (targets.length ? 'pilih' : 'baru')
  const modeAktif = mode ?? setelan.data?.input_method ?? 'text'
  const suaraDidukung = dukungan.stt && dukungan.tts && dukungan.mic
  const targetDipilih = targets.find((x) => x.id === targetAktif)

  function ubah<T>(set: (v: T) => void) {
    return (v: T) => {
      kunci.current = null
      set(v)
    }
  }

  async function catatIzinMic(ok: boolean, pesan?: string) {
    setMic({ ok, pesan })
    if (ok) {
      await api
        .post('/api/v1/consents', { consent_type: 'microphone', granted: true, policy_version: 'v1' })
        .catch(() => {})
    }
  }

  async function mulai(input: { interview_target_id: string } | InputTarget) {
    if (sibuk) return
    setSibuk(true)
    setError(null)
    try {
      if (modeAktif === 'voice') {
        await api.post('/api/v1/consents', { consent_type: 'microphone', granted: true, policy_version: 'v1' })
      }
      kunci.current ??= buatIdempotencyKey('sesi')
      const { is_default: _abaikan, interview_language, ...sisa } = input as InputTarget
      void _abaikan
      const isian =
        'interview_target_id' in input
          ? input
          : { ...sisa, interview_language, locale: interview_language }
      const d = await api.post<SesiBaru>(
        '/api/v1/interview/sessions',
        { ...isian, modality: modeAktif, total_questions: jumlah },
        { idempotencyKey: kunci.current },
      )
      nav(`/latihan/sesi/${d.session.id}`)
    } catch (e) {
      if (e instanceof ApiError && !e.retryable) kunci.current = null
      setError(pesanError(e))
      setSibuk(false)
    }
  }

  const sesiAktif = aktif.data?.session

  return (
    <div className="space-y-6 pb-8">
      <JudulHalaman
        judul="Latihan wawancara"
        sub="Atur target posisi dan mode jawaban sebelum masuk ke ruang wawancara bersama Rina."
        aksi={
          <Link to="/laporan" className="btn btn-secondary">
            Riwayat laporan
          </Link>
        }
      />

      {aiBelumSiap && (
        <StatusBanner tone="warning" title="Layanan AI belum dikonfigurasi">
          Backend melaporkan layanan AI/ML belum terhubung. Pembuatan pertanyaan otomatis dan evaluasi AI belum tersedia sampai layanan AI aktif.
        </StatusBanner>
      )}

      {sesiAktif && (
        <StatusBanner
          tone="info"
          title="Ada sesi wawancara yang belum selesai"
          action={
            <Link to={`/latihan/sesi/${sesiAktif.id}`} className="btn btn-primary">
              Lanjutkan sesi
              <IconArrowRight size={18} />
            </Link>
          }
        >
          {sesiAktif.target_role}
          {sesiAktif.company_name ? ` · ${sesiAktif.company_name}` : ''} · {STATUS_SESI[sesiAktif.status]} · {tanggalID(sesiAktif.created_at)}
        </StatusBanner>
      )}

      {/* Responsive layout per P07 spec: Desktop 7/5 (options left, sticky summary right), Tablet/Mobile stacked */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="min-w-0 space-y-6">
          {/* 1. Target posisi */}
          <section className="card space-y-4 p-5 md:p-6" aria-labelledby="judul-target">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="judul-target" className="type-h2 text-text">
                1. Posisi yang dilatih
              </h2>
              <Link to="/target" className="type-label text-brand hover:underline">
                Kelola target
              </Link>
            </div>

            <div className="flex gap-1 rounded-[12px] bg-surface-sunken p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={sumber === 'pilih'}
                disabled={!targets.length}
                onClick={() => ubah(setSumberTarget)('pilih')}
                className={`min-h-[44px] flex-1 rounded-[8px] px-3 text-[0.875rem] font-semibold transition-colors disabled:opacity-50 ${
                  sumber === 'pilih' ? 'bg-surface text-text shadow-[var(--shadow-raised)]' : 'text-text-muted'
                }`}
              >
                Target tersimpan ({targets.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sumber === 'baru'}
                onClick={() => ubah(setSumberTarget)('baru')}
                className={`min-h-[44px] flex-1 rounded-[8px] px-3 text-[0.875rem] font-semibold transition-colors ${
                  sumber === 'baru' ? 'bg-surface text-text shadow-[var(--shadow-raised)]' : 'text-text-muted'
                }`}
              >
                Isi langsung
              </button>
            </div>

            {error && <PesanError>{error}</PesanError>}

            {sumber === 'pilih' ? (
              <div className="space-y-3">
                <label className="block">
                  <span className="label-kecil">Pilih target karier</span>
                  <select
                    className={`${kelasInput} mt-1.5`}
                    value={targetAktif}
                    onChange={(e) => ubah(setTargetId)(e.target.value)}
                  >
                    {targets.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.target_role}
                        {x.company_name ? ` · ${x.company_name}` : ''}
                        {x.is_default ? ' (utama)' : ''}
                      </option>
                    ))}
                  </select>
                </label>
                {targetDipilih && (
                  <p className="type-caption text-text-muted">
                    {JENIS_INTERVIEW[targetDipilih.interview_type]?.nama ?? targetDipilih.interview_type} ·{' '}
                    {TINGKAT_PENGALAMAN[targetDipilih.experience_level] ?? targetDipilih.experience_level} ·{' '}
                    {targetDipilih.interview_language}
                    {targetDipilih.job_description ? ' · deskripsi pekerjaan terlampir' : ''}
                  </p>
                )}
              </div>
            ) : (
              <FormTarget
                denganDefault={false}
                sibuk={sibuk}
                labelKirim={sibuk ? 'Menyiapkan sesi…' : `Mulai simulasi ${jumlah} pertanyaan`}
                onKirim={(v) => void mulai(v)}
              />
            )}
          </section>

          {/* 2. Pengaturan sesi */}
          <section className="card space-y-4 p-5 md:p-6" aria-labelledby="judul-atur">
            <h2 id="judul-atur" className="type-h2 text-text">
              2. Pengaturan sesi
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label-kecil">Jumlah pertanyaan (1–30)</span>
                <select
                  className={`${kelasInput} mt-1.5`}
                  value={jumlah}
                  onChange={(e) => ubah(setJumlah)(Number(e.target.value))}
                >
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} pertanyaan
                    </option>
                  ))}
                </select>
              </label>

              <fieldset>
                <legend className="label-kecil">Cara menjawab</legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={modeAktif === 'text'}
                    onClick={() => ubah(setMode)('text')}
                    className={`opsi flex items-center justify-center px-3 text-[0.875rem] font-semibold ${
                      modeAktif === 'text' ? 'text-brand' : 'text-text'
                    }`}
                    data-dipilih={modeAktif === 'text'}
                  >
                    Ketik
                  </button>
                  <button
                    type="button"
                    aria-pressed={modeAktif === 'voice'}
                    disabled={!suaraDidukung}
                    onClick={() => ubah(setMode)('voice')}
                    className={`opsi flex items-center justify-center px-3 text-[0.875rem] font-semibold disabled:opacity-50 ${
                      modeAktif === 'voice' ? 'text-brand' : 'text-text'
                    }`}
                    data-dipilih={modeAktif === 'voice'}
                  >
                    Suara
                  </button>
                </div>
              </fieldset>
            </div>
            <p className="type-caption rounded-[8px] bg-surface-sunken px-3.5 py-2.5 text-text-muted">
              Pertanyaan disusun secara adaptif oleh AI berdasarkan target pekerjaan, deskripsi lowongan (bila ada), profilmu, dan jawaban sebelumnya. Pertanyaan lanjutan sudah termasuk dalam batas {jumlah} pertanyaan.
            </p>
          </section>

          {/* 3. Cek perangkat (suara & pratinjau kamera lokal opsional) */}
          <section className="card space-y-3 p-5 md:p-6" aria-labelledby="judul-cek">
            <h2 id="judul-cek" className="type-h2 text-text">
              3. Cek perangkat
            </h2>
            <ul className="space-y-2 text-[0.875rem] text-text">
              <li className="flex items-start gap-2">
                <IconCheck size={18} className={dukungan.tts ? 'mt-0.5 text-success' : 'mt-0.5 text-text-muted'} />
                <span>
                  Suara Rina (TTS neural AI):{' '}
                  {dukungan.tts ? 'aktif dengan fallback suara browser' : 'tidak didukung, pertanyaan tampil sebagai teks'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <IconCheck size={18} className={dukungan.stt ? 'mt-0.5 text-success' : 'mt-0.5 text-text-muted'} />
                <span>
                  Pengenalan suara (STT):{' '}
                  {dukungan.serverStt
                    ? 'didukung Transkrip AI di semua browser'
                    : dukungan.browserStt
                      ? 'didukung mode Live Browser'
                      : 'tidak didukung, gunakan mode ketik'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <IconCheck size={18} className={navigator.onLine ? 'mt-0.5 text-success' : 'mt-0.5 text-warning'} />
                <span>
                  Koneksi: {navigator.onLine ? 'online' : 'offline, evaluasi jawaban membutuhkan internet'}
                </span>
              </li>
              {mic && (
                <li className="flex items-start gap-2">
                  <IconCheck size={18} className={mic.ok ? 'mt-0.5 text-success' : 'mt-0.5 text-warning'} />
                  <span>{mic.ok ? 'Mikrofon berfungsi' : mic.pesan}</span>
                </li>
              )}
            </ul>

            {dukungan.mic && <UjiMic onHasil={(ok, p) => void catatIzinMic(ok, p)} />}

            {modeAktif === 'voice' && (
              <p className="type-caption text-text-muted">
                Mikrofon hanya aktif saat kamu menekan “Mulai menjawab”. Audio ditranskrip sementara lewat layanan AI atau browser; rekaman suara mentah tidak disimpan di server.
              </p>
            )}
            {mic && !mic.ok && modeAktif === 'voice' && (
              <p className="type-caption text-warning">
                Kamu bisa beralih ke mode ketik dan tetap melanjutkan latihan.
              </p>
            )}

            <PratinjauKamera />
          </section>
        </div>

        {/* Sticky summary panel on Desktop (5 cols), stacked on Tablet/Mobile */}
        <aside className="min-w-0 space-y-4 xl:sticky xl:top-6" aria-label="Ringkasan sesi">
          <div className="card space-y-4 p-5 md:p-6">
            <ScenePlaceholder id="S-03" note="Rina menyiapkan catatan simulasi" />

            <div className="space-y-2">
              <h2 className="type-h3 text-text">Ringkasan sesi</h2>
              <dl className="divide-y divide-border text-[0.875rem]">
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-text-muted">Target</dt>
                  <dd className="text-right font-semibold text-text">
                    {sumber === 'pilih'
                      ? targetDipilih?.target_role ?? 'Belum dipilih'
                      : 'Diisi langsung di formulir'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-text-muted">Jumlah pertanyaan</dt>
                  <dd className="font-semibold tabular-nums text-text">{jumlah} pertanyaan</dd>
                </div>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-text-muted">Mode jawaban</dt>
                  <dd className="font-semibold text-text">
                    {modeAktif === 'voice' ? 'Suara & teks' : 'Teks'}
                  </dd>
                </div>
              </dl>
            </div>

            {sumber === 'pilih' ? (
              <Tombol
                besar
                penuh
                disabled={sibuk || !targetAktif}
                onClick={() => void mulai({ interview_target_id: targetAktif })}
              >
                {sibuk ? 'Menyiapkan sesi…' : `Mulai simulasi ${jumlah} pertanyaan`}
                {!sibuk && <IconArrowRight size={18} />}
              </Tombol>
            ) : (
              <p className="type-caption text-text-muted">
                Lengkapi posisi di formulir “Isi langsung” lalu tekan tombol mulai di bawah formulir.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
