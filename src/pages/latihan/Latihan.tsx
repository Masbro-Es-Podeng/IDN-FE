import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FormTarget } from '../../components/FormTarget'
import { Tombol } from '../../components/ui'
import { JudulHalaman, PesanError, kelasInput, useMuat } from '../../components/data/Muat'
import { api, ApiError, buatIdempotencyKey, pesanError, requestRaw } from '../../lib/api'
import { JENIS_INTERVIEW, STATUS_SESI, TINGKAT_PENGALAMAN, tanggalID } from '../../lib/label'
import { dukungan } from '../../lib/suara'
import type { InputTarget, Pengaturan, SesiAktif, SesiBaru, TargetWawancara } from '../../lib/tipeApi'

type SumberSoal = 'auto' | 'ai' | 'deferred'
const SUMBER: { id: SumberSoal; label: string; ket: string }[] = [
  { id: 'auto', label: 'Otomatis', ket: 'Bank soal terkurasi; bila kurang, disiapkan saat sesi dimulai' },
  { id: 'ai', label: 'AI', ket: 'Disusun AI sesuai target, JD, dan profilmu' },
  { id: 'deferred', label: 'Saat mulai', ket: 'Pertanyaan diminta ke AI ketika sesi dimulai' },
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
  const [params] = useSearchParams()
  const daftarTarget = useMuat(() => api.get<{ targets: TargetWawancara[]; total: number }>('/api/v1/interview-targets'))
  const aktif = useMuat(() => api.get<SesiAktif>('/api/v1/interview/sessions/active'))
  const setelan = useMuat(() => api.get<Pengaturan>('/api/v1/settings'))

  const [sumberTarget, setSumberTarget] = useState<'pilih' | 'baru' | null>(null)
  const [targetId, setTargetId] = useState(params.get('target') ?? '')
  const [jumlah, setJumlah] = useState(5)
  const [sumberSoal, setSumberSoal] = useState<SumberSoal>('auto')
  const [mode, setMode] = useState<'voice' | 'text' | null>(null)
  const [mic, setMic] = useState<{ ok: boolean; pesan?: string } | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aiBelumSiap, setAiBelumSiap] = useState(false)
  // Satu Idempotency-Key per isian form: klik ganda / retry jaringan tidak membuat sesi ganda.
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
  const t = targets.find((x) => x.id === targetAktif)

  function ubah<T>(set: (v: T) => void) {
    return (v: T) => {
      kunci.current = null
      set(v)
    }
  }

  async function catatIzinMic(ok: boolean, pesan?: string) {
    setMic({ ok, pesan })
    if (ok) await api.post('/api/v1/consents', { consent_type: 'microphone', granted: true, policy_version: 'v1' }).catch(() => {})
  }

  async function mulai(input: { interview_target_id: string } | InputTarget) {
    setSibuk(true)
    setError(null)
    try {
      if (modeAktif === 'voice') await api.post('/api/v1/consents', { consent_type: 'microphone', granted: true, policy_version: 'v1' })
      kunci.current ??= buatIdempotencyKey('sesi')
      const { is_default: _abaikan, interview_language, ...sisa } = input as InputTarget
      void _abaikan
      const isian = 'interview_target_id' in input ? input : { ...sisa, interview_language, locale: interview_language }
      const d = await api.post<SesiBaru>(
        '/api/v1/interview/sessions',
        { ...isian, modality: modeAktif, total_questions: jumlah, question_source: sumberSoal },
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
    <div className="space-y-5 pb-8">
      <JudulHalaman judul="Latihan wawancara" sub="Simulasi tanya-jawab bersama Rina, dinilai AI berdasarkan bukti dari jawabanmu." />

      {aiBelumSiap && (
        <section className="kartu border-peringatan/40 bg-accent-soft p-4 text-[14px]" role="status">
          <p className="font-semibold">Layanan AI belum dikonfigurasi</p>
          <p className="mt-1 text-muted">
            Backend melaporkan layanan AI/ML belum terhubung. Pembuatan pertanyaan otomatis dan evaluasi AI belum tersedia sampai layanan AI aktif.
          </p>
        </section>
      )}

      {sesiAktif && (
        <section className="kartu flex items-center justify-between gap-3 p-4">
          <span className="text-[14px]">
            <span className="block font-display text-[17px] font-bold">Ada sesi yang belum selesai</span>
            {sesiAktif.target_role}{sesiAktif.company_name ? ` · ${sesiAktif.company_name}` : ''} · {STATUS_SESI[sesiAktif.status]} · {tanggalID(sesiAktif.created_at)}
          </span>
          <Link to={`/latihan/sesi/${sesiAktif.id}`} className="btn btn-accent shrink-0 px-4">Lanjutkan</Link>
        </section>
      )}

      <section className="kartu space-y-4 p-5" aria-labelledby="judul-atur">
        <h2 id="judul-atur" className="font-display text-[19px] font-bold">Pengaturan sesi</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[13px]">
            <span className="text-muted">Jumlah pertanyaan (1–30)</span>
            <select className={`${kelasInput} mt-1`} value={jumlah} onChange={(e) => ubah(setJumlah)(Number(e.target.value))}>
              {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} pertanyaan</option>)}
            </select>
          </label>
          <fieldset>
            <legend className="text-[13px] text-muted">Cara menjawab</legend>
            <div className="mt-1 flex gap-2">
              <button type="button" aria-pressed={modeAktif === 'text'} onClick={() => ubah(setMode)('text')} className={`pill min-h-[44px] flex-1 px-4 ${modeAktif === 'text' ? '!bg-primary !text-background' : ''}`}>Ketik</button>
              <button type="button" aria-pressed={modeAktif === 'voice'} disabled={!suaraDidukung} onClick={() => ubah(setMode)('voice')} className={`pill min-h-[44px] flex-1 px-4 disabled:opacity-50 ${modeAktif === 'voice' ? '!bg-primary !text-background' : ''}`}>Suara</button>
            </div>
          </fieldset>
        </div>
        <fieldset>
          <legend className="text-[13px] text-muted">Sumber pertanyaan</legend>
          <div className="mt-1 grid gap-2 sm:grid-cols-3">
            {SUMBER.map((x) => (
              <label key={x.id} data-dipilih={sumberSoal === x.id} className="opsi flex cursor-pointer items-start gap-2 px-3 py-2.5">
                <input type="radio" name="sumber" className="mt-1 accent-[var(--color-primary)]" checked={sumberSoal === x.id} onChange={() => ubah(setSumberSoal)(x.id)} />
                <span>
                  <span className="block text-[14px] font-semibold">{x.label}</span>
                  <span className="block text-[12px] text-muted">{x.ket}</span>
                </span>
              </label>
            ))}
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

      {/* Target */}
      <section className="kartu space-y-4 p-5" aria-labelledby="judul-target">
        <h2 id="judul-target" className="font-display text-[19px] font-bold">Posisi yang dilatih</h2>
        <div className="flex gap-1 rounded-xl bg-secondary p-1" role="tablist">
          <button type="button" role="tab" aria-selected={sumber === 'pilih'} disabled={!targets.length} onClick={() => ubah(setSumberTarget)('pilih')} className={`min-h-[40px] flex-1 rounded-lg text-[14px] font-semibold disabled:opacity-50 ${sumber === 'pilih' ? 'bg-surface shadow-sm' : 'text-muted'}`}>
            Target tersimpan ({targets.length})
          </button>
          <button type="button" role="tab" aria-selected={sumber === 'baru'} onClick={() => ubah(setSumberTarget)('baru')} className={`min-h-[40px] flex-1 rounded-lg text-[14px] font-semibold ${sumber === 'baru' ? 'bg-surface shadow-sm' : 'text-muted'}`}>
            Isi langsung
          </button>
        </div>

        {error && <PesanError>{error}</PesanError>}

        {sumber === 'pilih' ? (
          <>
            <label className="block text-[13px]">
              <span className="text-muted">Target</span>
              <select className={`${kelasInput} mt-1`} value={targetAktif} onChange={(e) => ubah(setTargetId)(e.target.value)}>
                {targets.map((x) => <option key={x.id} value={x.id}>{x.target_role}{x.company_name ? ` · ${x.company_name}` : ''}{x.is_default ? ' (utama)' : ''}</option>)}
              </select>
            </label>
            {t && (
              <p className="text-[13px] text-muted">
                {JENIS_INTERVIEW[t.interview_type]?.nama ?? t.interview_type} · {TINGKAT_PENGALAMAN[t.experience_level] ?? t.experience_level}
                {t.job_description ? ' · deskripsi pekerjaan terlampir' : ''} · <Link to="/target" className="underline">kelola target</Link>
              </p>
            )}
            <Tombol besar penuh varian="accent" disabled={sibuk || !targetAktif} onClick={() => void mulai({ interview_target_id: targetAktif })}>
              {sibuk ? 'Menyiapkan sesi…' : `Mulai simulasi ${jumlah} pertanyaan`}
            </Tombol>
          </>
        ) : (
          <FormTarget denganDefault={false} sibuk={sibuk} labelKirim={sibuk ? 'Menyiapkan sesi…' : `Mulai simulasi ${jumlah} pertanyaan`} onKirim={(v) => void mulai(v)} />
        )}
      </section>

      <p className="text-center text-[14px]">
        <Link to="/laporan" className="font-semibold text-accent-dark hover:underline">Lihat riwayat laporan →</Link>
      </p>
    </div>
  )
}
