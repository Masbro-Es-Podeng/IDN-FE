# No-AI-Slop & UX Rejection Gate

Acuan: [design.md](../../design.md), [Responsive](RESPONSIVE_UX_SPEC.md), [Motion](MOTION_PERFORMANCE_SPEC.md), [Character Bible](CHARACTER_BIBLE_RINA.md). Compile sukses bukan bukti UI diterima.

## Tolak dan rancang ulang

Berlaku kecuali ada alasan fungsional kuat yang ditulis:

template AI SaaS generik; grid kartu identik di banyak halaman; titik atau sparkle berserakan; pill/badge/chip untuk metadata biasa atau berlebihan; gradient blob acak; glassmorphism acak; kontainer membulat bersarang; spacing atau alignment tidak konsisten; hierarki tipografi kabur; ikon campur atau emoji; anatomi, wajah, pakaian, atau gaya Rina berubah; elemen tanpa fungsi; overlap atau ruang kosong tak disengaja; desktop dipaksa ke mobile; kontrol mobile sulit dijangkau; statistik atau progress palsu; state AI, audio, atau video palsu; motion yang mengganggu baca atau performa.

## Kegagalan kritis (otomatis gagal)

Satu saja cukup; tidak boleh ditutup skor rata-rata.

- C1: tugas utama tidak bisa diselesaikan dengan sentuh atau keyboard.
- C2: teks atau kontrol penting terpotong, tertutup, atau horizontal scroll di 320 sampai 1440.
- C3: data atau progress dikarang, atau jawaban pengguna hilang atau terkirim ganda.
- C4: UI mengklaim kemampuan yang tidak ada.
- C5: auth, ownership, atau kontrak API berubah.
- C6: kontras teks utama atau fokus gagal AA.
- C7: composer interview tertutup keyboard mobile.

## Checklist terukur

| Area | Uji | Lulus bila |
|---|---|---|
| Spacing | Inspeksi computed style | Semua nilai dari skala |
| Grid | Overlay grid di 360, 768, 1440 | Tepi konten sejajar kolom |
| Tipografi | Daftar ukuran yang dipakai | Hanya token; satu h1; heading tidak melompat |
| Komponen | Bandingkan komponen sejenis | Varian, radius, state seragam |
| Responsive | 320, 360, 390, 768, 1024, 1440; zoom 200% | Komposisi sesuai spec; tanpa scroll horizontal |
| Rina | Sandingkan dengan master sheet | Siluet, jepit, outfit, garis sama; maksimum satu per viewport |
| Aksesibilitas | Keyboard saja, pemeriksa otomatis, satu screen reader | Alur utama selesai; tanpa pelanggaran serius |
| Motion | Aktifkan reduced motion; tinggalkan halaman saat animasi | Statis; tanpa error atau listener tersisa |
| Data nyata | Telusuri tiap angka dan state ke respons API | Semua punya sumber |
| Performa | Metode di motion spec | Tidak lebih buruk tanpa alasan tercatat |

## Screenshot review (wajib)

Per halaman di 360, 768, 1440, untuk state normal, loading, empty, error, dan konten panjang. Simpan dengan nama `halaman-state-lebar`. Reviewer menilai: apa aksi utamanya dalam 3 detik, apakah terlihat seperti InCarrier, elemen mana yang bisa dihapus.

## Interaction review (wajib)

- [ ] Google login, batal, dan sesi kedaluwarsa.
- [ ] Onboarding sampai selesai, kembali antar langkah.
- [ ] Buat, edit, hapus Career Target.
- [ ] Interview penuh, termasuk offline saat mengirim, klik ganda, refresh, dan tombol Back.
- [ ] Report pending dan insufficient evidence.
- [ ] Assessment keluar di tengah jalan.
- [ ] Keyboard mobile asli pada iOS Safari dan Android Chrome.

Yang tidak bisa diuji ditulis "belum diverifikasi", bukan lulus.

## Format hasil

| Halaman | Lebar | Temuan | Kritis? | Bukti | Status |
|---|---|---|---|---|---|
