# ShadeMatch

ShadeMatch adalah aplikasi web rekomendasi shade foundation dan concealer untuk pelanggan, dikembangkan sebagai proyek UAS AI dalam Bisnis dengan studi kasus pengalaman memilih shade di Sephora. Aplikasi memakai content-based recommender berbasis kemiripan warna CIELAB (depth + undertone) untuk menampilkan top-5 shade beserta skor dan alasan kecocokan.

> **Seluruh data di aplikasi ini adalah data dummy/simulasi.** Tidak ada data pribadi asli, dan proyek ini tidak berafiliasi dengan Sephora atau merek kosmetik mana pun.

Spesifikasi lengkap ada di [`PRD.md`](PRD.md) dan aturan pengembangan di [`AGENTS.md`](AGENTS.md).

## Demo online

Link demo: [https://shadematch-coral.vercel.app/](https://shadematch-coral.vercel.app/)

Akun demo:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shadematch.test` | `Admin#2026` |
| Customer | `customer@shadematch.test` | `Customer#2026` |

## Tech stack

- Next.js (App Router) + TypeScript strict
- Tailwind CSS
- Prisma ORM + PostgreSQL (lokal/Docker, Neon, atau Supabase)
- NextAuth (Credentials) dengan role `CUSTOMER` dan `ADMIN`
- Zod untuk validasi input
- Recharts untuk grafik dashboard admin
- Vitest untuk unit test
- Deploy: Vercel

## Prasyarat

- Node.js 20+ dan npm
- Database PostgreSQL, bisa lokal (Docker) atau hosted (Neon/Supabase)

## Instalasi

```bash
# 1. Clone repositori
git clone <url-repositori>
cd shadematch

# 2. Install dependensi
npm install

# 3. Salin konfigurasi environment
#    Linux/macOS:
cp .env.example .env
#    Windows PowerShell:
#    Copy-Item .env.example .env
```

Isi file `.env` (jangan pernah commit file ini):

| Variabel | Penjelasan |
|---|---|
| `DATABASE_URL` | Connection string PostgreSQL, misalnya format `postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public`. Sesuaikan dengan database lokal atau Neon/Supabase Anda. |
| `AUTH_SECRET` | String acak panjang untuk menandatangani sesi NextAuth. Isi dengan nilai acak yang hanya Anda ketahui. |
| `GEMINI_API_KEY` | Opsional. API key Gemini untuk penjelasan rekomendasi AI (FR-10), hanya dipakai di server. Jika kosong, gagal, atau timeout, halaman hasil memakai alasan template. |

Lihat `.env.example` untuk format placeholder-nya.

```bash
# 4. Generate Prisma Client
npx prisma generate

# 5. Buat/terapkan tabel database
npx prisma migrate dev

# 6. Isi katalog dummy, data retur, dan akun demo
npm run seed

# 7. Jalankan server pengembangan
npm run dev
```

Buka `http://localhost:3000`.

## Akun demo

Akun demo dibuat oleh `npm run seed` dan hanya untuk data dummy lokal:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shadematch.test` | `Admin#2026` |
| Customer | `customer@shadematch.test` | `Customer#2026` |

Password di database disimpan dalam bentuk hash bcrypt. Registrasi publik selalu membuat akun dengan role `CUSTOMER`; login customer dan admin dipisahkan di `/login` dan `/admin/login`.

## Perintah penting

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run lint` | Menjalankan ESLint |
| `npm run test` | Menjalankan unit test Vitest |
| `npm run build` | Build produksi |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm run seed` | Mengisi katalog dummy, data retur, dan akun demo ke database |
| `npm run generate:profiles` | Membuat 150 profil uji deterministik ke `scripts/output/test-profiles.json` |
| `npm run evaluate` | Menjalankan evaluasi model, membandingkan dengan baseline, dan menyimpan hasil ke tabel `EvaluationRun` |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Membuat/menerapkan migrasi Prisma |
| `npm run db:studio` | Membuka Prisma Studio |

## Struktur folder

```
/app
  /(public)        landing, login customer, login admin, daftar
  /(customer)      dashboard, kuis, hasil, favorit, riwayat, detail shade
  /(admin)         dashboard analitik, brand, produk, shade, evaluasi, feedback
  /api             route handler (auth, favorite, feedback, ekspor CSV admin)
  /actions         server action auth
/lib
  /recommender     logika murni: color, score, recommend, evaluate, config
  analytics.ts, analytics-utils.ts, validators.ts, csv.ts, ownership.ts, ...
/prisma
  schema.prisma, seed.ts, seed-data.ts, migrations
/scripts
  generate-test-profiles.ts, run-evaluation.ts, output/test-profiles.json
/components
  komponen UI customer dan admin (termasuk chart Recharts)
/docs
  prompt-log.md
```

## Daftar fitur

- Autentikasi dua role (`CUSTOMER`/`ADMIN`) dengan halaman login terpisah dan proteksi route di `proxy.ts` serta server component/server action.
- Kuis profil kulit multi-step (depth, undertone, jenis kulit, budget, finish) dengan panduan dan kartu swatch.
- Rekomendasi top-5 berbasis CIELAB dengan skor 0–100, alasan template, dan hasil persisten di `/hasil/[profileId]`.
- Favorit, riwayat rekomendasi, feedback cocok/tidak cocok beserta catatan, dan halaman detail shade.
- CRUD admin untuk Brand, Product, dan Shade (dengan LAB dihitung otomatis dari hex).
- Dashboard admin berisi analitik dari data nyata database (ringkasan, top shade, rasio feedback, produk tidak cocok, tren retur, distribusi depth).
- Evaluasi model offline: Hit Rate@5, Precision@5, MRR vs baseline acak dan filter depth, halaman `/admin/evaluasi`.
- Halaman feedback admin dengan pagination dan ekspor CSV yang aman terhadap CSV injection.
- Penjelasan rekomendasi AI (FR-10, opsional) via Gemini API di server dengan fallback alasan template dan label sumber alasan di halaman hasil.

## Keterbatasan

- Semua katalog, akun, retur, dan profil uji adalah data sintetis/dummy.
- Warna target kulit disederhanakan memakai heuristik `depth + undertone` ke LAB, bukan pengukuran kulit nyata.
- Evaluasi pada data sintetis bersifat optimistis; ground truth memakai aturan heuristik tersembunyi.
- Fitur estimasi warna dari foto pergelangan tangan belum diimplementasikan. Penjelasan LLM memakai Gemini API opsional; jika tidak dikonfigurasi, hasil memakai alasan template.
- Skor rekomendasi adalah estimasi, bukan jaminan kecocokan shade.

## Catatan keamanan dan privasi

- `.env` dan `.env.local` tidak boleh di-commit; hanya `.env.example` berisi placeholder yang masuk repositori.
- Password disimpan sebagai hash bcrypt dan tidak pernah dicetak ke log.
- Foto pergelangan tangan (jika fitur ditambahkan) diproses di browser dan tidak dikirim ke server.
- Seluruh data dummy; proyek tidak berafiliasi dengan Sephora atau merek apa pun.
