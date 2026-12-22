// Daftar opsi depth untuk kuis. Nama unik per depth agar tidak ada label dobel.
export type DepthOption = {
  depth: number;
  name: string;
  description: string;
};

export const DEPTH_OPTIONS: readonly DepthOption[] = [
  { depth: 1, name: "Porselen", description: "Sangat terang" },
  { depth: 2, name: "Gading", description: "Terang, mudah terbakar" },
  { depth: 3, name: "Beige Terang", description: "Cerah, sedikit tan" },
  { depth: 4, name: "Beige Natural", description: "Cerah-sedang" },
  { depth: 5, name: "Sawo Muda", description: "Sedang, netral" },
  { depth: 6, name: "Sawo Keemasan", description: "Sedang, hangat" },
  { depth: 7, name: "Sawo Matang", description: "Cokelat, jarang terbakar" },
  { depth: 8, name: "Karamel", description: "Cokelat tua" },
  { depth: 9, name: "Cokelat Gelap", description: "Gelap" },
  { depth: 10, name: "Eboni", description: "Sangat gelap" },
];
