# AGENTS.md — INKARIER Frontend

Instruksi untuk AI coding agent yang bekerja di repository frontend INKARIER.

## Baca sebelum mengubah kode
1. `docs/PRD.md` dan `docs/PRODUCT_SPEC.md` untuk scope dan alur produk.
2. `docs/ARCHITECTURE.md` untuk batas tanggung jawab FE, BE, dan AI.
3. `docs/API_CONTRACT.md` untuk endpoint dan bentuk data lintas service.
4. `docs/AUTH_SECURITY.md` untuk aturan keamanan yang harus dipatuhi UI.
5. `docs/FRONTEND_WORK_GUIDE.md` dan `docs/FE_REPO_AUDIT.md` untuk konteks FE.

## Aturan wajib
- FE hanya berkomunikasi dengan BE. Jangan memanggil AI service langsung dari browser.
- BE adalah sumber kebenaran untuk session, permission, ownership, score resmi, report, learning path, dan progress.
- Jangan menyimpan session/access/refresh token di localStorage atau sessionStorage.
- Bedakan state loading, guest, authenticated, onboarding incomplete, unavailable, empty, pending, insufficient evidence, dan error.
- Jangan membuat/menghitung skor resmi, progress, streak, atau riwayat palsu di browser.
- Jangan menerima atau menampilkan answer key, internal API key, HMAC secret, atau prompt internal.
- `ui_locale` dan `interview_locale` berbeda. Ikuti allowlist `id-ID` dan `en-US` sampai kontrak diubah.
- Jangan melakukan UI rewrite besar sebagai efek samping task kecil.
- Jangan mengubah kontrak API tanpa koordinasi dengan BE dan pembaruan dokumen + test.

## Cara bekerja
1. Periksa implementasi dan test aktual sebelum menyimpulkan status.
2. Kerjakan satu task/PR yang terukur; minimalkan file yang disentuh.
3. Jalankan lint, test, dan build yang relevan dari root repo ini.
4. Laporkan file yang diubah, test yang dijalankan, hasil, serta gap yang belum selesai.
