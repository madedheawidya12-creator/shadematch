// Daftar opsi depth untuk kuis. Nama unik per depth agar tidak ada label dobel.
export type DepthOption = {
  depth: number;
  name: string;
  description: string;
};

export const DEPTH_OPTIONS: readonly DepthOption[] = [
  { depth: 1, name: "Porselen", description: "Kulit sangat terang dengan rona porselen." },
  { depth: 2, name: "Gading", description: "Kulit terang dengan rona gading." },
  { depth: 3, name: "Beige Terang", description: "Kulit terang bernuansa beige." },
  { depth: 4, name: "Beige Natural", description: "Kulit terang sedang bernuansa beige natural." },
  { depth: 5, name: "Sawo Muda", description: "Kulit sedang dengan rona sawo muda." },
  { depth: 6, name: "Sawo Keemasan", description: "Kulit sedang dengan rona sawo keemasan." },
  { depth: 7, name: "Sawo Matang", description: "Kulit sawo matang yang hangat." },
  { depth: 8, name: "Karamel", description: "Kulit gelap sedang dengan rona karamel." },
  { depth: 9, name: "Cokelat Gelap", description: "Kulit gelap bernuansa cokelat." },
  { depth: 10, name: "Eboni", description: "Kulit sangat gelap bernuansa eboni." },
];
