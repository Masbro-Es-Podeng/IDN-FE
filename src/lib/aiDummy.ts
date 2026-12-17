/* ============================================================
   "AI" DUMMY: penilaian heuristik lokal.
   Nanti diganti POST /api/ai/nilai-jawaban (Claude API di backend).
   Bentuk output sengaja sama dengan rencana JSON dari AI.
   ============================================================ */

export interface HasilNilai {
  skor: number // 0-100
  rubrik: { aspek: string; nilai: number }[] // nilai 1-5
  kelebihan: string[]
  saran: string[]
}

const KATA_STAR = {
  situasi: ['saat', 'ketika', 'waktu', 'dulu', 'pernah', 'situasi'],
  aksi: ['saya', 'aku', 'membuat', 'mengatur', 'memimpin', 'mengajak', 'membagi', 'menyusun', 'belajar', 'mencoba'],
  hasil: ['hasil', 'berhasil', 'akhirnya', 'sehingga', 'meningkat', 'selesai', 'lolos', 'juara', 'tepat waktu'],
}
const PENGISI = ['eee', 'emm', 'hmm', 'kayak', 'gitu', 'sih', 'anu', 'banget']

const hitung = (teks: string, daftar: string[]) => daftar.filter((k) => teks.includes(k)).length
const batas = (n: number) => Math.max(1, Math.min(5, Math.round(n)))

export function nilaiJawaban(jawaban: string, kataKunci: string[] = []): HasilNilai {
  const t = jawaban.toLowerCase()
  const kata = t.split(/\s+/).filter(Boolean).length
  const adaAngka = /\d/.test(t)
  const pengisi = hitung(t, PENGISI)

  const struktur = batas(1 + (hitung(t, KATA_STAR.situasi) > 0 ? 1.3 : 0) + (hitung(t, KATA_STAR.aksi) > 0 ? 1.3 : 0) + (hitung(t, KATA_STAR.hasil) > 0 ? 1.4 : 0))
  const relevansi = batas(1.5 + Math.min(3.5, hitung(t, kataKunci) * 0.9))
  const kejelasan = batas(kata < 12 ? 1.5 : kata < 30 ? 3 : kata < 160 ? 4.5 : 3.5)
  const bukti = batas(adaAngka ? 4.5 : hitung(t, KATA_STAR.hasil) > 0 ? 3 : 1.5)
  const profesional = batas(5 - pengisi * 0.8)

  const rubrik = [
    { aspek: 'Struktur (STAR)', nilai: struktur },
    { aspek: 'Relevansi', nilai: relevansi },
    { aspek: 'Kejelasan', nilai: kejelasan },
    { aspek: 'Bukti & Angka', nilai: bukti },
    { aspek: 'Profesionalisme', nilai: profesional },
  ]
  const skor = Math.round((rubrik.reduce((a, r) => a + r.nilai, 0) / (rubrik.length * 5)) * 100)

  const kelebihan: string[] = []
  const saran: string[] = []
  if (struktur >= 4) kelebihan.push('Alur ceritamu runtut: ada situasi, aksi, dan hasil.')
  else saran.push('Pakai pola STAR: Situasi → Tugas → Aksi → Hasil.')
  if (adaAngka) kelebihan.push('Kamu menyertakan angka. Ini membuat jawaban lebih meyakinkan.')
  else saran.push('Tambahkan hasil terukur, misal "naik 30%" atau "10 peserta".')
  if (kata < 25) saran.push('Jawaban terlalu singkat. Kembangkan jadi 3–5 kalimat.')
  else if (kata > 160) saran.push('Jawaban agak panjang. Ringkas ke poin terpenting.')
  else kelebihan.push('Panjang jawaban pas, tidak bertele-tele.')
  if (pengisi > 0) saran.push('Kurangi kata pengisi seperti "kayak", "gitu", "sih".')
  if (hitung(t, ['saya', 'aku']) > 0) kelebihan.push('Kamu menonjolkan peranmu sendiri ("saya").')
  if (!kelebihan.length) kelebihan.push('Kamu berani menjawab. Itu langkah pertama!')

  return { skor, rubrik, kelebihan, saran: saran.slice(0, 3) }
}

/** Simulasi latensi jaringan/AI */
export const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms))
