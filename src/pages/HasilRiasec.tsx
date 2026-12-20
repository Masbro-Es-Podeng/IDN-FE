import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { LayarMemuat } from '../auth/guards'
import { Maskot } from '../components/Maskot'
import { Tombol } from '../components/ui'
import { api, pesanError } from '../lib/api'
import { alasanPenting, DIMENSI, URUTAN_DIMENSI } from '../lib/label'
import type { AttemptRiasec, DaftarRekomendasi, HasilRiasec, RiasecView } from '../lib/tipeApi'

function tanggal(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function HasilRiasecPage() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const attemptId = params.get('attempt')
  const { me } = useAuth()
  const [hasil, setHasil] = useState<HasilRiasec | null>(null)
  const [rek, setRek] = useState<DaftarRekomendasi | null>(null)
  const [errorRek, setErrorRek] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [memuat, setMemuat] = useState(true)

  useEffect(() => {
    let batal = false
    async function muat() {
      try {
        const h = attemptId
          ? (await api.get<{ attempt: AttemptRiasec; result: HasilRiasec | null }>(`/api/v1/assessments/riasec/attempts/${attemptId}`)).result
          : (await api.get<RiasecView>('/api/v1/assessments/riasec')).latest_result
        if (batal) return
        if (!h) {
          nav('/asesmen', { replace: true })
          return
        }
        setHasil(h)
      } catch (e) {
        if (!batal) setError(pesanError(e))
      } finally {
        if (!batal) setMemuat(false)
      }
      try {
        const r = await api.get<DaftarRekomendasi>('/api/v1/career-recommendations', { query: { refresh: attemptId ? 'true' : undefined } })
        if (!batal) setRek(r)
      } catch (e) {
        if (!batal) setErrorRek(pesanError(e))
      }
    }
    void muat()
    return () => {
      batal = true
    }
  }, [attemptId, nav])

  if (memuat) return <LayarMemuat pesan="Memuat hasil asesmen…" />
  if (error || !hasil || !hasil.scores) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <Maskot ekspresi="mikir" ukuran={96} />
        <h1 className="font-display text-[22px] font-bold">Hasil belum bisa ditampilkan</h1>
        <p className="max-w-sm text-[15px] text-muted">{error ?? 'Hasil asesmen tidak ditemukan.'}</p>
        <Tombol onClick={() => nav('/asesmen')}>Kembali ke asesmen</Tombol>
      </div>
    )
  }

  const skor = hasil.scores
  const urut = [...URUTAN_DIMENSI].sort((a, b) => skor[b].normalized - skor[a].normalized)
  const seri = hasil.tie_indicators
  const atas = seri?.top_dimensions?.length ? seri.top_dimensions : urut.slice(0, 2)
  const perluPersiapan = (me?.routing.next_step as string) === 'preparation' // legacy

  return (
    <div className="mx-auto max-w-[760px] px-5 py-8">
      <span className="label-kecil">Hasil asesmen minat · {tanggal(hasil.submitted_at ?? hasil.updated_at)}</span>
      <h1 className="mt-2 font-display text-[28px] font-bold leading-tight">
        Pola minat yang paling mendekati jawabanmu: {atas.map((d) => DIMENSI[d].nama).join(' & ')}
      </h1>
      <p className="mt-3 text-[15px] text-muted">
        Ini gambaran minat, bukan skor kemampuan dan bukan peluang diterima kerja. Minat bisa berubah; kamu boleh mengulang asesmen kapan saja tanpa menghapus hasil ini.
      </p>

      {/* Enam dimensi */}
      <section className="kartu mt-6 p-5" aria-labelledby="judul-dimensi">
        <h2 id="judul-dimensi" className="font-display text-[19px] font-bold">Enam area minat</h2>
        <ul className="mt-4 space-y-4">
          {urut.map((d) => {
            const s = skor[d]
            const persen = Math.round(s.normalized * 100)
            return (
              <li key={d}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">
                    {DIMENSI[d].nama} <span className="font-mono text-[13px] text-muted">({d})</span>
                    {atas.includes(d) && <span className="pill ml-2 text-[12px]">teratas</span>}
                  </span>
                  <span className="shrink-0 text-[13px] tabular-nums text-muted">
                    {s.raw} dari {s.max_raw}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-secondary" role="img" aria-label={`${DIMENSI[d].nama}: ${s.raw} dari ${s.max_raw} poin`}>
                  <div className={`h-full rounded-full ${atas.includes(d) ? 'bg-accent' : 'bg-primary/60'}`} style={{ width: `${persen}%` }} />
                </div>
                <p className="mt-1 text-[13px] text-muted">{DIMENSI[d].ket}</p>
              </li>
            )
          })}
        </ul>
        {seri && (seri.tied_top.length > 0 || seri.near_ties.length > 0) && (
          <p className="mt-4 rounded-xl bg-secondary px-3.5 py-2.5 text-[14px]">
            {seri.tied_top.length > 0
              ? `Nilai ${seri.tied_top.map((d) => DIMENSI[d].nama).join(', ')} sama tinggi, jadi keduanya sama-sama layak dijelajahi.`
              : `Beberapa area nilainya berdekatan (${seri.near_ties.map((n) => n.dimensions.map((d) => DIMENSI[d].nama).join(' & ')).join('; ')}). Urutan di atas belum pasti, anggap sebagai alternatif.`}
          </p>
        )}
        <p className="mt-4 text-[12px] text-muted">
          {hasil.disclaimer} · Instrumen {hasil.instrument_version} · percobaan ke-{hasil.attempt_number}
        </p>
      </section>

      {/* Rekomendasi awal */}
      <section className="mt-6" aria-labelledby="judul-rek">
        <h2 id="judul-rek" className="font-display text-[19px] font-bold">Bidang yang bisa kamu jelajahi</h2>
        {!rek && !errorRek && <p className="mt-3 text-[14px] text-muted" role="status">Menyusun rekomendasi dari profil dan hasil minatmu…</p>}
        {errorRek && <p className="mt-3 text-[14px] text-muted">Rekomendasi belum bisa dimuat: {errorRek}</p>}
        {rek && rek.recommendations.length === 0 && <p className="mt-3 text-[14px] text-muted">Belum ada karier di katalog yang cocok dengan sinyal profilmu.</p>}
        {rek && rek.recommendations.length > 0 && (
          <>
            <ul className="mt-3 grid gap-3">
              {rek.recommendations.slice(0, 3).map((r) => {
                const alasan = alasanPenting(r.reason_codes)
                return (
                  <li key={r.id} className="kartu p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-[18px] font-bold leading-tight">{r.career.title}</h3>
                        <p className="text-[13px] text-muted">{r.career.field}</p>
                      </div>
                      <span className="pill shrink-0 text-[12px]">#{r.rank}</span>
                    </div>
                    {r.career.description && <p className="mt-2 text-[14px]">{r.career.description}</p>}
                    {alasan.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {alasan.map((a) => (
                          <li key={a} className="pill text-[12px]">{a}</li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-3 text-[12px] text-muted">
                      Sumber: {r.career.provenance.source}
                      {r.career.provenance.is_official ? '' : ' (kurasi tim, bukan data resmi)'} · diperiksa {tanggal(r.career.provenance.fetched_at)}
                      {r.career.provenance.freshness === 'stale' ? ' · data perlu diperbarui' : ''}
                    </p>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 text-[12px] text-muted">{rek.disclaimer}</p>
          </>
        )}
      </section>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        {perluPersiapan ? (
          <Tombol besar penuh varian="accent" onClick={() => nav('/persiapan')}>Lanjut: siapkan akunku</Tombol>
        ) : (
          <Tombol besar penuh onClick={() => nav('/beranda')}>Ke beranda</Tombol>
        )}
      </div>
      {!perluPersiapan && (
        <p className="mt-3 text-center text-[13px] text-muted">
          Ingin mengulang? <Link to="/asesmen" className="font-semibold underline">Buka asesmen</Link>
        </p>
      )}
    </div>
  )
}
