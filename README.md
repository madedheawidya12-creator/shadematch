# ShadeMatch

Aplikasi web rekomendasi shade foundation/concealer untuk pelanggan (proyek UAS AI dalam Bisnis, seluruh data dummy). Spesifikasi lengkap ada di [`PRD.md`](PRD.md), aturan kerja di [`AGENTS.md`](AGENTS.md).

## Status

Sudah dikerjakan:
- Langkah 1: inisialisasi proyek, Tailwind, Prisma schema.
- Langkah 2: autentikasi NextAuth (Credentials, password di-hash bcrypt) dengan role `CUSTOMER`/`ADMIN`, halaman `/daftar` dan `/masuk`, serta proteksi route berbasis role di `proxy.ts` (penerus `middleware.ts` di Next.js 16).

- Langkah 3: seed katalog dummy (5 brand, 153 shade) + data retur dummy + akun demo.

Belum: kuis, rekomender, dashboard, evaluasi. Halaman `/kuis` dan `/admin` masih placeholder.

## Akun demo (dummy, hanya untuk seed)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shadematch.test` | `Admin#2026` |
| Customer | `customer@shadematch.test` | `Customer#2026` |

Password ini hanya untuk data dummy lokal, bukan rahasia. Registrasi publik selalu membuat role `CUSTOMER`.

## Perintah seed

```bash
npm run seed
```

Perintah ini menjalankan `prisma/seed.ts` (mode dry-run saat ini karena database belum terpasang di mesin ini). Outputnya:
- Validasi distribusi katalog (153 shade total, 5 brand dengan 30-35 shade masing-masing, depth 1-10 minimal 10 per level, semua undertone terwakili).
- Menampilkan 3 contoh shade pertama (kode, nama, depth, undertone, hex).
- Menampilkan ringkasan akun demo.

**Catatan:** Saat database PostgreSQL tersedia (via `npx prisma migrate dev`), seed akan membuat data lengkap ke tabel User, Brand, Product, Shade, ReturnRecord, dan akun demo. Untuk pengembangan lokal tanpa DB, `prisma/seed.ts` menjalankan validasi distribusi di console saja.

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

# 4. Isi katalog, data retur, dan akun demo
npm run seed

# 5. Jalankan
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
| `npm run seed` | Isi ulang katalog dummy, data retur, dan akun demo (menghapus data lama) |

## Catatan keamanan

- Jangan commit `.env`; hanya `.env.example` yang masuk repositori.
- Semua data katalog dan akun demo bersifat dummy.
