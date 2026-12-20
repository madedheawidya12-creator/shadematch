# Prompt Log

Catatan sesi kerja bersama coding agent, sesuai `AGENTS.md`.

### [20 Desember 2026] Telaah PRD dan perbaikan spesifikasi logika rekomendasi
- Tool/agent: OpenCode (DeepSeek V4.1 Flash 1210/1214 Free)
- Prompt: "Baca @PRD.md dan @AGENTS.md. Jangan membuat atau mengubah file apa pun. Tugasmu: 1. Ringkas proyek ini dalam 5 kalimat dengan bahasa sederhana. 2. Sebutkan hal di PRD yang menurutmu masih ambigu atau berisiko. Gunakan mode plan. Tunggu persetujuan saya sebelum mengeksekusi." Dilanjutkan dengan persetujuan "setuju" dan pilihan "Perbaiki PRD dulu".
- Hasil: Ringkasan proyek, daftar ambiguitas/risiko, lalu penambahan blok "Konstanta dan rumus (acuan implementasi)" di PRD bagian 7: pemetaan depth+undertone ke LAB, normalisasi Delta E (DE_min 2, DE_max 20), skor harga, skor jenis kulit/finish, aturan finish opsional (renormalisasi 0,95), skala 0-100, tie-break, keterangan concealer, dan penegasan undertone dipakai dua kali secara sengaja. Jumlah shade per brand diubah dari 25-35 menjadi 30-35 agar syarat minimal 150 tidak bisa dilanggar.
- Masalah/bug: PRD sebelumnya tidak mendefinisikan warna target, ambang Delta E, rumus skor harga, dan aturan finish opsional; rentang 25-35 per brand juga bertentangan dengan syarat minimal 150 shade.
- Perbaikan: Semua ambiguitas tersebut dibereskan di PRD. Hal yang masih terbuka (kuis tanpa login, penggabungan foto pergelangan tangan, definisi aturan tersembunyi evaluasi, provider LLM, label data retur dummy vs nyata) dicatat untuk diputuskan terpisah.

### [20 Desember 2026] Inisialisasi proyek: Next.js, Tailwind, Prisma schema
- Tool/agent: OpenCode (DeepSeek V4.1 Flash 1210/1214 Free)
- Prompt: "lanjutkan" (melanjutkan langkah 1 urutan di `AGENTS.md`).
- Hasil: Scaffold manual Next.js 16 + React 19 + TypeScript 5.9 strict + Tailwind CSS 4 + ESLint 9 (flat config) + Prisma 7.10.1. Struktur folder dibuat (`app/`, `prisma/`, `lib/generated/prisma` via generate, `docs/`). Landing page awal di `app/page.tsx` (nuansa hitam-putih, mobile-first). Prisma schema `prisma/schema.prisma` berisi `User`, `Brand`, `Product`, `Shade`, `SkinProfile`, `Recommendation`, `Feedback`, `Favorite`, `ReturnRecord` beserta enum `Role`, `Category`, `Finish`, `Undertone`, `SkinType`, index, dan unique constraint. `prisma.config.ts`, `.env.example`, `.gitignore`, dan `README.md` ditambahkan. `prisma validate` dan `prisma generate` berhasil; `npm run lint`, `npm run typecheck`, dan `npm run build` lulus.
- Masalah/bug: `npm install` awalnya menarik `prisma` 8.0.0-rc (tidak cocok dengan `@prisma/client` 7.10.1) dan TypeScript 6.0.3; `prisma init` juga membuat config bernama `prisma7.config.ts` serta folder skill AI (`.agents`, `.claude`, `.windsurf`, `skills-lock.json`).
- Perbaikan: Pin `prisma@7.10.1` dan `typescript@5.9.3`, hapus artefak skill, ganti nama config menjadi `prisma.config.ts`, tambah `dotenv`, dan pola `lib/generated` dikecualikan dari tsconfig/ESLint.
