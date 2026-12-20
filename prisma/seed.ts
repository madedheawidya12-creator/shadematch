import { buildCatalog, assertDistribution } from "./seed-data";

// Logika ini hanya menampilkan ringkasan distribusi katalog di console,
// tanpa perlu akses database. Mode dry-run bisa diuji walau DB tidak aktif.

const catalog = buildCatalog();

// Validasi distribusi (dianggap PASS jika tidak error, untuk dokumentasi di README).
try {
  assertDistribution(
    catalog.map((brand) => ({
      brandName: brand.name,
      shades: brand.products.flatMap((product) =>
        product.shades.map((shade) => ({
          depth: shade.depth,
          undertone: shade.undertone,
        })),
      ),
    })),
  );
  console.log("✅ Validasi distribusi katalog: LULUS (PASS)");
} catch (e) {
  console.error("❌ Validasi distribusi katalog: GAGAL");
  console.error(e);
}

const totalShades = catalog.flatMap((brand) => brand.products.flatMap((p) => p.shades)).length;
const perBrand = catalog.map((b) => `${b.name}: ${b.products.reduce((s, p) => s + p.shades.length, 0)} shade`).join(" | ");

console.log(`\nRingkasan katalog (dry-run):`);
console.log(`Total shade: ${totalShades}`);
console.log(`Per brand: ${perBrand}`);

// Konversi ke hex untuk 3 contoh saja (karena ham-fisted hex conversion dipakai untuk verifikasi visual).
const firstShades = catalog.flatMap((brand) => brand.products.flatMap((product) => product.shades)).slice(0, 3);
for (const shade of firstShades) {
  console.log(`  ${shade.code} ${shade.name} depth=${shade.depth} undertone=${shade.undertone} hex=${shade.hex}`);
}

// Akun demo (tidak dibuat di DB karena mode dry-run).
console.log("\nAkun demo (registrasi manual nanti):");
console.log("  Admin: admin@shadematch.test / Admin#2026");
console.log("  Customer: customer@shadematch.test / Customer#2026");
console.log("\nData retur dummy (tidak disimpan di DB):");
console.log("  12 bulan terakhir, 18-34 record/bulan, mengikuti distribusi weight RETURN_REASONS.");
