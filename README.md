# ShadeMatch

Aplikasi web rekomendasi shade foundation/concealer untuk pelanggan (proyek UAS AI dalam Bisnis, seluruh data dummy). Spesifikasi lengkap ada di [`PRD.md`](PRD.md), aturan kerja di [`AGENTS.md`](AGENTS.md).

## Status

Sudah dikerjakan:
- Langkah 1: inisialisasi proyek, Tailwind, Prisma schema.
- Langkah 2: autentikasi NextAuth (Credentials, password di-hash bcrypt) dengan role `CUSTOMER`/`ADMIN`, halaman `/daftar` dan `/masuk`, serta proteksi route berbasis role di `proxy.ts` (penerus `middleware.ts` di Next.js 16).

Belum: kuis, rekomender, seed, dashboard, evaluasi. Halaman `/kuis` dan `/admin` masih placeholder.

Belum ada akun demo sampai langkah seed dikerjakan. Registrasi publik selalu membuat role `CUSTOMER`.

## Prasyarat

- Node.js 20+ (diuji di Node 24) dan npm
- PostgreSQL (lokal via Docker, atau Neon/Supabase)

## Instalasi

```bash
npm install

# 1. Siapkan database PostgreSQL lokal, contoh dengan Docker:
docker run --name shadematch-db -e POSTGRES_USER=shadematch -e POSTGRES_PASSWORD=shadematch -e POSTGRES_DB=shadematch -p 5432:5432 -d postgres:16

# 2. Salin konfigurasi environment
cp .env.example .env

# 3. Buat tabel dari schema dan generate Prisma Client
npx prisma migrate dev
npx prisma generate

# 4. Jalankan
npm run dev
```

Buka http://localhost:3000.

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm run db:generate` | Generate Prisma Client ke `lib/generated/prisma` |
| `npm run db:migrate` | Buat/terapkan migrasi Prisma |
| `npm run db:studio` | Prisma Studio |

## Catatan keamanan

- Jangan commit `.env`; hanya `.env.example` yang masuk repositori.
- Semua data katalog dan akun demo bersifat dummy.
