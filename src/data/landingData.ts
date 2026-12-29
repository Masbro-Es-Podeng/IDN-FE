export interface TrackLanding {
  id: 'it' | 'desain' | 'perbankan' | 'konten'
  kode: string
  judul: string
  tagline: string
  ringkasan: string
  ikon: string
  kompetensi: string[]
  contohPertanyaan: string
  fokusStar: string
  tipeSesi: string
}

/**
 * Contoh skenario latihan lintas bidang.
 * InCarrier tidak membatasi katalog profesi — pengguna bebas mengetik target pekerjaan apa pun.
 */
export const TRACKS_LANDING: TrackLanding[] = [
  {
    id: 'it',
    kode: 'CONTOH 01',
    judul: 'IT & Programmer',
    tagline: 'Mis. Web dev, IT support, QA, data analyst.',
    ringkasan:
      'Latih cara menjelaskan proyek tugas akhir, proses debugging, dan kolaborasi tim dalam format STAR yang terstruktur.',
    ikon: '/assets/karier-it.svg',
    kompetensi: ['Pemecahan Masalah', 'Dokumentasi Teknis', 'Kerja Tim'],
    contohPertanyaan: 'Ceritakan bug paling sulit yang pernah kamu selesaikan di proyek kuliah atau magang.',
    fokusStar: 'Action teknis + Result terukur (waktu loading / jumlah bug turun)',
    tipeSesi: 'Teknis / Behavioral',
  },
  {
    id: 'desain',
    kode: 'CONTOH 02',
    judul: 'Desain & Multimedia',
    tagline: 'Mis. UI/UX, desain grafis, editor video.',
    ringkasan:
      'Ubah portofolio organisasi atau tugas desain menjadi cerita proses berpikir: dari riset kebutuhan hingga revisi klien.',
    ikon: '/assets/karier-desain.svg',
    kompetensi: ['Riset Kebutuhan', 'Iterasi Desain', 'Komunikasi Visual'],
    contohPertanyaan: 'Bagaimana kamu menanggapi masukan atau revisi desain yang bertentangan dengan idemu?',
    fokusStar: 'Situation revisi + Action kompromi berbasis masukan pengguna',
    tipeSesi: 'Studi Kasus / Behavioral',
  },
  {
    id: 'perbankan',
    kode: 'CONTOH 03',
    judul: 'Perbankan & Keuangan',
    tagline: 'Mis. Teller, admin operasional, akuntansi.',
    ringkasan:
      'Fokus pada ketelitian angka, kepatuhan prosedur, dan sikap tenang saat melayani pertanyaan atau keluhan nasabah.',
    ikon: '/assets/karier-perbankan.svg',
    kompetensi: ['Ketelitian Data', 'Etika Layanan', 'Kepatuhan Prosedur'],
    contohPertanyaan: 'Pernahkah kamu menemukan selisih catatan atau data saat bertugas di organisasi?',
    fokusStar: 'Task verifikasi + Action pengecekan ulang tanpa panik',
    tipeSesi: 'HRD / Behavioral',
  },
  {
    id: 'konten',
    kode: 'CONTOH 04',
    judul: 'Marketing & Konten',
    tagline: 'Mis. Media sosial, copywriting, sales.',
    ringkasan:
      'Tunjukkan bahwa mengelola akun himpunan atau usaha kecil memiliki metrik nyata: jangkauan, interaksi, dan konversi.',
    ikon: '/assets/karier-konten.svg',
    kompetensi: ['Riset Audiens', 'Penulisan Persuasif', 'Analisis Metrik'],
    contohPertanyaan: 'Konten atau kampanye apa yang paling berhasil kamu buat, dan bagaimana kamu mengukurnya?',
    fokusStar: 'Action eksperimen konten + Result angka pertumbuhan',
    tipeSesi: 'Umum / Campuran',
  },
]

export interface RadarNode {
  id: string
  kode: string
  minat: string
  labelPendek: string
  x: number
  y: number
  peranContoh: string[]
  deskripsi: string
  jamFokus: string
  buktiKunci: string
}

/**
 * Node visual untuk peta dimensi evaluasi jawaban wawancara (bukan RIASEC).
 */
export const RADAR_NODES: RadarNode[] = [
  {
    id: 'situation',
    kode: 'S',
    minat: 'Situation • Konteks',
    labelPendek: 'Situation',
    x: 32,
    y: 28,
    peranContoh: ['Kapan terjadi', 'Siapa terlibat', 'Kondisi awal'],
    deskripsi: 'Menjelaskan latar belakang atau masalah nyata secara singkat agar pewawancara memahami konteks ceritamu.',
    jamFokus: 'Dimensi Inti 1 / 6',
    buktiKunci: 'Sebutkan situasi spesifik dari pengalaman kerja, organisasi, proyek, atau PKL.',
  },
  {
    id: 'task',
    kode: 'T',
    minat: 'Task • Tanggung Jawab',
    labelPendek: 'Task',
    x: 70,
    y: 30,
    peranContoh: ['Peran pribadi', 'Target utama', 'Batasan waktu'],
    deskripsi: 'Menegaskan apa yang menjadi tugas atau tanggung jawab pribadimu, bukan sekadar pekerjaan tim secara umum.',
    jamFokus: 'Dimensi Inti 2 / 6',
    buktiKunci: 'Bedakan peranmu sendiri dari kontribusi anggota tim lain.',
  },
  {
    id: 'action',
    kode: 'A',
    minat: 'Action • Tindakan Konkret',
    labelPendek: 'Action',
    x: 26,
    y: 68,
    peranContoh: ['Langkah kerja', 'Keputusanmu', 'Alat/metode'],
    deskripsi: 'Menguraikan langkah nyata yang kamu ambil untuk menyelesaikan tugas atau mengatasi hambatan yang muncul.',
    jamFokus: 'Dimensi Inti 3 / 6',
    buktiKunci: 'Gunakan kata kerja aktif dan jelaskan alasan di balik pilihan langkahmu.',
  },
  {
    id: 'result',
    kode: 'R',
    minat: 'Result • Hasil & Dampak',
    labelPendek: 'Result',
    x: 68,
    y: 70,
    peranContoh: ['Capaian akhir', 'Angka/dampak', 'Pembelajaran'],
    deskripsi: 'Menutup cerita dengan hasil yang terukur atau pembelajaran konkret yang kamu bawa ke peran berikutnya.',
    jamFokus: 'Dimensi Inti 4 / 6',
    buktiKunci: 'Sertakan perubahan nyata (mis. jumlah, waktu, atau umpan balik yang diterima).',
  },
]

export const LANGKAH_CARA_KERJA = [
  {
    nomor: 1,
    judul: 'Tentukan Target Wawancara',
    sub: 'Bebas masukkan posisi apa pun',
    isi: 'Ketik target pekerjaan, nama perusahaan, deskripsi pekerjaan (opsional), jenis wawancara, bahasa, dan jumlah pertanyaan.',
    ikon: '/assets/mulai.svg',
    badge: 'TARGET BEBAS',
    itemLabel: 'Target Wawancara',
  },
  {
    nomor: 2,
    judul: 'Simulasi Bersama Rina',
    sub: 'Mode suara atau ketik teks',
    isi: 'Jawab pertanyaan satu per satu. Tinjau dan sunting transkrip suara terlebih dahulu sebelum dikirim untuk dievaluasi.',
    ikon: '/assets/kamera.svg',
    badge: 'SUARA / TEKS',
    itemLabel: 'Transkrip Jawaban',
  },
  {
    nomor: 3,
    judul: 'Evaluasi Berbasis Bukti',
    sub: 'Kutipan diverifikasi server',
    isi: 'Layanan AI mengevaluasi struktur STAR, relevansi, dan kejelasan. Setiap kutipan bukti dicocokkan langsung dengan transkripmu.',
    ikon: '/assets/materi.svg',
    badge: 'BUKTI TRANSKRIP',
    itemLabel: 'Evaluasi AI',
  },
  {
    nomor: 4,
    judul: 'Laporan & Progres Nyata',
    sub: 'Riwayat dan tren tersimpan',
    isi: 'Lihat laporan per sesi, catatan kekuatan dan area perbaikan, tren skor AI bila tersedia, serta streak latihan pribadimu.',
    ikon: '/assets/rapor.svg',
    badge: 'LAPORAN SESI',
    itemLabel: 'Laporan & Progres',
  },
] as const
