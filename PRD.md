# PRD: ShadeMatch untuk Sephora

> Proyek UAS AI dalam Bisnis, Opsi A (Sistem Informasi dengan Fitur AI)
> Data: seluruhnya dummy/simulasi. Tidak ada data pribadi asli.

## 1. Latar belakang dan masalah bisnis

Sephora adalah retailer kecantikan multinasional (bagian dari LVMH) dengan kanal toko fisik dan online. Di kanal online, pelanggan tidak bisa mencoba produk. Untuk foundation dan concealer, kesalahan memilih shade sangat umum karena shade bergantung pada tingkat warna kulit (depth) dan undertone.

**Dampak bisnis:**
- Retur dan penukaran tinggi (biaya logistik, produk kosmetik yang sudah dibuka umumnya tidak bisa dijual ulang).
- Kepuasan dan kepercayaan pelanggan turun.
- Beban customer service naik (pertanyaan "shade apa yang cocok untuk saya?").
- Konversi di halaman produk foundation tertahan karena pelanggan ragu.

**Data pendukung (sumber publik; rincian dan tautan ada di laporan):**
- Riset Google: lebih dari 60% pembeli beauty online pernah batal membeli karena tidak tahu shade, dan 41% pernah mengembalikan produk karena shade salah.
- Estimasi industri (Arbelle, via Cosmetics Business): retur foundation/concealer sekitar 23% di tempat yang membolehkan retur; 87% brand makeup masih menyerahkan pencocokan shade ke pelanggan. Catatan: sumber adalah vendor solusi AI, perlakukan sebagai estimasi.
- Telaah 16 ulasan publik (11 Trustpilot Sephora.com, 5 halaman produk YSL Beauty, diakses 20 Desember 2026): 9 berkaitan dengan pemilihan atau ketersediaan shade, 6 menyebut penukaran/pengembalian ditolak atau hanya berupa kredit toko. Sampel kecil dan tidak acak, hanya indikatif.

## 2. Tujuan aplikasi

Membantu pelanggan menemukan shade foundation/concealer yang paling cocok sebelum membeli, dan memberi tim merchandising wawasan tentang shade mana yang sering tidak cocok.

**Tujuan terukur (KPI target, estimasi):**
| KPI | Sebelum | Sesudah (estimasi) | Dasar |
|---|---|---|---|
| Retur karena shade tidak cocok | 11,5% | 6% | 23% retur foundation/concealer (estimasi industri) x 50% porsi karena shade (asumsi) |
| Pembelian ulang karena salah shade | 15% | 8% | Asumsi; ulasan menunjukkan pelanggan membeli ulang shade lain |
| Conversion rate halaman foundation | 2,5% | 3,5% | Asumsi; >60% pembeli pernah batal karena ragu shade (Google) |
| Tiket CS "pilihan shade" | 100% (baseline) | -40% | Asumsi |

**Rumus biaya retur per bulan** = jumlah order foundation per bulan x tingkat retur karena shade x biaya per retur.
Contoh ilustrasi (asumsi, ganti dengan angka sendiri): 1.000 order x 11,5% x Rp50.000 = Rp5.750.000; setelah 6% menjadi Rp3.000.000; penghematan Rp2.750.000 per bulan.

Semua angka "sebelum" dan "sesudah" yang bukan dari sumber publik harus ditulis sebagai asumsi di laporan, lengkap dengan rumusnya.

## 3. Role pengguna

| Role | Deskripsi |
|---|---|
| **Customer** | Mengisi kuis profil kulit, melihat rekomendasi, menyimpan favorit, memberi feedback |
| **Admin (Merchandiser)** | Mengelola katalog brand/produk/shade, melihat dashboard analitik |

## 4. User stories

**Customer**
- US-01: Sebagai customer, saya bisa mendaftar dan login agar profil saya tersimpan.
- US-02: Sebagai customer, saya mengisi kuis (jenis produk Foundation/Concealer, depth, undertone, jenis kulit, budget, finish) agar mendapat rekomendasi.
- US-03: Sebagai customer, saya bisa mengunggah foto pergelangan tangan (opsional) agar warna kulit terdeteksi otomatis.
- US-04: Sebagai customer, saya melihat 5 shade teratas dengan skor kecocokan dan alasan singkat.
- US-05: Sebagai customer, saya bisa menyimpan shade ke favorit.
- US-06: Sebagai customer, saya bisa menandai rekomendasi "cocok" atau "tidak cocok" untuk memperbaiki sistem.
- US-07: Sebagai customer, saya bisa melihat riwayat rekomendasi saya.

**Admin**
- US-08: Sebagai admin, saya bisa CRUD brand, produk, dan shade (nama, hex, undertone, depth, harga, finish, jenis kulit yang cocok).
- US-09: Sebagai admin, saya melihat dashboard: jumlah kuis, shade paling sering direkomendasikan, rasio feedback cocok/tidak cocok, produk dengan feedback "tidak cocok" tertinggi, tren retur (data dummy).
- US-10: Sebagai admin, saya bisa mengekspor data feedback ke CSV.

## 5. Kebutuhan fungsional

| ID | Kebutuhan | Role | Prioritas |
|---|---|---|---|
| FR-01 | Registrasi, login, logout, otorisasi berbasis role | Semua | Must |
| FR-02 | Kuis profil kulit multi-langkah dengan pilihan jenis produk Foundation/Concealer | Customer | Must |
| FR-03 | Mesin rekomendasi (lihat bagian 7) | Customer | Must |
| FR-04 | Halaman hasil: top-5, skor, alasan, swatch warna | Customer | Must |
| FR-05 | Favorit dan riwayat rekomendasi | Customer | Should |
| FR-06 | Feedback cocok/tidak cocok per rekomendasi | Customer | Must |
| FR-07 | CRUD brand, produk, shade | Admin | Must |
| FR-08 | Dashboard analitik | Admin | Must |
| FR-09 | Estimasi warna kulit dari foto pergelangan tangan (diproses di browser, foto tidak disimpan, opsional bagi pengguna) | Customer | Should |
| FR-10 | Penjelasan rekomendasi dengan LLM | Customer | Could |
| FR-11 | Halaman evaluasi model (metrik offline) | Admin | Should |
| FR-12 | Ekspor feedback ke CSV | Admin | Could |

## 6. Kebutuhan non-fungsional

- **Keamanan:** password di-hash (bcrypt/argon2), secret hanya di `.env`, route admin dilindungi middleware.
- **Privasi:** hanya data dummy; foto tidak disimpan di server; tidak ada data pribadi asli.
- **Performa:** rekomendasi dihitung kurang dari 1 detik untuk katalog 200 shade.
- **Usability:** responsif (mobile-first), kuis selesai kurang dari 2 menit.
- **Maintainability:** TypeScript, modul rekomendasi terpisah dan ber-unit test.
- **Aksesibilitas:** kontras teks memadai, swatch warna selalu disertai nama/kode shade.

## 7. Desain fitur AI

**Jenis:** content-based recommender (sistem rekomendasi berbasis konten) dengan kemiripan warna di ruang CIELAB.

**Input**
| Field | Nilai |
|---|---|
| category | foundation / concealer (wajib, dipilih di kuis) |
| depth | skala 1-10 (mengacu pada Monk Skin Tone Scale) |
| undertone | warm / cool / neutral / olive |
| skin_type | oily / dry / combination / normal / sensitive |
| budget_max | angka (IDR) |
| finish | matte / natural / dewy (opsional) |
| wrist_photo | opsional, diubah menjadi estimasi hex/LAB di browser |

**Proses**
1. **Hard filter:** saring katalog ke kategori produk yang dipilih (`Product.category` = foundation/concealer), lalu buang shade dengan harga di atas `budget_max`. Filter ini dijalankan sebelum scoring dan pengambilan top-5.
2. **Skor kemiripan warna:** hitung Delta E (CIEDE2000 atau CIE76) antara warna kulit target (dari depth + undertone, atau dari foto) dan warna shade. Normalisasi menjadi 0-1.
3. **Skor gabungan:**
   `skor = 0.50*warna + 0.20*undertone + 0.15*jenis_kulit + 0.10*harga + 0.05*finish`
   Bobot disimpan sebagai konstanta konfigurasi agar mudah diubah.
4. **Urutkan** dan ambil 5 teratas, buat alasan berbasis template (contoh: "Undertone warm cocok, selisih warna kecil, formula matte cocok untuk kulit berminyak").
5. **Opsional:** kirim hasil ke LLM untuk menyusun penjelasan natural. Jika gagal, fallback ke alasan template.

**Output:** daftar 5 shade (produk, brand, kode shade, hex, harga, skor 0-100, alasan).

**Konstanta dan rumus (acuan implementasi).** Semua nilai di bawah disimpan di satu file konfigurasi (mis. `lib/recommender/config.ts`) dan tidak ditulis ulang di tempat lain.

1. **Warna target dari kuis.** Warna kulit target didekati dengan pasangan (L\*, a\*, b\*) dari `depth` dan `undertone`:
   - `L* = 78 - (depth - 1) * 6.44`, sehingga depth 1 = 78,0 (paling terang) dan depth 10 = 20,0 (paling gelap).
   - `a*` dan `b*` mengikuti tabel undertone:

   | undertone | a\* | b\* | catatan |
   |---|---|---|---|
   | warm | 8 | 20 | kuning/keemasan dominan |
   | cool | 12 | 8 | merah/pink dominan, kuning rendah |
   | neutral | 9 | 14 | di antara warm dan cool |
   | olive | 4 | 16 | hijau-kekuningan, a\* rendah |

   Tabel ini heuristik awal yang disederhanakan; keterbatasannya wajib dicatat di laporan.

2. **Skor warna.** Jarak dihitung dengan CIEDE2000 (CIE76 hanya sebagai fallback). Skor dinormalisasi linear lalu di-clamp:
   `skor_warna = clamp((DE_max - DeltaE) / (DE_max - DE_min), 0, 1)` dengan `DE_min = 2` (selisih tak terlihat, skor 1) dan `DE_max = 20` (selisih sangat jelas, skor 0).

3. **Skor harga.** Dihitung absolut terhadap budget agar tidak bergantung pada isi katalog: `skor_harga = clamp(1 - harga / budget_max, 0, 1)`. Harga sama dengan `budget_max` memberi skor 0; makin jauh di bawah budget makin tinggi. Shade di atas budget sudah dibuang pada hard filter.

4. **Skor jenis kulit dan finish.** `skor_kulit = 1` jika `skin_type` pengguna ada di `skinTypes` produk, selain itu `0`. `skor_finish = 1` jika `finish` shade sama dengan pilihan pengguna, selain itu `0`. Atribut `finish` dan `skinTypes` melekat pada `Product` dan diwarisi oleh semua `Shade` di bawahnya.

5. **Finish opsional.** Jika pengguna tidak memilih finish, komponen finish dibuang dan sisa bobot dinormalisasi ulang dengan membagi total bobot (0,95): `warna 0,526`, `undertone 0,211`, `jenis_kulit 0,158`, `harga 0,105`. Normalisasi dilakukan di kode, bukan manual.

6. **Skor akhir.** Skor gabungan 0-1 dikalikan 100 dan dibulatkan satu desimal untuk ditampilkan sebagai "skor kecocokan 0-100".

7. **Undertone dipakai dua kali secara sengaja.** Warna target memakai `undertone` untuk menentukan arah hue, sedangkan komponen 0,20 mengukur kesepakatan kategori (`Shade.undertone` vs input). Jarak warna menangkap besar selisih; komponen kategori menjaga arah tetap benar ketika dua shade berjarak warna mirip. Ini keputusan desain yang harus dijelaskan saat presentasi.

8. **Tie-break.** Jika skor sama: Delta E terkecil, lalu harga termurah, lalu `Shade.id`, agar hasil deterministik dan dapat diuji.

9. **Concealer.** Memakai pipeline yang sama dengan foundation, tetapi hanya shade dari produk `CONCEALER` yang masuk kandidat jika pengguna memilih Concealer (begitu pula sebaliknya untuk Foundation). Formula khusus concealer (koreksi area bawah mata) di luar cakupan versi ini dan dicatat sebagai keterbatasan.

**Sumber data:** katalog dummy dibuat via script seed, seluruhnya simulasi dan bukan data resmi Sephora atau brand mana pun.
- **5 brand fiktif**, minimal **150 shade** (30-35 per brand):
  | Brand | Segmen harga (IDR) | Finish dominan |
  |---|---|---|
  | Lumi Beauty | Premium (350.000-550.000) | Dewy |
  | Velora Studio | Premium (300.000-480.000) | Natural |
  | Aurea Cosmetics | Menengah (180.000-300.000) | Natural |
  | Nuda Skin | Menengah (150.000-260.000) | Matte |
  | Pura Basics | Terjangkau (70.000-150.000) | Matte |
- Depth 1-10 harus tersebar merata (minimal 10 shade per level di seluruh katalog); semua undertone (warm, cool, neutral, olive) terwakili. Satu brand boleh sengaja memiliki rentang shade gelap yang terbatas untuk bahan analisis bias di laporan.
- Setiap shade memiliki hex dan nilai LAB yang realistis untuk warna foundation; jenis kulit yang cocok dan finish diisi sesuai karakter brand.

**Evaluasi (wajib, ditampilkan di laporan):**
- Buat 100-200 profil uji dummy dengan "shade benar" yang ditentukan aturan tersembunyi + noise.
- Hitung **Hit Rate@5**, **Precision@5**, dan **MRR**.
- Bandingkan dengan baseline (misal: filter depth saja atau rekomendasi acak).
- Tampilkan minimal 3 contoh benar dan 3 contoh salah beserta analisis penyebabnya.
- Catat keterbatasan: evaluasi pada data sintetis bersifat optimistis. Nilai tambah: uji ke 5-10 teman (tanpa menyimpan identitas) dan laporkan hasilnya.

## 8. Model data (ERD ringkas)

- `User` (id, name, email, passwordHash, role)
- `Brand` (id, name)
- `Product` (id, brandId, name, category [foundation|concealer], price, finish, skinTypes[])
- `Shade` (id, productId, code, name, hex, labL, labA, labB, undertone, depth)
- `SkinProfile` (id, userId, category [foundation|concealer], depth, undertone, skinType, budgetMax, finish, createdAt)
- `Recommendation` (id, profileId, shadeId, rank, score, reason)
- `Feedback` (id, recommendationId, userId, isMatch, note, createdAt)
- `Favorite` (id, userId, shadeId)
- `ReturnRecord` (id, shadeId, reason, month) *data dummy untuk dashboard tren retur*

Relasi utama: Brand 1-N Product, Product 1-N Shade, User 1-N SkinProfile, SkinProfile 1-N Recommendation, Recommendation 1-N Feedback.

## 9. Daftar halaman (juga dasar screenshot laporan)

1. Landing page
2. Register / Login
3. Kuis profil kulit (multi-step)
4. Halaman hasil rekomendasi (AI)
5. Detail shade/produk
6. Favorit dan riwayat
7. Admin: dashboard analitik
8. Admin: kelola brand/produk/shade (list + form)
9. Admin: halaman evaluasi model
10. Admin: ekspor/feedback

## 10. Alur bisnis to-be

Customer mengisi kuis -> sistem menghitung rekomendasi -> customer melihat top-5 dan membeli/menyimpan -> customer memberi feedback -> data feedback masuk dashboard admin -> merchandiser menyesuaikan katalog/stok/rentang shade.

## 11. Di luar cakupan

Pembayaran, checkout sungguhan, integrasi API Sephora asli, try-on AR, penyimpanan foto pengguna.

## 12. Kriteria penerimaan (definition of done)

- Dua role berfungsi dan route admin terlindungi.
- Kuis (termasuk pilihan jenis produk Foundation/Concealer) menghasilkan top-5 dengan skor dan alasan untuk semua kombinasi input valid; pilihan jenis produk tampil di ringkasan hasil.
- Metrik evaluasi dapat dijalankan dengan satu perintah dan hasilnya tampil di halaman evaluasi.
- Dashboard menampilkan minimal 4 widget dari data nyata di database.
- Seed data tersedia (`npm run seed`): 5 brand fiktif, minimal 150 shade, depth 1-10 merata, plus data retur dummy; README berisi langkah instalasi.
- Tabel pengujian black-box minimal 15 kasus uji lulus.
- Log prompt coding agent terdokumentasi di `docs/prompt-log.md`.

## 13. Risiko dan etika

- **Bias warna kulit:** katalog harus mencakup rentang depth 1-10 secara merata; laporkan sebaran shade per depth.
- **Akurasi foto:** pencahayaan memengaruhi warna; tampilkan peringatan dan jadikan fitur opsional.
- **Privasi:** foto diproses lokal di browser dan tidak diunggah.
- **Transparansi:** setiap rekomendasi menampilkan alasan; skor adalah estimasi, bukan jaminan kecocokan.
