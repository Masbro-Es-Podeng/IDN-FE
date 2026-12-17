import type { Bagian, KarierId, NodePeta, Soal, Unit } from './tipe'

/* ============================================================
   DATA DUMMY kurikulum INKARIER.
   Nanti diganti respons GET /api/kurikulum?karier=...
   ============================================================ */

export const KARIER: { id: KarierId; nama: string; contoh: string; ikon: string; warna: string }[] = [
  { id: 'it', nama: 'IT & Programmer', contoh: 'Web dev, IT support, QA', ikon: '/assets/karier-it.svg', warna: 'bg-secondary' },
  { id: 'desain', nama: 'Desain & Multimedia', contoh: 'UI/UX, desain grafis, video', ikon: '/assets/karier-desain.svg', warna: 'bg-secondary' },
  { id: 'perbankan', nama: 'Perbankan & Keuangan', contoh: 'Teller, admin, akuntansi', ikon: '/assets/karier-perbankan.svg', warna: 'bg-secondary' },
  { id: 'konten', nama: 'Marketing & Konten', contoh: 'Sosmed, content creator, sales', ikon: '/assets/karier-konten.svg', warna: 'bg-secondary' },
]

// ---------- Unit 1: Kenali Dirimu ----------
const u1a: Soal[] = [
  {
    id: 'u1a1', tipe: 'pilihan',
    tanya: 'Kamu belum punya pengalaman kerja formal. Mana yang BISA kamu tulis sebagai pengalaman?',
    opsi: ['Tidak ada, kosongkan saja', 'Ketua panitia acara kampus', 'Hobi main game', 'Nilai IPK saja'],
    benar: 1,
    jelas: 'Organisasi, kepanitiaan, proyek kuliah, dan freelance adalah pengalaman nyata. Tunjukkan peran dan hasilnya.',
  },
  {
    id: 'u1a2', tipe: 'jodohkan', tanya: 'Jodohkan pengalaman dengan skill yang terlihat',
    pasangan: [
      ['Jualan online', 'Negosiasi'],
      ['Ketua panitia', 'Kepemimpinan'],
      ['Tugas kelompok', 'Kerja tim'],
      ['Asisten lab', 'Teliti'],
    ],
    jelas: 'Setiap pengalaman kecil menyimpan skill yang dicari perusahaan.',
  },
  {
    id: 'u1a3', tipe: 'pilihan', tanya: 'Apa itu "soft skill"?',
    opsi: ['Kemampuan memakai software', 'Kemampuan interpersonal & sikap kerja', 'Skill yang mudah dipelajari', 'Sertifikat online'],
    benar: 1, jelas: 'Soft skill = komunikasi, kerja tim, manajemen waktu, adaptasi. Hard skill = keahlian teknis.',
  },
  {
    id: 'u1a4', tipe: 'lebihBaik', tanya: 'Mana cara menyebut kekuatan yang lebih meyakinkan?',
    konteks: 'HRD: "Apa kelebihan kamu?"',
    opsi: [
      'Saya orangnya pekerja keras dan pantang menyerah.',
      'Saya terbiasa mengatur waktu: selama kuliah saya kerja paruh waktu 20 jam/minggu dan tetap lulus IPK 3,4.',
    ],
    benar: 1, jelas: 'Klaim + bukti nyata (angka!) jauh lebih kuat daripada kata sifat saja.',
  },
]

const u1b: Soal[] = [
  {
    id: 'u1b1', tipe: 'pilihan', tanya: 'Kenapa penting tahu nilai kerja (work values) dirimu?',
    opsi: ['Supaya gaji besar', 'Supaya memilih tempat kerja yang cocok', 'Wajib ditulis di CV', 'Tidak penting'],
    benar: 1, jelas: 'Nilai kerja (misal: stabilitas, kreativitas, belajar) membantu memilih perusahaan yang cocok sehingga kamu betah.',
  },
  {
    id: 'u1b2', tipe: 'urutkan', tanya: 'Susun langkah mengenali diri sebelum melamar',
    potongan: ['Daftar semua pengalaman', 'Temukan skill di baliknya', 'Cocokkan dengan lowongan', 'Siapkan bukti/cerita'],
    jelas: 'Mulai dari pengalaman, gali skill, cocokkan dengan kebutuhan, lalu siapkan cerita pendukung.',
  },
  {
    id: 'u1b3', tipe: 'jawabBebas', tanya: 'Ceritakan satu pengalaman (boleh non-formal) yang paling kamu banggakan.',
    petunjuk: 'Sebut perannya, apa yang kamu lakukan, dan hasilnya.',
    kataKunci: ['saya', 'hasil', 'tim', 'berhasil', 'meningkat', 'orang', 'persen', '%'],
    jelas: 'Cerita yang baik menyebut peran, tindakanmu sendiri, dan hasil yang terukur.',
  },
]

// ---------- Unit 2: CV Lolos ATS ----------
const u2a: Soal[] = [
  {
    id: 'u2a1', tipe: 'pilihan', tanya: 'ATS adalah…',
    opsi: ['Aplikasi chat HRD', 'Sistem yang menyaring CV otomatis', 'Asosiasi tenaga kerja', 'Tes psikologi'],
    benar: 1, jelas: 'Applicant Tracking System menyaring CV berdasarkan kata kunci & format sebelum dibaca manusia.',
  },
  {
    id: 'u2a2', tipe: 'pilihan', tanya: 'Format CV yang paling ramah ATS adalah…',
    opsi: ['Penuh grafik & ikon', 'Dua kolom dengan foto besar', 'Satu kolom, teks jelas, PDF', 'Gambar JPG'],
    benar: 2, jelas: 'ATS kesulitan membaca grafik, tabel rumit, dan gambar. Satu kolom & teks polos paling aman.',
  },
  {
    id: 'u2a3', tipe: 'urutkan', tanya: 'Urutkan bagian CV untuk fresh graduate',
    potongan: ['Data diri & kontak', 'Ringkasan profil', 'Pendidikan', 'Pengalaman & organisasi', 'Skill'],
    jelas: 'Untuk fresh grad, pendidikan biasanya diletakkan sebelum pengalaman.',
  },
  {
    id: 'u2a4', tipe: 'lebihBaik', tanya: 'Poin pengalaman mana yang lebih kuat?', konteks: 'Bagian Pengalaman di CV',
    opsi: [
      'Bertanggung jawab atas media sosial himpunan.',
      'Mengelola Instagram himpunan, menaikkan pengikut 1.200 → 3.500 dalam 6 bulan.',
    ],
    benar: 1, jelas: 'Gunakan kata kerja aktif + hasil terukur.',
  },
]

const u2b: Soal[] = [
  {
    id: 'u2b1', tipe: 'jodohkan', tanya: 'Ganti kata lemah dengan kata kerja aktif',
    pasangan: [['Membantu', 'Mengkoordinasikan'], ['Ikut', 'Memimpin'], ['Bikin', 'Merancang'], ['Ngurus', 'Mengelola']],
    jelas: 'Kata kerja aktif membuat peranmu terlihat jelas.',
  },
  {
    id: 'u2b2', tipe: 'pilihan', tanya: 'Email mana yang paling profesional untuk CV?',
    opsi: ['kucingimut99@mail.com', 'rina.pratama@mail.com', 'rinaa_cantik@mail.com', 'gamer.rina@mail.com'],
    benar: 1, jelas: 'Pakai nama asli. Kesan pertama dimulai dari alamat email.',
  },
  {
    id: 'u2b3', tipe: 'jawabBebas', tanya: 'Tulis ringkasan profil CV (2–3 kalimat) untuk posisi impianmu.',
    petunjuk: 'Sebut latar belakang, 2 skill utama, dan tujuan kariermu.',
    kataKunci: ['lulusan', 'skill', 'pengalaman', 'mampu', 'tertarik', 'berkontribusi', 'tim'],
    jelas: 'Ringkasan yang baik: siapa kamu, apa keunggulanmu, apa yang ingin kamu kontribusikan.',
  },
]

// ---------- Unit 3: Dasar Wawancara ----------
const u3a: Soal[] = [
  {
    id: 'u3a1', tipe: 'pilihan', tanya: 'Wawancara online jam 10.00. Kapan sebaiknya kamu siap di depan kamera?',
    opsi: ['10.00 pas', '09.45–09.50', '10.05, biar tidak terlihat terlalu semangat', '09.00'],
    benar: 1, jelas: '10–15 menit lebih awal untuk cek koneksi, kamera, dan mikrofon.',
  },
  {
    id: 'u3a2', tipe: 'urutkan', tanya: 'Susun persiapan sebelum wawancara',
    potongan: ['Riset perusahaan', 'Baca ulang lowongan', 'Latihan jawaban', 'Siapkan pertanyaan balik'],
    jelas: 'Riset dulu, lalu cocokkan dengan lowongan, latihan, dan siapkan pertanyaan untuk HRD.',
  },
  {
    id: 'u3a3', tipe: 'lebihBaik', tanya: 'Pembuka mana yang lebih baik?', konteks: 'HRD: "Silakan perkenalkan diri."',
    opsi: [
      'Nama saya Rina, umur 22, anak kedua dari tiga bersaudara, hobi saya nonton.',
      'Saya Rina, lulusan Akuntansi yang 2 tahun aktif jadi bendahara BEM. Saya tertarik posisi ini karena…',
    ],
    benar: 1, jelas: 'Fokus pada hal yang relevan dengan pekerjaan, bukan biodata.',
  },
  {
    id: 'u3a4', tipe: 'pilihan', tanya: 'HRD bertanya hal yang kamu tidak tahu. Sikap terbaik?',
    opsi: ['Mengarang jawaban', 'Diam saja', 'Jujur, lalu jelaskan cara kamu akan mencari tahu', 'Mengalihkan topik'],
    benar: 2, jelas: 'Kejujuran + kemauan belajar dinilai tinggi, terutama untuk fresh graduate.',
  },
]

const u3b: Soal[] = [
  {
    id: 'u3b1', tipe: 'jodohkan', tanya: 'Jodohkan istilah dunia kerja',
    pasangan: [['Onboarding', 'Masa pengenalan karyawan baru'], ['Probation', 'Masa percobaan'], ['KPI', 'Ukuran kinerja'], ['Notice period', 'Masa pemberitahuan resign']],
    jelas: 'Paham istilah membuatmu terlihat siap kerja.',
  },
  {
    id: 'u3b2', tipe: 'jawabBebas', tanya: '"Ceritakan tentang dirimu." Jawab dalam 3–4 kalimat.',
    petunjuk: 'Rumus: Sekarang (siapa kamu) → Dulu (pengalaman relevan) → Nanti (kenapa posisi ini).',
    kataKunci: ['saya', 'lulusan', 'pengalaman', 'tertarik', 'posisi', 'belajar', 'kontribusi'],
    jelas: 'Rumus Sekarang–Dulu–Nanti membuat perkenalan singkat dan relevan.',
  },
]

// ---------- Unit 4: Metode STAR ----------
const u4a: Soal[] = [
  {
    id: 'u4a1', tipe: 'jodohkan', tanya: 'Apa kepanjangan STAR?',
    pasangan: [['S', 'Situation'], ['T', 'Task'], ['A', 'Action'], ['R', 'Result']],
    jelas: 'STAR: Situasi, Tugas, Aksi, Hasil. Struktur jawaban pertanyaan behavioral.',
  },
  {
    id: 'u4a2', tipe: 'urutkan', tanya: 'Susun jawaban ini sesuai STAR',
    potongan: [
      'Saat lomba, 2 anggota tim tiba-tiba mundur.',
      'Saya harus memastikan proposal tetap selesai dalam 3 hari.',
      'Saya bagi ulang tugas dan membuat jadwal harian.',
      'Proposal terkirim tepat waktu dan kami masuk final.',
    ],
    jelas: 'Situasi → Tugas → Aksi → Hasil. Bagian Aksi biasanya paling panjang.',
  },
  {
    id: 'u4a3', tipe: 'pilihan', tanya: 'Bagian STAR yang paling sering dilupakan pelamar?',
    opsi: ['Situation', 'Task', 'Action', 'Result'],
    benar: 3, jelas: 'Banyak yang lupa menyebut hasil. Tutup dengan dampak, sebisa mungkin dengan angka.',
  },
]

const u4b: Soal[] = [
  {
    id: 'u4b1', tipe: 'lebihBaik', tanya: 'Mana bagian "Action" yang lebih kuat?', konteks: 'Pertanyaan: "Ceritakan saat kamu menghadapi konflik."',
    opsi: ['Kami akhirnya bicara dan masalahnya selesai.', 'Saya ajak dia ngopi, dengarkan alasannya, lalu kami sepakati pembagian tugas tertulis.'],
    benar: 1, jelas: 'Pakai "saya", jelaskan langkah spesifik yang kamu ambil.',
  },
  {
    id: 'u4b2', tipe: 'jawabBebas', tanya: '"Ceritakan saat kamu bekerja di bawah tekanan." Jawab pakai STAR.',
    petunjuk: 'Situasi singkat → tugasmu → apa yang kamu lakukan → hasilnya.',
    kataKunci: ['saat', 'harus', 'saya', 'lalu', 'hasil', 'berhasil', 'selesai', 'tepat waktu'],
    jelas: 'Jawaban STAR yang lengkap menunjukkan kamu tenang & terstruktur.',
  },
]

// ---------- Unit 5 & 6 (ringkas) ----------
const u5a: Soal[] = [
  {
    id: 'u5a1', tipe: 'lebihBaik', tanya: 'Jawaban kelemahan mana yang lebih baik?', konteks: 'HRD: "Apa kelemahanmu?"',
    opsi: ['Saya terlalu perfeksionis.', 'Dulu saya gugup bicara di depan umum, jadi saya ikut klub debat dan kini rutin presentasi.'],
    benar: 1, jelas: 'Sebut kelemahan nyata + langkah perbaikan. Hindari jawaban klise.',
  },
  {
    id: 'u5a2', tipe: 'pilihan', tanya: '"Kenapa kami harus menerima kamu?" Fokus jawaban terbaik:',
    opsi: ['Saya butuh pekerjaan', 'Kecocokan skill saya dengan kebutuhan posisi', 'Saya lulusan kampus ternama', 'Saya siap digaji berapa pun'],
    benar: 1, jelas: 'Hubungkan skill & pengalamanmu dengan masalah yang ingin diselesaikan perusahaan.',
  },
  {
    id: 'u5a3', tipe: 'pilihan', tanya: 'Ditanya ekspektasi gaji, langkah terbaik?',
    opsi: ['Sebut angka asal', 'Riset kisaran pasar, sebut rentang yang wajar', 'Bilang terserah', 'Tanya gaji teman'],
    benar: 1, jelas: 'Riset dulu (situs lowongan, survei gaji), lalu berikan rentang yang realistis.',
  },
]

const u6a: Soal[] = [
  {
    id: 'u6a1', tipe: 'pilihan', tanya: 'Deret: 2, 6, 12, 20, 30, … berikutnya?',
    opsi: ['40', '42', '36', '44'], benar: 1, jelas: 'Selisihnya 4, 6, 8, 10, 12 → 30 + 12 = 42.',
  },
  {
    id: 'u6a2', tipe: 'pilihan', tanya: 'BUKU : PERPUSTAKAAN = LUKISAN : …',
    opsi: ['Pelukis', 'Kanvas', 'Galeri', 'Warna'], benar: 2, jelas: 'Buku disimpan di perpustakaan, lukisan dipajang di galeri.',
  },
  {
    id: 'u6a3', tipe: 'pilihan', tanya: 'Sebuah tugas selesai 6 hari oleh 4 orang. Berapa hari jika 8 orang?',
    opsi: ['12', '3', '4', '2'], benar: 1, jelas: 'Perbandingan berbalik: 6 × 4 ÷ 8 = 3 hari.',
  },
]

function unit(
  nomor: number,
  judul: string,
  deskripsi: string,
  warna: string,
  warnaTeks: string,
  ikon: string,
  a: Soal[],
  b: Soal[],
  judulA: string,
  judulB: string,
): Unit {
  const id = `u${nomor}`
  const nodes: NodePeta[] = [
    { id: `${id}-1`, jenis: 'pelajaran', judul: judulA, soal: a },
    { id: `${id}-2`, jenis: 'pelajaran', judul: judulB, soal: b },
    { id: `${id}-3`, jenis: 'peti', judul: 'Koper Hadiah' },
    { id: `${id}-4`, jenis: 'latihan', judul: 'Latihan Campuran', soal: [...a.slice(0, 2), ...b.slice(0, 2)] },
    { id: `${id}-5`, jenis: 'boss', judul: 'Wawancara Bos' },
  ]
  return { id, nomor, judul, deskripsi, warna, warnaTeks, ikon, nodes }
}

export const KURIKULUM: Bagian[] = [
  {
    id: 'b1',
    judul: 'Bagian 1 · Siapkan Bekal',
    units: [
      unit(1, 'Kenali Dirimu', 'Gali skill dari pengalaman non-formal', 'bg-secondary', 'text-teks', '/assets/info.svg', u1a, u1b, 'Pengalaman Tersembunyi', 'Nilai & Cerita'),
      unit(2, 'CV Lolos ATS', 'Bikin CV yang dibaca mesin & manusia', 'bg-secondary', 'text-teks', '/assets/rapor.svg', u2a, u2b, 'Kenalan dengan ATS', 'Kata Kerja Sakti'),
    ],
  },
  {
    id: 'b2',
    judul: 'Bagian 2 · Taklukkan Wawancara',
    units: [
      unit(3, 'Dasar Wawancara', 'Etika, persiapan & perkenalan diri', 'bg-secondary', 'text-teks', '/assets/kamera.svg', u3a, u3b, 'Sebelum Hari H', 'Ceritakan Dirimu'),
      unit(4, 'Metode STAR', 'Jawab pertanyaan behavioral dengan rapi', 'bg-secondary', 'text-teks', '/assets/bendera.svg', u4a, u4b, 'Kenalan dengan STAR', 'Aksi yang Kuat'),
      unit(5, 'Pertanyaan Jebakan', 'Kelemahan, gaji & "kenapa kamu?"', 'bg-secondary', 'text-teks', '/assets/notifikasi.svg', u5a, u5a, 'Jawaban Anti-Klise', 'Nego Gaji'),
    ],
  },
  {
    id: 'b3',
    judul: 'Bagian 3 · Lolos Seleksi',
    units: [
      unit(6, 'Psikotes & Tes Logika', 'Deret angka, analogi & hitungan', 'bg-secondary', 'text-teks', '/assets/misi.svg', u6a, u6a, 'Deret & Analogi', 'Hitung Cepat'),
    ],
  },
]

export const SEMUA_NODE: NodePeta[] = KURIKULUM.flatMap((b) => b.units.flatMap((u) => u.nodes))

export function cariNode(id: string) {
  for (const b of KURIKULUM)
    for (const u of b.units) {
      const n = u.nodes.find((x) => x.id === id)
      if (n) return { node: n, unit: u }
    }
  return null
}
