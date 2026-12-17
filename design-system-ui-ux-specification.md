# Design System & UI/UX Specification — Jejak Karier

**Versi:** 1.1 (Selaras dengan PRD v2.0 + Anti-AI Slop Guardrails)

**Target Platform:** Web Responsif & Progressive Web App (PWA)

**Standar Aksesibilitas:** WCAG 2.2 Level AA

---

## 1. Filosofi Desain & Arah Visual

**Jejak Karier** menggunakan pendekatan desain **"Warm Editorial & Calm Guidance"**. Berbeda dari platform pencarian kerja korporat yang kaku atau aplikasi edukasi anak-anak yang terlalu mencolok, palet warna kertas hangat (*warm alabaster*) berpadu dengan arang gelap (*deep charcoal*) dan aksen kuning-jingga (*amber*) menciptakan suasana ruang bimbingan yang aman, modern, jujur, dan tidak mengintimidasi siswa SMA/SMK.

### Prinsip Visual Utama (Terjemahan dari PRD)

1. **No Shame, Calm & Safe:** Menghindari warna merah terang yang menghakimi untuk skor rendah. Kekurangan bukti pada jawaban wawancara direpresentasikan secara netral dan konstruktif.
2. **Explainable UI:** Hirarki visual memisahkan dengan tegas antara *data/fakta/kutipan transkrip* dengan *interpretasi/saran AI*.
3. **Inclusive & Low-Friction:** Kontras tinggi untuk keterbacaan di berbagai layar perangkat siswa, target sentuh minimal `44x44px`, dan indikator status yang tidak hanya bergantung pada warna.
4. **Offline-Ready Clarity:** Indikator status jaringan dan kemampuan lokal selalu terlihat jelas namun tidak mengganggu fokus.

---

## 2. Anti-AI Slop Guidelines (Aturan Ketat Bebas Klise AI)

Banyak produk digital modern terlihat generik, murahan, dan tidak dapat dipercaya karena jatuh ke dalam jebakan **"AI Slop"**—tampilan template AI generik yang penuh hiasan tidak berguna namun miskin substansi. Karena **Jejak Karier** mengutamakan prinsip *Explainable over Magical* dan *Measurable Claims*, seluruh desain antarmuka, komponen, hingga *microcopy* wajib mematuhi aturan anti-slop berikut:

### 2.1 Larangan Visual & Estetika (No Visual Slop)

* **DILARANG memakai palet "AI Neon/Cyberpunk":** Tidak boleh ada gradasi ungu-biru-pink menyala (*purple-indigo glow*), latar belakang hitam pekat dengan efek *glassmorphism* berlebihan, atau bintang/kilauan (*sparkles* `✨`) di setiap tombol aksi. Gunakan estetika kertas hangat (`#f7f6f2`) dan tinta gelap (`#18181b`) yang membumi.
* **DILARANG memakai ilustrasi 3D generik / karakter kartun melayang:** Hindari aset ilustrasi manusia berkepala kecil bertangan besar (*Corporate Memphis*) atau robot melayang yang tidak relevan. Gunakan tipografi yang kuat, tata letak editorial yang rapi, dan visualisasi data yang jujur.
* **DILARANG membuat Bento Grid kosong demi estetika:** Setiap kotak/kartu harus memiliki fungsi dan data nyata. Jangan membagi satu informasi sederhana menjadi 6 kartu kecil hanya agar terlihat "modern".
* **DILARANG animasi gelombang/orb abstrak yang tidak terhubung ke state nyata:** Visualizer suara Rina dan VU meter pengguna *harus* mencerminkan state audio yang sesungguhnya (`HR_SPEAKING` vs `RECORDING`), bukan animasi looping palsu yang terus berputar saat aplikasi diam.

### 2.2 Larangan Copywriting & Microcopy (No Text Slop)

* **DILARANG kalimat klise penyemangat kosong:** Hindari teks khas chatbot generik seperti *"Wah, jawabanmu luar biasa keren! Terus semangat meraih mimpimu! 🚀🔥"* atau *"AI canggih kami akan membuka potensi masa depanmu!"*.
* **Gunakan Bahasa Bimbingan yang Konkret & Membumi:** Ganti pujian kosong dengan observasi berbasis bukti.
  * *Buruk (AI Slop):* "Hebat! Kamu memiliki jiwa kepemimpinan yang sangat kuat!"
  * *Baik (Jejak Karier):* "Kamu menjelaskan langkah pembagian tugas tim dengan jelas pada kalimat kedua (*Action*). Untuk memperkuat jawaban, tambahkan dampak atau hasil akhir dari pembagian tugas tersebut (*Result*)."
* **DILARANG emoji berlebihan:** Maksimal 1 ikon fungsional (SVG linear yang konsisten) per elemen UI. Jangan menaburkan emoji di setiap judul, bullet point, atau notifikasi.
* **DILARANG klaim ajaib (*Magical Claims*):** Jangan pernah menulis *"AI menemukan karier terbaik untukmu"* atau *"Skor kelulusan wawancara 95%"*. Selalu gunakan bahasa eksploratif: *"Pola minat yang paling mendekati jawabanmu"* dan *"Bukti struktur jawaban STAR yang terdeteksi"*.

### 2.3 Larangan UX & Arsitektur Informasi (No UX Slop)

* **DILARANG Chatbot sebagai Satu-satunya Antarmuka:** Jangan memaksa siswa mengetik perintah bebas ke kotak chat kosong untuk segala hal. Gunakan kontrol terstruktur: skala pilihan RIASEC, filter eksplorasi karier, dan tombol *transcript review* yang jelas.
* **DILARANG Skor Palsu (*Hallucinated Precision*):** Jangan menampilkan angka desimal yang tampak presisi secara artifisial (misal: `87.43% cocok`) atau grafik radar rumit jika datanya hanya berasal dari 18 item eksploratif. Jika bukti jawaban kurang, tampilkan status jujur: **"Belum cukup bukti untuk menilai"**.
* **DILARANG Skeleton/Loading Palsu:** Jangan menambah *artificial delay* ("AI sedang berpikir keras...") untuk membuat sistem terkesan canggih. Tampilkan status proses yang sebenarnya (misal: *"Memproses transkrip audio..."* atau *"Mencocokkan bukti dengan rubrik..."*).

### 2.4 Daftar Periksa Cepat Anti-Slop (Before Ship Check)

| Elemen | Ciri AI Slop (TOLAK) | Standar Jejak Karier (TERIMA) |
| :--- | :--- | :--- |
| **Tombol AI** | Teks *"Generate with AI ✨"* dengan gradasi ungu. | Teks spesifik aksi: *"Evaluasi Jawaban"* atau *"Lihat Bukti STAR"* dengan warna solid `--primary` / `--accent`. |
| **Avatar Rina** | Foto wajah manusia hyper-realistic hasil AI generator atau robot futuristik. | Monogram tipografis bersih atau ilustrasi geometris minimal yang ramah, disertai label jelas: *"Rina • Simulasi Wawancara"*. |
| **Hasil Minat** | *"Kamu 98% ditakdirkan menjadi Software Engineer!"* | *"Area minat dominanmu adalah Investigative & Realistic. Berikut beberapa bidang yang sering terkait dengan pola ini."* |
| **Error State** | *"Oops! AI-nya lagi kecapekan nih 😅"* | *"Mikrofon tidak terdeteksi. Kamu tetap bisa melanjutkan latihan ini menggunakan mode ketik teks."* |

---

## 3. Design Tokens (Warna & Permukaan)

### 3.1 Palet Warna Inti

| Token CSS | Hex | Peran & Penggunaan Utama | Catatan Kontras (WCAG 2.2 AA) |
| :--- | :--- | :--- | :--- |
| `--background` | `#f7f6f2` | Latar belakang utama halaman (*Warm Off-White / Alabaster*). Mengurangi silau layar dibanding putih murni. | Base canvas |
| `--secondary` | `#efece6` | Latar belakang kartu sekunder, *surface* kontainer, *input field*, dan area *hover* halus (*Warm Sand*). | Kontras halus terhadap `--background` |
| `--text` | `#18181b` | Warna teks utama, judul, dan ikon aktif (*Zinc 900*). | **15.8:1** di atas `--background` (Lolos AAA) |
| `--primary` | `#1F242D` | Tombol aksi utama (CTA), *header* aktif, *badge* utama, dan kontainer fokus (*Deep Slate Charcoal*). | **14.2:1** dengan teks putih `#ffffff` (Lolos AAA) |
| `--accent` | `#db7706` | Penyorotan elemen penting, indikator progres aktif, *highlight* kutipan bukti STAR, dan *focus ring* (*Warm Amber*). | **3.3:1** di atas `--background` (Gunakan untuk elemen grafis/border/teks besar ≥18pt; untuk teks kecil gunakan `--accent-dark`) |

### 3.2 Warna Turunan & Semantik (Extended System)

```css
:root {
  /* Core Palette */
  --text: #18181b;
  --background: #f7f6f2;
  --primary: #1F242D;
  --secondary: #efece6;
  --accent: #db7706;

  /* Surfaces & Borders */
  --surface-elevated: #ffffff;
  --border-subtle: #dcd8ce;
  --border-strong: #b8b2a6;

  /* Text Hierarchy */
  --text-muted: #52525b;       /* Kontras 6.8:1 di atas --background */
  --text-inverse: #f7f6f2;     /* Teks di atas --primary */

  /* Accent Variants (Accessibility Safe) */
  --accent-dark: #b45309;      /* Kontras 4.7:1 di atas --background (Aman untuk teks kecil) */
  --accent-soft: #fef3c7;      /* Latar highlight kutipan bukti (Evidence Span) */

  /* Semantic Status (Muted & Non-Punitive) */
  --status-success-bg: #e6f2ec;
  --status-success-text: #166534;
  --status-warning-bg: #fef3c7;
  --status-warning-text: #92400e;
  --status-neutral-bg: #e4e4e7;
  --status-neutral-text: #3f3f46;
  --status-error-bg: #fee2e2;
  --status-error-text: #991b1b;   /* Hanya untuk error teknis/mic, BUKAN untuk skor siswa */
}
```

### 3.3 Mode Kontras Tinggi (Accessibility Override)

Sesuai kebutuhan PRD Bagian 12.3 (Pengaturan Aksesibilitas):

* `--background`: `#ffffff`
* `--secondary`: `#f4f4f5`
* `--text`: `#000000`
* `--border-subtle`: `#18181b` (border tegas `1.5px` di semua kartu dan tombol).

---

## 4. Tipografi (Cabinet Grotesk + Satoshi)

Kombinasi **Cabinet Grotesk** (geometris, ekspresif, berkarakter ramah untuk judul) dengan **Satoshi** (bersih, netral, sangat mudah dibaca pada ukuran kecil dan panjang untuk transkrip serta materi karier).

### 4.1 Font Stack & Loading

* **Display / Headings:** `'Cabinet Grotesk', -apple-system, BlinkMacSystemFont, sans-serif`
* **Body / UI / Transkrip:** `'Satoshi', -apple-system, BlinkMacSystemFont, sans-serif`
* **Monospace (ID Sesi / Versi Rubrik / Kode):** `'JetBrains Mono', monospace`
* *Catatan Offline PWA:* File font format `.woff2` wajib disimpan secara lokal (*self-hosted*) dan di-*precache* oleh Service Worker agar tampilan tidak berubah saat offline.

### 4.2 Skala Tipografi (Modular Scale)

| Peran | Font Family | Ukuran (Desktop / Mobile) | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Hero** | Cabinet Grotesk | `48px` / `34px` | `700` (Bold) | `1.1` | `-0.02em` |
| **H1 (Page Title)** | Cabinet Grotesk | `36px` / `28px` | `700` (Bold) | `1.15` | `-0.02em` |
| **H2 (Section)** | Cabinet Grotesk | `28px` / `22px` | `700` (Bold) | `1.2` | `-0.015em` |
| **H3 (Card Title)** | Cabinet Grotesk | `20px` / `18px` | `600` (Medium/Bold) | `1.3` | `-0.01em` |
| **Body Large (Subtitle Rina)** | Satoshi | `18px` / `16px` | `500` (Medium) | `1.6` | `0em` |
| **Body Default** | Satoshi | `16px` / `15px` | `400` (Regular) | `1.6` | `0em` |
| **UI Label / Button** | Satoshi | `14px` | `600` (Medium/Bold) | `1.2` | `0.01em` |
| **Caption / Provenance** | Satoshi | `13px` | `400` (Regular) | `1.4` | `0.01em` |

---

## 5. Layout, Grid & Spacing

### 5.1 Sistem Spasi (8pt Grid)

Gunakan kelipatan `4px` dan `8px`: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`.

### 5.2 Grid & Container

* **Max-width Container:** `1120px` untuk halaman eksplorasi (Beranda, Career Explorer, Rapor).
* **Focused Container:** `760px` untuk halaman yang butuh konsentrasi tinggi (Asesmen RIASEC, Rina Interview Room).
* **Border Radius:**
  * Kartu & Kontainer Besar: `16px` (`rounded-2xl`)
  * Tombol & Input Field: `10px` (`rounded-xl`)
  * Badge & Pill: `9999px` (`rounded-full`)
* **Elevasi & Border:** Hindari *drop-shadow* tebal. Gunakan batas garis halus `1px solid var(--border-subtle)` dengan latar kontras antara `--background`, `--secondary`, dan `--surface-elevated`.

---

## 6. Komponen Utama & Pola Interaksi (Sesuai Modul PRD)

### 6.1 Navigasi Global & Status Offline

* **Top Navigation (Desktop) / Bottom Bar (Mobile):** Maksimal 5 item (`Beranda`, `Eksplorasi`, `Latihan`, `Progres`, `Pengaturan`).
* **Offline & Privacy Pill:** Ditempatkan di *header* kanan atas.
  * *Online:* Titik hijau redup + teks `"Lokal & Online"`.
  * *Offline:* Latar `--accent-soft`, ikon offline + teks eksplisit: `"Mode Offline: Latihan teks & data lokal tersedia"` (Sesuai PRD 5.2).
* **Tombol Aksesibilitas Cepat:** Ikon pengaturan teks/kontras/suara selalu dapat diakses dalam 1 klik.

### 6.2 Tombol (Buttons)

1. **Primary CTA:** Latar `--primary` (`#1F242D`), teks `#f7f6f2`, tinggi minimal `44px`. Hover: `#2d3440`.
2. **Secondary Button:** Latar `--secondary` (`#efece6`), border `1px solid var(--border-strong)`, teks `--text`.
3. **Accent CTA (Demo Cepat Juri / Mulai Rekam):** Latar `--accent` (`#db7706`), teks `#18181b` (kontras tinggi dengan teks gelap di atas amber: **6.2:1**, jauh lebih kontras daripada teks putih di atas amber!).
4. **Focus Ring (Semua elemen interaktif):** `outline: 2px solid var(--accent); outline-offset: 2px;`.

### 6.3 Kartu Eksplorasi Karier & Provenance Data

* **Struktur Kartu:**
  * Header: Nama Profesi (Cabinet Grotesk H3) + *Tag* Kecocokan Minat (misal: `Sesuai minat: Investigative • Realistic`).
  * Body: Deskripsi tugas singkat dalam bahasa sederhana (Satoshi 15px) + 3 *pill* kompetensi inti (`--secondary`).
  * **Provenance Footer (Wajib PRD 6.3 & 10.3):** Baris pemisah tipis dengan teks `12px` berwarna `--text-muted` yang menampilkan sumber data & tanggal (contoh: `Sumber: ESCO v1.1 • Konteks: Sakernas BPS 2025 • Data gaji spesifik belum tersedia`).

### 6.4 Asesmen Minat RIASEC (18 Item Eksploratif)

* **Tampilan Fokus:** Satu pertanyaan per layar di dalam kartu `--surface-elevated` dengan *progress bar* di atas (menggunakan `--accent` di atas jalur `--secondary`).
* **Skala Respons (5 Pilihan):** Tombol kartu besar vertikal (mudah ditekan di mobile) dengan label jelas (*Sangat Tidak Tertarik* hingga *Sangat Tertarik*) dan shortcut keyboard (`1`–`5`).
* **Banner Disclaimer:** Kotak info `--secondary` di halaman hasil yang menjelaskan bahwa profil 6 dimensi adalah panduan eksplorasi awal, bukan label permanen atau psikotes klinis.

### 6.5 Rina Interview Room (Voice Orchestrator States)

Desain ruang wawancara harus memvisualisasikan *state machine* (PRD Bagian 8) secara jelas agar pengguna tidak bingung kapan harus bicara:

| State Sistem | Visual Avatar & Indikator Rina | Kontrol Utama Pengguna |
| :--- | :--- | :--- |
| **`HR_SPEAKING`** | Monogram Rina dengan indikator audio aktif (`--primary`). Badge: `"Rina sedang bertanya..."`. Mic terkunci (Off). | Tombol `"Ulangi Pertanyaan"` (aktif setelah selesai) & kontrol kecepatan suara. |
| **`WAITING_FOR_USER`** | Subtitle pertanyaan tetap tampil besar di tengah (`18px`). Badge: `"Giliranmu menjawab"`. | Tombol besar `"Mulai Bicara"` (`--accent`) atau `"Ketik Jawaban"` (`--secondary`). |
| **`RECORDING`** | Indikator level audio nyata (VU meter) berwarna `--accent`, timer berjalan, teks peringatan lembut sebelum batas waktu habis. | Tombol utama `"Selesai Menjawab"` (`--primary`) + tombol `"Jeda"`. |
| **`TRANSCRIPT_REVIEW`** | Kotak teks editable berlatar `--surface-elevated` berisi hasil transkrip STT. Badge sumber: `Transkrip Suara`. | Pengguna dapat mengedit salah ketik, klik `"Rekam Ulang"`, atau `"Kirim untuk Evaluasi"`. |
| **`PAUSED / ERROR`** | Kotak pesan netral (`--status-warning-bg`) menjelaskan kendala (misal: mikrofon tidak terdeteksi) tanpa menyalahkan siswa. | Tombol fallback langsung: `"Lanjutkan dengan Mengetik"`. |

### 6.6 Rapor & Evidence Highlighter (STAR)

* **Tampilan Rapor Terbagi Dua Kolom (Desktop) / Bertumpuk (Mobile):**
  * **Kolom Kiri (Transkrip Jawaban):** Menampilkan jawaban siswa. Kalimat yang terdeteksi sebagai bukti *Situation, Task, Action,* atau *Result* diberi sorotan latar `--accent-soft` dengan garis bawah `--accent` dan label kecil `[Action]`.
  * **Kolom Kanan (Rubrik & Umpan Balik):**
    * Menampilkan 6 dimensi rubrik dengan status jelas (`Bukti Ditemukan`, `Perlu Diperjelas`, atau `Belum Disebutkan`).
    * Jika bukti tidak cukup (`INSUFFICIENT_EVIDENCE`), skor angka disembunyikan dan diganti dengan penjelasan konstruktif serta 1 langkah aksi prioritas.

---

## 7. Motion & Animasi

* **Durasi & Easing:** Cepat dan responsif (`150ms`–`250ms`, `cubic-bezier(0.2, 0, 0, 1)`).
* **Visualizer Suara:** Animasi gelombang suara Rina dan VU meter mikrofon menggunakan transformasi CSS ringan (`scaleY`) yang terikat langsung pada data *Web Audio API* (`AnalyserNode`), bukan animasi acak.
* **Reduced Motion:** Wajib mendukung `@media (prefers-reduced-motion: reduce)` dan toggle manual di `/pengaturan` (mematikan animasi gelombang suara dan transisi halaman, diganti indikator teks/ikon statis).

---

## 8. Checklist Implementasi Frontend (Design & Anti-Slop QA)

* \[ \] **Anti-Slop Visual:** Tidak ada gradasi ungu/neon, *sparkles* (`✨`), ilustrasi 3D generik, atau animasi gelombang palsu.
* \[ \] **Anti-Slop Copy:** Tidak ada kalimat pujian klise chatbot, emoji berlebihan, atau klaim "AI menentukan karier".
* \[ \] **Kontras Warna:** Tombol `--accent` (`#db7706`) menggunakan teks gelap `--text` (`#18181b`), bukan teks putih.
* \[ \] **Offline Typography:** Font `Cabinet Grotesk` dan `Satoshi` ter-bundle lokal (`.woff2`) untuk dukungan mode offline PWA.
* \[ \] **State Lengkap:** Semua komponen memiliki status *Empty, Loading, Offline,* dan *Permission Denied* yang jujur.
* \[ \] **No Shame:** Tidak ada penggunaan warna merah untuk menilai performa wawancara siswa.
* \[ \] **Provenance:** Label versi rubrik, sumber data karier, dan disclaimer simulasi tampil jelas di rapor dan halaman hasil.