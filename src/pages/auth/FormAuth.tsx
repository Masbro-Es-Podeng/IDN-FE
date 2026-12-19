import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthProvider'
import { RUTE_LANGKAH } from '../../lib/rute'
import { Tombol } from '../../components/ui'
import { pesanError } from '../../lib/api'

function Kolom({ label, id, children, bantuan }: { label: string; id: string; children: ReactNode; bantuan?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[14px] font-semibold">{label}</label>
      {children}
      {bantuan && <p id={`${id}-bantuan`} className="text-[13px] text-muted">{bantuan}</p>}
    </div>
  )
}

const kelasInput =
  'w-full min-h-[48px] rounded-xl border border-garis-kuat bg-surface px-3.5 text-[15px] outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/40'

export function FormAuth({ mode }: { mode: 'masuk' | 'daftar' }) {
  const { masuk, daftar } = useAuth()
  const nav = useNavigate()
  const lokasi = useLocation()
  const dari = (lokasi.state as { dari?: string } | null)?.dari

  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('')
  const [setuju, setSetuju] = useState(false)
  const [mengirim, setMengirim] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const daftarMode = mode === 'daftar'

  async function kirim(e: FormEvent) {
    e.preventDefault()
    if (mengirim) return
    setError(null)
    if (daftarMode) {
      if (password.length < 8) return setError('Password minimal 8 karakter.')
      if (password !== konfirmasi) return setError('Konfirmasi password belum sama.')
      if (!setuju) return setError('Kamu perlu menyetujui kebijakan privasi untuk membuat akun.')
    }
    setMengirim(true)
    try {
      const me = daftarMode ? await daftar(nama.trim(), email.trim(), password) : await masuk(email.trim(), password)
      if (!me) {
        setError('Akun dibuat, tapi sesi belum aktif. Jika verifikasi email diwajibkan, cek kotak masuk lalu masuk kembali.')
        return
      }
      const tujuan = me.routing.next_step === 'dashboard' && dari ? dari : RUTE_LANGKAH[me.routing.next_step]
      nav(tujuan, { replace: true })
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setMengirim(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="mb-8 flex justify-center" aria-label="Kembali ke beranda INKARIER">
          <img src="/assets/Logo.png" alt="inCarrier" className="h-12 w-auto" draggable={false} />
        </Link>
        <section className="kartu p-6 sm:p-8">
          <h1 className="font-display text-[26px] font-bold">{daftarMode ? 'Buat akun' : 'Masuk'}</h1>
          <p className="mt-1 mb-6 text-[15px] text-muted">
            {daftarMode
              ? 'Akun menyimpan hasil asesmen, latihan, dan progresmu secara pribadi.'
              : 'Lanjutkan latihanmu dari langkah terakhir.'}
          </p>

          <form onSubmit={kirim} className="space-y-4" noValidate>
            {daftarMode && (
              <Kolom label="Nama" id="nama">
                <input id="nama" className={kelasInput} value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="name" required />
              </Kolom>
            )}
            <Kolom label="Email" id="email">
              <input id="email" type="email" className={kelasInput} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </Kolom>
            <Kolom label="Password" id="password" bantuan={daftarMode ? 'Minimal 8 karakter.' : undefined}>
              <input
                id="password"
                type="password"
                className={kelasInput}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={daftarMode ? 'new-password' : 'current-password'}
                aria-describedby={daftarMode ? 'password-bantuan' : undefined}
                required
              />
            </Kolom>
            {daftarMode && (
              <>
                <Kolom label="Ulangi password" id="konfirmasi">
                  <input id="konfirmasi" type="password" className={kelasInput} value={konfirmasi} onChange={(e) => setKonfirmasi(e.target.value)} autoComplete="new-password" required />
                </Kolom>
                <label className="flex items-start gap-3 text-[14px]">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--color-primary)]" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
                  <span>
                    Saya sudah membaca <Link to="/tentang" className="font-semibold underline">kebijakan privasi</Link>. INKARIER adalah alat latihan, bukan alat seleksi kerja atau psikotes profesional.
                  </span>
                </label>
              </>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-peringatan/40 bg-accent-soft px-3.5 py-2.5 text-[14px]">
                {error}
              </p>
            )}

            <Tombol type="submit" besar penuh disabled={mengirim}>
              {mengirim ? 'Memproses…' : daftarMode ? 'Buat akun' : 'Masuk'}
            </Tombol>
          </form>

          <p className="mt-6 text-center text-[14px] text-muted">
            {daftarMode ? 'Sudah punya akun? ' : 'Belum punya akun? '}
            <Link to={daftarMode ? '/login' : '/register'} state={lokasi.state} className="font-semibold text-teks underline">
              {daftarMode ? 'Masuk' : 'Daftar'}
            </Link>
          </p>
        </section>
      </div>
    </div>
  )
}
