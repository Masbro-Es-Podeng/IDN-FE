import type { KarierId } from './tipe'

/* Data dummy: nanti diganti API. */

export const LIGA = ['Magang', 'Junior', 'Associate', 'Senior', 'Lead', 'Manager', 'Director', 'CEO'] as const

export const PESAING_LIGA = [
  { nama: 'Dimas A.', xp: 412, warna: 'bg-secondary' },
  { nama: 'Salsa P.', xp: 388, warna: 'bg-secondary' },
  { nama: 'Bagas R.', xp: 301, warna: 'bg-secondary' },
  { nama: 'Nadia K.', xp: 276, warna: 'bg-secondary' },
  { nama: 'Fajar M.', xp: 240, warna: 'bg-secondary' },
  { nama: 'Ayu L.', xp: 198, warna: 'bg-secondary' },
  { nama: 'Rizky H.', xp: 160, warna: 'bg-secondary' },
  { nama: 'Putri S.', xp: 122, warna: 'bg-secondary' },
  { nama: 'Yoga T.', xp: 95, warna: 'bg-secondary' },
  { nama: 'Intan W.', xp: 61, warna: 'bg-secondary' },
  { nama: 'Andre J.', xp: 30, warna: 'bg-secondary' },
]

export const MISI_HARIAN = [
  { id: 'xp30', judul: 'Kumpulkan 30 XP', target: 30, kunci: 'xpHariIni' as const, hadiah: 15 },
  { id: 'les2', judul: 'Selesaikan 2 pelajaran', target: 2, kunci: 'pelajaranHariIni' as const, hadiah: 20 },
  { id: 'int1', judul: 'Ikuti 1 simulasi wawancara', target: 1, kunci: 'interviewHariIni' as const, hadiah: 30 },
]

export const PEWAWANCARA: Record<KarierId, { nama: string; jabatan: string; perusahaan: string }> = {
  it: { nama: 'Rina', jabatan: 'Engineering Manager', perusahaan: 'PT Kode Nusantara' },
  desain: { nama: 'Rina', jabatan: 'Creative Lead', perusahaan: 'Studio Warna' },
  perbankan: { nama: 'Rina', jabatan: 'HR Business Partner', perusahaan: 'Bank Sejahtera' },
  konten: { nama: 'Rina', jabatan: 'Head of Marketing', perusahaan: 'Toko Ramai.id' },
}

const UMUM = [
  'Silakan perkenalkan diri kamu secara singkat.',
  'Ceritakan pengalaman saat kamu harus bekerja dalam tim. Apa peranmu?',
  'Ceritakan situasi sulit yang pernah kamu hadapi dan bagaimana kamu mengatasinya.',
]

export const PERTANYAAN_INTERVIEW: Record<KarierId, string[]> = {
  it: [...UMUM, 'Bagaimana cara kamu belajar teknologi baru yang belum pernah kamu pakai?', 'Kenapa kamu tertarik bekerja di bidang IT?'],
  desain: [...UMUM, 'Bagaimana kamu menanggapi kritik terhadap desainmu?', 'Ceritakan proses kreatifmu dari brief sampai hasil akhir.'],
  perbankan: [...UMUM, 'Bagaimana kamu menjaga ketelitian saat mengerjakan pekerjaan berulang?', 'Apa yang kamu lakukan jika nasabah marah?'],
  konten: [...UMUM, 'Konten seperti apa yang menurutmu berhasil? Bagaimana kamu mengukurnya?', 'Kenapa kamu tertarik di bidang marketing?'],
}

export const FOLLOW_UP = [
  'Menarik. Bisa kamu sebutkan hasilnya secara lebih spesifik?',
  'Apa yang kamu pelajari dari pengalaman itu?',
  'Kalau terulang lagi, apa yang akan kamu lakukan berbeda?',
]

export const LENCANA = [
  { id: 'pertama', nama: 'Langkah Pertama', syarat: 'Selesaikan 1 pelajaran', ikon: '/assets/bendera.svg' },
  { id: 'streak3', nama: 'Panas!', syarat: 'Streak 3 hari', ikon: '/assets/streak.svg' },
  { id: 'interview1', nama: 'Berani Bicara', syarat: 'Selesaikan 1 wawancara AI', ikon: '/assets/mic.svg' },
  { id: 'skor80', nama: 'Siap Tempur', syarat: 'Skor wawancara ≥ 80', ikon: '/assets/piala.svg' },
  { id: 'kaya', nama: 'Celengan', syarat: 'Kumpulkan 300 koin', ikon: '/assets/koin.svg' },
  { id: 'unit1', nama: 'Kenal Diri', syarat: 'Tamatkan Unit 1', ikon: '/assets/rapor.svg' },
]

export const ITEM_TOKO = [
  { id: 'energi', nama: 'Isi Penuh Energi', deskripsi: 'Energi kembali 5/5', harga: 50, ikon: '/assets/streak.svg' },
  { id: 'freeze', nama: 'Pembeku Streak', deskripsi: 'Streak aman 1 hari kalau kamu lupa', harga: 80, ikon: '/assets/misi.svg' },
  { id: 'kuota', nama: '+1 Wawancara AI', deskripsi: 'Tambahan sesi wawancara hari ini', harga: 60, ikon: '/assets/kamera.svg' },
]
