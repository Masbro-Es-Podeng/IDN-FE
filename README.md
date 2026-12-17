# INKARIER (frontend dummy)

Platform latihan siap kerja & wawancara AI. Gaya **Warm Editorial & Calm Guidance** (lihat `design-system-ui-ux-specification.md`), alur latihan bertahap yang gamified.
Backend belum ada: semua data dummy, progres disimpan di `localStorage`.

## Jalankan
```bash
npm install
npm run dev          # http://localhost:5173
```
Mode demo (data contoh untuk presentasi): buka `http://localhost:5173/?demo`

## Struktur
```
public/assets/          aset stiker InCarrer (nama sudah dirapikan)
src/index.css           design token brutalism: warna, .brutal, .btn (tombol 3D), .opsi
src/components/
  Maskot.tsx            MASKOT DUMMY "Inko" (SVG, 6 ekspresi), ganti di sini saat desain final siap
  AppShell.tsx          bar status, sidebar desktop, nav bawah HP, panel kanan
  soal.tsx              5 tipe soal: pilihan, lebihBaik, urutkan, jodohkan, jawabBebas
  ui.tsx                Tombol, Ikon, BarProgres, Modal, Judul
src/pages/              Sambut, Onboarding, Peta, Pelajaran, Hasil, Wawancara, SesiWawancara, Liga, Misi, Toko, Profil
src/data/               kurikulum.ts (6 unit), dummy.ts (liga, misi, pewawancara, toko)
src/store/useGame.ts    state game (Zustand + persist): XP, energi, streak, koin, progres
src/lib/aiDummy.ts      penilai jawaban heuristik → nanti diganti POST /api/ai/nilai-jawaban
src/lib/efek.ts         SFX (WebAudio) + konfeti
```

## Saat backend siap
- `src/data/*` → ganti dengan fetch ke API
- `src/lib/aiDummy.ts` → panggil backend (Claude API), bentuk JSON `HasilNilai` tetap sama
- `useGame` → sinkronkan ke `POST /api/progres`
