/* ============================================================
   PENILAI LOKAL (heuristik, BUKAN AI). Rubrik v0.1-simulasi.
   Nanti diganti POST /api/ai/nilai-jawaban di backend.
   Bentuk output sama dengan kontrak yang direncanakan.
   ============================================================ */

export const VERSI_RUBRIK = 'rubrik-star v0.1 (simulasi lokal)'

export type StatusBukti = 'ditemukan' | 'perlu-diperjelas' | 'belum-disebutkan'
export type LabelStar = 'Situation' | 'Task' | 'Action' | 'Result'

export interface Kalimat {
  teks: string
  label: LabelStar | null
}

export interface DimensiRubrik {
  aspek: string
  status: StatusBukti
  catatan: string
  nilai: number // 1-5, untuk agregasi; tidak ditampilkan jika bukti kurang
}

export interface HasilNilai {
  cukupBukti: boolean
  skor: number | null // 0-100, null bila belum cukup bukti
  rubrik: DimensiRubrik[]
  kalimat: Kalimat[]
  observasi: string[] // observasi berbasis bukti
  langkahPrioritas: string // satu aksi paling penting
}

const POLA: Record<LabelStar, RegExp> = {
  Situation: /\b(saat|ketika|waktu itu|dulu|pernah|di semester|pada tahun|situasinya)\b/i,
  Task: /\b(tugas saya|saya harus|saya bertanggung jawab|target(nya)?|tujuan(nya)?|diminta)\b/i,
  Action: /\b(saya (mem|meng|men|me|meny|ber|mengajak|membagi|menyusun|membuat|memimpin|mencoba|belajar|menghubungi)\w*|lalu saya|kemudian saya|aku \w+)\b/i,
  Result: /\b(hasil(nya)?|berhasil|sehingga|akhirnya|meningkat|naik|turun|selesai|lolos|juara|tepat waktu|\d+\s?%)\b/i,
}
const PENGISI = /\b(eee+|emm+|hmm+|kayak|gitu|sih|anu)\b/gi

function pecahKalimat(teks: string): string[] {
  return teks
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function labeli(k: string): LabelStar | null {
  // prioritas: Result > Action > Task > Situation (kalimat bisa memuat beberapa)
  for (const l of ['Result', 'Action', 'Task', 'Situation'] as LabelStar[]) if (POLA[l].test(k)) return l
  return null
}

export function nilaiJawaban(jawaban: string, kataKunci: string[] = []): HasilNilai {
  const teks = jawaban.trim()
  const kata = teks.split(/\s+/).filter(Boolean).length
  const kalimat = pecahKalimat(teks).map((t) => ({ teks: t, label: labeli(t) }))
  const ada = (l: LabelStar) => kalimat.some((k) => k.label === l) || POLA[l].test(teks)
  const pertamaKe = (l: LabelStar) => kalimat.findIndex((k) => k.label === l) + 1
  const adaAngka = /\d/.test(teks)
  const relevan = kataKunci.filter((k) => teks.toLowerCase().includes(k)).length
  const pengisi = (teks.match(PENGISI) ?? []).length

  const dim = (aspek: LabelStar, ketemu: string, kurang: string): DimensiRubrik => {
    const a = ada(aspek)
    return {
      aspek,
      status: a ? 'ditemukan' : 'belum-disebutkan',
      catatan: a ? ketemu.replace('{n}', String(pertamaKe(aspek) || 1)) : kurang,
      nilai: a ? 5 : 1,
    }
  }

  const rubrik: DimensiRubrik[] = [
    dim('Situation', 'Konteks disebut pada kalimat ke-{n}.', 'Belum ada konteks: kapan dan di mana kejadiannya.'),
    dim('Task', 'Tanggung jawabmu terlihat pada kalimat ke-{n}.', 'Sebutkan apa yang menjadi tugas atau targetmu.'),
    dim('Action', 'Langkah yang kamu ambil dijelaskan pada kalimat ke-{n}.', 'Jelaskan langkah yang kamu lakukan sendiri, pakai kata "saya".'),
    {
      ...dim('Result', 'Hasil disebut pada kalimat ke-{n}.', 'Belum ada hasil atau dampak dari tindakanmu.'),
      ...(ada('Result') && !adaAngka ? { status: 'perlu-diperjelas' as const, catatan: 'Hasil disebut, tapi belum terukur. Tambahkan angka bila ada.', nilai: 3 } : {}),
    },
    {
      aspek: 'Relevansi',
      status: relevan >= 2 ? 'ditemukan' : relevan === 1 ? 'perlu-diperjelas' : 'belum-disebutkan',
      catatan: relevan >= 2 ? 'Jawaban menyinggung hal yang ditanyakan.' : 'Hubungkan jawaban lebih langsung ke pertanyaan atau posisi.',
      nilai: relevan >= 2 ? 5 : relevan === 1 ? 3 : 1,
    },
    {
      aspek: 'Kejelasan',
      status: pengisi === 0 && kata <= 160 ? 'ditemukan' : 'perlu-diperjelas',
      catatan: pengisi > 0 ? `Ada ${pengisi} kata pengisi (misalnya "kayak", "gitu").` : kata > 160 ? 'Jawaban cukup panjang; ringkas ke poin utama.' : 'Kalimat mudah diikuti.',
      nilai: pengisi === 0 && kata <= 160 ? 5 : 3,
    },
  ]

  const cukupBukti = kata >= 15 && kalimat.length >= 2
  const skor = cukupBukti ? Math.round((rubrik.reduce((a, r) => a + r.nilai, 0) / (rubrik.length * 5)) * 100) : null

  const observasi: string[] = []
  for (const r of rubrik) if (r.status === 'ditemukan' && ['Situation', 'Task', 'Action', 'Result'].includes(r.aspek)) observasi.push(`${r.aspek}: ${r.catatan}`)
  if (adaAngka) observasi.push('Jawaban memuat angka, sehingga hasilnya bisa diperiksa.')

  const kurang = rubrik.find((r) => r.status === 'belum-disebutkan') ?? rubrik.find((r) => r.status === 'perlu-diperjelas')
  const langkahPrioritas = !cukupBukti
    ? 'Kembangkan jawaban menjadi minimal 3 kalimat: konteks, tindakanmu, lalu hasilnya.'
    : kurang
      ? kurang.catatan
      : 'Struktur sudah lengkap. Latih penyampaian agar tetap di bawah 2 menit.'

  return { cukupBukti, skor, rubrik, kalimat, observasi, langkahPrioritas }
}
