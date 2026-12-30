# Character Bible: Rina

Spesifikasi, bukan gambar jadi. Ciri visual di bawah adalah **usulan** yang perlu disetujui tim sebelum produksi. Token UI: [design.md](../../design.md). Backlog: [Asset Manifest](ASSET_MANIFEST.md).

## Peran dan suara

AI Interviewer dan coach InCarrier. Tampil dewasa (kesan akhir 20-an), tenang, ingin tahu, jujur, suportif.

- Bahasa: Indonesia yang ramah dan rapi, sapaan "kamu". Bahasa interview mengikuti pengaturan produk (`NEEDS SOURCE VERIFICATION`).
- Kalimat pendek. Satu pertanyaan sekali.
- Feedback: sebut bukti dari jawaban, lalu saran. Tidak memuji kosong, tidak mengejek, tidak menjanjikan diterima kerja.
- Rina adalah AI. Ia tidak mengaku manusia atau punya pengalaman pribadi.

| Situasi | Ya | Tidak |
|---|---|---|
| Jawaban kurang rinci | "Contohnya belum terlihat. Apa yang kamu lakukan sendiri?" | "Wah, keren banget!" |
| Error | "Koneksinya terputus. Coba lagi, ya." | "Aduh, aku pusing!" |

## Siluet dan ciri

> Catatan 2026-12-29: ilustrasi yang dipakai mengikuti Rina di video ruang wawancara (rambut cokelat panjang, blazer navy, papan nama), bukan usulan bob, jepit coral, dan blazer teal di bawah. Tim perlu memutuskan mana yang final.

Harus dikenali dari siluet hitam dan pada 40px.

- **Rambut:** bob sebahu asimetris; sisi kiri layar lebih panjang dan jatuh di bawah dagu, sisi lain terselip di belakang telinga. Satu helai melengkung di ubun-ubun tidak dipakai (terlalu generik).
- **Aksesori signature:** satu jepit rambut persegi panjang membulat warna coral, di sisi rambut yang terselip. Selalu ada.
- **Wajah:** oval lembut, hidung kecil sederhana, mulut ekspresif, alis jelas (pembawa emosi utama).
- **Mata:** ukuran sedang, cokelat gelap, satu highlight. Tidak berlebihan seperti gaya chibi.
- **Proporsi:** sekitar 6,5 kepala untuk pose penuh; stage memakai setengah badan.
- **Outfit:** blazer teal tanpa kerah lebar, lengan digulung sekali, atasan off-white berleher bulat. Celana gelap lurus untuk pose penuh.
- **Properti:** tablet kecil atau buku catatan, hanya pada pose tertentu.

## Palet karakter

Teal blazer, coral jepit, dan garis luar mengikuti `color.brand`, `color.accent`, dan `color.text`. Warna kulit, rambut, atasan, dan bayangan ditetapkan sekali pada master sheet oleh ilustrator, lalu dicatat di sini: `TO BE RECORDED`.

- Diizinkan: versi flat satu bayangan untuk ukuran kecil; latar berbeda.
- Dilarang: ganti warna rambut, outfit, atau jepit; kostum musiman; chibi; 3D atau blob; gaya fotorealistis; pose sensual; fan-service; meniru karakter anime yang sudah ada.

## Expression dan pose sheet yang harus dibuat tim

| State | Alis dan mata | Mulut | Pose | Fallback |
|---|---|---|---|---|
| `idle` | Netral, mata terbuka | Senyum tipis | Tangan rileks | Master netral |
| `greeting` | Terangkat sedikit | Senyum terbuka | Satu tangan terangkat setinggi bahu | `idle` + teks sapaan |
| `listening` | Fokus, sedikit condong | Tertutup | Kepala miring kecil | `idle` + teks status |
| `thinking` | Mata ke catatan | Tertutup rata | Memegang catatan | `idle` + indikator teks |
| `speaking` | Terbuka, menatap | Terbuka kecil (statis) | Satu tangan menjelaskan | `idle` + teks pertanyaan |
| `encouraging` | Lembut | Senyum hangat | Anggukan atau tangan di depan dada | `idle` |
| `celebrating` | Cerah | Senyum lebar | Dua tangan terbuka, tanpa confetti permanen | `encouraging` |
| `connection_error` | Sedikit cemas | Kecil | Menunjuk ke arah pesan | `idle` + banner error |

Pemicu tiap state ada di [design.md bagian 15](../../design.md). Tidak ada lip-sync selama tidak ada audio.

## Ukuran dan keterbacaan

| Pemakaian | Ukuran tampil | Crop | Detail |
|---|---|---|---|
| Avatar | 40 sampai 64 | Kepala + kerah | Flat, garis dipertebal, jepit terlihat |
| Pendamping | 120 sampai 240 | Setengah badan | Penuh tanpa tekstur |
| Stage | 320 sampai 720 tinggi | Setengah badan | Penuh |
| Hero | Sesuai layout | Penuh atau setengah | Penuh + properti |

## Konsistensi

- Master sheet memuat: depan, 3/4, samping, palet, proporsi kepala, tebal garis, arah cahaya (kiri atas).
- Stage memakai kanvas, posisi kepala, dan skala identik di semua ekspresi agar pergantian tidak melompat.
- Setiap aset baru dibandingkan berdampingan dengan master sebelum diterima.
- Ilustrator pengganti bekerja dari file berlayer, bukan dari screenshot.

## Format dan penamaan

- Sumber: vektor berlayer (dipegang tim). Web: SVG bila sederhana; WebP/AVIF transparan bila berlapis shading.
- Ekspor stage: 1200×1600 (kanvas induk); avatar: 512×512.
- Nama: `rina_<state-atau-pose>_<varian>_v<nomor>.<ext>`, contoh `rina_listening_stage_v01.webp`.

## Provenance

| Aset | Creator | Metode | Sumber/file kerja | Lisensi/ownership | Tanggal | Status |
|---|---|---|---|---|---|---|
| Ilustrasi SVG Rina (`src/assets/rina/ilustrasi/`) | Claude (AI), atas permintaan developer FE | SVG dari kode; ciri mengikuti video `rina-idle` | `src/assets/rina/ilustrasi/*.svg` | Perlu dicek tim terhadap aturan lomba | 2026-12-29 | Dipakai |
| Master sheet Rina | TO BE RECORDED | TO BE RECORDED | TO BE RECORDED | TO BE RECORDED | TO BE RECORDED | Belum dibuat |

Tidak boleh tracing, menyalin karakter berhak cipta, memakai stock tanpa lisensi, atau mengklaim gambar AI sebagai buatan tangan. Bila audit menemukan aset karakter lama dengan identitas lain, catat sebagai legacy di [arsitektur](REDESIGN_ARCHITECTURE.md); jangan diubah.
