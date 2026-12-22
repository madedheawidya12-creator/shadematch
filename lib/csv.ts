// Fungsi murni pembuat CSV untuk ekspor feedback admin.

export type FeedbackCsvRow = {
  createdAt: Date;
  brand: string;
  product: string;
  shadeCode: string;
  shadeName: string;
  depth: number;
  undertone: string;
  isMatch: boolean;
  note: string | null;
};

// Escape sel CSV:
// 1) Cegah CSV/formula injection dengan awalan tanda petik tunggal untuk = + - @.
// 2) Bungkus dengan kutip ganda jika mengandung koma, kutip, atau baris baru;
//    kutip ganda di dalam nilai digandakan.
export function csvEscapeCell(
  value: string | number | boolean | null | undefined,
): string {
  let text = value === null || value === undefined ? "" : String(value);

  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export function buildFeedbackCsv(rows: readonly FeedbackCsvRow[]): string {
  const header = [
    "tanggal",
    "brand",
    "produk",
    "kode shade",
    "nama shade",
    "depth profil",
    "undertone profil",
    "isMatch",
    "catatan",
  ];

  const lines: (string | number | boolean | null)[][] = [header];

  for (const row of rows) {
    lines.push([
      row.createdAt.toISOString(),
      row.brand,
      row.product,
      row.shadeCode,
      row.shadeName,
      row.depth,
      row.undertone,
      row.isMatch ? "true" : "false",
      row.note ?? "",
    ]);
  }

  return lines
    .map((cells) => cells.map((cell) => csvEscapeCell(cell)).join(","))
    .join("\r\n");
}
