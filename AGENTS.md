# AGENTS.md: ShadeMatch

Panduan untuk AI coding agent yang mengerjakan repo ini. Baca `PRD.md` sebelum mengubah kode apa pun.

## Ringkasan proyek

ShadeMatch adalah aplikasi web rekomendasi shade foundation/concealer untuk pelanggan Sephora (proyek kuliah, semua data dummy). Dua role: `CUSTOMER` dan `ADMIN`. Fitur AI: content-based recommender berbasis kemiripan warna CIELAB. Spesifikasi lengkap ada di `PRD.md`.

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Prisma ORM + PostgreSQL (Neon/Supabase untuk deploy; lokal boleh via Docker)
- Auth: NextAuth (Credentials) dengan role di session
- Validasi: Zod
- Test: Vitest (unit), Playwright (opsional, e2e)
- Chart dashboard: Recharts
- Deploy: Vercel

## Struktur folder

```
/app                 halaman dan route handler (App Router)
  /(public)          landing, login, register
  /(customer)        kuis, hasil, favorit, riwayat
  /(admin)           dashboard, katalog, evaluasi
  /api               route handler
/lib
  /recommender       logika rekomendasi (murni, tanpa akses DB)
    color.ts         konversi hex -> LAB, Delta E
    score.ts         fungsi skor dan bobot
    recommend.ts     pipeline filter -> skor -> top-5 -> alasan
    evaluate.ts      Hit Rate@5, Precision@5, MRR
  auth.ts, db.ts, validators.ts
/prisma              schema.prisma, seed.ts
/scripts             generate-test-profiles.ts, run-evaluation.ts
/docs                prompt-log.md, erd.md, test-cases.md
/tests               unit test
```

## Perintah

```
npm install
npx prisma migrate dev
npm run seed          # isi katalog dummy dan akun demo
npm run dev
npm run test
npm run evaluate      # jalankan evaluasi model, cetak metrik
npm run lint && npm run build
```

## Aturan kode

1. TypeScript strict. Tanpa `any` kecuali ada komentar alasan.
2. Logika rekomendasi harus **fungsi murni** di `/lib/recommender`, dengan unit test. Jangan campur dengan akses database atau UI.
3. Bobot skor dan konstanta disimpan di satu file konfigurasi, tidak ditulis ulang di banyak tempat.
4. Semua input dari klien divalidasi dengan Zod di server.
5. Proteksi route berdasarkan role lewat middleware, bukan hanya menyembunyikan menu.
6. Komentar singkat pada logika non-trivial (rumus warna, skor), karena pemilik proyek harus bisa menjelaskan kodenya saat presentasi.
7. Kerjakan **satu fitur per langkah**. Jangan mengubah file di luar cakupan tugas.
8. Gaya UI: mobile-first, bersih, nuansa hitam-putih ala Sephora, swatch warna selalu disertai nama/kode shade.

## Keamanan dan privasi (wajib)

- Dilarang commit `.env`, API key, atau password. Sediakan `.env.example` saja.
- Hanya data dummy. Dilarang memakai nama, nomor telepon, atau alamat orang sungguhan.
- Foto pergelangan tangan diproses di browser (canvas) dan tidak boleh dikirim atau disimpan di server.
- Password di-hash. Jangan pernah mencatat password atau token ke log.
- Akun demo (hanya di seed): `admin@shadematch.test` dan `customer@shadematch.test` dengan password dummy yang tertulis di README.

## Alur kerja agent

1. Baca `PRD.md` dan bagian relevan di `AGENTS.md`.
2. Jelaskan rencana singkat (file yang akan dibuat/diubah) sebelum menulis kode.
3. Implementasikan satu langkah saja.
4. Jalankan `npm run lint`, `npm run test`, dan `npm run build`. Perbaiki error sebelum selesai.
5. Ringkas apa yang diubah dan cara mengujinya secara manual.
6. Buat satu commit dengan pesan jelas (contoh: `feat(recommender): add CIEDE2000 color distance`).

## Dokumentasi proses (untuk penilaian)

Setiap sesi kerja, tambahkan entri di `docs/prompt-log.md` dengan format:

```
### [Tanggal] Judul langkah
- Tool/agent: (misal Claude Code)
- Prompt: (salin prompt)
- Hasil: (apa yang dihasilkan)
- Masalah/bug: (jika ada)
- Perbaikan: (prompt/langkah perbaikan)
```

## Definition of done per fitur

- Berjalan di browser sesuai user story di PRD.
- Lint, test, dan build lulus.
- Ada unit test untuk logika baru (jika berupa logika).
- Entri log prompt ditambahkan.
- Commit dibuat.

## Urutan pengerjaan yang disarankan

1. Inisialisasi proyek, Tailwind, Prisma, skema database sesuai PRD bagian 8.
2. Auth dengan dua role dan middleware proteksi.
3. Seed katalog dummy sesuai PRD bagian 7 (5 brand fiktif, sekitar 150 shade, depth 1-10 merata, semua undertone), data retur dummy, dan akun demo.
4. CRUD admin untuk brand, produk, shade.
5. Modul recommender di `/lib/recommender` beserta unit test.
6. Kuis multi-step dan halaman hasil, simpan `SkinProfile` dan `Recommendation`.
7. Feedback, favorit, riwayat.
8. Dashboard admin dengan data nyata dari database.
9. Script generate profil uji dan evaluasi, halaman evaluasi model.
10. (Opsional) estimasi warna dari foto, penjelasan LLM, ekspor CSV.
11. README, deploy, polishing UI.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
