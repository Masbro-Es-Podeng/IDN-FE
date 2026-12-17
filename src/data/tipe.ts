export type KarierId = 'it' | 'desain' | 'perbankan' | 'konten'

export type Soal =
  | { id: string; tipe: 'pilihan'; tanya: string; opsi: string[]; benar: number; jelas: string }
  | { id: string; tipe: 'lebihBaik'; tanya: string; konteks: string; opsi: [string, string]; benar: 0 | 1; jelas: string }
  | { id: string; tipe: 'urutkan'; tanya: string; potongan: string[]; jelas: string } // potongan sudah urutan benar
  | { id: string; tipe: 'jodohkan'; tanya: string; pasangan: [string, string][]; jelas: string }
  | { id: string; tipe: 'jawabBebas'; tanya: string; petunjuk: string; kataKunci: string[]; jelas: string }

export type JenisNode = 'pelajaran' | 'latihan' | 'peti' | 'boss'

export interface NodePeta {
  id: string
  jenis: JenisNode
  judul: string
  soal?: Soal[]
}

export interface Unit {
  id: string
  nomor: number
  judul: string
  deskripsi: string
  warna: string // kelas tailwind latar
  warnaTeks: string
  ikon: string // path aset
  nodes: NodePeta[]
}

export interface Bagian {
  id: string
  judul: string
  units: Unit[]
}
