# Responsive UX Spec

Token dan komponen: [design.md](../../design.md). Aset: [Asset Manifest](ASSET_MANIFEST.md). Motion: [Motion Spec](MOTION_PERFORMANCE_SPEC.md).

**Route:** tidak ada satu pun yang terverifikasi. ID P01 sampai P13 adalah nama halaman logis, bukan path. Setiap route dan dependency data bertanda `NEEDS SOURCE VERIFICATION` (NSV).

## Aturan global

Breakpoint usulan (pakai konvensi FE bila ada):

| Nama | Lebar | Alasan |
|---|---|---|
| Mobile | < 768 | Satu kolom, aksi di zona ibu jari |
| Tablet | 768 sampai 1199 | Dua area, rail navigasi |
| Desktop | ≥ 1200 | Sidebar dan konten lebar |

- Uji 320, 360, 390, 768, 1024, 1440.
- Tanpa horizontal scroll: anak grid `min-width: 0`, teks panjang dibungkus, tabel berubah menjadi daftar di mobile.
- Tinggi layar memakai `dvh`; area bawah menambah `env(safe-area-inset-bottom)`.
- Aksi utama mobile di bagian bawah. Sticky hanya satu lapis bawah: action bar atau bottom nav, tidak keduanya.
- Saat keyboard terbuka, bottom nav disembunyikan dan field aktif tetap terlihat.
- Tanpa carousel untuk konten yang harus dibandingkan atau wajib dibaca.
- Touch target minimum 44×44.
- Navigasi mengikuti design.md bagian 10, kecuali disebut lain.

## P01 Welcome

- **Goal / aksi:** memahami ini untuk latihan interview / "Mulai".
- **Hierarki:** headline, adegan Rina, CTA, link masuk.
- **Desktop:** dua kolom 5/7, teks kiri, S-01 kanan, muat tanpa scroll pada 1440×800.
- **Tablet:** adegan di atas, teks dan CTA di bawah, rata tengah.
- **Mobile:** headline, S-01 crop 4:5 maksimum 50dvh, CTA `lg` menempel bawah.
- **Navigasi:** logo saja. **Komponen:** tombol, adegan. **Aset:** S-01, B-01.
- **State:** gambar gagal: teks dan CTA tetap utuh. **A11y:** CTA pertama dalam urutan fokus setelah logo.
- **Data:** status login untuk melewati halaman (NSV).

## P02 Landing / penjelasan produk

- **Goal / aksi:** tahu cara kerja / "Latihan interview".
- **Hierarki:** janji produk, tiga langkah nyata (target, interview, report), learning path, privacy, CTA penutup.
- **Desktop:** seksi selang-seling 6/6; satu seksi gelap `surface.inverse`; adegan berupa potongan UI produk asli.
- **Tablet:** adegan penuh di atas teks, ritme latar dipertahankan.
- **Mobile:** urutan teks lalu adegan; langkah berupa daftar vertikal; adegan dibuat ulang sebagai komposisi sempit, bukan screenshot desktop.
- **Navigasi:** header dengan "Masuk"; mobile menu sheet. **Aset:** S-01, S-05, S-06.
- **State:** statis; contoh report diberi label "Contoh". **A11y:** heading berurutan.
- **Data:** tidak ada. Dilarang angka pengguna, testimoni, atau logo mitra tanpa bukti.

## P03 Authentication (Google)

- **Goal / aksi:** masuk / "Lanjutkan dengan Google" mengikuti pedoman brand Google.
- **Hierarki:** logo, satu kalimat, tombol, ringkasan privacy.
- **Desktop:** kartu 420 di tengah, R-09 kecil. **Tablet:** sama. **Mobile:** satu kolom, tombol di bawah teks, tanpa ilustrasi besar.
- **State:** mengalihkan, dibatalkan, gagal, sesi kedaluwarsa. **A11y:** error diumumkan.
- **Data:** alur OAuth dan session yang ada; jangan diubah (NSV).

## P04 Onboarding

- **Goal / aksi:** memberi konteks awal / "Lanjut".
- **Hierarki:** pertanyaan, input, alasan diminta, posisi langkah (hanya bila jumlah langkah tetap).
- **Desktop:** Rina kiri 4 kolom, form 6 kolom. **Tablet:** avatar di atas form. **Mobile:** satu pertanyaan per layar, avatar 48, tombol Lanjut di bawah, Kembali di atas.
- **Komponen:** field, pilihan radio besar (fresh graduate / berpengalaman). **Aset:** R-07, R-09.
- **State:** simpan gagal tanpa kehilangan isian; lanjutkan yang tertunda bila didukung (NSV).
- **A11y:** fokus pindah ke judul langkah. **Data:** profil dan status onboarding (NSV).

## P05 Dashboard

- **Goal / aksi:** tahu langkah berikutnya / satu CTA kontekstual.
- **Hierarki:** langkah berikutnya, target aktif, report terbaru, learning path (bila eligible).
- **Desktop:** 8/4; panel aksi dan daftar di kiri, target dan learning path di kanan.
- **Tablet:** panel aksi penuh, dua kolom di bawah.
- **Mobile:** panel aksi, target, report, learning path; semua baris daftar; bottom nav.
- **Aset:** R-09. **State:** pengguna baru: panel "Buat Career Target"; kegagalan satu blok tidak mengosongkan halaman.
- **A11y:** tiap blok punya heading. **Data:** target, sesi, report, eligibility (NSV).

## P06 Career Target (list, create, edit, detail)

- **Goal / aksi:** menentukan posisi yang dituju / "Buat target" atau "Latihan untuk target ini".
- **Hierarki:** nama posisi, konteks, sesi terkait, aksi.
- **Desktop:** master-detail 5/7; form satu kolom 720.
- **Tablet:** daftar lalu detail sebagai halaman; form 640.
- **Mobile:** daftar baris; create/edit layar penuh dengan Simpan menempel di atas keyboard; hapus di menu dengan konfirmasi.
- **Aset:** S-02. **State:** kosong, menyimpan, validasi, hapus gagal. **A11y:** label dan error per field.
- **Data:** CRUD dan ownership yang ada; field mengikuti kontrak BE (NSV).

## P07 Interview Setup

- **Goal / aksi:** mengatur sesi / "Mulai interview".
- **Hierarki:** target, opsi sesi yang didukung BE, ringkasan, tombol.
- **Desktop:** opsi 7, ringkasan sticky 5. **Tablet:** ringkasan di bawah. **Mobile:** grup pilihan berurutan; ringkasan satu baris di action bar.
- **Aset:** S-03. **State:** tanpa target (arahkan membuat), memulai (cegah klik ganda), gagal.
- **A11y:** grup memakai fieldset dan legend. **Data:** opsi dan pembuatan sesi (NSV). Jangan tampilkan durasi atau jumlah pertanyaan bila BE tidak menyediakan.

## P08 AI Interview Room (prioritas tertinggi)

- **Goal / aksi:** menjawab dengan tenang / "Kirim jawaban".
- **Hierarki:** pertanyaan, composer, Rina, status.

### Desktop

```
+---------------------------------------------------------------+
| Keluar      Posisi · "Interview berbasis teks"     Status     |
+------------------------------+--------------------------------+
|                              | Rina                           |
|        STAGE RINA            | Pertanyaan (type.question)     |
|        (setengah badan,      |--------------------------------|
|         surface.inverse)     | Jawabanmu (textarea)           |
|                              | helper            [Kirim]      |
+------------------------------+--------------------------------+
```

Kolom 7/5, tinggi 100dvh. Pertanyaan bisa di-scroll sendiri bila panjang. Riwayat tanya-jawab ada di drawer, bukan bubble chat sebagai tampilan utama.

### Tablet

Portrait: stage atas 40dvh, pertanyaan dan composer di bawah. Landscape: pola desktop 6/6.

### Mobile

```
[Keluar]  Teks interview  [Status]
[ Stage Rina: crop kepala-bahu, 32dvh ]
[ Pertanyaan, menumpang tepi bawah stage ]
[ Jawabanmu ........................... ]
[           Kirim jawaban               ]  + safe area
```

- **Keyboard terbuka:** stage menyusut menjadi avatar 40 di samping pertanyaan; pertanyaan maksimum 30% tinggi terlihat dan bisa di-scroll; composer dan Kirim tetap di atas keyboard. Gunakan `visualViewport` bila `dvh` tidak cukup.
- **Crop:** focal point di mata; kepala tidak pernah terpotong.
- Enter membuat baris baru di mobile. Desktop: Ctrl/Cmd+Enter mengirim.

### Transisi state

```
greeting -> speaking -> listening -> thinking -> speaking ...
                                        |
                                        v
                                connection_error -> listening
akhir sesi -> encouraging
```

`thinking` hanya selama request berjalan. Tombol Kirim nonaktif dengan label "Mengirim". Draft disimpan di client selama sesi; penyimpanan persisten dipertimbangkan hanya setelah menimbang privacy.

- **Koneksi:** banner menetap di atas composer, tombol "Coba lagi"; cegah pengiriman ganda; cek status sebelum kirim ulang bila BE mendukung (NSV).
- **Keluar:** dialog menjelaskan apakah sesi bisa dilanjutkan, sesuai perilaku BE (NSV).
- **Progress:** "Pertanyaan 3 dari 5" hanya bila BE memberikan kedua angka.
- **Aset:** R-01 sampai R-06, R-09.
- **A11y:** pertanyaan baru diumumkan `aria-live="polite"`; fokus tidak dipindah paksa saat mengetik; Rina `alt` singkat, status berupa teks.
- **Data:** sesi, pertanyaan, submit, evaluasi (NSV).
- **Dilarang:** webcam, mikrofon, waveform, timer panggilan, atau label "live call".

## P09 Report (list, detail)

- **Goal / aksi:** memahami kekuatan dan yang perlu diperbaiki / "Latih lagi".
- **Hierarki:** ringkasan, kriteria dengan bukti, saran, aksi lanjutan.
- **Desktop:** daftar isi sticky 3, kolom baca 7. **Tablet:** kolom baca, daftar isi jadi tabs. **Mobile:** ringkasan lalu accordion per kriteria; yang pertama terbuka; aksi di akhir konten.
- **Aset:** S-04, R-05. **State:** pending, gagal dievaluasi, insufficient evidence, kosong.
- **A11y:** skor dibaca bersama skala; grafik punya padanan teks. **Data:** struktur report dari BE (NSV).

## P10 Personal Learning Path overview

- **Goal / aksi:** tahu apa yang dipelajari berikutnya / "Lanjutkan modul".
- **Hierarki:** modul berikutnya, alasan dari report, timeline.
- **Desktop:** timeline 8, ringkasan 4. **Tablet:** satu kolom dengan header dua area. **Mobile:** timeline vertikal; modul aktif terbuka.
- **Aset:** S-05. **State:** belum eligible (jelaskan syarat sesuai BE), sedang dibuat, gagal.
- **A11y:** timeline sebagai daftar berurut; status berupa teks. **Data:** eligibility dan modul (NSV).

## P11 Learning module / assessment

- **Goal / aksi:** belajar lalu menguji / "Lanjut" atau "Kirim".
- **Hierarki:** tujuan, materi atau soal, jawaban, hasil.
- **Desktop:** kolom 720 di tengah, navigasi global diringkas. **Tablet:** sama, 640. **Mobile:** satu soal per layar, action bar bawah, tanpa bottom nav.
- **Aset:** tidak ada yang wajib. **State:** draft, mengirim, hasil, gagal, keluar dengan jawaban belum terkirim.
- **A11y:** radio/checkbox asli; hasil diumumkan. **Data:** penilaian hanya dari BE (NSV).

## P12 Progress

- **Goal / aksi:** melihat perkembangan / "Latihan lagi".
- **Hierarki:** kesimpulan singkat berbasis data, tren, riwayat.
- **Desktop:** tren 8, rincian 4, riwayat penuh. **Tablet:** tren penuh, rincian dua kolom. **Mobile:** satu grafik sederhana, riwayat sebagai baris.
- **State:** nol sesi (ajakan), satu sesi (tanpa garis tren), bukti kurang, gagal.
- **A11y:** tabel data sebagai alternatif grafik. **Data:** metrik BE saja (NSV).

## P13 Profile, settings, privacy, help

Hanya dirancang untuk halaman yang ada di source (NSV).

- **Goal / aksi:** mengubah data atau mencari bantuan / "Simpan".
- **Hierarki:** akun, preferensi, privacy, bantuan, zona berbahaya.
- **Desktop:** subnav 3, isi 7. **Tablet:** tabs. **Mobile:** daftar berkelompok yang membuka sub-halaman.
- **Aset:** tidak ada. **State:** simpan sukses/gagal, konfirmasi hapus. **A11y:** toggle berlabel dan berstatus teks.
- **Data:** profil, logout, penghapusan sesuai endpoint yang ada.
