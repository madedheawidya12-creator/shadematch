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

### [20 Desember 2026] Autentikasi dua role dan proteksi route
- Tool/agent: OpenCode (DeepSeek V4.1 Flash 1210/1214 Free)
- Prompt: "lanjut" (melanjutkan langkah 2 urutan di `AGENTS.md`).
- Hasil: NextAuth 5 beta (Credentials) + bcryptjs, Prisma 7 adapter `@prisma/adapter-pg`, dan `lib/db.ts` singleton. `lib/validators.ts` berisi `registerSchema`/`loginSchema` (Zod). Halaman `app/(public)/masuk` dan `app/(public)/daftar` dengan server action di `app/actions/auth.ts`; registrasi publik selalu role `CUSTOMER`; redirect netral `app/setelah-masuk` memilih `/admin` atau `/kuis` berdasarkan role. `proxy.ts` memproteksi `/admin/*` (hanya `ADMIN`), `/kuis`, `/hasil`, `/favorit`, `/riwayat` (wajib login), dan mengalihkan pengguna yang sudah login dari `/masuk`/`/daftar`. Placeholder `/kuis` dan `/admin` ditambahkan agar alur bisa diuji. Lint, typecheck, build lulus.
- Masalah/bug: (1) TypeScript menganggap `token.id`/`token.role` `unknown` sehingga augmentasi `next-auth/jwt` tidak terbaca di callback session. (2) Next 16 memperingatkan `middleware.ts` deprecated dan meminta `proxy.ts`. (3) Docker/PostgreSQL tidak terpasang di mesin ini, sehingga uji login end-to-end ke database belum dapat dijalankan.
- Perbaikan: (1) Validasi runtime pada token di callback session (`typeof token.id === "string"`, `token.role === "ADMIN"`). (2) `middleware.ts` di-rename menjadi `proxy.ts`; build bersih tanpa peringatan. (3) Dicatat sebagai verifikasi tertunda; cukup jalankan PostgreSQL lalu `npx prisma migrate dev` untuk uji manual.
