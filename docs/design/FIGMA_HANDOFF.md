# Figma Handoff

Panduan menyusun file Figma oleh tim. **Belum ada file Figma yang dibuat.** Token: [design.md](../../design.md). Komposisi: [Responsive](RESPONSIVE_UX_SPEC.md). Aset: [Manifest](ASSET_MANIFEST.md).

## Struktur halaman Figma

1. `00 Cover` (status, versi, penanggung jawab)
2. `01 Foundations` (Variables dan text styles dari design.md)
3. `02 Components`
4. `03 Rina` (master sheet, ekspresi, crop)
5. `04 Mobile`, `05 Tablet`, `06 Desktop`
6. `07 Prototype`, `08 Archive`

## Frame dan grid

| Frame | Ukuran | Kolom | Margin | Gutter |
|---|---|---|---|---|
| Mobile | 390×844 (cek juga 360×800) | 4 | 16 | 16 |
| Tablet | 834×1194 dan 1194×834 | 8 | 24 | 24 |
| Desktop | 1440×900 | 12 | 32, konten dibatasi max-width | 24 |

Nama frame: `P08/Interview/Mobile/thinking`.

## Komponen dan variant

| Komponen | Properti |
|---|---|
| Button | variant, size, state, icon |
| Field (input, textarea, select, search) | state, helper, error |
| Nav (sidebar, rail, bottom bar) | active |
| List row, feature panel, timeline item | state |
| Dialog, bottom sheet, drawer, tabs, tooltip, toast, banner | tone |
| Rina stage | state (8 nilai), crop |
| Status block | loading, empty, error, pending, success, insufficient |

Gunakan Auto Layout dan Variables; tanpa warna atau angka lepas.

## Prototype flow

1. Welcome → Google Auth → Onboarding → Dashboard.
2. Dashboard → Career Target → Setup → Interview → Report.
3. Report → Learning Path (bila eligible) → Assessment → Progress → Setup.
4. Cabang: auth batal, koneksi putus saat kirim, report pending, bukti kurang, belum eligible.

## Siap diserahkan bila

- [ ] Setiap halaman punya frame mobile, tablet, desktop.
- [ ] State pada spec tersedia.
- [ ] Placeholder berlabel ID aset.
- [ ] Anotasi fokus, urutan baca, motion, dan sumber data.
- [ ] Butir `NEEDS SOURCE VERIFICATION` ditandai di frame.

Bila Figma berbeda dari design.md, design.md berlaku sampai diperbarui.
