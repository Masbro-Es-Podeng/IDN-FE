import { useState } from 'react'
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
  const [perusahaan, setPerusahaan] = useState(awal?.company_name ?? '')
  const [jd, setJd] = useState(awal?.job_description ?? '')
  const [level, setLevel] = useState<TingkatPengalaman>(awal?.experience_level ?? 'beginner')
  const [bahasa, setBahasa] = useState(awal?.interview_language ?? 'id-ID')
  const [jenis, setJenis] = useState<JenisInterview>(awal?.interview_type ?? 'general')
  const [konteks, setKonteks] = useState(awal?.additional_context ?? '')
  const [utama, setUtama] = useState(awal?.is_default ?? false)

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!role.trim()) return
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
      <label className="block text-[13px]">
        <span className="font-semibold">Posisi yang dilamar *</span>
        <input className={`${kelasInput} mt-1`} required maxLength={160} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Misalnya: Staf Administrasi, Barista, Backend Developer" />
      </label>
      <label className="block text-[13px]">
        <span className="font-semibold">Perusahaan</span> <span className="text-muted">(opsional)</span>
        <input className={`${kelasInput} mt-1`} maxLength={160} value={perusahaan} onChange={(e) => setPerusahaan(e.target.value)} />
      </label>
      <label className="block text-[13px]">
        <span className="font-semibold">Deskripsi pekerjaan / lowongan</span> <span className="text-muted">(opsional, tempel dari iklan lowongan)</span>
        <textarea className={`${kelasInput} mt-1 min-h-[110px] resize-y`} maxLength={10000} value={jd} onChange={(e) => setJd(e.target.value)} />
        <span className="block text-right text-[11px] tabular-nums text-muted">{jd.length}/10000</span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-[13px]">
          <span className="font-semibold">Tingkat pengalaman</span>
          <select className={`${kelasInput} mt-1`} value={level} onChange={(e) => setLevel(e.target.value as TingkatPengalaman)}>
            {Object.entries(TINGKAT_PENGALAMAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="block text-[13px]">
          <span className="font-semibold">Bahasa wawancara</span>
          <select className={`${kelasInput} mt-1`} value={bahasa} onChange={(e) => setBahasa(e.target.value)}>
            {Object.entries(BAHASA_INTERVIEW).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <fieldset>
        <legend className="mb-1 text-[13px] font-semibold">Jenis wawancara</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(JENIS_INTERVIEW) as JenisInterview[]).map((k) => (
            <label key={k} data-dipilih={jenis === k} className="opsi flex cursor-pointer items-start gap-3 px-3 py-2.5">
              <input type="radio" name="jenis" className="mt-1 accent-[var(--color-primary)]" checked={jenis === k} onChange={() => setJenis(k)} />
              <span>
                <span className="block text-[14px] font-semibold">{JENIS_INTERVIEW[k].nama}</span>
                <span className="block text-[12px] text-muted">{JENIS_INTERVIEW[k].ket}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-[13px]">
        <span className="font-semibold">Konteks tambahan</span> <span className="text-muted">(opsional)</span>
        <textarea className={`${kelasInput} mt-1 min-h-[70px] resize-y`} maxLength={4000} value={konteks} onChange={(e) => setKonteks(e.target.value)} placeholder="Misalnya: wawancara tahap user, fokus ke pengalaman organisasi." />
      </label>
      {denganDefault && (
        <label className="flex items-center gap-2 text-[14px]">
          <input type="checkbox" className="h-5 w-5 accent-[var(--color-primary)]" checked={utama} onChange={(e) => setUtama(e.target.checked)} />
          Jadikan target utama
        </label>
      )}
      <div className="flex gap-2">
        <Tombol type="submit" disabled={!role.trim() || sibuk}>{labelKirim}</Tombol>
        {onBatal && <Tombol type="button" varian="ghost" onClick={onBatal}>Batal</Tombol>}
      </div>
    </form>
  )
}
