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
  xpPerUnit: number
}

export const TRACKS_LANDING: TrackLanding[] = [
  {
    id: 'it',
    kode: 'JALUR 01',
    judul: 'IT & Programmer',
    tagline: 'Web dev, IT support, dan QA untuk lulusan baru.',
    ringkasan:
      'Latih cara menjelaskan proyek tugas akhir, debugging saat demo, dan kolaborasi git dalam format STAR yang terstruktur.',
    ikon: '/assets/karier-it.svg',
    kompetensi: ['Pemecahan Masalah', 'Dokumentasi Teknis', 'Kerja Tim'],
    contohPertanyaan: 'Ceritakan bug paling sulit yang pernah kamu selesaikan di proyek kuliah atau magang.',
    fokusStar: 'Action teknis + Result terukur (waktu loading / jumlah bug turun)',
    xpPerUnit: 120,
  },
  {
    id: 'desain',
    kode: 'JALUR 02',
    judul: 'Desain & Multimedia',
    tagline: 'UI/UX, desain grafis, dan produksi konten visual.',
    ringkasan:
      'Ubah portofolio organisasi atau tugas desain menjadi cerita proses berpikir: dari riset kebutuhan hingga revisi klien.',
    ikon: '/assets/karier-desain.svg',
    kompetensi: ['Riset Kebutuhan', 'Iterasi Desain', 'Komunikasi Visual'],
    contohPertanyaan: 'Bagaimana kamu menanggapi masukan atau revisi desain yang bertentangan dengan idemu?',
    fokusStar: 'Situation revisi + Action kompromi berbasis data pengguna',
    xpPerUnit: 120,
  },
  {
    id: 'perbankan',
    kode: 'JALUR 03',
    judul: 'Perbankan & Keuangan',
    tagline: 'Teller, admin operasional, dan staf akuntansi pemula.',
    ringkasan:
      'Fokus pada ketelitian angka, kepatuhan prosedur, dan sikap tenang saat melayani pertanyaan atau keluhan nasabah.',
    ikon: '/assets/karier-perbankan.svg',
    kompetensi: ['Ketelitian Data', 'Etika Layanan', 'Kepatuhan Prosedur'],
    contohPertanyaan: 'Pernahkah kamu menemukan selisih catatan atau data saat bertugas di organisasi?',
    fokusStar: 'Task verifikasi + Action pengecekan ulang tanpa panik',
    xpPerUnit: 120,
  },
  {
    id: 'konten',
    kode: 'JALUR 04',
    judul: 'Marketing & Konten',
    tagline: 'Media sosial, copywriting, dan komunikasi pemasaran.',
    ringkasan:
      'Tunjukkan bahwa mengelola akun himpunan atau jualan kecil memiliki metrik nyata: jangkauan, interaksi, dan konversi.',
    ikon: '/assets/karier-konten.svg',
    kompetensi: ['Riset Audiens', 'Penulisan Persuasif', 'Analisis Metrik'],
    contohPertanyaan: 'Konten atau kampanye apa yang paling berhasil kamu buat, dan bagaimana kamu mengukurnya?',
    fokusStar: 'Action eksperimen konten + Result angka pertumbuhan',
    xpPerUnit: 120,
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

export const RADAR_NODES: RadarNode[] = [
  {
    id: 'investigative',
    kode: 'R-I',
    minat: 'Investigative • Analitis',
    labelPendek: 'Analitik & Sistem',
    x: 32,
    y: 28,
    peranContoh: ['QA Tester Pemula', 'IT Support', 'Junior Web Dev'],
    deskripsi: 'Cocok untuk kamu yang suka menelusuri akar masalah, menguji alur kerja, dan menyusun solusi logis.',
    jamFokus: 'Latihan 5 menit • 4 Unit Inti',
    buktiKunci: 'Menjelaskan langkah diagnosis masalah secara runtut.',
  },
  {
    id: 'artistic',
    kode: 'A-S',
    minat: 'Artistic • Visual',
    labelPendek: 'Desain & Media',
    x: 70,
    y: 30,
    peranContoh: ['UI/UX Junior', 'Desainer Grafis', 'Editor Video'],
    deskripsi: 'Cocok untuk kamu yang gemar menerjemahkan ide menjadi tata letak, alur layar, atau cerita visual.',
    jamFokus: 'Latihan 5 menit • 4 Unit Inti',
    buktiKunci: 'Menjelaskan alasan di balik pilihan visual dan hasil revisi.',
  },
  {
    id: 'conventional',
    kode: 'C-E',
    minat: 'Conventional • Terstruktur',
    labelPendek: 'Keuangan & Admin',
    x: 26,
    y: 68,
    peranContoh: ['Staf Admin', 'Teller Pemula', 'Asisten Akuntansi'],
    deskripsi: 'Cocok untuk kamu yang nyaman dengan kerapian dokumen, pencatatan akurat, dan alur layanan yang jelas.',
    jamFokus: 'Latihan 5 menit • 4 Unit Inti',
    buktiKunci: 'Menyebutkan cara menjaga akurasi dan menangani kesalahan data.',
  },
  {
    id: 'enterprising',
    kode: 'E-S',
    minat: 'Enterprising • Komunikasi',
    labelPendek: 'Konten & Pemasaran',
    x: 68,
    y: 70,
    peranContoh: ['Admin Media Sosial', 'Content Creator', 'Sales Pemula'],
    deskripsi: 'Cocok untuk kamu yang suka berinteraksi dengan audiens, menguji ide pesan, dan membaca respons pasar.',
    jamFokus: 'Latihan 5 menit • 4 Unit Inti',
    buktiKunci: 'Menyertakan angka capaian dari kegiatan atau kampanye nyata.',
  },
]

export const LANGKAH_CARA_KERJA = [
  {
    nomor: 1,
    judul: 'Pilih Jalur',
    sub: 'Sesuaikan dengan minatmu',
    isi: 'Pilih 1 dari 4 jalur karier awal (IT, Desain, Perbankan, atau Marketing) agar soal dan contoh relevan dengan targetmu.',
    ikon: '/assets/mulai.svg',
    xp: '+25 XP',
    itemLabel: 'Kartu Jalur',
  },
  {
    nomor: 2,
    judul: 'Latihan 5 Menit',
    sub: 'Materi mikro & kuis singkat',
    isi: 'Pelajari struktur CV ramah ATS, etika wawancara, dan cara mengubah pengalaman organisasi menjadi poin yang kuat.',
    ikon: '/assets/materi.svg',
    xp: '+50 XP',
    itemLabel: 'Modul CV & Etika',
  },
  {
    nomor: 3,
    judul: 'Simulasi Rina',
    sub: 'Mode suara atau ketik teks',
    isi: 'Jawab pertanyaan HRD bersama Rina. Kamu bebas memilih merekam suara atau mengetik teks sesuai kondisi perangkatmu.',
    ikon: '/assets/kamera.svg',
    xp: '+75 XP',
    itemLabel: 'Sesi Wawancara',
  },
  {
    nomor: 4,
    judul: 'Klaim Rapor & XP',
    sub: 'Bukti STAR yang bisa dicek',
    isi: 'Lihat kalimat mana yang sudah memenuhi unsur Situation, Task, Action, dan Result, lalu kumpulkan XP & streak harian.',
    ikon: '/assets/rapor.svg',
    xp: '+100 XP',
    itemLabel: 'Rapor & Lencana',
  },
] as const
