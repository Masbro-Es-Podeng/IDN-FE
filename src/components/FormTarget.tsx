import { useRef, useState } from 'react'
import { Tombol } from './ui'
import { kelasInput } from './data/Muat'
import { BAHASA_INTERVIEW, JENIS_INTERVIEW, TINGKAT_PENGALAMAN } from '../lib/label'
import type { InputTarget, JenisInterview, TingkatPengalaman } from '../lib/tipeApi'

/** Form target pekerjaan dinamis (dipakai di /target dan setup /latihan). Batas panjang mengikuti zod BE. */
export function FormTarget({
  awal,
  denganDefault = true,
  labelKirim = 'Simpan target',
  sibuk,
  onKirim,
  onBatal,
}: {
  awal?: Partial<InputTarget>
  denganDefault?: boolean
  labelKirim?: string
  sibuk?: boolean
  onKirim: (v: InputTarget) => void
  onBatal?: () => void
}) {
  const [role, setRole] = useState(awal?.target_role ?? '')
  const [roleError, setRoleError] = useState<string | null>(null)
  const [perusahaan, setPerusahaan] = useState(awal?.company_name ?? '')
  const [jd, setJd] = useState(awal?.job_description ?? '')
  const [level, setLevel] = useState<TingkatPengalaman>(awal?.experience_level ?? 'beginner')
  const [bahasa, setBahasa] = useState(awal?.interview_language ?? 'id-ID')
  const [jenis, setJenis] = useState<JenisInterview>(awal?.interview_type ?? 'general')
  const [konteks, setKonteks] = useState(awal?.additional_context ?? '')
  const [utama, setUtama] = useState(awal?.is_default ?? false)
  const roleRef = useRef<HTMLInputElement>(null)

  function validateRole(value: string) {
    if (!value.trim()) {
      setRoleError('Nama posisi wajib diisi agar Rina dapat menyesuaikan pertanyaan.')
      return false
    }
    setRoleError(null)
    return true
  }

  return (
    <form
      noValidate
      className="max-w-[720px] space-y-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (!validateRole(role)) {
          roleRef.current?.focus()
          return
        }
        onKirim({
          target_role: role.trim(),
          company_name: perusahaan.trim() || null,
          job_description: jd.trim() || null,
          experience_level: level,
          interview_language: bahasa,
          interview_type: jenis,
          additional_context: konteks.trim() || null,
          ...(denganDefault ? { is_default: utama } : {}),
        })
      }}
    >
      <div>
        <label htmlFor="target-role" className="label-kecil">
          Posisi yang dilamar <span className="text-error" aria-hidden="true">*</span>
        </label>
        <input
          ref={roleRef}
          id="target-role"
          className={`${kelasInput} mt-1.5`}
          required
          maxLength={160}
          aria-invalid={Boolean(roleError)}
          aria-describedby={roleError ? 'target-role-err' : 'target-role-help'}
          value={role}
          onChange={(e) => {
            setRole(e.target.value)
            if (roleError && e.target.value.trim()) setRoleError(null)
          }}
          onBlur={() => validateRole(role)}
          placeholder="Misalnya: Staf Administrasi, Barista, Backend Developer"
        />
        {roleError ? (
          <p id="target-role-err" role="alert" className="type-caption mt-1 text-error">
            {roleError}
          </p>
        ) : (
          <p id="target-role-help" className="type-caption mt-1 text-text-muted">
            Tulis posisi spesifik sesuai lowongan yang kamu tuju.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="target-company" className="label-kecil">
          Perusahaan <span className="font-normal text-text-muted">(opsional)</span>
        </label>
        <input
          id="target-company"
          className={`${kelasInput} mt-1.5`}
          maxLength={160}
          value={perusahaan}
          onChange={(e) => setPerusahaan(e.target.value)}
          placeholder="Misalnya: PT Nusantara Digital"
        />
      </div>

      <div>
        <label htmlFor="target-jd" className="label-kecil">
          Deskripsi pekerjaan / lowongan <span className="font-normal text-text-muted">(opsional)</span>
        </label>
        <textarea
          id="target-jd"
          rows={4}
          className={`${kelasInput} mt-1.5 min-h-[116px] resize-y`}
          maxLength={10000}
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Tempel ringkasan tanggung jawab atau kualifikasi dari iklan lowongan."
        />
        <div className="type-caption mt-1 flex justify-between text-text-muted">
          <span>Membantu AI membuat pertanyaan lebih kontekstual.</span>
          <span className="tabular-nums">{jd.length}/10000</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="target-level" className="label-kecil">
            Tingkat pengalaman
          </label>
          <select
            id="target-level"
            className={`${kelasInput} mt-1.5`}
            value={level}
            onChange={(e) => setLevel(e.target.value as TingkatPengalaman)}
          >
            {Object.entries(TINGKAT_PENGALAMAN).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="target-lang" className="label-kecil">
            Bahasa wawancara
          </label>
          <select
            id="target-lang"
            className={`${kelasInput} mt-1.5`}
            value={bahasa}
            onChange={(e) => setBahasa(e.target.value)}
          >
            {Object.entries(BAHASA_INTERVIEW).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="label-kecil mb-2">Jenis wawancara</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {(Object.keys(JENIS_INTERVIEW) as JenisInterview[]).map((k) => (
            <label
              key={k}
              data-dipilih={jenis === k}
              className="opsi flex cursor-pointer items-start gap-3 px-3.5 py-3"
            >
              <input
                type="radio"
                name="jenis"
                className="mt-1 h-4 w-4 accent-[var(--color-brand)]"
                checked={jenis === k}
                onChange={() => setJenis(k)}
              />
              <span>
                <span className="block text-[0.9375rem] font-semibold text-text">
                  {JENIS_INTERVIEW[k].nama}
                </span>
                <span className="type-caption block text-text-muted">{JENIS_INTERVIEW[k].ket}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="target-context" className="label-kecil">
          Konteks tambahan <span className="font-normal text-text-muted">(opsional)</span>
        </label>
        <textarea
          id="target-context"
          rows={3}
          className={`${kelasInput} mt-1.5 min-h-[84px] resize-y`}
          maxLength={4000}
          value={konteks}
          onChange={(e) => setKonteks(e.target.value)}
          placeholder="Misalnya: wawancara tahap user, fokus ke pengalaman organisasi atau magang."
        />
      </div>

      {denganDefault && (
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[0.9375rem] text-text">
          <input
            type="checkbox"
            className="h-5 w-5 accent-[var(--color-brand)]"
            checked={utama}
            onChange={(e) => setUtama(e.target.checked)}
          />
          <span>Jadikan target utama</span>
        </label>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        <Tombol type="submit" besar disabled={sibuk}>
          {sibuk ? 'Menyimpan…' : labelKirim}
        </Tombol>
        {onBatal && (
          <Tombol type="button" varian="secondary" besar onClick={onBatal}>
            Batal
          </Tombol>
        )}
      </div>
    </form>
  )
}
