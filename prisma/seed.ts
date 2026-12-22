import "dotenv/config";
import { buildCatalog, assertDistribution } from "./seed-data";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

// Prisma 7 mewajibkan driver adapter (bukan lagi koneksi bawaan engine).
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({
  adapter,
  log: ["query", "info", "warn", "error"],
});

// Helper: cek apakah data user sudah ada (anti-duplicate)
async function userExists(email: string): Promise<boolean> {
  const result = await prisma.user.findFirst({ where: { email } });
  return !!result;
}

async function main() {
  console.log("🌱 Memulai seeding database...");

  // --- 1. Buat Akun Demo ---
  const adminEmail = "admin@shadematch.test";
  const customerEmail = "customer@shadematch.test";
  const adminPassword = "Admin#2026";
  const customerPassword = "Customer#2026";

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);
  const customerPasswordHash = await bcrypt.hash(customerPassword, 12);

  // Buat user admin (role ADMIN)
  let adminUser;
  if (await userExists(adminEmail)) {
    adminUser = await prisma.user.findFirst({ where: { email: adminEmail } });
    console.log("  Admin user already exists, reusing existing.");
  } else {
    adminUser = await prisma.user.create({
      data: {
        name: "Admin User",
        email: adminEmail,
        passwordHash: adminPasswordHash,
        role: "ADMIN",
      },
    });
    console.log("  Created admin user:", adminUser.id);
  }

  // Buat user customer (role CUSTOMER)
  let customerUser;
  if (await userExists(customerEmail)) {
    customerUser = await prisma.user.findFirst({ where: { email: customerEmail } });
    console.log("  Customer user already exists, reusing existing.");
  } else {
    customerUser = await prisma.user.create({
      data: {
        name: "Customer User",
        email: customerEmail,
        passwordHash: customerPasswordHash,
        role: "CUSTOMER",
      },
    });
    console.log("  Created customer user:", customerUser.id);
  }
  if (!customerUser) {
    throw new Error("Customer user gagal dibuat atau tidak ditemukan.");
  }
  if (!adminUser) {
    throw new Error("Admin user gagal dibuat atau tidak ditemukan.");
  }

  // --- 2. Seed Katalog Dummy (5 brand, minimal 150 shade) ---
  // Mode ini menggunakan buildCatalog dari seed-data.ts yang sudah validasi distribusi
  console.log("  Building catalog...");
  const catalog = buildCatalog(20261220);

  // Validasi distribusi (seringai PASS, cek PRD bagian 7: 150-175 shade, 30-35 per brand)
  try {
    assertDistribution(
      catalog.map((brand) => ({
        brandName: brand.name,
        shades: brand.products.flatMap((product) => product.shades.map((s) => ({ depth: s.depth, undertone: s.undertone }))),
      }))
    );
    console.log("  ✅ Validasi distribusi katalog: LULUS (PASS)");
  } catch (e) {
    console.error("  ❌ Validasi distribusi katalog GAGAL:", e);
    throw e;
  }

  const totalShades = catalog.flatMap((brand) => brand.products.flatMap((p) => p.shades)).length;
  console.log(`  Total shade akan dibuat: ${totalShades}`);

  // --- 3. Buat Brand, Product, Shade ---
  for (const brand of catalog) {
    // Cek brand sudah ada
    let brandRecord = await prisma.brand.findFirst({ where: { name: brand.name } });
    if (!brandRecord) {
      brandRecord = await prisma.brand.create({
        data: {
          name: brand.name,
        },
      });
      console.log(`  Created brand: ${brandRecord.name}`);
    }

    for (const product of brand.products) {
      // Cek product sudah ada (unique: [brandId, name])
      let productRecord = await prisma.product.findFirst({
        where: { brandId: brandRecord.id, name: product.name },
      });
      if (!productRecord) {
        productRecord = await prisma.product.create({
          data: {
            name: product.name,
            brandId: brandRecord.id,
            category: product.category,
            finish: product.finish,
            price: product.price,
            skinTypes: product.skinTypes,
          },
        });
        console.log(`    Created product: ${productRecord.name}`);
      }

      // Buat shade-shade untuk product ini
      for (let i = 0; i < product.shades.length; i++) {
        const shade = product.shades[i];
        // Cek shade sudah ada (unique: [productId, code])
        let shadeRecord = await prisma.shade.findFirst({
          where: { productId: productRecord.id, code: shade.code },
        });
        if (!shadeRecord) {
          shadeRecord = await prisma.shade.create({
            data: {
              code: shade.code,
              name: shade.name,
              hex: shade.hex,
              labL: shade.labL,
              labA: shade.labA,
              labB: shade.labB,
              undertone: shade.undertone,
              depth: shade.depth,
              productId: productRecord.id,
            },
          });
          console.log(`    Created shade: ${shadeRecord.code} ${shadeRecord.name}`);
        }
      }
    }
  }

  // --- 4. Buat SkinProfile & Recommendation untuk user customer ---
  // Ambil shade-shaDE pertama dari katalog sebagai basis profil kulit customer
  const firstProduct = catalog[0].products[0];
  const firstShade = firstProduct.shades[0];

  // Buat SkinProfile untuk customer
  const skinProfile = await prisma.skinProfile.create({
    data: {
      userId: customerUser.id,
      depth: firstShade.depth,
      undertone: firstShade.undertone,
      skinType: firstProduct.skinTypes[0] || "NORMAL",
      budgetMax: 300000,
      finish: "NATURAL",
    },
  });
  console.log(`  Created SkinProfile for customer: depth=${skinProfile.depth}, undertone=${skinProfile.undertone}`);

  // Buat Recommendation untuk skin profile ini
  // Import fungsi recommend dari lib/recommender
  const { recommend } = await import("../lib/recommender/recommend");
  const input = {
    depth: skinProfile.depth,
    undertone: skinProfile.undertone.toLowerCase(),
    skinType: [skinProfile.skinType],
    budgetMax: skinProfile.budgetMax,
    finish: skinProfile.finish?.toLowerCase(),
  };

  // Siapkan shade data dari database untuk rekomendasi
  const allShades = await prisma.shade.findMany({
    where: {},
    include: { product: true },
  });

  // Convert ke format ShadeWithScore
  const shadeWithScores = allShades.map((s) => ({
    ...s,
    price: s.product.price,
    skinTypes: s.product.skinTypes,
    finish: s.product.finish,
  }));

  const recommendations = recommend(input, shadeWithScores);

  // Simpan rekomendasi ke database
  for (let i = 0; i < recommendations.length; i++) {
    const rec = recommendations[i];
    await prisma.recommendation.create({
      data: {
        profileId: skinProfile.id,
        shadeId: rec.shade.id,
        rank: i + 1,
        score: rec.score,
        reason: rec.reason,
      },
    });
    console.log(`  Created recommendation #${i + 1}: ${rec.shade.name} - skor ${rec.score}`);
  }

  // --- 5. Buat ReturnRecord dummy ---
  const monthsAgo = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
  ];
  const reasons = ["Sama cocok", "Warna terlalu gelap", "Warna terlalu terang", "Finish tidak sesuai", "Membeli produk lain"];

  for (const months of monthsAgo) {
    const monthDate = new Date();
    monthDate.setMonth(monthDate.getMonth() - months);

    // Pilih acak shade untuk return record
    const randomShade = allShades[Math.floor(Math.random() * allShades.length)];

    await prisma.returnRecord.create({
      data: {
        shadeId: randomShade.id,
        reason: reasons[Math.floor(Math.random() * reasons.length)],
        month: monthDate,
      },
    });
  }
  console.log(`  Created ${monthsAgo.length} return records (dummy)`);

  console.log("🌱 Seeding selesai!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error("❌ Error saat seeding:", e);
    await prisma.$disconnect();
    process.exit(1);
  });